#!/bin/bash
# Builds every app (or the ones named) and takes a picture of each screen listed in its app.json, on a simulated iPhone.
# shoot.sh OUT [App…]      Screens open with the launch argument -screen <id>.
set -eo pipefail; cd "$(dirname "$0")"; OUT="$1"; shift; mkdir -p "$OUT"; APPS="${*:-$(ls Apps)}"
# Read the code first: a mistake shows in a minute, before the simulator has even started
T=$SECONDS; BAD=0; SAID=$(mktemp -d); SDK=$(xcrun -sdk iphonesimulator --show-sdk-path)
if [ "$ALREADY_READ" != 1 ]; then
  read_app() { xcrun swiftc -typecheck -sdk "$SDK" -swift-version 6 -default-isolation MainActor -enable-upcoming-feature InferIsolatedConformances -enable-upcoming-feature NonisolatedNonsendingByDefault -target "$(uname -m)-apple-ios26.0-simulator" Kit/*.swift Apps/$1/*.swift > "$SAID/$1" 2>&1 || touch "$SAID/$1.bad"; }
  for A in $APPS; do while [ "$(jobs -rp | wc -l)" -ge 3 ]; do sleep 0.3; done; read_app $A & done; wait
  for A in $APPS; do echo "$A: $([ -e "$SAID/$A.bad" ] && echo WRONG || echo right)"; grep -hE '^/.*(error|warning):|^Apps.*(error|warning):|^Kit.*(error|warning):' "$SAID/$A" | sort -u | head -60 || true; [ -e "$SAID/$A.bad" ] && BAD=1 || true; done
  echo "read in $((SECONDS-T)) s"; [ $BAD = 0 ] || exit 1
fi
[ "$READ_ONLY" = 1 ] && exit 0
DEV=$(xcrun simctl list devices available -j | python3 -c "
import json,sys
d=json.load(sys.stdin)['devices'];r=[(k,x) for k,v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone')]
r.sort(key=lambda t:([int(n) for n in t[0].split('iOS-')[1].split('-')],t[1]['name'].endswith('Pro'),t[1]['name']));print(r[-1][1]['udid'],r[-1][1]['name'],r[-1][0].split('.')[-1])"); echo "On: $DEV"; U=${DEV%% *}
for A in $APPS; do xcodebuild -project OnPurpose.xcodeproj -target "$A" -configuration Debug -sdk iphonesimulator -arch "$(uname -m)" SYMROOT="$PWD/.build" OBJROOT="$PWD/.build/obj" CODE_SIGNING_ALLOWED=NO COMPILER_INDEX_STORE_ENABLE=NO DEBUG_INFORMATION_FORMAT= build 2>&1 | grep -E 'error:|warning: .*(deprecat|unused)|BUILD' | sort -u | head -60; test -d ".build/Debug-iphonesimulator/$A.app"; done; echo "built in $((SECONDS-T)) s"
xcrun simctl boot "$U" || true; xcrun simctl bootstatus "$U" >/dev/null; echo "ready in $((SECONDS-T)) s"; xcrun simctl status_bar "$U" override --time 9:41 --batteryState charged --batteryLevel 100 --cellularBars 4 --wifiBars 3 || true
# Waits until the screen has stopped changing much and is not empty
look() { local a=0 b; sleep 4; for _ in 1 2 3 4 5 6; do xcrun simctl io "$U" screenshot --type=png "$1" </dev/null >/dev/null 2>&1; b=$(stat -f %z "$1"); [ "$b" -gt 90000 ] && [ $((b*100)) -gt $((a*95)) ] && [ $((b*100)) -lt $((a*105)) ] && break; a=$b; sleep 2; done; }
for A in $APPS; do B=$(defaults read "$PWD/.build/Debug-iphonesimulator/$A.app/Info" CFBundleIdentifier); xcrun simctl install "$U" ".build/Debug-iphonesimulator/$A.app"
  NOW=$(python3 -c "import json;print(json.load(open('Apps/$A/app.json')).get('now','2026-12-28T09:41:00Z'))" 2>/dev/null || echo 2026-12-28T09:41:00Z); xcrun simctl status_bar "$U" override --time "$(echo "${NOW:11:5}" | sed 's/^0//')" || true
  python3 -c "
import json,os
f='Apps/$A/app.json';print('\n'.join(json.load(open(f)).get('shots',['start'])) if os.path.exists(f) else 'start')" | while read -r S; do # id[:dark][:big]
    N="$A-$(echo "$S" | tr ':' '-')"; xcrun simctl ui "$U" appearance "$([[ $S == *:dark* ]] && echo dark || echo light)" </dev/null; xcrun simctl ui "$U" content_size "$([[ $S == *:big* ]] && echo accessibility-large || echo large)" </dev/null
    xcrun simctl terminate "$U" "$B" </dev/null 2>/dev/null || true; xcrun simctl launch "$U" "$B" -screen "${S%%:*}" -now "$NOW" </dev/null >/dev/null; look "$OUT/$N.png"; sips -Z 1400 -s format jpeg -s formatOptions 82 "$OUT/$N.png" --out "$OUT/$N.jpg" >/dev/null; rm "$OUT/$N.png"; pgrep -f "$A.app/$A" >/dev/null && echo "seen $N" || echo "CRASHED $N"; done; done; echo "all in $((SECONDS-T)) s"
