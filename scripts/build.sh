#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p .build dist
cache="$PWD/.build/cache"
stage=$(mktemp -d "$PWD/.build/package.XXXXXX")
trap 'rm -rf "$stage"' EXIT
app="$stage/TimeLog.app"
resources="$app/Contents/Resources"
mkdir -p "$resources/ui" "$app/Contents/MacOS"
swiftc -module-cache-path "$cache" macOS/Icon.swift -o .build/MakeIcons
.build/MakeIcons "$stage"
python3 scripts/pack_web.py "$stage"
mv "$stage/TimeLog-Web.zip" "$stage/TimeLog.html" dist/
if [[ "${1:-}" == "--web-only" ]]; then exit 0; fi
cp "$stage/TimeLog.icns" "$resources/"
cp LICENSE "$resources/LICENSE.txt"
cp macOS/Info.plist "$app/Contents/"
plutil -lint "$app/Contents/Info.plist"
cp src/{style.css,tempo.svg,app.js,storage.js,i18n.js} "$resources/ui/"
sed "s/<html lang=\"it\">/<html lang=\"it\" data-desktop>/;s/default-src 'self'; style-src 'self'/default-src 'none'; script-src file:; img-src file:; style-src file:/" src/index.html > "$resources/ui/index.html"
for arch in arm64 x86_64; do
  swiftc -O -module-cache-path "$cache" -target "$arch-apple-macos13.0" macOS/Store.swift macOS/main.swift -o "$stage/TimeLog-$arch"
done
lipo -create "$stage/TimeLog-arm64" "$stage/TimeLog-x86_64" -output "$app/Contents/MacOS/TimeLog"
codesign --force --sign - --timestamp=none "$app"
codesign --verify --strict --all-architectures "$app"
ditto -c -k --norsrc --keepParent "$app" "$stage/TimeLog-macOS.zip"
if [[ -d dist/TimeLog.app ]]; then mv dist/TimeLog.app "$stage/old.app"; fi
mv "$app" dist/
mv "$stage/TimeLog-macOS.zip" dist/
echo "Pronto: $PWD/dist/TimeLog.app"
