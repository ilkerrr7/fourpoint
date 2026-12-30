// v2'nin Cloudflare Pages kopyasını hazırlar: node araclar/cloudflare/hazirla.mjs <cikti-klasoru>
// Depoya dokunmaz; geçici bir kopyada statik çıktı alır. Müşteri sayfaları (/teklif, /q, /hafta, /rapor,
// /panel, /api) kopyalanmaz, canlı siteye yönlendirilir. Next başlıkları next.config.ts'ten _headers'a çevrilir.
import { appendFileSync, cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const KOK = resolve(import.meta.dirname, "../..");
const CIKTI = resolve(process.argv[2] ?? "");
if (!process.argv[2] || existsSync(CIKTI)) throw new Error("Henüz var olmayan bir çıktı klasörü verin.");
const CANLI = "https://fourpointmedya.com";
const V2 = "https://v2.fourpointmedya.com";
const DISARIDA = ["teklif", "q", "hafta", "rapor", "panel", "api"];

const is = mkdtempSync(join(tmpdir(), "v2-"));
for (const ad of ["src", "public", "package.json", "tsconfig.json", "postcss.config.mjs", "next.config.ts"])
  cpSync(join(KOK, ad), join(is, ad), { recursive: true, filter: (y) => !DISARIDA.some((d) => y === join(KOK, "public", d) || y === join(KOK, "src/app", d)) });
cpSync(join(KOK, "node_modules"), join(is, "node_modules"), { recursive: true, mode: 2 /* COPYFILE_FICLONE */, verbatimSymlinks: true });
cpSync(join(KOK, "araclar/cloudflare/whatsapp-formu.ts"), join(is, "src/actions/contact-form.ts"));

// Proje listesi boşken statik çıktı /projeler/[slug] sayfasını kabul etmez.
const { projects } = await import(join(KOK, "src/lib/projects.ts"));
if (!projects.length) rmSync(join(is, "src/app/projeler"), { recursive: true });

// Statik çıktı, görsel/robots/sitemap yollarının statik olduğunun açıkça yazılmasını ister.
for (const y of readdirSync(join(is, "src/app"), { recursive: true }))
  if (/((opengraph|twitter)-image\.tsx|(robots|sitemap|manifest)\.ts)$/.test(y)) appendFileSync(join(is, "src/app", y), '\nexport const dynamic = "force-static";\n');

const { default: ayar } = await import(join(KOK, "next.config.ts"));
const kurallar = await ayar.headers();
writeFileSync(join(is, "next.config.ts"), `export default { output: "export", poweredByHeader: false, images: { unoptimized: true } };\n`);
execFileSync("npx", ["next", "build"], { cwd: is, stdio: "inherit" });

cpSync(join(is, "out"), CIKTI, { recursive: true });
rmSync(is, { recursive: true });

// Paylaşım görselleri canlıda henüz yok, v2'dekiler gösterilir. Canonical canlıyı göstermeye devam eder.
// Yalnızca <meta> etiketleri değişir: sayfadaki React verisi uzunluk sayar, oraya dokunmak sayfayı bozar.
for (const y of readdirSync(CIKTI, { recursive: true }))
  if (y.endsWith(".html")) {
    const s = readFileSync(join(CIKTI, y), "utf8");
    writeFileSync(join(CIKTI, y), s.replace(/<meta (?:property|name)="(?:og|twitter):image" content="[^"]*"/g, (m) => m.replace(CANLI, V2)));
  }

const satirlar = ["/*", "  X-Robots-Tag: noindex, nofollow"];
for (const h of kurallar.find((k) => !k.has).headers) satirlar.push(`  ${h.key}: ${h.value}`);
satirlar.push("/*/opengraph-image", "  Content-Type: image/png", "/*/twitter-image", "  Content-Type: image/png", "/_next/static/*", "  Cache-Control: public, max-age=31536000, immutable");
if (satirlar.some((s) => s.length > 2000)) throw new Error("_headers satırı 2000 karakteri geçti.");
writeFileSync(join(CIKTI, "_headers"), satirlar.join("\n") + "\n");
writeFileSync(join(CIKTI, "_redirects"), DISARIDA.flatMap((d) => [`/${d} ${CANLI}/${d} 302`, `/${d}/* ${CANLI}/${d}/:splat 302`]).join("\n") + "\n");
