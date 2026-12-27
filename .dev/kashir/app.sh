#!/bin/sh
# ينسخ ملفات الكاشير إلى داخل التطبيق: sh .dev/kashir/app.sh
set -e
o=android-kashir/app/src/main/assets/www; rm -rf $o; mkdir -p $o
for f in index.html style.css app.js mawad.js manifest.json icon-192.png icon-512.png cairo-ar.woff2 cairo-la.woff2; do cp kashir/$f $o/; done
cp kashir/dalil.pdf kashir/dalil-*.webp $o/
