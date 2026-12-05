#!/usr/bin/env bash
# The Vistula is mapped as one very long way, and an Overpass bbox only returns ways that lie entirely
# inside it, so the obvious query comes back empty. This tries the shapes that do work and keeps the first
# answer with elements in it.
set -uo pipefail
cd "$(dirname "$0")/.."

EP="${OVERPASS:-https://maps.mail.ru/osm/tools/overpass/api/interpreter}"

ask() { # ask <name> <query>
  local name="$1" q="$2" out="research/data/$name.json"
  for ep in "$EP" "https://overpass.osm.ch/api/interpreter"; do
    curl -sS --max-time 120 -X POST "$ep" --data-urlencode "data=$q" -o "$out" 2>/dev/null
    if [ "$(tr -d ' \n\t' < "$out" | wc -c)" -gt 400 ] && grep -q '"elements"' "$out"; then
      echo "$name  $(wc -c < "$out" | tr -d ' ') bytes  ${ep##*://}"; return 0
    fi
    sleep 3
  done
  echo "$name  nothing"
  return 1
}

ask river-bank '[out:json][timeout:90];
way["waterway"="riverbank"](52.2380,21.0200,52.2500,21.0500);
out tags geom;'

ask river-bank-wide '[out:json][timeout:90];
way["waterway"="riverbank"](52.1800,20.9000,52.3200,21.2000);
out tags geom;'

ask river-rel '[out:json][timeout:90];
relation["name"="Wisła"]["type"="waterway"](52.2300,21.0000,52.2600,21.0600);
out tags;'

ask river-water '[out:json][timeout:90];
(
  way["natural"="water"]["name"~"Wis"];
  way["waterway"~"^(river|riverbank|dock|canal)$"]["name"~"Wis"];
);
out tags geom;'

ask west-bank-paths '[out:json][timeout:90];
(
  way["highway"~"^(pedestrian|path|cycleway|footway|track)$"](52.2440,21.0230,52.2480,21.0330);
  way["leisure"="park"](52.2400,21.0200,52.2500,21.0350);
);
out tags geom;'

ask east-bank-paths '[out:json][timeout:90];
(
  way["highway"~"^(pedestrian|path|cycleway|footway|track)$"](52.2380,21.0380,52.2480,21.0520);
);
out tags geom;'