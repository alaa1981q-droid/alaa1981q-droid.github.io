#!/bin/sh
# Builds hashd/ («مدرسة الحشد المبارك الأهلية», own Firebase project) from madrasa/ — run after EVERY change to madrasa/:
#   sh .dev/make-hashd.sh
# Same app & design. Differs: school name/title/manifest, school.jpg + logo.png from .dev/hashd/,
# Firebase config from .dev/hashd/fb.js (own project), Firebase app name "hashd", localStorage keys hashd_…,
# sw cache hashd-vN, receipt VURL /hashd/ + vcode salt "hashd|". Cloud path stays school/ (separate project).
set -e
cd "$(dirname "$0")/.."
S=madrasa; D=hashd; H=.dev/hashd
mkdir -p $D/vendor
cp $S/icon-192.png $S/icon-512.png $D/
cp $H/school.jpg $H/logo.png $D/
cp $S/vendor/* $D/vendor/
sed -e '/^const FB={/,/appId:/{/^const FB={/r '"$H"'/fb.js' -e 'd;}' \
    -e 's#"school_\([a-z]\)#"hashd_\1#g' \
    -e 's#<title>حسابات المدرسة الأهلية</title>#<title>حسابات مدرسة الحشد المبارك الأهلية</title>#' \
    -e 's#مدرسة الأوائل الابتدائية الأهلية#مدرسة الحشد المبارك الأهلية#g' \
    -e 's#مبنى مدرسة الأوائل#مبنى مدرسة الحشد المبارك#g' \
    -e 's#const VURL="https://alaa1981q-droid.github.io/madrasa/"#const VURL="https://alaa1981q-droid.github.io/hashd/"#' \
    -e 's#for(const ch of "awael|"#for(const ch of "hashd|"#' \
    -e 's#^const ACC_STAMP=".*";#const ACC_STAMP="";#' \
    -e 's#^const XSEC="m";#const XSEC="";#' \
    -e 's#firebase\.initializeApp(FB)#firebase.initializeApp(FB,"hashd")#g' \
    -e 's#firebase\.auth()#firebase.app("hashd").auth()#g' \
    -e 's#firebase\.database()#firebase.app("hashd").database()#g' \
    $S/index.html > $D/index.html
sed -e 's#"name":"حسابات المدرسة الأهلية"#"name":"حسابات مدرسة الحشد المبارك الأهلية"#' \
    -e 's#"short_name":"حسابات المدرسة"#"short_name":"الحشد المبارك"#' \
    $S/manifest.json > $D/manifest.json
sed -e 's#"madrasa-v#"hashd-v#g' $S/sw.js > $D/sw.js
# sanity
if grep -Eq '"school_[a-z]|awael-school|الأوائل الابتدائية|"awael\|' $D/index.html; then echo "ERROR: Awael leftovers"; exit 1; fi
[ $(grep -c '^const FB={' $D/index.html) = 1 ] || { echo "ERROR: FB config"; exit 1; }
grep -q 'hashd/"' $D/index.html || { echo "ERROR: VURL"; exit 1; }
grep -q '"hashd|"' $D/index.html || { echo "ERROR: salt"; exit 1; }
grep -q 'hashd-v' $D/sw.js || { echo "ERROR: cache name"; exit 1; }
if grep -Fq -e "firebase.auth()" -e "firebase.database()" $D/index.html; then echo "ERROR: shared login left"; exit 1; fi
grep -q 'initializeApp(FB,"hashd")' $D/index.html || { echo "ERROR: app name"; exit 1; }
grep -q 07729000455 $D/index.html || { echo "ERROR: designer credit"; exit 1; }
grep -q '^const ACC_STAMP="";' $D/index.html || { echo "ERROR: accountant stamp must be morning-only"; exit 1; }
grep -q '^const XSEC="";' $D/index.html || { echo "ERROR: cross-section payments must be off in hashd"; exit 1; }
echo "OK: $D built from $S"
