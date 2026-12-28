#!/bin/bash
# Builds every app (or the ones named) and takes a picture of each screen listed in its app.json, on a simulated iPhone.
# shoot.sh OUT [App…]      Screens open with the launch argument -screen <id>.
set -eo pipefail; cd "$(dirname "$0")"; OUT="$1"; shift; mkdir -p "$OUT"; APPS="${*:-$(ls Apps)}"
DEV=$(xcrun simctl list devices available -j | python3 -c "
import json,sys
d=json.load(sys.stdin)['devices'];r=[(k,x) for k,v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone')]
r.sort(key=lambda t:([int(n) for n in t[0].split('iOS-')[1].split('-')],t[1]['name'].endswith('Pro'),t[1]['name']));print(r[-1][1]['udid'],r[-1][1]['name'],r[-1][0].split('.')[-1])"); echo "On: $DEV"; U=${DEV%% *}
xcrun simctl boot "$U" || true
for A in $APPS; do xcodebuild -project OnPurpose.xcodeproj -target "$A" -configuration Debug -sdk iphonesimulator -arch "$(uname -m)" SYMROOT="$PWD/.build" OBJROOT="$PWD/.build/obj" CODE_SIGNING_ALLOWED=NO build 2>&1 | grep -E 'error:|warning: .*(deprecat|unused)|BUILD' | sort -u | head -60; test -d ".build/Debug-iphonesimulator/$A.app"; done
xcrun simctl bootstatus "$U" >/dev/null; xcrun simctl status_bar "$U" override --time 9:41 --batteryState charged --batteryLevel 100 --cellularBars 4 --wifiBars 3 || true
for A in $APPS; do B=$(defaults read "$PWD/.build/Debug-iphonesimulator/$A.app/Info" CFBundleIdentifier); xcrun simctl install "$U" ".build/Debug-iphonesimulator/$A.app"
  NOW=$(python3 -c "import json;print(json.load(open('Apps/$A/app.json')).get('now','2026-12-28T09:41:00Z'))" 2>/dev/null || echo 2026-12-28T09:41:00Z); xcrun simctl status_bar "$U" override --time "$(echo "${NOW:11:5}" | sed 's/^0//')" || true
  python3 -c "
import json,os
f='Apps/$A/app.json';print('\n'.join(json.load(open(f)).get('shots',['start'])) if os.path.exists(f) else 'start')" | while read -r S; do # id[:dark][:big]
    N="$A-$(echo "$S" | tr ':' '-')"; xcrun simctl ui "$U" appearance "$([[ $S == *:dark* ]] && echo dark || echo light)" </dev/null; xcrun simctl ui "$U" content_size "$([[ $S == *:big* ]] && echo accessibility-large || echo large)" </dev/null
    xcrun simctl terminate "$U" "$B" </dev/null 2>/dev/null || true; xcrun simctl launch "$U" "$B" -screen "${S%%:*}" -now "$NOW" </dev/null >/dev/null; sleep 4; xcrun simctl io "$U" screenshot --type=png "$OUT/$N.png" </dev/null >/dev/null 2>&1; sips -Z 1400 -s format jpeg -s formatOptions 82 "$OUT/$N.png" --out "$OUT/$N.jpg" >/dev/null; rm "$OUT/$N.png"; pgrep -f "$A.app/$A" >/dev/null && echo "seen $N" || echo "CRASHED $N"; done; done
