#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
mode="${1:-}"
if [[ $# -gt 1 || ( -n "$mode" && "$mode" != --mac-only && "$mode" != --web-only ) ]]; then
  echo "Usage: $0 [--mac-only | --web-only]" >&2
  exit 2
fi
mkdir -p .build
if [[ "$mode" != --web-only ]]; then
  for name in StoreTests Integration; do
    swiftc -parse-as-library -module-cache-path "$PWD/.build/cache" macOS/Store.swift "tests/$name.swift" -o ".build/$name"
  done
  .build/StoreTests
  app="$PWD/dist/TimeLog.app"
  codesign --verify --strict --all-architectures --verbose "$app"
  architectures=(arm64 x86_64)
  if [[ "$mode" == --mac-only ]]; then architectures=("$(uname -m)"); fi
  for arch in "${architectures[@]}"; do
    lipo "$app/Contents/MacOS/TimeLog" -verify_arch "$arch"
  done
  cmp macOS/Info.plist "$app/Contents/Info.plist"
  .build/Integration "$app"
  cmp LICENSE "$app/Contents/Resources/LICENSE.txt"
  for source in app.js storage.js i18n.js style.css tempo.svg; do cmp "src/$source" "$app/Contents/Resources/ui/$source"; done
fi
if [[ "$mode" == --mac-only ]]; then exit 0; fi

stage=$(mktemp -d "$PWD/.build/verify.XXXXXX")
trap 'rm -rf "$stage"' EXIT
node --test tests/app.test.cjs
ditto -x -k dist/TimeLog-Web.zip "$stage"
cmp LICENSE "$stage/TimeLog-Web/LICENSE.txt"
for doc in README.txt LEGGIMI.txt; do cmp "web/$doc" "$stage/TimeLog-Web/$doc"; done
for html in dist/TimeLog.html "$stage/TimeLog-Web/index.html"; do
  grep -q 'MIT License' "$html"
  TIMELOG_HTML="$html" node --test tests/app.test.cjs
done
node --check "$stage/TimeLog-Web/sw.js"
node --check web/register.js
node - "$stage/TimeLog-Web" <<'JS'
const fs = require('node:fs');
const assert = require('node:assert/strict');
process.chdir(process.argv[2]);
const manifest = JSON.parse(fs.readFileSync('manifest.webmanifest','utf8'));
const sw = fs.readFileSync('sw.js','utf8');
assert(!sw.includes('BUILD_ID'));
for (const path of [manifest.start_url,...manifest.icons.map(icon=>'./'+icon.src),...Array.from(sw.matchAll(/'(\.\/[^']+)'/g),m=>m[1])]) {
  assert(fs.existsSync(path),path);
}
console.log('Web package OK: offline assets and manifest');
JS
