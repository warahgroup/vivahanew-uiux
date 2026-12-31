#!/usr/bin/env bash
# Copies the front end into dist/ for the Worker's static assets.
set -euo pipefail
cd "$(dirname "$0")"
rm -rf dist && mkdir -p dist
cp -r index.html admin.html plan.html privacy.html admin-sw.js admin.webmanifest manifest.webmanifest og.jpg icons js css dist/
# Default catalogue (from js/data.js) so the AI knows every service before the owner saves anything.
node -e "global.window=global;global.localStorage={getItem:()=>null,setItem(){},removeItem(){}};require('./js/mahals.js');require('./js/data.js');require('fs').writeFileSync('dist/catalogue.default.json',JSON.stringify(V.defaultData))"
