#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p .build
stage=$(mktemp -d "$PWD/.build/verify.XXXXXX")
trap 'rm -rf "$stage"' EXIT
node --test tests/app.test.cjs
ditto -x -k dist/TimeLog-Web.zip "$stage"
cmp LICENSE "$stage/TimeLog-Web/LICENSE.txt"
for doc in README.txt LEGGIMI.txt; do cmp "web/$doc" "$stage/TimeLog-Web/$doc"; done
if [[ "${1:-}" != "--web-only" ]]; then
  for name in StoreTests Integration; do
    swiftc -parse-as-library -module-cache-path "$PWD/.build/cache" macOS/Store.swift "tests/$name.swift" -o ".build/$name"
  done
  .build/StoreTests
  ditto -x -k dist/TimeLog-macOS.zip "$stage"
  app="$stage/TimeLog.app"
  codesign --verify --strict --all-architectures --verbose "$app"
  lipo "$app/Contents/MacOS/TimeLog" -verify_arch x86_64 arm64
  .build/Integration "$app"
  cmp LICENSE "$app/Contents/Resources/LICENSE.txt"
  for source in app.js storage.js i18n.js style.css tempo.svg; do cmp "src/$source" "$app/Contents/Resources/ui/$source"; done
fi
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
