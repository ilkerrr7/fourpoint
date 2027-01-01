# public/3d/ada.js, hizmet.js, test.js ve hepsinin ortak parçaları (three.js dahil) üretilir.
npm i --no-save three@0.188.0 esbuild
rm -f ../../public/3d/*.js
npx esbuild ada.ts hizmet.ts test.ts --bundle --splitting --minify --format=esm --legal-comments=eof --chunk-names=ortak-[hash] --outdir=../../public/3d
