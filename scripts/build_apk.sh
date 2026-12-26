#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
APP_DIR="$ROOT_DIR/android"
BUILD_DIR="$ROOT_DIR/build"
JARS_DIR="$ROOT_DIR/native_libs/ready/jars"
NATIVE_DIR="$ROOT_DIR/native_libs/ready"

ANDROID_JAR="${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}"
DX_JAR="${DX_JAR:-/usr/share/java/com.android.dx.jar}"
APKSIGNER_JAR="${APKSIGNER_JAR:-/usr/share/java/apksigner.jar}"

KEYSTORE_PATH="${KEYSTORE_PATH:-$BUILD_DIR/debug-release.jks}"
KEYSTORE_PASS="${KEYSTORE_PASS:-android123}"
KEY_ALIAS="${KEY_ALIAS:-cantonese}"
KEY_PASS="${KEY_PASS:-android123}"
OUT_APK="$BUILD_DIR/白话助手.apk"

if [ ! -f "$JARS_DIR/ort.jar" ] || [ ! -f "$NATIVE_DIR/lib/arm64-v8a/libonnxruntime.so" ]; then
  echo "[0/6] Native ARM64 dependencies missing; running scripts/fetch_deps.mjs..."
  node "$ROOT_DIR/scripts/fetch_deps.mjs"
fi

rm -rf "$BUILD_DIR"
mkdir -p "$BUILD_DIR/gen" "$BUILD_DIR/obj" "$BUILD_DIR/dex"

echo "[1/6] Generating R.java with aapt..."
aapt package -f -m \
  -J "$BUILD_DIR/gen" \
  -M "$APP_DIR/AndroidManifest.xml" \
  -S "$APP_DIR/res" \
  -I "$ANDROID_JAR"

echo "[2/6] Compiling Java sources + ARM64 native AI runtimes..."
javac -source 1.8 -target 1.8 -encoding UTF-8 \
  -classpath "$ANDROID_JAR:$JARS_DIR/ort.jar:$JARS_DIR/sherpa.jar:$JARS_DIR/ort_genai.jar:$JARS_DIR/kotlin-stdlib-clean.jar" \
  -d "$BUILD_DIR/obj" \
  "$BUILD_DIR/gen/top/cantonese/helper/R.java" \
  "$APP_DIR/src/top/cantonese/helper/"*.java

echo "[3/6] Dexing bytecode (minSdk 26)..."
java -Xmx1024m -jar "$DX_JAR" --dex --min-sdk-version=26 --output="$BUILD_DIR/dex/classes.dex" \
  "$BUILD_DIR/obj" \
  "$JARS_DIR/ort.jar" \
  "$JARS_DIR/sherpa.jar" \
  "$JARS_DIR/ort_genai.jar" \
  "$JARS_DIR/kotlin-stdlib-clean.jar"

echo "[4/6] Packaging APK + arm64-v8a native libraries..."
aapt package -f \
  -M "$APP_DIR/AndroidManifest.xml" \
  -S "$APP_DIR/res" \
  -A "$APP_DIR/assets" \
  -I "$ANDROID_JAR" \
  -F "$BUILD_DIR/app.unsigned.apk"

(cd "$BUILD_DIR/dex" && aapt add "$BUILD_DIR/app.unsigned.apk" classes.dex)
(cd "$NATIVE_DIR" && aapt add "$BUILD_DIR/app.unsigned.apk" \
  lib/arm64-v8a/libonnxruntime.so \
  lib/arm64-v8a/libonnxruntime4j_jni.so \
  lib/arm64-v8a/libsherpa-onnx-jni.so \
  lib/arm64-v8a/libonnxruntime-genai.so \
  lib/arm64-v8a/libonnxruntime-genai-jni.so)

echo "[5/6] Zipaligning..."
zipalign -f -p 4 "$BUILD_DIR/app.unsigned.apk" "$BUILD_DIR/app.aligned.apk"

if [ ! -f "$KEYSTORE_PATH" ]; then
  echo "[5.5/6] Generating local signing keystore at $KEYSTORE_PATH..."
  keytool -genkeypair -v \
    -keystore "$KEYSTORE_PATH" \
    -storepass "$KEYSTORE_PASS" \
    -keypass "$KEY_PASS" \
    -alias "$KEY_ALIAS" \
    -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=BaihuaTranslator, OU=OpenSource, O=Community, L=HK, ST=HK, C=CN"
fi

echo "[6/6] Signing APK (v1 + v2 + v3)..."
if command -v apksigner >/dev/null 2>&1; then
  apksigner sign --ks "$KEYSTORE_PATH" --ks-key-alias "$KEY_ALIAS" \
    --ks-pass "pass:$KEYSTORE_PASS" --key-pass "pass:$KEY_PASS" \
    --v1-signing-enabled true --v2-signing-enabled true --v3-signing-enabled true \
    --out "$OUT_APK" "$BUILD_DIR/app.aligned.apk"
  apksigner verify --verbose "$OUT_APK"
else
  java -jar "$APKSIGNER_JAR" sign --ks "$KEYSTORE_PATH" --ks-key-alias "$KEY_ALIAS" \
    --ks-pass "pass:$KEYSTORE_PASS" --key-pass "pass:$KEY_PASS" \
    --v1-signing-enabled true --v2-signing-enabled true --v3-signing-enabled true \
    --out "$OUT_APK" "$BUILD_DIR/app.aligned.apk"
  java -jar "$APKSIGNER_JAR" verify --verbose "$OUT_APK"
fi

ls -lh "$OUT_APK"
echo "BUILD DONE!"
