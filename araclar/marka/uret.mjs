// Logo tek kaynaktan gelir: src/lib/marka/yazi.js + marka.js.
// Logo çizimi değişince o iki dosya değiştirilir ve şu çalıştırılır:
//   node araclar/marka/uret.mjs
// Üretilenler: public/marka/*.svg, public/logo.svg, src/app/icon.svg, favicon.ico,
// apple-icon.png, public/icons/*, public/apple-touch-icon.png, src/lib/marka/cizim.ts
import { readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";
import sharp from "sharp";

const kok = new URL("../../", import.meta.url);
const yol = (p) => new URL(p, kok);
class Gozlemci { observe() {} unobserve() {} }
const pencere = {};
const ortam = vm.createContext({
  window: pencere, matchMedia: () => ({ matches: true }),
  IntersectionObserver: Gozlemci, ResizeObserver: Gozlemci,
});
for (const d of ["yazi.js", "marka.js"]) vm.runInContext(readFileSync(yol(`src/lib/marka/${d}`), "utf8"), ortam);
const F = pencere.FourPoint;

for (const z of ["acik", "koyu", "mavi"]) {
  writeFileSync(yol(`public/marka/logo-${z}.svg`), F.logo(z, "yan", true));
  writeFileSync(yol(`public/marka/amblem-${z}.svg`), F.logo(z, "amblem", true));
}
writeFileSync(yol("public/logo.svg"), F.logo("acik", "amblem", true));

// Simge: krem kare üzerinde amblem; sekme çubuğu koyu da olsa açık da olsa okunur
const ic = F.logo("acik", "amblem").replace(/^<svg[^>]*>|<\/svg>$/g, "");
const simge = (kose, olcek) => {
  const p = (200 - 200 * olcek) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" rx="${kose}" fill="#F7F4EE"/><g transform="translate(${p} ${p}) scale(${olcek})">${ic}</g></svg>`;
};
writeFileSync(yol("src/app/icon.svg"), simge(44, 0.94));
const png = (svg, n) => sharp(Buffer.from(svg), { density: 300 }).resize(n, n).png().toBuffer();
writeFileSync(yol("public/icons/icon-192.png"), await png(simge(44, 0.9), 192));
writeFileSync(yol("public/icons/icon-512.png"), await png(simge(44, 0.9), 512));
writeFileSync(yol("public/icons/icon-maskable-512.png"), await png(simge(0, 0.72), 512));
writeFileSync(yol("public/apple-touch-icon.png"), await png(simge(0, 0.86), 180));
writeFileSync(yol("src/app/apple-icon.png"), await png(simge(0, 0.86), 180));
const k = await png(simge(44, 0.94), 48);
const bas = Buffer.alloc(22);
bas.writeUInt16LE(1, 2); bas.writeUInt16LE(1, 4); bas[6] = 48; bas[7] = 48;
bas.writeUInt16LE(1, 10); bas.writeUInt16LE(32, 12); bas.writeUInt32LE(k.length, 14); bas.writeUInt32LE(22, 18);
writeFileSync(yol("src/app/favicon.ico"), Buffer.concat([bas, k]));

const cizim = {};
for (const z of ["acik", "koyu", "mavi"]) {
  cizim[z] = Object.fromEntries(Object.keys(F.bicimler).map((b) => [b,
    F.svg(b, z).replace("<svg", '<svg aria-hidden="true" width="100%" height="100%"')]));
}
writeFileSync(yol("src/lib/marka/cizim.ts"),
  `// Üretilen dosya: araclar/marka/uret.mjs. Elle değiştirilmez.\nimport type { Bicim, Renk } from "./motor";\n\nexport const CIZIM: Record<Renk, Record<Bicim, string>> = ${JSON.stringify(cizim, null, 1)};\n`);
