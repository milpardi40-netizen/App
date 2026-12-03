#!/usr/bin/env bash
# Build the iOS app on any Mac (or macOS CI runner).
#
#   ./scripts/build-ios.sh five              # seven-language, no login  → com.devicecontrol.milofive
#   ./scripts/build-ios.sh english           # English only              → com.devicecontrol.miloenglish
#   ./scripts/build-ios.sh login             # with e-mail login         → com.devicecontrol.milomultilang
#   TEAM=ABCDE12345 ./scripts/build-ios.sh five   # signed with your Apple team
#
# Without TEAM the archive is unsigned and an IPA is produced (Payload/…, no provisioning profile):
# that file installs after Sideloadly/AltStore or Xcode re-signs it. With TEAM the archive is signed
# and iOS installs it directly on devices registered in that team.
set -euo pipefail
cd "$(dirname "$0")/.."

flavour="${1:-five}"
case "$flavour" in
  five)    export EXPO_PUBLIC_LEARNER_FIVE_NOLOGIN=true ;;
  english) export EXPO_PUBLIC_LEARNER_ENGLISH_NOLOGIN=true ;;
  login)   export EXPO_PUBLIC_LEARNER_LOGIN=true ;;
  *) echo "usage: $0 [five|english|login]" >&2; exit 2 ;;
esac

: "${MILO_VERSION_CODE:=$(git rev-list --count HEAD)}"
export MILO_VERSION_CODE
echo "flavour=$flavour build=$MILO_VERSION_CODE"

npm ci --no-audit --no-fund
npx expo prebuild --platform ios --no-install --clean
( cd ios && pod install )

workspace=$(ls -d ios/*.xcworkspace | head -1)
scheme=$(xcodebuild -workspace "$workspace" -list -json | /usr/bin/python3 -c 'import json,sys; print(json.load(sys.stdin)["workspace"]["schemes"][0])')
out="$PWD/build-ios"
rm -rf "$out"

if [ -n "${TEAM:-}" ]; then
  echo "signing with team $TEAM"
  xcodebuild -workspace "$workspace" -scheme "$scheme" -configuration Release -sdk iphoneos \
    -destination 'generic/platform=iOS' -archivePath "$out/Milo.xcarchive" \
    DEVELOPMENT_TEAM="$TEAM" CODE_SIGN_STYLE=Automatic -allowProvisioningUpdates archive
  xcodebuild -exportArchive -archivePath "$out/Milo.xcarchive" -exportPath "$out/ipa" \
    -exportOptionsPlist <(printf '<?xml version="1.0"?><plist version="1.0"><dict><key>method</key><string>development</string><key>teamID</key><string>%s</string><key>signingStyle</key><string>automatic</string><key>stripSwiftSymbols</key><true/></dict></plist>' "$TEAM") \
    -allowProvisioningUpdates
  ipa=$(ls "$out"/ipa/*.ipa | head -1)
  cp "$ipa" "./MiloLang-ios-${MILO_VERSION_CODE}-${TEAM}.ipa"
else
  echo "unsigned archive (re-sign with Sideloadly/AltStore or Xcode to install)"
  xcodebuild -workspace "$workspace" -scheme "$scheme" -configuration Release -sdk iphoneos \
    -destination 'generic/platform=iOS' -derivedDataPath "$out/derived" \
    CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO CODE_SIGN_IDENTITY="" CODE_SIGN_ENTITLEMENTS="" \
    DEVELOPMENT_TEAM="" ONLY_ACTIVE_ARCH=NO build
  roots="$out/derived ios/build $HOME/Library/Developer/Xcode/DerivedData"
  app=$(find $roots -maxdepth 9 -name '*.app' -path '*Release-iphoneos*' -print -quit 2>/dev/null || true)
  [ -n "$app" ] || app=$(find $roots -maxdepth 9 -name '*.app' -print -quit 2>/dev/null || true)
  [ -n "$app" ] || { echo "no .app produced; looked in: $roots" >&2; exit 1; }
  mkdir -p "$out/Payload" && cp -R "$app" "$out/Payload/"
  ( cd "$out" && zip -qry "./MiloLang-ios-${MILO_VERSION_CODE}-unsigned.ipa" Payload )
  cp "$out/MiloLang-ios-${MILO_VERSION_CODE}-unsigned.ipa" .
fi

target=$(ls -1 ./MiloLang-ios-*.ipa | tail -1)
shasum -a 256 "$target" | awk '{print $1}' > "$target.sha256"
ls -lh "$target" "$target.sha256"
echo "done: $target"
