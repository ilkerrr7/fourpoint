# public/3d/ada.js, hizmet.js ve ikisinin ortak parçası (three.js dahil) üretilir.
npm i --no-save three@0.188.0 esbuild
npx esbuild ada.ts hizmet.ts --bundle --splitting --minify --format=esm --legal-comments=eof --chunk-names=ortak --outdir=../../public/3d
