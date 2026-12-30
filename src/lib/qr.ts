import "server-only";

/**
 * Basılı QR'ların kalıcı adresi: /q/<kod>. QR hiç değişmez, arkasındaki sayfa
 * değişebilir. Kod aynı zamanda raporun şifresini açar.
 *
 * Sıra: QR -> /q/<kod> -> Cloudflare (okutmayı yazar, varsa yeni hedefi
 * söyler) -> /rapor. Şifreli rapor da Cloudflare'de durur; CRM yazar, müşteri
 * sayfası okur. Cloudflare'e ulaşılamazsa müşteri beklemez, rapora gider.
 */
const SAYFA = "/rapor";

/** araclar/qr-sayac Worker'ının adresi. */
const SAYAC = process.env.QR_SAYAC_URL ?? "https://fourpoint-qr.fourpointmedya.workers.dev";

export const KOD = /^[a-z0-9]{16,40}$/;
export type Okutma = { n: number; son: string | null; rapor: boolean };
export type Sifreli = { v: string; c: string };

/** durum 0: Cloudflare'e ulaşılamadı. */
async function sayac<T>(yol: string, govde: unknown, ms: number, yetki?: string): Promise<{ durum: number; veri: T | null }> {
  try {
    const y = await fetch(SAYAC + yol, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(yetki ? { Authorization: yetki } : {}) },
      body: JSON.stringify(govde),
      cache: "no-store",
      signal: AbortSignal.timeout(ms),
    });
    return { durum: y.status, veri: y.ok ? ((await y.json()) as T) : null };
  } catch {
    return { durum: 0, veri: null };
  }
}

/** Okutmayı yazar. null: böyle bir kod yok. */
export async function okut(kod: string, cihaz: string): Promise<string | null> {
  const y = await sayac<{ yol?: string | null }>("/okut", { kod, cihaz }, 1500);
  if (y.durum === 404) return null;
  // Yalnızca site içi adres kabul edilir, sayaç müşteriyi başka siteye gönderemez.
  return y.veri?.yol && /^\/(rapor|teklif\/[a-z0-9-]+)$/.test(y.veri.yol) ? y.veri.yol : SAYFA;
}

export const okutmalar = async (kodlar: string[]) => (await sayac<Record<string, Okutma>>("/sayi", { kodlar }, 5000)).veri;
export const raporOku = (kod: string) => sayac<Sifreli>("/rapor", { kod }, 6000);
/** rapor null ise sayfa kaldırılır. Worker panel şifresini siteye sorarak kendisi de denetler. */
export const raporYaz = (kod: string, ad: string, rapor: Sifreli | null, yetki: string) => sayac<{ tamam: boolean }>("/kaydet", { kod, ad, rapor }, 15000, yetki);
