#!/bin/bash
# لوح أندرويد وهمي بخط مكبّر، بلا إنترنت، بمحتوى الفرع نفسه: هل تبقى الأسماء داخل بطاقاتها؟
P=io.github.alaa1981qdroid.hikma; mkdir -p out
js(){ adb forward tcp:9222 localabstract:webview_devtools_remote_$(adb shell pidof $P | tr -d '\r') >/dev/null; timeout 70 node .dev/hikma/cdp.mjs "$1"; }
adb shell settings put global hide_error_dialogs 1
adb shell settings put system accelerometer_rotation 0
adb shell cmd connectivity airplane-mode enable; adb shell svc wifi disable; adb shell svc data disable; adb install -r app.apk
sudo apt-get install -yq imagemagick >/dev/null 2>&1
adb shell wm density 240
for c in "1800x1200 1.3 a" "1200x1800 1.3 b" "1800x1200 1.0 c"; do set -- $c
  adb shell wm size $1; adb shell settings put system font_scale $2; adb shell am force-stop $P; sleep 3
  adb shell am start -W -n $P/.MainActivity >/dev/null; sleep 14; for i in 1 2 3 4 5 6 7 8; do [ -n "$(js "return $(printf %s "\$")(\".asL\")&&1" 2>/dev/null)" ] && break; sleep 4; done
  echo "== $c: $(js 'const o=[];document.querySelectorAll("#libs a,#aut a,#menu a,.top a").forEach(e=>{if(!e.offsetParent)return;const r=e.getBoundingClientRect(),g=document.createRange();g.selectNodeContents(e);for(const q of g.getClientRects())if(q.left<r.left-1||q.right>r.right+1||r.left<-1||r.right>innerWidth+1){o.push(e.textContent.trim().slice(0,20));break}});return JSON.stringify({w:innerWidth,h:innerHeight,k:document.documentElement.dataset.khatt,bar:$("#bar").offsetHeight,h1:$("h1").getBoundingClientRect().top|0,end:$(".asL").getBoundingClientRect().bottom|0,bad:o})')"
  adb exec-out screencap -p > out/$3.png; echo "IMG$3 $(convert out/$3.png -resize 700x -quality 50 jpg:- | base64 -w0)"
done
true
