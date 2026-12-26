#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
mode="${1:-}"
if [[ $# -gt 1 || ( -n "$mode" && "$mode" != --mac-only && "$mode" != --web-only ) ]]; then
  echo "Usage: $0 [--mac-only | --web-only]" >&2
  exit 2
fi
mkdir -p .build dist
cache="$PWD/.build/cache"
stage=$(mktemp -d "$PWD/.build/package.XXXXXX")
trap 'rm -rf "$stage"' EXIT
swiftc -module-cache-path "$cache" macOS/Icon.swift -o .build/MakeIcons
.build/MakeIcons "$stage"
if [[ "$mode" != --mac-only ]]; then
  python3 scripts/pack_web.py "$stage"
  mv "$stage/TimeLog-Web.zip" "$stage/TimeLog.html" dist/
fi
if [[ "$mode" == --web-only ]]; then exit 0; fi

app="$stage/TimeLog.app"
resources="$app/Contents/Resources"
mkdir -p "$resources/ui" "$app/Contents/MacOS"
cp "$stage/TimeLog.icns" "$resources/"
cp LICENSE "$resources/LICENSE.txt"
cp macOS/Info.plist "$app/Contents/"
plutil -lint "$app/Contents/Info.plist"
cp src/{style.css,tempo.svg,app.js,storage.js,i18n.js} "$resources/ui/"
sed "s/<html lang=\"it\">/<html lang=\"it\" data-desktop>/;s/default-src 'self'; style-src 'self'/default-src 'none'; script-src file:; img-src file:; style-src file:/" src/index.html > "$resources/ui/index.html"
compile_app() {
  swiftc -O -module-cache-path "$cache" -target "$1-apple-macos13.0" macOS/Store.swift macOS/main.swift -o "$2"
}
binary="$app/Contents/MacOS/TimeLog"
if [[ "$mode" == --mac-only ]]; then
  # A local build only needs the toolchain for the current Mac.
  compile_app "$(uname -m)" "$binary"
else
  compile_app arm64 "$stage/TimeLog-arm64"
  compile_app x86_64 "$stage/TimeLog-x86_64"
  lipo -create "$stage/TimeLog-arm64" "$stage/TimeLog-x86_64" -output "$binary"
fi
# Sign and verify this local build. Only the web packages are published.
codesign --force --sign - --timestamp=none "$app"
codesign --verify --strict --all-architectures "$app"
if [[ -d dist/TimeLog.app ]]; then mv dist/TimeLog.app "$stage/old.app"; fi
mv "$app" dist/
echo "Pronto: $PWD/dist/TimeLog.app"
