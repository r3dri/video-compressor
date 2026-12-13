#!/usr/bin/env bash
set -euo pipefail
rm -rf vendor ffmpeg-tmp .ffmpeg-tmp
mkdir -p ffmpeg-tmp vendor/ffmpeg/ffmpeg vendor/ffmpeg/core
(cd ffmpeg-tmp && npm init -y >/dev/null && npm i @ffmpeg/ffmpeg@0.12.10 @ffmpeg/core@0.12.10)
cp -r ffmpeg-tmp/node_modules/@ffmpeg/ffmpeg/dist/esm/. vendor/ffmpeg/ffmpeg/
cp ffmpeg-tmp/node_modules/@ffmpeg/core/dist/esm/ffmpeg-core.js \
   ffmpeg-tmp/node_modules/@ffmpeg/core/dist/esm/ffmpeg-core.wasm vendor/ffmpeg/core/
rm -rf ffmpeg-tmp
touch .nojekyll
find vendor -type f | sort
