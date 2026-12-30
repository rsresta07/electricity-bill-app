#!/usr/bin/env bash
# Builds the app you install on an Android phone: dist/electricity.apk
# Needs a JDK 17 and the Android SDK; set JAVA_HOME and ANDROID_HOME when yours are elsewhere.
set -euo pipefail
cd "$(dirname "$0")/.."
export JAVA_HOME="${JAVA_HOME:-$HOME/Android/jdk-17}"
export ANDROID_HOME="${ANDROID_HOME:-$HOME/Android/Sdk}"

# Phones install a new APK over the old one, and keep the data, only when both are signed with the same key.
# So a build without that key stops here, before anyone gets an APK that can't update the app they have.
# This is the key's public fingerprint, not a secret. Paste it here once, after "npm run signing-key". "TEST_KEY=1" builds with the public test key instead.
release_key="BB:72:50:CD:1E:C5:7B:8D:F0:E9:08:93:83:F5:7F:66:9C:61:97:87:79:A7:C3:20:4D:85:D7:F4:55:8E:A0:79"
keys="${SIGNING_DIR:-$HOME/.electricity-bill-signing}"
if [ -z "${TEST_KEY:-}" ]; then
  if [ ! -e "$keys/release.jks" ]; then
    echo "No signing key in $keys. First time ever: npm run signing-key. Otherwise put your saved copy of that folder back; a new key can't update the app people have." >&2
    exit 1
  fi
  found="$("$JAVA_HOME/bin/keytool" -list -v -keystore "$keys/release.jks" -storepass:file "$keys/password.txt" 2>/dev/null | sed -n 's/^.*SHA256: //p' | head -1 || true)"
  if [ -z "$release_key" ] && [ -n "$found" ]; then
    echo "Set release_key in scripts/build-apk.sh to this fingerprint, then build again: $found" >&2
    exit 1
  fi
  if [ -z "$found" ] || [ "$found" != "$release_key" ]; then
    echo "The key in $keys is not the one Electricity Tracker is signed with, or it can't be read. Phones would refuse the update." >&2
    exit 1
  fi
fi

# android/ is made from app.json and the packages. It is not kept in git and never edited by hand.
# prebuild also rewrites the "android" and "ios" scripts in package.json, so that file is put back.
kept="$(mktemp)"
cp package.json "$kept"
trap 'cp "$kept" package.json; rm -f "$kept"' EXIT
CI=1 npx expo prebuild --platform android --no-install
cp "$kept" package.json
# Gradle, Kotlin and the C++ compiler take every core they see, which freezes the computer.
# Show them half, at low priority. "BUILD_CORES=8" gives them more.
cores="${BUILD_CORES:-$(( ($(getconf _NPROCESSORS_ONLN) + 1) / 2 ))}"
limit=(nice -n 10)
if command -v taskset >/dev/null; then limit+=(taskset -c "0-$((cores - 1))"); fi
# Only the kind of processor phones have; "ARCH=x86_64" is for an emulator.
# The app shows no GIF or WebP pictures, so their decoders stay out, and so do resources nothing uses.
smaller=(-Pexpo.gif.enabled=false -Pexpo.webp.enabled=false -Pandroid.enableShrinkResourcesInReleaseBuilds=true)
(cd android && "${limit[@]}" ./gradlew --no-daemon assembleRelease -PreactNativeArchitectures="${ARCH:-arm64-v8a}" "${smaller[@]}")
mkdir -p dist
built=android/app/build/outputs/apk/release/app-release.apk
apk=dist/electricity.apk
if [ -z "${TEST_KEY:-}" ]; then
  tools="$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1)"
  "$tools/apksigner" sign --ks "$keys/release.jks" --ks-pass "file:$keys/password.txt" --out "$apk" "$built"
  rm -f "$apk.idsig"
  echo "Signed with your own key: installs over the Electricity Tracker people already have."
else
  cp "$built" "$apk"
  echo "Signed with the public test key: for trying things out. It can't update the real app."
fi
echo "Ready: $PWD/dist/electricity.apk"
