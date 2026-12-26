#!/bin/bash
# يجري داخل GitHub على هاتف أندرويد وهمي: هل يصل الإصدار الجديد إلى التطبيق؟
P=io.github.alaa1981qdroid.hikma; mkdir -p out
shot(){ adb exec-out screencap -p > out/$1.png; }
vers(){ echo "== $1"; adb shell "run-as $P sh -c 'cd files/kutub 2>/dev/null && for f in *; do echo \$(head -n1 \$f | cut -c1-20) \$f; done'" | grep -v woff; }
adb install -r app.apk; adb logcat -c
adb shell am start -W -n $P/.MainActivity; sleep 25; shot 1; vers "أول فتح"
adb shell am force-stop $P; adb shell am start -W -n $P/.MainActivity; sleep 15; adb shell input swipe 500 1500 500 700 200; sleep 2; shot 2; vers "ثاني فتح"
adb logcat -d | grep -iE "chromium|hikma" | tail -40
