// Müşteri kodu sözleşme numarasının kendisidir (FP-XX-2027-01; kişinin 2 Ocak 2027 kararı, ek yok). Numara tahmin edilebilir, bilerek kabul edildi. Müşterinin linki /hafta?k=<müşteri kodu>, 7 gün açık kalır, CRM'den uzatılır.
// Planın asıl anahtarı (uzun kod) sunucuda yalnız bu kodla şifreli durur ve süresi dolunca verilmez. Kodun kendisi sunucuya gitmez, ondan türetilen kimlik gider.
import { coz, sifrele } from "/rapor/veri.js";

export const UZUN = /^[a-z0-9]{16,40}$/, KISA = /^FP-[A-Z0-9-]{4,50}$/, GUN = 7;
const utf = new TextEncoder(), hex = (b) => [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
export const duzelt = (k) => k.trim().toUpperCase();
/** WhatsApp bir linkin önizlemesini ilk gördüğü hâliyle saklar. Başlık ya da kapak değişince sayı artırılır, kopyalanan linkler yeni önizlemeyle gider. Eki olmayan eski linkler de açılır. */
const ONIZLEME = 2;
export const surumlu = (u) => { const a = new URL(u); a.searchParams.set("v", ONIZLEME); return a.href; };
export const adres = (k) => surumlu(`https://fourpointmedya.com/hafta?k=${k}`);
/** Koddan kimlik (sunucudaki satır) ve anahtar (uzun kodu açar). */
async function turet(kod) {
  const a = await crypto.subtle.importKey("raw", utf.encode(duzelt(kod)), "PBKDF2", false, ["deriveBits"]);
  const b = new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: utf.encode("fp-baglanti"), iterations: 300_000 }, a, 512));
  return { kimlik: hex(b.slice(0, 32)), anahtar: hex(b.slice(32)) };
}
const metin = async (anahtar, s) => JSON.parse(new TextDecoder().decode(await coz(anahtar, s)));
const sor = async (g) => { const r = await fetch("/api/baglanti", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(g), cache: "no-store" }); return { durum: r.status, veri: await r.json().catch(() => ({})) }; };

/** Müşterinin koduyla planın anahtarını alır. Süre dolduysa hata.sure true olur. */
export async function kodAc(kod) {
  const { kimlik, anahtar } = await turet(kod), { durum, veri } = await sor({ kimlik });
  if (durum !== 200) throw Object.assign(new Error(`bağlantı ${durum}`), { sure: durum === 410 });
  return { uzun: await metin(anahtar, { v: veri.v, c: veri.c }), biter: veri.biter };
}
/** Uzun kodla açılan sayfanın müşteri kodu; verilmemişse ya da sunucuya ulaşılamazsa null. */
export async function kodBul(uzun, plan) {
  try { const { durum, veri } = await sor({ plan }); return durum === 200 && veri.kc ? await metin(uzun, { v: veri.kv, c: veri.kc }) : null; } catch { return null; }
}
/** CRM: sözleşme numarasından müşteri kodu ve sunucuya yazılacak şifreli satır. */
export async function kodUret(no, uzun) {
  const kod = duzelt(no);
  if (!KISA.test(kod)) throw new Error("sözleşme numarası");
  const { kimlik, anahtar } = await turet(kod), a = await sifrele(anahtar, uzun), k = await sifrele(uzun, kod);
  return { kod, satir: { kimlik, v: a.v, c: a.c, kv: k.v, kc: k.c } };
}
