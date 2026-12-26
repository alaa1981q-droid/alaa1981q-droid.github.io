#!/bin/bash
# يجري داخل GitHub على هاتف أندرويد وهمي: التطبيق بمحتوى قديم (٤٩)، هل يصل إليه إصدار الموقع وحده؟
P=io.github.alaa1981qdroid.hikma; mkdir -p out
shot(){ adb exec-out screencap -p > out/$1.png; echo "IMG$1 $(convert out/$1.png -resize 260x -quality 55 jpg:- | base64 -w0)"; }
vers(){ echo "== $1"; adb shell run-as $P ls files/kutub | tr -d '\r' | grep -vE 'woff|jpg|png' | while read f; do echo "$(adb shell -n run-as $P head -n1 files/kutub/$f | cut -c1-20) $f"; done; }
go(){ adb shell am start -W -n $P/.MainActivity >/dev/null; sleep $1; }
dn(){ adb shell input swipe 500 1700 500 700 300; sleep 2; }
sudo apt-get install -yq imagemagick >/dev/null 2>&1
now(){ adb shell -n run-as $P head -n1 files/kutub/~hikma~styles.css | tr -d '\r'; }
adb shell settings put global hide_error_dialogs 1; adb shell am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS >/dev/null
adb install -r app.apk; adb logcat -c
go 20; dn; shot 1; A=$(now); echo "== أول فتح: $A"
# التطبيق مفتوح ولا نلمسه، والموقع يُحدَّث في هذه الأثناء: WAIT=1
if [ -n "$WAIT" ]; then for i in $(seq 1 40); do sleep 10; B=$(now); [ "$B" != "$A" ] && break; done; echo "== وصل وحده: $A -> $B $(date +%T)"; sleep 12; dn; shot 2; vers "بعد التحديث"; fi
# تنزيل كتاب كامل بزره الحقيقي داخل التطبيق، ثم قراءته بلا إنترنت
js(){ adb forward tcp:9222 localabstract:webview_devtools_remote_$(adb shell pidof $P | tr -d '\r') >/dev/null; timeout 70 node .dev/hikma/cdp.mjs "$1"; }
echo "== تنزيل: $(js 'location.hash="hb-kasr";for(let i=0;i<40&&!$("#hbD button");i++)await z(250);$("#hbD button").click();for(let i=0;i<150&&!/كامل في هاتفك/.test($("#hbD").textContent);i++)await z(250);return $("#hbD").textContent')"; shot 4
echo "== ملفات الكتاب: $(adb shell run-as $P ls files/kutub | grep -c 'ilm~kasr')"
echo "== علامة: $(js 'location.hash="q-2-142";for(let i=0;i<40&&!$("#tfB [data-wq]");i++)await z(250);$("#tfB [data-wq]").click();await z(300);return $("#tfB [data-wq]").textContent')"
adb shell svc wifi disable; adb shell svc data disable; adb shell am force-stop $P; go 12
echo "== الواجهة بلا إنترنت: $(js 'return $("#goOn").textContent')"; shot 3
echo "== قراءة بلا إنترنت: $(js 'const o=[];for(const h of ["h-kasr-0","h-kasr-20","h-kasr-49"]){location.hash=h;await z(1500);o.push($("#hT").textContent.length)}return o.join(" ")')"; shot 6
adb logcat -d -s hikma | grep keep
true
