#!/bin/sh
# Builds every OTHER installment shop from aqsat/ (the source = «مكتب الحوراء»). Run after EVERY change to aqsat/:
#   sh .dev/make-aqsat.sh
# Each shop = a folder .dev/aqsat-shops/<folder>/ with:
#   name.txt    the shop name exactly (e.g. مكتب النور)        — required
#   config.js   window.AQ_FB={...its OWN Firebase project...}; window.AQ_SHOP='<name>';  — required
#   icon-192.png icon-512.png  its own icon                    — optional (else a warning; Hawra's «ح» icon is NOT copied)
# Output: <folder>/ at the site root → https://alaa1981q-droid.github.io/<folder>/
# Differs from aqsat/: config.js, icons, name in <title>/manifest, sw cache "<folder>-vN", localStorage keys '<folder>_…'.
set -e
cd "$(dirname "$0")/.."
S=aqsat
[ -d .dev/aqsat-shops ] || { echo "no shops"; exit 0; }
for H in .dev/aqsat-shops/*/; do
  [ -d "$H" ] || continue; H=${H%/}; D=$(basename "$H")
  [ -f "$H/name.txt" ] && [ -f "$H/config.js" ] || { echo "SKIP $D: needs name.txt + config.js"; continue; }
  N=$(head -1 "$H/name.txt" | tr -d '\r\n')
  grep -q "AQ_FB" "$H/config.js" || { echo "ERROR $D: config.js has no AQ_FB"; exit 1; }
  grep -q "aqsat-hawra" "$H/config.js" && { echo "ERROR $D: config.js points to Hawra's Firebase — each shop needs its OWN project"; exit 1; }
  mkdir -p "$D/vendor"
  cp $S/vendor/* "$D/vendor/"
  cp "$H/config.js" "$D/config.js"
  if [ -f "$H/icon-192.png" ] && [ -f "$H/icon-512.png" ]; then cp "$H/icon-192.png" "$H/icon-512.png" "$D/"; else echo "ERROR $D: needs its own icon-192.png + icon-512.png (sw.js caches them)"; exit 1; fi
  sed -e "s#<title>مكتب الحوراء</title>#<title>$N</title>#" -e "s#«مكتب الحوراء»#«$N»#g" -e "s#'aq_#'${D}_#g" $S/index.html > "$D/index.html"
  sed -e "s#'aq_#'${D}_#g" $S/qufl.js > "$D/qufl.js"
  cp $S/cloud.js "$D/cloud.js"
  sed -e "s#مكتب الحوراء#$N#g" $S/manifest.json > "$D/manifest.json"
  sed -e "s#\"aqsat-v#\"${D}-v#" $S/sw.js > "$D/sw.js"
  # sanity
  grep -q "<title>$N</title>" "$D/index.html" || { echo "ERROR $D: title"; exit 1; }
  grep -q "${D}-v" "$D/sw.js" || { echo "ERROR $D: sw cache"; exit 1; }
  grep -q "علاء المطوري" "$D/index.html" || { echo "ERROR $D: designer credit missing"; exit 1; }
  grep -q "الحوراء" "$D/manifest.json" "$D/config.js" "$D/index.html" && { echo "ERROR $D: still says الحوراء"; exit 1; }
  echo "OK $D ($N)"
done
