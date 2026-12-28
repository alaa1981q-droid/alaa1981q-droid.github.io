#!/bin/bash
# «مجلسي» داخل التطبيق على هاتف وهمي: بلا إنترنت من أول فتح
P=io.github.alaa1981qdroid.hikma; mkdir -p out; exec > >(tee out/log.txt) 2>&1
tap(){ adb shell input tap $(js "const r=\$('$1').getBoundingClientRect(),d=devicePixelRatio;return Math.round((r.left+r.width/2)*d)+' '+Math.round((r.top+r.height/2)*d+(screen.height-innerHeight>0?$TOP:0))"); sleep 2; }
TOP=$(adb shell dumpsys window | tr -d '\r' | grep -oE "type=statusBars[^]]*\]\[[0-9]+,[0-9]+" | head -1 | grep -oE "[0-9]+$"); TOP=${TOP:-128}
shot(){ adb exec-out screencap -p > out/$1.png; }
js(){ adb forward tcp:9222 localabstract:webview_devtools_remote_$(adb shell pidof $P | tr -d '\r') >/dev/null; timeout 70 node .dev/hikma/cdp.mjs "$1"; }
keep(){ adb shell dumpsys window windows | tr -d '\r' | grep -A25 "$P/" | grep -c KEEP_SCREEN_ON; }
adb shell settings put global hide_error_dialogs 1; adb install -r app.apk; adb logcat -c
adb shell svc wifi disable; adb shell svc data disable; sleep 4
adb shell am start -W -n $P/.MainActivity >/dev/null; sleep 20
echo "== الإصدار: $(js 'return document.querySelector("script[src^=script]").src.split("v=")[1]+" جسر "+HikmaApp.ver()')"
echo "== إضافة آية: $(js 'location.hash="q-2-155";for(let i=0;i<60&&!$("#tfB [data-tool=mj]");i++)await z(250);$("#tfB [data-tool=mj]").click();await z(300);$("#mjAn").value="ليلة ٧ محرم";$("#mjA [data-s=\"0\"]").click();await z(300);return MAJLIS._.data.m[0].s[0].i[0].s')"
echo "== قبل المنبر، الشاشة مضاءة دائمًا؟ $(keep)"
echo "== المنبر: $(js 'location.hash="minbar-"+MAJLIS._.data.m[0].id;await z(800);$("#mbG").click();return $("#mbN").textContent+" "+$("#mbT").textContent')"; sleep 2; shot 1
echo "== في المنبر، الشاشة مضاءة دائمًا؟ $(keep)"
adb shell settings put system screen_off_timeout 15000; sleep 35; echo "== بعد ٣٥ ثانية بلا لمس والمهلة ١٥: $(adb shell dumpsys power | grep -m1 mWakefulness=)"
adb shell input keyevent KEYCODE_BACK; sleep 2; echo "== زر الرجوع: $(js 'return location.hash.slice(0,8)+" "+document.body.dataset.at')"; echo "== بعد المنبر، الشاشة مضاءة دائمًا؟ $(keep)"; shot 2
tap '#mj a[href^="#minbar"]'; echo "== لمسة حقيقية على اصعد المنبر: $(js 'return document.body.dataset.at')"; adb shell input keyevent KEYCODE_BACK; sleep 2; echo "== الرجوع بعدها: $(js 'return document.body.dataset.at')"; adb shell input keyevent KEYCODE_BACK; sleep 2; echo "== ثم رجوع ثانٍ، والتطبيق مفتوح: $(adb shell dumpsys activity activities | grep -m1 topResumedActivity)"
adb shell settings put system screen_off_timeout 1800000; adb shell input keyevent KEYCODE_WAKEUP
adb shell am force-stop $P; adb shell am start -W -n $P/.MainActivity >/dev/null; sleep 12; echo "== بعد إغلاق التطبيق: $(js 'location.hash="majlis";await z(500);return MAJLIS._.data.m[0].t')"; shot 3
js '$("[data-a=out]").click();await z(1500);return "أُرسلت"'; sleep 3; shot 4; echo "== نافذة الإرسال: $(adb shell dumpsys activity activities | grep -m1 -iE 'topResumedActivity|mResumedActivity')"
echo "== الملف: $(adb shell run-as $P ls -la cache/shot | tr -d '\r' | tail -1)"; adb shell input keyevent KEYCODE_BACK; sleep 2
js '$("[data-a=in]").click();await z(200);return !!$("#mjI [type=file]")'; adb shell svc wifi enable
adb logcat -d | grep -iE 'FATAL|AndroidRuntime' | head; true
