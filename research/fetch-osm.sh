#!/usr/bin/env bash
# Pull the real ground under the page: the riverside paths on both banks, the landmarks with their
# coordinates, the bridges, and a routed line along the promenade we are riding. Raw answers land in
# research/data/ so every claim in research/NOTES.md can be traced back to a file here.
#
#   research/fetch-osm.sh              # everything
#   research/fetch-osm.sh west-bank-ways bridges   # only these names
#   OVERPASS=https://overpass.osm.ch/api/interpreter research/fetch-osm.sh
set -uo pipefail
cd "$(dirname "$0")/.."
mkdir -p research/data

# Public Overpass instances, tried in turn. overpass-api.de sits behind a busy queue and answers 406 or 504
# under load; overpass.osm.ch answers 200 with an empty result and a nonsense timestamp, which is worse than
# an error because it looks like data. So the answer is checked, not just the status.
ENDPOINTS=(
  "${OVERPASS:-}"
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter"
  "https://overpass-api.de/api/interpreter"
  "https://overpass.osm.ch/api/interpreter"
)
VALHALLA="${VALHALLA:-https://valhalla1.openstreetmap.de/route}"

only="${*:-}"
want() { [ -z "$only" ] || [[ " $only " == *" $1 "* ]]; }

# overpass <name> <<'QL' ... QL     -- query on stdin, answer to research/data/<name>.json
overpass() {
  local name="$1" tmp ep attempt
  want "$name" || { cat > /dev/null; return 0; }
  tmp="$(mktemp)"; cat > "$tmp"
  for ep in "${ENDPOINTS[@]}"; do
    [ -n "$ep" ] || continue
    for attempt in 1 2; do
      if curl -sS --max-time 180 -X POST "$ep" --data-urlencode "data@$tmp" \
           -o "research/data/$name.json" 2>/dev/null &&
         head -c 300 "research/data/$name.json" | grep -q '"elements"' &&
         grep -q '"timestamp_osm_base": "20' "research/data/$name.json"; then
        printf '%-22s %8s bytes  %s\n' "$name" "$(wc -c < "research/data/$name.json" | tr -d ' ')" "${ep##*://}"
        rm -f "$tmp"; return 0
      fi
      sleep $((4 * attempt))
    done
    printf '%-22s %s said no\n' "$name" "${ep##*://}" >&2
  done
  printf '%-22s GAVE UP\n' "$name" >&2
  rm -f "$tmp"
  return 1
}

route() { # route <name> <costing> <"lat lon" ...>
  local name="$1" costing="$2"; shift 2
  local locs="[" first=1 lat lon
  for pt in "$@"; do
    lat="${pt% *}"; lon="${pt#* }"
    [ $first -eq 0 ] && locs="$locs,"
    locs="$locs{\"lat\":$lat,\"lon\":$lon}"
    first=0
  done
  locs="$locs]"
  curl -sS --max-time 90 -X POST "$VALHALLA" -H 'Content-Type: application/json' \
    -d "{\"locations\":$locs,\"costing\":\"$costing\",\"directions_options\":{\"units\":\"km\"}}" \
    -o "research/data/$name.json"
  printf '%-22s %8s bytes\n' "$name" "$(wc -c < "research/data/$name.json" | tr -d ' ')"
}

# ---------------------------------------------------------------------------------- the two banks

overpass west-bank-ways <<'QL'
[out:json][timeout:60];
(
  way["highway"~"^(pedestrian|path|cycleway|footway|track|steps)$"]["name"](52.2330,21.0080,52.2510,21.0340);
  way["leisure"~"^(park|garden)$"]["name"](52.2330,21.0080,52.2510,21.0340);
  way["man_made"="embankment"](52.2330,21.0180,52.2510,21.0340);
);
out tags geom;
QL

overpass east-bank-ways <<'QL'
[out:json][timeout:60];
(
  way["highway"~"^(pedestrian|path|cycleway|footway|track|steps)$"]["name"](52.2330,21.0340,52.2510,21.0560);
  way["leisure"~"^(park|garden)$"]["name"](52.2330,21.0340,52.2510,21.0560);
);
out tags geom;
QL

overpass landmarks <<'QL'
[out:json][timeout:60];
(
  nwr["tourism"~"^(museum|attraction|viewpoint|artwork|gallery|aquarium|planetarium)$"](52.2330,21.0000,52.2560,21.0560);
  nwr["historic"~"^(monument|memorial|fort|building|ruins|city_gate)$"](52.2330,21.0000,52.2560,21.0560);
  nwr["man_made"~"^(tower|lighthouse|storage_tank|bridge|surveys_point|breakwall)$"](52.2330,21.0000,52.2560,21.0560);
  nwr["amenity"="place_of_worship"]["name"](52.2330,21.0000,52.2560,21.0560);
);
out center tags;
QL

overpass bridges <<'QL'
[out:json][timeout:60];
(
  way["bridge"]["name"](52.2300,21.0000,52.2600,21.0600);
);
out tags center;
QL

overpass river-bank <<'QL'
[out:json][timeout:60];
way["waterway"="riverbank"]["name"](52.2300,21.0000,52.2600,21.0600);
out tags geom;
QL

# ---------------------------------------------------------------------------------- the ride itself

# Castle Square -> past Kopernik -> Poniatowski bridge, on foot and by bike: does the router agree with
# the promenade we claim to ride, or does it throw us onto the Wislostrada?
route route-foot    pedestrian "52.2479 21.0153" "52.2418 21.0286" "52.2359 21.0408"
route route-bike    bicycle    "52.2479 21.0153" "52.2418 21.0286" "52.2359 21.0408"
route route-bike-nb bicycle    "52.2418 21.0286" "52.2479 21.0153"