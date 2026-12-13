#!/usr/bin/env bash
# Download the official X-T5 owner's manual (HTML) and save it as plain text in
# reference/manual/, plus the two parts diagrams in reference/diagrams/.
# This is Fujifilm's material: it stays on the machine that downloads it (it is in .gitignore).
set -euo pipefail
cd "$(dirname "$0")/.."
BASE=https://fujifilm-dsc.com/en/manual/x-t5
UA="Mozilla/5.0 (X11; Linux x86_64) Gecko/20100101 Firefox/130.0"
RAW="${XDG_CACHE_HOME:-$HOME/.cache}/xt5-manual"
mkdir -p "$RAW" reference/manual reference/diagrams

curl -sS -A "$UA" -o "$RAW/index.html" "$BASE/index.html"
grep -o 'href="[^"]*/"' "$RAW/index.html" | sed 's/href="//;s/"$//' | grep -v '^http' | grep -v '^/' | sort -u > "$RAW/links.txt"
while read -r link; do
  name=$(echo "$link" | sed 's#/$##;s#/#__#g')
  [ -s "$RAW/$name.html" ] || curl -sS -A "$UA" -o "$RAW/$name.html" "$BASE/$link"
  python3 -I tools/h2t.py "$RAW/$name.html" "reference/manual/$name.md"
done < "$RAW/links.txt"

for img in ill_bd_number01_x-t5.png ill_bd_number02_x-t5.png; do
  curl -sS -A "$UA" -o "reference/diagrams/$img" "$BASE/images/$img"
done
curl -sS -A "$UA" -o reference/diagrams/lens1855.png "$BASE/images/ill_bd_number01_xf18-55mmf28-4_r_lm_os.png"
echo "Saved $(ls reference/manual | wc -l) pages to reference/manual/ (raw HTML in $RAW)."
