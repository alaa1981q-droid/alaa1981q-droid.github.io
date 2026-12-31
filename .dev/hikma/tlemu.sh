#!/bin/bash
# التلاوة والشاشة مطفأة، على هاتف وهمي: old.apk (قبل Tilawa.java) ثم new.apk
P=io.github.alaa1981qdroid.hikma; mkdir -p out; exec > >(tee out/log.txt) 2>&1
js(){ adb forward tcp:9222 localabstract:webview_devtools_remote_$(adb shell pidof $P | tr -d '\r') >/dev/null; timeout 70 node .dev/hikma/cdp.mjs "$1"; }
at(){ js 'return document.querySelector("#pl b").textContent+" | "+document.querySelector("#pl [data-p=t]").textContent'; }
shot(){ adb exec-out screencap -p > out/$1.png; }
ses(){ adb shell dumpsys media_session | tr -d '\r' | grep -A12 "tilawa" | grep -m1 -oE 'state=[A-Z_0-9()]+' ; }
adb shell settings put global hide_error_dialogs 1; adb shell settings put system screen_off_timeout 1800000
for v in old new; do
  echo "######## $v"; adb uninstall $P >/dev/null 2>&1; adb install -r $v.apk; adb logcat -c
  adb shell am start -W -n $P/.MainActivity >/dev/null; sleep 12
  js 'localStorage.hikma_full=document.querySelector("script[src^=script]").src.split("v=")[1];location.hash="q-2";for(let i=0;i<60&&!$("#sura [data-pl]");i++)await z(250);$("#sura [data-pl]").click();return 1'; sleep 6
  echo "== بدأت: $(at)"; shot $v-1
  adb shell input keyevent KEYCODE_SLEEP; adb shell dumpsys battery unplug; sleep 2; adb shell dumpsys deviceidle force-idle; echo "== $(adb shell dumpsys power | grep -m1 mWakefulness=)"
  for i in 1 2 3; do sleep 20; echo "== الشاشة مطفأة $((i*20)) ث: $(at)"; done
  adb shell dumpsys battery reset; adb shell dumpsys deviceidle unforce >/dev/null
  [ $v = old ] && { adb shell input keyevent KEYCODE_WAKEUP; adb shell wm dismiss-keyguard; sleep 2; continue; }
  echo "== الجلسة: $(ses)"; adb shell input keyevent KEYCODE_WAKEUP; sleep 3; shot lock
  adb shell input keyevent KEYCODE_MEDIA_PAUSE; sleep 3; echo "== إيقاف من السماعة: $(at) $(ses)"
  adb shell input keyevent KEYCODE_MEDIA_PLAY; sleep 3; echo "== تشغيل من السماعة: $(at) $(ses)"
  adb shell wm dismiss-keyguard; sleep 2; js 'location.hash="";await z(500);return document.body.dataset.at'; adb shell input keyevent KEYCODE_BACK; sleep 8
  echo "== زر الرجوع من الواجهة: $(adb shell dumpsys activity activities | grep -m1 topResumedActivity) :: $(at)"
  adb shell cmd statusbar expand-notifications; sleep 3; shot notif; adb shell cmd statusbar collapse
  adb shell am start -W -n $P/.MainActivity >/dev/null; sleep 3; echo "== رجع للتطبيق: $(at)"; shot back
  js 'document.querySelector("#pl [data-p=x]").click();return 1'; sleep 2; echo "== بعد الإغلاق، الخدمة: $(adb shell dumpsys activity services $P | grep -c ServiceRecord)"
  js 'location.hash="q-2";for(let i=0;i<60&&!$("#sura [data-pl]");i++)await z(250);$("#sura [data-pl]").click();return 1'; sleep 5; echo "== من جديد، الخدمة: $(adb shell dumpsys activity services $P | grep -c ServiceRecord)"
  T=$(adb shell am stack list | tr -d '\r' | grep $P | grep -oE 'taskId=[0-9]+' | head -1 | cut -d= -f2); adb shell am stack remove $T; sleep 4; echo "== سُحب من التطبيقات المفتوحة، الخدمة: $(adb shell dumpsys activity services $P | grep -c ServiceRecord) والمقفل: $(adb shell dumpsys power | grep -c hikma:tilawa)"
  adb logcat -d | grep -E 'FATAL|AndroidRuntime|W hikma' | head
done
true
