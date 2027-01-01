/**
 * Eski tarayıcılar için stil dosyası: public/eski/eski.css
 *
 * Tailwind 4 bütün stilleri @layer içine koyar; Chrome 99 ve Safari 15.4
 * öncesi @layer'ı tanımaz, yani site orada çıplak HTML olarak görünür. Bu betik
 * aynı kaynak CSS'i derler ve o tarayıcıların anladığı hâle indirir: katmanlar
 * açılır, color-mix hesaplanır, translate/scale/inset/clamp/svh eski yazımına
 * çevrilir, flex aralığı için yedek yazılır. Dosyayı yalnızca eski tarayıcı
 * yükler (src/lib/eski-tarayici.ts). `npm run build` her seferinde yeniden üretir.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import postcss from "postcss";
import tailwind from "@tailwindcss/postcss";
import { transform } from "lightningcss";

const KOK = join(dirname(fileURLToPath(import.meta.url)), "../..");
const oku = (yol) => readFileSync(join(KOK, yol), "utf8");

// Sıra önemlidir: sayfadaki sırayla aynı (layout.tsx, sonra bileşen dosyaları).
const KAYNAKLAR = ["src/app/globals.css", "src/app/effects.css", "src/components/home/hero.css", "src/components/home/ada.css", "src/components/home/hizmet-filmi.css", "src/components/home/maskot.css", "src/components/hizmetler/hizmet-adasi.css"];
const kaynak = join(KOK, KAYNAKLAR[0]);
const derlenmis = await postcss([tailwind({ optimize: false })]).process(KAYNAKLAR.map(oku).join("\n"), { from: kaynak });

// İç içe yazımı ve (width >= …) sorgularını açar.
const duz = transform({
  filename: "eski.css",
  code: Buffer.from(derlenmis.css),
  targets: { chrome: 105 << 16, safari: 15 << 16 },
}).code.toString();
const kok = postcss.parse(duz);

/* ---- Renkler: color-mix hesabı için kök ve koyu/mavi bölüm değerleri ---- */
const ZEMINLER = [".zemin-lacivert", ".zemin-mavi"];
const degerler = { ":root": {} };
kok.walkRules((r) => {
  const s = r.selector.replace(/\s/g, "");
  const ad = ZEMINLER.includes(s) ? s : /^:root(,:host)?$/.test(s) ? ":root" : null;
  if (ad) r.walkDecls(/^--/, (d) => ((degerler[ad] ??= {})[d.prop] = d.value));
});
function hex(deger, zemin, derinlik = 0) {
  const v = deger.trim();
  const ref = v.match(/^var\((--[\w-]+)(?:,.*)?\)$/);
  if (ref && derinlik < 8) {
    const d = degerler[zemin]?.[ref[1]] ?? degerler[":root"][ref[1]];
    return d ? hex(d, zemin, derinlik + 1) : null;
  }
  const h = v.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!h) return null;
  const t = h[1].length === 3 ? [...h[1]].map((c) => c + c).join("") : h[1];
  return [0, 2, 4].map((i) => parseInt(t.slice(i, i + 2), 16));
}
const KARISIM = /color-mix\(in \w+, ?(var\(--[\w-]+\)|#[0-9a-f]+) (\d+(?:\.\d+)?)%, ?transparent\)/gi;
const karistir = (deger, zemin) =>
  deger.replace(KARISIM, (tam, renk, yuzde) => {
    const c = hex(renk, zemin);
    return c ? `rgba(${c.join(",")},${+yuzde / 100})` : tam;
  });

/* ---- Katmanlar ve @supports ---- */
const ozellikler = []; // @property başlangıç değerleri
kok.walkAtRules("property", (a) => {
  a.walkDecls("initial-value", (d) => ozellikler.push([a.params, d.value]));
  a.remove();
});
let degisti = true;
while (degisti) {
  degisti = false;
  kok.walkAtRules((a) => {
    if (a.name === "layer" || (a.name === "supports" && /color-mix|margin-trim/.test(a.params))) {
      if (a.nodes) a.replaceWith(a.nodes);
      else a.remove();
      degisti = true;
    } else if (a.name === "supports") {
      // Kalanlar yeni özelliklerdir (kaydırma zaman çizgisi, p3): eskide yok.
      a.remove();
      degisti = true;
    }
  });
}

/* ---- Seçiciler: biri tanınmazsa bütün kural düşer, o yüzden ayrılır ---- */
function secici(s) {
  let x = s;
  // Tailwind group/peer: .a:is(:where(.group):hover *) → .group:hover .a
  x = x.replace(/^(.*?):is\(:where\(\.(group|peer)([^)]*)\)((?:[:[][^\s~)]*(?:\([^)]*\))?)*)(\s\*|~\*|\s?~\s?\*)\)(.*)$/, (_, hedef, tur, ek, durum, bag, son) =>
    tur === "group" ? `.group${ek}${durum} ${hedef}${son}` : `.peer${ek}${durum} ~ ${hedef}${son}`,
  );
  x = x.replace(/^:where\(((?:[^()]|\([^()]*\))*)\)$/, "$1");
  return /:is\(|:where\(|:has\(|:focus-visible|::view-transition|:popover-open|:-moz-any|::file-selector|:host/.test(x) ? null : x;
}
kok.walkRules((r) => {
  if (r.parent.type === "atrule" && /keyframes$/.test(r.parent.name)) return;
  const yeni = r.selectors.map(secici).filter(Boolean);
  if (yeni.length) r.selectors = [...new Set(yeni)];
  else r.remove();
});

/* ---- Bildirimler ---- */
const parcala = (v) => {
  const p = [];
  let d = 0;
  let b = "";
  for (const c of v) {
    if (c === "(") d++;
    if (c === ")") d--;
    if (/\s/.test(c) && d === 0) {
      if (b) p.push(b);
      b = "";
    } else b += c;
  }
  if (b) p.push(b);
  return p;
};
/** min/max/clamp: telefonda doğru olan kolu seçer (eski tarayıcı = küçük ekran). */
function islevsiz(v) {
  const m = v.match(/\b(clamp|min|max)\(/);
  if (!m) return v;
  let i = m.index + m[0].length;
  let d = 1;
  let b = "";
  const arg = [];
  for (; i < v.length; i++) {
    const c = v[i];
    if (c === "(") d++;
    if (c === ")" && --d === 0) break;
    if (c === "," && d === 1) {
      arg.push(b.trim());
      b = "";
    } else b += c;
  }
  arg.push(b.trim());
  return islevsiz(`${v.slice(0, m.index)}${arg[0].includes(" ") && !/^\w+\(/.test(arg[0]) ? `calc(${arg[0]})` : arg[0]}${v.slice(i + 1)}`);
}
const KENAR = { inline: ["left", "right"], block: ["top", "bottom"] };
const ayriKurallar = [];

kok.walkDecls((d) => {
  const onceki = (prop, value) => d.cloneBefore({ prop, value });
  // Bilinmeyen renk karışımı: kökteki değer + koyu/mavi bölümdeki değer
  if (d.value.includes("color-mix(")) {
    const ham = d.value;
    d.value = karistir(ham, ":root");
    if (d.value.includes("color-mix(")) return void d.remove();
    if (d.parent.type === "rule" && !/keyframes$/.test(d.parent.parent?.name ?? "")) {
      for (const z of ZEMINLER) {
        const v = karistir(ham, z);
        if (v !== d.value) ayriKurallar.push([d.parent, z, d.prop, v]);
      }
    }
  }
  if (/\b(lab|oklch|oklab|lch)\(/.test(d.value)) return void d.remove();
  d.value = d.value.replace(/(\d)(?:svh|dvh|lvh)\b/g, "$1vh");
  const sade = islevsiz(d.value);
  if (sade !== d.value) {
    if (/var\(/.test(d.value) || d.prop.startsWith("--")) d.value = sade;
    else onceki(d.prop, sade);
  }

  let m = d.prop.match(/^(margin|padding)-(inline|block)(-start|-end)?$/);
  if (m) {
    const [a, b = a] = parcala(d.value);
    const [s, e] = KENAR[m[2]];
    if (m[3] !== "-end") onceki(`${m[1]}-${s}`, a);
    if (m[3] !== "-start") onceki(`${m[1]}-${e}`, m[3] ? a : b);
    return void d.remove();
  }
  m = d.prop.match(/^border-(inline|block)(-start|-end)?-(width|style|color)$/);
  if (m) {
    const [s, e] = KENAR[m[1]];
    if (m[2] !== "-end") onceki(`border-${s}-${m[3]}`, d.value);
    if (m[2] !== "-start") onceki(`border-${e}-${m[3]}`, d.value);
    return void d.remove();
  }
  m = d.prop.match(/^inset(?:-(inline|block)(-start|-end)?)?$/);
  if (m) {
    const [a, b = a, c = a, e = b] = parcala(d.value);
    if (!m[1]) ["top", "right", "bottom", "left"].forEach((k, i) => onceki(k, [a, b, c, e][i]));
    else {
      if (m[2] !== "-end") onceki(KENAR[m[1]][0], a);
      if (m[2] !== "-start") onceki(KENAR[m[1]][1], m[2] ? a : b);
    }
    return void d.remove();
  }
  if (d.prop === "translate" || d.prop === "scale" || d.prop === "rotate") {
    if (d.value === "none") return void d.remove();
    const p = parcala(d.value);
    onceki("transform", `${d.prop}(${(d.prop === "translate" && p.length === 1 ? [p[0], "0"] : p).slice(0, 2).join(",")})`);
    return void d.remove();
  }
  if (/^transition(-property)?$/.test(d.prop)) d.value = d.value.replace(/\btranslate\b/g, "transform").replace(/,\s*(scale|rotate)\b(?=,|$)/g, "");
  if (d.prop === "overflow" && d.value === "clip") d.value = "hidden";
  if (/^overflow-[xy]$/.test(d.prop) && d.value === "clip") return void d.remove();
});
for (const [kural, zemin, prop, value] of ayriKurallar) {
  const k = postcss.rule({ selectors: kural.selectors.map((s) => `${zemin} ${s}`) });
  k.append({ prop, value });
  kural.after(k);
}
kok.walkRules((r) => void (r.nodes.length || r.remove()));
kok.walkAtRules((a) => void (a.nodes && !a.nodes.length && a.remove()));

/* ---- Flex aralığı: Chrome 84 ve Safari 14.1 öncesi yok ---- */
// <html class="aralik-yok"> sınıfını src/lib/eski-tarayici.ts ölçerek koyar.
const aralik = postcss.root();
kok.walkRules((r) => {
  const m = r.selector.match(/^((?:\.[\w\\.-]+?:)?\.?(?:[\w-]+\\:)?gap(?:-([xy]))?-[\w\\.]+)$/);
  if (!m) return;
  const deger = r.nodes.find((d) => /gap$/.test(d.prop))?.value;
  if (!deger) return;
  const kap = r.parent.type === "atrule" ? r.parent.clone({ nodes: [] }) : null;
  const hedef = kap ?? aralik;
  const ekle = (s, prop) => hedef.append(postcss.rule({ selector: s }).append({ prop, value: deger }));
  for (const f of [".flex", ".inline-flex"]) {
    const t = `.aralik-yok ${f}${m[1]}`;
    if (m[2] !== "y") {
      ekle(`${t}:not(.flex-col):not(.flex-wrap) > * + *`, "margin-left");
      ekle(`${t}.flex-wrap > *`, "margin-right");
    }
    if (m[2] !== "x") {
      ekle(`${t}.flex-col > * + *`, "margin-top");
      ekle(`${t}.flex-wrap > *`, "margin-bottom");
    }
  }
  if (kap) aralik.append(kap);
});

const ilk = ozellikler.length ? `*,::before,::after{${ozellikler.map(([a, b]) => `${a}:${b}`).join(";")}}\n` : "";
const ham = `${ilk}${kok.toString()}\n${aralik.toString()}\n${readFileSync(join(KOK, "araclar/eski-tarayici/ek.css"), "utf8")}`;
const son = transform({
  filename: "eski.css",
  code: Buffer.from(ham),
  minify: true,
  errorRecovery: true,
  targets: { chrome: 64 << 16, safari: 12 << 16, ios_saf: 12 << 16, firefox: 67 << 16 },
});
mkdirSync(join(KOK, "public/eski"), { recursive: true });
writeFileSync(join(KOK, "public/eski/eski.css"), son.code);

/* ---- Eksik JavaScript işlevleri: Next'in kendi polyfill paketi + birkaç ek ---- */
const gerek = createRequire(import.meta.url);
const next = dirname(gerek.resolve("next/package.json"));
writeFileSync(
  join(KOK, "public/eski/eski.js"),
  `${readFileSync(join(next, "dist/build/polyfills/polyfill-nomodule.js"), "utf8")}\n${oku("araclar/eski-tarayici/ek.js")}`,
);
console.log(`eski tarayıcı dosyaları hazır: eski.css ${(son.code.length / 1024) | 0} KB`);
