import "server-only";
import { createDecipheriv, createHash, pbkdf2, type BinaryLike } from "node:crypto";
import { promisify } from "node:util";
import { KOD, raporOku, type Sifreli } from "@/lib/qr";

/**
 * Müşteriye atılan linkin önizlemesinde (WhatsApp vb.) yazan müşteri adı ve konu.
 * Ad bu herkese açık depoda listelenmez: linkteki kodla şifreli plandan okunur.
 * Kod yanlışsa ya da süresi dolduysa ad yazılmaz.
 */
export type Bilgi = { ad: string; konu: string; ne: string };

const DEPO = process.env.YANIT_URL ?? "https://fourpoint-yanit.fourpointmedya.workers.dev";
const turet = promisify(pbkdf2) as (p: BinaryLike, s: BinaryLike, n: number, u: number, o: string) => Promise<Buffer>;
const ozet = (k: string) => createHash("sha256").update(k).digest("hex");

/** public/rapor/veri.js içindeki coz ile aynı. */
async function coz<T>(kod: string, s: Sifreli): Promise<T> {
  const d = Buffer.from(s.c, "base64"), a = createDecipheriv("aes-256-gcm", createHash("sha256").update(`fp-rapor|${kod}`).digest(), Buffer.from(s.v, "base64"));
  a.setAuthTag(d.subarray(-16));
  return JSON.parse(Buffer.concat([a.update(d.subarray(0, -16)), a.final()]).toString("utf8")) as T;
}

/** Kısa müşteri kodundan (FP-…) planın uzun kodu. public/hafta/baglanti.js içindeki kodAc ile aynı. */
async function uzunKod(k: string): Promise<string> {
  if (KOD.test(k)) return k;
  const b = (await turet(k.trim().toUpperCase(), "fp-baglanti", 300_000, 64, "sha256")).toString("hex");
  const y = await fetch(`${DEPO}/baglanti`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kimlik: b.slice(0, 64), onizleme: true }), cache: "no-store", signal: AbortSignal.timeout(4000) });
  if (!y.ok) throw new Error("kod");
  return coz<string>(b.slice(64), (await y.json()) as Sifreli);
}

type Plan = { ad?: string; tur?: string; ay?: unknown; icerik?: unknown };
async function hafta(k: string, kok: string): Promise<Bilgi> {
  const genel = { ad: "", konu: "Planınız", ne: "Planınızı açın, cevaplarınızı tek mesajda gönderin." };
  if (!/^[A-Za-z0-9-]{4,60}$/.test(k)) return genel;
  try {
    const u = await uzunKod(k), y = await fetch(`${kok}/hafta/v/${ozet(u)}.json`, { cache: "no-store", signal: AbortSignal.timeout(4000) });
    if (!y.ok) return genel;
    const P = await coz<Plan>(u, (await y.json()) as Sifreli), ad = P.ad ?? "";
    if (P.tur === "kanal") return { ad, konu: "YouTube planı", ne: "Videolarınız, paylaşımlarınız ve yayın günleri bu sayfada." };
    if (P.tur === "sozlesme" && !P.ay && !P.icerik) return { ad, konu: "Sözleşme ve paket", ne: "Paketinizde neler var, bu ay ne yapıyoruz, hepsi bu sayfada." };
    if (P.tur === "sozlesme") return { ad, konu: "Aylık plan ve sözleşme", ne: "Bu ayın paylaşımları ve sözleşmeniz bu sayfada." };
    return { ad, konu: "Haftalık plan", ne: "Bu haftanın işlerini görün, cevaplarınızı tek mesajda gönderin." };
  } catch {
    return genel;
  }
}

async function rapor(k: string, kok: string): Promise<Bilgi> {
  const b = { ad: "", konu: "Marka itibar ve sağlık testi", ne: "İşletmeniz için hazırladığımız rapor. Açın, çevirin, inceleyin." };
  if (!KOD.test(k)) return b;
  try {
    const y = await raporOku(k);
    let s = y.veri as Sifreli | null;
    if (!s) { const d = await fetch(`${kok}/rapor/v/${ozet(k)}.json`, { cache: "no-store", signal: AbortSignal.timeout(4000) }); s = d.ok ? ((await d.json()) as Sifreli) : null; }
    return s ? { ...b, ad: (await coz<Plan>(k, s)).ad ?? "" } : b;
  } catch {
    return b;
  }
}

const OCAK = "Ocak planı", INCELE = "Sizin için hazırladığımız planı açın, inceleyin.";
/** Adresinde zaten müşteri adı olan eski plan sayfaları: [ad, konu]. */
const TEKLIF: Record<string, [string, string]> = {
  "pisces-pro": ["Pisces Pro", "Teklif"],
  "piscespro-ocak": ["Pisces Pro", OCAK],
  "piscespro-plan": ["Pisces Pro", "Plan ve sözleşme"],
  "elita-life": ["Elita Life", "Rapor ve plan"],
  "elita-ekstra": ["Elita Life", "Ekstra içerikler"],
  "elita-hafta": ["Elita Life", "Haftalık plan"],
  "seda-tan": ["Seda Tan Beauty", OCAK],
  "n-she": ["N-She Kartal", OCAK],
  "n-she-hafta": ["N-She Kartal", "Haftalık rapor"],
  "cans-pilates": ["Cans Pilates", OCAK],
  "gop-diyet": ["GOP Diyet", OCAK],
  yogakioo: ["YogaKioo Denizli", OCAK],
  "san-yoga": ["San Yoga", OCAK],
  "kurtkoy-vip": ["Kurtköy VIP", OCAK],
  "cupon-nails": ["Cupon Nails", OCAK],
  "halime-youtube": ["Halime Hanım", "YouTube planı"],
};
export const TEKLIFLER = Object.keys(TEKLIF);

/** Sayfanın yolu (["hafta"], ["teklif", "gop-diyet"]…) -> önizleme bilgisi ve sayfanın dosyası. */
export async function bilgi(yol: string[], k: string, kok: string): Promise<(Bilgi & { dosya: string }) | null> {
  const [a, b] = yol;
  if (a === "hafta" && yol.length === 1) return { ...(await hafta(k, kok)), dosya: "/hafta/index.html" };
  if (a === "rapor" && yol.length === 1) return { ...(await rapor(k, kok)), dosya: "/rapor/index.html" };
  if (a === "basla" && yol.length === 1) return { ad: "", konu: "Başlangıç rehberi", ne: "Hesaplarınızı bağlamanız için adım adım yol gösterir.", dosya: "/basla/index.html" };
  const t = a === "teklif" && yol.length === 2 && Object.hasOwn(TEKLIF, b) ? TEKLIF[b] : null;
  return t && { ad: t[0], konu: t[1], ne: INCELE, dosya: `/teklif/${b}/index.html` };
}
