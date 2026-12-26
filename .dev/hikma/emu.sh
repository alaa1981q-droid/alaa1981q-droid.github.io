#!/bin/bash
# يجري داخل GitHub على هاتف أندرويد وهمي: التطبيق بمحتوى قديم (٤٩)، هل يصل إليه إصدار الموقع وحده؟
P=io.github.alaa1981qdroid.hikma; mkdir -p out
shot(){ adb exec-out screencap -p > out/$1.png; echo "IMG$1 $(convert out/$1.png -resize 260x -quality 55 jpg:- | base64 -w0)"; }
vers(){ echo "== $1"; adb shell run-as $P ls files/kutub | tr -d '\r' | grep -vE 'woff|jpg|png' | while read f; do echo "$(adb shell -n run-as $P head -n1 files/kutub/$f | cut -c1-20) $f"; done; }
go(){ adb shell am start -W -n $P/.MainActivity >/dev/null; sleep $1; }
dn(){ adb shell input swipe 500 1700 500 700 300; sleep 2; }
sudo apt-get install -yq imagemagick >/dev/null 2>&1
now(){ adb shell -n run-as $P head -n1 files/kutub/~hikma~styles.css | tr -d '\r'; }
adb install -r app.apk; adb logcat -c
go 20; dn; shot 1; A=$(now); echo "== أول فتح: $A"
# التطبيق مفتوح ولا نلمسه، والموقع يُحدَّث في هذه الأثناء: WAIT=1
if [ -n "$WAIT" ]; then for i in $(seq 1 40); do sleep 10; B=$(now); [ "$B" != "$A" ] && break; done; echo "== وصل وحده: $A -> $B $(date +%T)"; sleep 12; dn; shot 2; vers "بعد التحديث"; fi
adb shell svc wifi disable; adb shell svc data disable; adb shell am force-stop $P; go 12; dn; shot 3; echo "== بلا إنترنت: $(now)"
adb logcat -d -s hikma | grep keep
true
