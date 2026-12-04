#!/usr/bin/env bash
# Builds the Budgetree HR employee APK with plain Android SDK tools (no Gradle needed).
# Requires: aapt, dalvik-exchange (dx), zipalign, apksigner, JDK, android.jar (API 23+).
set -euo pipefail
cd "$(dirname "$0")"
ANDROID_JAR="${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}"
WEB_OUT="${WEB_OUT:-../out}"
OUT=build; rm -rf "$OUT"; mkdir -p "$OUT"/{gen,obj,apk/assets/www}

echo "1/6 Copying web app"
cp -r "$WEB_OUT"/. "$OUT/apk/assets/www/"

echo "2/6 Generating R.java"
aapt package -f -m -J "$OUT/gen" -M AndroidManifest.xml -S res -I "$ANDROID_JAR"

echo "3/6 Compiling Java"
javac -nowarn -source 8 -target 8 -bootclasspath "$ANDROID_JAR" -classpath "$ANDROID_JAR" -d "$OUT/obj" $(find src "$OUT/gen" -name '*.java') 2>&1 | grep -v "warning" || true

echo "4/6 Converting to DEX"
dalvik-exchange --dex --output="$OUT/apk/classes.dex" "$OUT/obj"

echo "5/6 Packaging"
aapt package -f -M AndroidManifest.xml -S res -I "$ANDROID_JAR" -F "$OUT/unsigned.apk"
(cd "$OUT/apk" && zip -qr ../unsigned.apk classes.dex assets)
zipalign -f -p 4 "$OUT/unsigned.apk" "$OUT/aligned.apk"

echo "6/6 Signing"
KS="${KEYSTORE:-release.keystore}"
if [ ! -f "$KS" ]; then
  keytool -genkeypair -keystore "$KS" -alias budgetree -keyalg RSA -keysize 2048 -validity 10000 \
    -storepass "${KS_PASS:-budgetree123}" -keypass "${KS_PASS:-budgetree123}" \
    -dname "CN=Budgetree Technology Pvt Ltd, O=Budgetree, L=Greater Noida, C=IN" >/dev/null 2>&1
fi
apksigner sign --ks "$KS" --ks-key-alias budgetree --ks-pass "pass:${KS_PASS:-budgetree123}" --key-pass "pass:${KS_PASS:-budgetree123}" --out "$OUT/Budgetree-HR.apk" "$OUT/aligned.apk"
apksigner verify "$OUT/Budgetree-HR.apk" && echo "APK ready: $OUT/Budgetree-HR.apk ($(du -h "$OUT/Budgetree-HR.apk" | cut -f1))"
