#!/bin/sh
# Builds madrasa-zuhr/ («القسم الظهري») from madrasa/ — run after EVERY change to madrasa/:
#   sh .dev/make-zuhr.sh
# Same app, but: its own cloud path school_z/ (rules: only zuhr@school.com), its own localStorage keys
# (schoolz_…), its own offline cache, title/badge «القسم الظهري», receipts verify on the zuhr link.
set -e
cd "$(dirname "$0")/.."
S=madrasa; D=madrasa-zuhr
mkdir -p $D/vendor
cp $S/icon-192.png $S/icon-512.png $S/school.jpg $S/logo.png $D/
cp $S/vendor/* $D/vendor/
sed -e 's#"school_\([a-z]\)#"schoolz_\1#g' \
    -e 's#"school/#"school_z/#g' \
    -e 's#<title>حسابات المدرسة الأهلية</title>#<title>حسابات المدرسة الأهلية · القسم الظهري</title>#' \
    -e 's#☀️ ${esc(cfg().sec||"القسم الصباحي")}#🌤️ ${esc(cfg().sec||"القسم الظهري")}#' \
    -e 's#const VURL="https://alaa1981q-droid.github.io/madrasa/"#const VURL="https://alaa1981q-droid.github.io/madrasa-zuhr/"#' \
    -e 's#for(const ch of "awael|"#for(const ch of "awaelz|"#' \
    -e 's#^const ACC_STAMP=".*";#const ACC_STAMP="";#' \
    -e 's#^const XSEC="m";#const XSEC="z";#' \
    -e 's#firebase\.initializeApp(FB)#firebase.initializeApp(FB,"zuhr")#g' \
    -e 's#firebase\.auth()#firebase.app("zuhr").auth()#g' \
    -e 's#firebase\.database()#firebase.app("zuhr").database()#g' \
    $S/index.html > $D/index.html
sed -e 's#"name":"حسابات المدرسة الأهلية"#"name":"حسابات المدرسة الأهلية · القسم الظهري"#' \
    -e 's#"short_name":"حسابات المدرسة"#"short_name":"المدرسة · الظهري"#' \
    $S/manifest.json > $D/manifest.json
sed -e 's#"madrasa-v#"madrasa-zuhr-v#g' $S/sw.js > $D/sw.js
# sanity: nothing may still point at the morning data
if grep -Eq "\"school/|\"school_[a-y]|schoolz_z" $D/index.html; then echo "ERROR: morning keys left"; exit 1; fi
grep -q 'القسم الظهري' $D/index.html || { echo "ERROR: badge not replaced"; exit 1; }
grep -q 'madrasa-zuhr/' $D/index.html || { echo "ERROR: VURL not replaced"; exit 1; }
grep -q 'awaelz|' $D/index.html || { echo "ERROR: vcode salt not replaced"; exit 1; }
grep -q 'madrasa-zuhr-v' $D/sw.js || { echo "ERROR: cache name"; exit 1; }
if grep -Fq -e "firebase.auth()" -e "firebase.database()" $D/index.html; then echo "ERROR: shared login left"; exit 1; fi
grep -q "initializeApp(FB,\"zuhr\")" $D/index.html || { echo "ERROR: app name"; exit 1; }
grep -q '^const ACC_STAMP="";' $D/index.html || { echo "ERROR: accountant stamp must be morning-only"; exit 1; }
grep -q '^const XSEC="z";' $D/index.html || { echo "ERROR: section id must be z"; exit 1; }
echo "OK: $D built from $S"
