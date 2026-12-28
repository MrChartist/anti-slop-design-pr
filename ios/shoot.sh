#!/bin/bash
# Builds the apps straight with the Swift compiler (seconds, not the ten minutes xcodebuild needs) and photographs every screen listed in app.json on a simulated iPhone.
# shoot.sh OUT [App | App:2/3 …]      App:2/3 takes only the second third of that app's pictures. READ_ONLY=1 stops after compiling.
# Screens open with the launch argument -screen <id>. The real Xcode project is built by the job "xcode" in .github/workflows/ios.yml.
set -o pipefail; cd "$(dirname "$0")"; OUT="$1"; shift; mkdir -p "$OUT"; UNITS="${*:-$(ls Apps)}"; T=$SECONDS; BAD=0; SAID=$(mktemp -d); SDK=$(xcrun -sdk iphonesimulator --show-sdk-path); export SDKROOT="$SDK"; B="$PWD/.build"; mkdir -p "$B"
FLAGS=(-sdk "$SDK" -swift-version 6 -default-isolation MainActor -enable-upcoming-feature InferIsolatedConformances -enable-upcoming-feature NonisolatedNonsendingByDefault -target "$(uname -m)-apple-ios26.0-simulator" -Onone -parse-as-library)
swift_in() { find "$@" -name '*.swift' 2>/dev/null; }
make_app() { local A=$1 D="$B/$1.app"; rm -rf "$D"; mkdir -p "$D" "$B/$A.tmp"
  (cd "$B/$A.tmp" && xcrun swiftc "${FLAGS[@]}" -j 4 -module-name "$A" -emit-executable -o "$D/$A" $(cd ../.. && swift_in "$PWD/Kit" "$PWD/Apps/$A" "$PWD/Shared/$A")) > "$SAID/$A" 2>&1 || { touch "$SAID/$A.bad"; return; }
  find Kit "Apps/$A" "Shared/$A" -type f ! -name '*.swift' ! -name app.json ! -path '*.xcassets/*' -exec cp {} "$D/" \; 2>/dev/null
  if [ -d "Widgets/$A" ]; then local W="$D/PlugIns/${A}Widgets.appex"; mkdir -p "$W"; (cd "$B/$A.tmp" && xcrun swiftc "${FLAGS[@]}" -j 4 -application-extension -module-name "${A}Widgets" -emit-executable -Xlinker -e -Xlinker _NSExtensionMain -o "$W/${A}Widgets" $(cd ../.. && swift_in "$PWD/Kit" "$PWD/Shared/$A" "$PWD/Widgets/$A")) >> "$SAID/$A" 2>&1 || { touch "$SAID/$A.bad"; return; }; fi
  python3 - "$A" "$D" <<'P'
import json,plistlib,sys,os
a,d=sys.argv[1:];j=json.load(open(f'Apps/{a}/app.json')) if os.path.exists(f'Apps/{a}/app.json') else {}
base=lambda n,i:dict(CFBundleExecutable=n,CFBundleIdentifier=i,CFBundleName=n,CFBundleDisplayName=j.get('name',a),CFBundleShortVersionString='1.0',CFBundleVersion='1',CFBundleInfoDictionaryVersion='6.0',CFBundleDevelopmentRegion='en',MinimumOSVersion='26.0',CFBundleSupportedPlatforms=['iPhoneSimulator'],DTPlatformName='iphonesimulator',UIDeviceFamily=[1,2])
i='com.example.onpurpose.'+a.lower();p=base(a,i);p.update(CFBundlePackageType='APPL',LSRequiresIPhoneOS=True,UILaunchScreen={},UIApplicationSceneManifest=dict(UIApplicationSupportsMultipleScenes=False,UISceneConfigurations={}),UISupportedInterfaceOrientations=['UIInterfaceOrientationPortrait']);p.update(j.get('plist',{}))
for k,v in j.get('info',{}).items():
    if k.startswith('INFOPLIST_KEY_'): p[k[14:]]=True if v=='YES' else False if v=='NO' else v
plistlib.dump(p,open(d+'/Info.plist','wb'));w=f'{d}/PlugIns/{a}Widgets.appex'
if os.path.isdir(w): p=base(a+'Widgets',i+'.widgets');p.update(CFBundlePackageType='XPC!',NSExtension=dict(NSExtensionPointIdentifier='com.apple.widgetkit-extension'));plistlib.dump(p,open(w+'/Info.plist','wb'))
P
  [ ! -d "$D/PlugIns" ] || codesign -s - --force "$D"/PlugIns/*.appex >/dev/null 2>&1; codesign -s - --force "$D" >/dev/null 2>&1; }
# A symbol name that does not exist leaves an empty place and no error, so every name is looked up
grep -rhoE '(systemImage|systemName|systemImageName|symbol|icon): "[a-z0-9.]+"' Apps Shared Widgets --include='*.swift' 2>/dev/null | sed 's/.*"\(.*\)"/\1/' | sort -u > "$SAID/.names"; printf 'import AppKit\nwhile let n = readLine() { if NSImage(systemSymbolName: n, accessibilityDescription: nil) == nil { print("NO SYMBOL error: \\(n)") } }\n' > "$SAID/look.swift"
SDKROOT=$(xcrun -sdk macosx --show-sdk-path) xcrun swiftc -o "$SAID/look" "$SAID/look.swift" 2>/dev/null && "$SAID/look" < "$SAID/.names" &
APPS=$(for X in $UNITS; do echo "${X%%:*}"; done | sort -u)
for A in $APPS; do while [ "$(jobs -rp | wc -l)" -ge 2 ]; do sleep 0.3; done; make_app "$A" & done; wait
for A in $APPS; do echo "$A: $([ -e "$SAID/$A.bad" ] && echo WRONG || echo right)"; grep -hE '(error|warning):' "$SAID/$A" | sed "s#$PWD/##" | sort -u | head -80; [ -e "$SAID/$A.bad" ] && { BAD=1; tail -3 "$SAID/$A" | cut -c1-300; }; done
# The watch app of an app, on a simulated watch where the Mac has one
for A in $APPS; do [ -d "Watch/$A" ] || continue; W="$B/${A}Watch.app"; WS=$(SDKROOT= xcrun -sdk watchsimulator --show-sdk-path 2>/dev/null); [ -n "$WS" ] || { echo "no watch here"; continue; }; rm -rf "$W"; mkdir -p "$W"; WF=("${FLAGS[@]}"); WF[1]="$WS"; for i in "${!WF[@]}"; do [[ ${WF[$i]} == *-ios26* ]] && WF[$i]="$(uname -m)-apple-watchos26.0-simulator"; done
  SDKROOT="$WS" xcrun swiftc "${WF[@]}" -module-name "${A}Watch" -emit-executable -o "$W/${A}Watch" $(swift_in Kit "Shared/$A" "Watch/$A") > "$SAID/w" 2>&1 && echo "${A}Watch: right" || { echo "${A}Watch: WRONG"; BAD=1; }; grep -hE '(error|warning):' "$SAID/w" | sort -u | head -30
  python3 -c "
import plistlib;n='${A}Watch';plistlib.dump(dict(CFBundleExecutable=n,CFBundleIdentifier='com.example.onpurpose.'+n.lower(),CFBundleName=n,CFBundleDisplayName='$A',CFBundleShortVersionString='1.0',CFBundleVersion='1',CFBundleInfoDictionaryVersion='6.0',CFBundlePackageType='APPL',MinimumOSVersion='26.0',CFBundleSupportedPlatforms=['WatchSimulator'],DTPlatformName='watchsimulator',UIDeviceFamily=[4],WKApplication=True,WKWatchOnly=True),open('$W/Info.plist','wb'))"; codesign -s - --force "$W" >/dev/null 2>&1; done
echo "compiled in $((SECONDS-T)) s"; [ "$READ_ONLY" = 1 ] && exit $BAD
DEV=$(xcrun simctl list devices available -j | python3 -c "
import json,sys
d=json.load(sys.stdin)['devices'];r=[(k,x) for k,v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone')]
r.sort(key=lambda t:([int(n) for n in t[0].split('iOS-')[1].split('-')],t[1]['name'].endswith('Pro'),t[1]['name']));print(r[-1][1]['udid'],r[-1][1]['name'],r[-1][0].split('.')[-1])"); echo "On: $DEV"; U=${DEV%% *}
xcrun simctl boot "$U"; xcrun simctl bootstatus "$U" >/dev/null; echo "phone ready in $((SECONDS-T)) s"; xcrun simctl status_bar "$U" override --time 9:41 --batteryState charged --batteryLevel 100 --cellularBars 4 --wifiBars 3
# Waits until the screen has stopped changing much and is not empty
look() { local a=0 b; sleep 3; for _ in 1 2 3 4 5 6 7 8 9 10 11 12; do xcrun simctl io "$U" screenshot --type=png "$1" </dev/null >/dev/null 2>&1; b=$(stat -f %z "$1" 2>/dev/null || echo 0); [ "$b" -gt 90000 ] && [ $((b*100)) -gt $((a*95)) ] && [ $((b*100)) -lt $((a*105)) ] && break; a=$b; sleep 1.5; done; [ "$b" -gt 90000 ] || { echo "PALE $(basename "$1") $b"; return 1; }; }
# Is this picture the same as an earlier one of this app? A slow machine shows the first screen a while longer, and that stands still too
twin() { sips -z 104 48 -s format bmp "$1" --out "$SAID/$2.bmp" >/dev/null 2>&1; python3 - "$SAID/$2.bmp" "$SAID/${2%%-*}"-*.bmp <<'PY'
import sys,os
def px(f):
    b=open(f,'rb').read(); a=b[int.from_bytes(b[10:14],'little'):]; k=len(a)//4 # without the top quarter, where bars are still changing
    return a[k:] if int.from_bytes(b[22:26],'little',signed=True)<0 else a[:-k], int.from_bytes(b[28:30],'little')//8
a,n=px(sys.argv[1])
for f in sys.argv[2:]:
    if f==sys.argv[1]: continue
    b,_=px(f)
    if len(a)==len(b) and sum(abs(i-j) for i,j in zip(a,b))/len(a)*n/3<0.6: print(os.path.basename(f)[:-4]); sys.exit(0)
sys.exit(1)
PY
}
for X in $UNITS; do A=${X%%:*}; PART=1/1; [[ $X == *:* ]] && PART=${X#*:}; [ -e "$SAID/$A.bad" ] && continue; ID=$(defaults read "$B/$A.app/Info" CFBundleIdentifier); xcrun simctl install "$U" "$B/$A.app" || { echo "NOT INSTALLED $A"; BAD=1; continue; }
  NOW=$(python3 -c "import json;print(json.load(open('Apps/$A/app.json')).get('now','2026-12-28T09:41:00Z'))"); xcrun simctl status_bar "$U" override --time "$(echo "${NOW:11:5}" | sed 's/^0//')"
  xcrun simctl launch "$U" "$ID" </dev/null >/dev/null; sleep 8 # the first start of an app is slow, and the first picture would show the home screen
  python3 -c "
import json
s=json.load(open('Apps/$A/app.json')).get('shots',['start']);i,n=map(int,'$PART'.split('/'));print('\n'.join(s[len(s)*(i-1)//n:len(s)*i//n]))" | while read -r S; do # id[:dark][:big][:away], away: another app is opened on top, to see the Dynamic Island
    N="$A-$(echo "$S" | tr ':' '-')"; L=$([[ $S == *:dark* ]] && echo dark || echo light); Z=$([[ $S == *:big* ]] && echo accessibility-large || echo large); [ "$L" = "$OL" ] || xcrun simctl ui "$U" appearance $L </dev/null; [ "$Z" = "$OZ" ] || xcrun simctl ui "$U" content_size $Z </dev/null; OL=$L; OZ=$Z
    xcrun simctl launch --terminate-running-process "$U" "$ID" -screen "${S%%:*}" -now "$NOW" </dev/null >/dev/null; [[ $S != *:away* ]] || { sleep 5; xcrun simctl launch "$U" com.apple.Preferences </dev/null >/dev/null; }
    # An empty picture is mostly a slow start, so it is taken once more; still empty is a fault to look at
    look "$OUT/$N.png" || { [[ $S == *:away* ]] || { xcrun simctl launch --terminate-running-process "$U" "$ID" -screen "${S%%:*}" -now "$NOW" </dev/null >/dev/null; sleep 4; look "$OUT/$N.png"; }; }
    if [[ $S != *:away* ]] && twin "$OUT/$N.png" "$N" >/dev/null; then xcrun simctl launch --terminate-running-process "$U" "$ID" -screen "${S%%:*}" -now "$NOW" </dev/null >/dev/null; sleep 8; look "$OUT/$N.png"; M=$(twin "$OUT/$N.png" "$N") && echo "SAME $N as $M"; fi
    sips -Z 1400 -s format jpeg -s formatOptions 82 "$OUT/$N.png" --out "$OUT/$N.jpg" >/dev/null; rm -f "$OUT/$N.png"; pgrep -f "$A.app/$A" >/dev/null && echo "seen $N at $((SECONDS-T))" || echo "CRASHED $N"; done
  xcrun simctl uninstall "$U" "$ID" </dev/null; done # or its live activity stays on the next app's pictures
 for X in $UNITS; do A=${X%%:*}; [ -d "$B/${A}Watch.app" ] && [[ $X != *:* || $X == *:1/* ]] || continue; xcrun simctl shutdown "$U"
  WU=$(xcrun simctl list devices available -j | python3 -c "
import json,sys
d=json.load(sys.stdin)['devices'];r=[x['udid'] for k,v in d.items() if 'watchOS-26' in k for x in v if '46mm' in x['name'] or 'Ultra' in x['name']];print(r[0] if r else '')"); [ -n "$WU" ] || { echo "no simulated watch here"; continue; }
  xcrun simctl boot "$WU"; xcrun simctl bootstatus "$WU" >/dev/null; xcrun simctl install "$WU" "$B/${A}Watch.app"; for S in now later kept; do xcrun simctl terminate "$WU" "com.example.onpurpose.$(echo "$A" | tr 'A-Z' 'a-z')watch" 2>/dev/null; xcrun simctl launch "$WU" "com.example.onpurpose.$(echo "$A" | tr 'A-Z' 'a-z')watch" -screen $S -now 2026-12-28T09:41:00Z >/dev/null; sleep 6; xcrun simctl io "$WU" screenshot --type=jpeg "$OUT/$A-I7w-$S.jpg" >/dev/null 2>&1 && echo "seen watch $S"; done; done; echo "all in $((SECONDS-T)) s"; exit $BAD
