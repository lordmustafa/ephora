#!/usr/bin/env bash
set -euo pipefail

RELEASE_URL="https://github.com/lordmustafa/ephora/releases/latest/download/Ephora-macOS.zip"
TMP_DIR="$(mktemp -d)"
cleanup() { rm -rf "$TMP_DIR"; }
trap cleanup EXIT

echo "==> Downloading Ephora Desktop for macOS..."
curl -fL "$RELEASE_URL" -o "$TMP_DIR/Ephora-macOS.zip"

echo "==> Extracting Ephora.app..."
ditto -x -k "$TMP_DIR/Ephora-macOS.zip" "$TMP_DIR"

TARGET_DIR="/Applications"
if [ ! -w "$TARGET_DIR" ]; then
  TARGET_DIR="$HOME/Applications"
  mkdir -p "$TARGET_DIR"
fi

rm -rf "$TARGET_DIR/Ephora.app"
mv "$TMP_DIR/Ephora.app" "$TARGET_DIR/Ephora.app"
xattr -cr "$TARGET_DIR/Ephora.app" 2>/dev/null || true

echo "==> Installed Ephora to $TARGET_DIR/Ephora.app"
open "$TARGET_DIR/Ephora.app"
