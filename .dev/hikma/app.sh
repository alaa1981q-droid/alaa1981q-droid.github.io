#!/bin/sh
# ما يدخل داخل تطبيق الهاتف (يعمل بلا إنترنت من أول فتح): sh .dev/hikma/app.sh <مجلد www>
set -e
W=$1; H=$W/hikma; mkdir -p $H/idara $H/quran $H/ilm $W/khatm
cp hikma/index.html hikma/khususiya.html hikma/*.js hikma/styles.css $H/; cp hikma/fahm.json $H/
cp hikma/idara/idara.js $H/idara/
cp -r hikma/fonts hikma/images hikma/stories hikma/nahj hikma/durus $H/
cp hikma/quran/*.json $H/quran/; cp -r hikma/quran/jalalayn $H/quran/
cp hikma/ilm/*.json $H/ilm/; for b in sahifa kafcami mazar iqbal adhkar jawshan; do cp -r hikma/ilm/$b $H/ilm/; done
cp khatm/khatm.js khatm/*.png $W/khatm/; cp favicon.ico $W/
grep -o 'script.js?v=[0-9]*' hikma/index.html | grep -o '[0-9]*$' > $W/v.txt
