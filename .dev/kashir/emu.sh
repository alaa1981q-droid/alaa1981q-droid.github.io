#!/bin/bash
# هاتف أندرويد وهمي داخل GitHub: فتح، قارئ (لوحة مفاتيح)، انطفاء، بلا إنترنت، رجوع، نسخة احتياطية
P=io.github.alaa1981qdroid.kashir; mkdir -p out
shot(){ adb exec-out screencap -p > out/$1.png; echo "IMG$1 $(convert out/$1.png -resize 700x -quality 45 jpg:- | base64 -w0)"; }
go(){ adb shell am start -W -n $P/.MainActivity >/dev/null; sleep $1; }
js(){ adb forward tcp:9222 localabstract:webview_devtools_remote_$(adb shell pidof $P | tr -d '\r') >/dev/null; timeout 40 node .dev/kashir/cdp.mjs "$1"; }
ok(){ [ "$2" = "$3" ] && echo "RES ✅ $1" || echo "RES ❌ $1: [$2] ≠ [$3]"; }
scan(){ adb shell "input text $1 && input keyevent 66"; sleep 1; }
tot='return $("#tot").textContent'
sudo apt-get install -yq imagemagick >/dev/null 2>&1
adb shell settings put global hide_error_dialogs 1; adb shell settings put secure immersive_mode_confirmations confirmed
sleep 25; adb shell am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS >/dev/null
adb install -r app.apk >/dev/null; adb logcat -c; go 9; adb shell am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS >/dev/null; sleep 1
echo "RES info $(js 'return navigator.userAgent.match(/Chrome\/[0-9]+/)[0]+" "+innerWidth+"x"+innerHeight+" rot="+document.documentElement.className+" ready="+window.__READY')"; shot 1
# القفل: أول فتح مقفول وبيه رقم الجهاز، ثم نجعله محلًا قديمًا (مهلة أسبوع) لنكمل الفحص
ok 'أول فتح مقفول' "$(js 'return $("#mo h2 span").textContent')" 'تفعيل البرنامج'; D=$(js 'return $("#mo .big span").textContent')
ok 'رقم الجهاز ثابت وبيه لصق وكاميرا' "$(js 'return /^[0-9a-f]{12,16}$/.test(KashirApp.id())&&typeof KashirApp.paste()==="string"&&!!$("#mo [data-m=qr]")&&!!$("#mo [data-m=ps]")')" true; shot 9
P2=$(js 'const b=$("#mo [data-m=cd]").getBoundingClientRect(),d=devicePixelRatio;return Math.round((b.x+b.width/2)*d)+" "+Math.round((b.y+b.height/2)*d)'); adb shell input tap $P2; sleep 1; ok 'نسخ رقم الجهاز' "$(js 'return KashirApp.paste()')" "$D"
js '$("#mo [data-m=qr]").click();return 1' >/dev/null; sleep 4; shot 10; adb shell input keyevent 4; sleep 1; go 2
js 'await new Promise(o=>{const r=indexedDB.open("kashir",1);r.onsuccess=()=>{const t=r.result.transaction("kv","readwrite"),k=t.objectStore("kv");k.put(1,"seq");k.delete("lv");t.oncomplete=()=>{r.result.close();o()}}});location.reload();return 1' >/dev/null; sleep 4
ok 'محل قديم مفتوح' "$(js 'return $("#mo").hidden')" true; echo "RES info الجهاز $D"
js '$("[data-a=menu]").click();await z(200);return 1' >/dev/null; sleep 1; shot 2
js '$("#mo [data-m=demo]").click();await z(500);return 1' >/dev/null
# بلا أي لمسة قبلها: القارئ يكتب رقم مادة جديدة
scan 6291041500213; ok 'القارئ: مادة جديدة تسأل عن السعر' "$(js 'return !!$("#mo [data-m=pr]")')" true; shot 3
js '$("#mo [data-m=pr][data-v=\"500\"]").click();await z(400);return 1' >/dev/null; ok 'انباعت' "$(js "$tot")" 500
scan 6291041500213; ok 'التمريرة الثانية' "$(js "$tot")" 1,000
adb shell input keyevent 10; sleep 1; scan 6291041500213; echo "RES info 3 ثم تمريرة: $(js "$tot")"
A=$(js "$tot"); adb shell am force-stop $P; adb shell svc wifi disable; adb shell svc data disable; sleep 3; go 8; echo "RES info عملية: $(adb shell pidof $P)"
ok 'انطفاء وبلا إنترنت: الفاتورة باقية' "$(js "$tot")" "$A"; shot 4
js '$("[data-a=find]").click();await z(300);return 1' >/dev/null; sleep 1; ok 'كيبوردنا' "$(js 'return !$("#kb").hidden')" true
js '$("#kb [data-kb=ل]").dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}));return 1' >/dev/null; shot 5
ok 'الكتابة' "$(js 'return $("#mo input").value')" ل
echo "RES info كيبورد الهاتف: $(adb shell dumpsys input_method | grep -m1 -o 'mInputShown=[a-z]*')"
adb shell input keyevent 4; sleep 1; adb shell input keyevent 4; sleep 1; ok 'رجوع يسد النافذة' "$(js 'return $("#mo").hidden')" true
adb shell input keyevent 4; sleep 2; ok 'رجوع من البيع لا يغلق' "$(adb shell pidof $P >/dev/null && echo 1)" 1; go 2
js '$("[data-a=menu]").click();await z(200);$("#mo [data-m=exp]").click();await z(900);return 1' >/dev/null; sleep 1
echo "RES info نسخة: $(adb shell 'ls -s /sdcard/Download' | tr '\n' ' ')"; shot 6
js '$("[data-a=cam]").click();return 1' >/dev/null; sleep 4; shot 7; adb shell input keyevent 4; adb shell input keyevent 4; sleep 1; go 2
js 'KashirApp.print("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",80,120);return 1' >/dev/null; sleep 6; shot 8
js '$("[data-a=menu]").click();await z(200);$("#mo [data-m=turn]").click();return 1' >/dev/null; sleep 4; ok 'بالطول' "$(js 'return innerHeight>innerWidth&&document.documentElement.classList.contains("v")')" true; shot 11
adb shell pm grant $P android.permission.CAMERA
sz(){ adb exec-out screencap -p > out/s.png; identify -format '%[fx:h>w]' out/s.png; }
js '$("[data-a=cam]").click();return 1' >/dev/null; sleep 5; ok 'الكاميرا بالطول' "$(sz) $(adb shell dumpsys activity activities | grep -c 'ResumedActivity.*ScanActivity' | sed 's/[1-9].*/1/')" '1 1'; shot 12
adb shell input keyevent 4; sleep 2; ok 'رجوع من الكاميرا للبيع بالطول' "$(js 'return innerHeight>innerWidth&&document.querySelector("#mo").hidden')" true
adb shell am force-stop $P; sleep 1; go 8; ok 'بالطول بعد الإغلاق' "$(js 'return innerHeight>innerWidth&&document.documentElement.classList.contains("v")')" true
js '$("[data-a=menu]").click();await z(200);$("#mo [data-m=turn]").click();return 1' >/dev/null; sleep 4; ok 'رجع بالعرض' "$(js 'return innerWidth>innerHeight&&document.documentElement.className.indexOf("v")<0')" true
js '$("[data-a=cam]").click();return 1' >/dev/null; sleep 5; ok 'الكاميرا بالعرض' "$(sz)" 0; shot 13; adb shell input keyevent 4; sleep 1
adb shell am start -W -f 0x10008000 -n $P/.MainActivity >/dev/null; sleep 8; ok 'أندرويد أعاد بناء الشاشة: يفتح عاديًا' "$(js 'return window.__READY+" "+$("#fatal").hidden')" '1 true'; ok 'والفاتورة باقية' "$(js "$tot")" "$A"
echo "RES info أعطال: $(adb logcat -d | grep -c 'FATAL EXCEPTION')"; adb logcat -d | grep -A6 'FATAL EXCEPTION' | head -20
true
# 3.0
