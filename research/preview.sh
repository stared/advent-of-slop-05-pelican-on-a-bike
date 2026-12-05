#!/bin/zsh
# The picture that goes with a shared link: 1200 by 630, the page as it looks in the middle of a ride. Usage:
# research/preview.sh [http://localhost:5175] [seconds into the ride]
#
# The ride shot carries &free so no heart has been spent by the time the shutter goes down, and &t warms the
# clock forward so the same moment can be photographed again.
set -e
URL="${1:-http://localhost:5175}"
AT="${2:-12}"
OUT="$(dirname "$0")/../public/preview.png"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

"$CHROME" --headless=new --disable-gpu --hide-scrollbars --window-size=1200,630 \
  --virtual-time-budget=9000 --screenshot="$OUT" "$URL/?play&free&t=$AT" >/dev/null 2>&1
echo "$OUT"