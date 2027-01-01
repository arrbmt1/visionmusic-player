#!/usr/bin/env bash
# Gera o APK final do VisionMusic (Capacitor) a partir de ./app e copia para Downloads.
set -euo pipefail
export JAVA_HOME="$HOME/.local/opt/android/jdk17"
export ANDROID_HOME="$HOME/.local/opt/android/sdk"
export ANDROID_SDK_ROOT="$ANDROID_HOME"
export PATH="$JAVA_HOME/bin:$ANDROID_HOME/platform-tools:$PATH"

P="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$P"

echo "== cap sync android (copia app/ final para o projeto Android) =="
npx cap sync android

echo "== gradle assembleDebug =="
cd android
./gradlew :app:assembleDebug --no-daemon

APK="$P/android/app/build/outputs/apk/debug/app-debug.apk"
DEST="$HOME/Downloads/VisionMusic-Celular.apk"
cp "$APK" "$DEST"
echo
echo "APK final gerado:"
echo "  $DEST"
ls -lh "$DEST"
