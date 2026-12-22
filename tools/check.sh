#!/usr/bin/env bash
# The full check gate: run it before every commit, and CI runs it on every push and PR.
set -euo pipefail
cd "$(dirname "$0")/.."
for f in trainer/app/*.js trainer/app/scenes/*.js trainer/data/*.js tools/*.js; do node --check "$f"; done
node tools/check-data.js
node trainer/app/exposure.test.js
node trainer/app/exif.test.js
# The EXIF reader must still decode the real X-T5 sample (CC0, see reference/fujifilm-exif-tags.md).
node tools/photo-stats.js reference/samples --files | grep -q '"film":"Velvia/VIVID","wb":"WHITE PRIORITY","dr":"DR100"'
echo "All checks passed."
