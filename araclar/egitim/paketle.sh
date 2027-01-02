# public/bilgi-testi/sahne.js üretilir (yarisma.ts + three.js). Bomonti adasının paketlerine dokunmaz. Kullanım: araclar/egitim içinde sh paketle.sh
K=$(mktemp -d); (cd "$K" && npm i --silent --no-save --prefix "$K" three@0.188.0 esbuild)
NODE_PATH="$K/node_modules" "$K/node_modules/.bin/esbuild" yarisma.ts --bundle --minify --format=esm --legal-comments=eof --outfile=../../public/bilgi-testi/sahne.js
