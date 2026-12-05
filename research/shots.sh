#!/bin/zsh
# Screenshots of the running dev server, one per moment of the ride, so the picture can be judged as a
# sequence rather than one frame. Usage: research/shots.sh [http://localhost:5175]
#
# The ride shots carry &free, so a bump bounces the bird without spending a heart: these are pictures of the
# promenade, not a score. 08-end is the one shot that is meant to lose.
set -e
URL="${1:-http://localhost:5175}"
OUT="$(dirname "$0")/img/shots"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
mkdir -p "$OUT"

shot() { # shot <name> <query> <budget-ms>
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --window-size=1280,760 \
    --virtual-time-budget="$3" --screenshot="$OUT/$1.png" "$URL/$2" >/dev/null 2>&1
  echo "$1.png"
}

shot 01-menu      ""                          3000
shot 02-menu-3    "?stage=2"                  3000
shot 03-ride-02   "?play&free&t=2"            4000
shot 04-ride-08   "?play&free&t=8"            4000
shot 05-ride-15   "?play&free&t=15"           4000
shot 06-ride-22   "?play&free&t=22"           4000
shot 07-ride-29   "?play&free&t=29"           4000
shot 08-end       "?play&t=140"               4000
shot 09-fast      "?play&free&t=12&kmh=32"    4000
shot 10-slow      "?play&free&t=12&kmh=10"    4000
shot 11-stage-2   "?play&free&stage=1&t=10"   4000
shot 12-stage-4   "?play&free&stage=3&t=20"   4000
