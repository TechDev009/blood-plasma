#!/bin/sh
# Builds the static website into dist/. Needs blood on PATH and wasm-ld.
set -eu
cd "$(dirname "$0")/.."
python3 scripts/gen.py
rm -rf dist
mkdir -p dist/js
blood build web --emit cdylib --target wasm32-unknown-unknown -o dist/surface.wasm
# The browser host ships with the pinned ui.web package; copy the locked revision's JS.
web_dir=$(blood pkg info ui.web | sed -n 's/^ *cached: //p')
for f in abi editor host render trap window; do cp "$web_dir/js/$f.js" dist/js/; done
# ui.web sizes text boxes with ui.OutlineText, which is narrower than browser fonts and
# clips the last glyph. Widen the run clip in the copied host, not in the package.
grep -q 'ink.rect(x, y, w, h)' dist/js/render.js || { echo "render.js changed: update the text clip patch" >&2; exit 1; }
sed -i.bak 's/ink\.rect(x, y, w, h)/ink.rect(x - size, y, w + 2 * size, h)/' dist/js/render.js
rm dist/js/render.js.bak
printf 'These files come from pkg/ui/web in https://github.com/anomalyco/blood (MIT License,\nCopyright the Blood authors), with the text clip widened by scripts/build-site.sh.\n' > dist/js/NOTICE.txt
cp -R site/. dist/
echo "site built in dist/"
