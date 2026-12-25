#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
desktop-file-validate desktop/tiza.desktop
python3 -c "compile(open('desktop/tiza').read(),'tiza','exec')"
node scripts/test.mjs
node scripts/desktop.mjs
dpkg-deb --info dist/tiza.deb
(cd dist && sha256sum -c SHA256SUMS)
