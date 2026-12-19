#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/.."

npm run lint
# Keep the four-room restart and hazard traces in every acceptance run.
test -s tests/sequence.test.mjs
test -s tests/clockwork.test.mjs
test -s tests/offline.test.mjs
npm test
npm run build
test -s dist/index.html
test -s dist/sw.js
node --check dist/sw.js
for asset in icons/favicon.svg icons/icon-32.png icons/icon-180.png icons/controls.svg icons/instruments.svg eight-second-echo-social.png; do
  test -s "dist/$asset"
  cmp "public/$asset" "dist/$asset"
done
# Phaser loads the actors by URL. Inlined SVGs can stall scene startup.
for actor in performer echo-1 echo-2 echo-3; do
  cmp "assets/brand/$actor.svg" dist/assets/"$actor"-*.svg
done
cmp node_modules/phaser/LICENSE.md dist/phaser-LICENSE.txt
echo "accept: ok"
