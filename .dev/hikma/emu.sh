#!/bin/bash
# يجري داخل GitHub على هاتف أندرويد وهمي: التطبيق بمحتوى قديم (٤٩)، هل يصل إليه إصدار الموقع وحده؟
P=io.github.alaa1981qdroid.hikma; mkdir -p out
shot(){ adb exec-out screencap -p > out/$1.png; echo "IMG$1 $(convert out/$1.png -resize 260x -quality 55 jpg:- | base64 -w0)"; }
vers(){ echo "== $1"; adb shell run-as $P ls files/kutub | tr -d '\r' | grep -vE 'woff|jpg|png' | while read f; do echo "$(adb shell -n run-as $P head -n1 files/kutub/$f | cut -c1-20) $f"; done; }
go(){ adb shell am start -W -n $P/.MainActivity >/dev/null; sleep $1; }
dn(){ adb shell input swipe 500 1700 500 700 300; sleep 2; }
adb install -r app.apk; adb logcat -c
go 25; dn; shot 1; vers "أول فتح"
adb shell am force-stop $P; go 12; dn; shot 2; vers "ثاني فتح"
adb shell svc wifi disable; adb shell svc data disable; adb shell am force-stop $P; go 12; dn; shot 3
adb shell svc wifi enable; adb shell svc data enable
adb logcat -d -s hikma | tail -30
