#!/usr/bin/env bash
# Copies the front end into dist/ for the Worker's static assets.
set -euo pipefail
cd "$(dirname "$0")"
rm -rf dist && mkdir -p dist
cp -r index.html admin.html js css dist/
