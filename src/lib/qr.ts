import "server-only";
import { createHash } from "node:crypto";

/**
 * Basılı QR'ların kalıcı adresi: /q/<kod>. QR hiç değişmez, arkasındaki sayfa
 * değişebilir. Kod aynı zamanda müşteri sayfasının anahtarıdır; depo herkese
 * açık olduğu için burada yalnızca SHA-256 özeti durur.
 *
 * Sıra: QR -> /q/<kod> -> Cloudflare sayacı (okutmayı yazar, varsa yeni hedefi
 * söyler) -> müşteri sayfası. Sayaca ulaşılamazsa müşteri beklemez, buradaki
 * sayfaya gider.
 */
const SAYFA: Record<string, string> = {
  "fdc278663687408510c7bfef6b5e5e9324227462295fac90f6cb4b3efe5bcc52": "/teklif/the-nail-bar",
};

/** araclar/qr-sayac Worker'ının adresi. Cevap vermezse okutma sayılmaz, yönlendirme yine çalışır. */
const SAYAC = process.env.QR_SAYAC_URL ?? "https://fourpoint-qr.fourpointmedya.workers.dev";

export const KOD = /^[a-z0-9]{16,40}$/;
export type Okutma = { n: number; son: string | null };

export function sayfaBul(kod: string): string | null {
  if (!KOD.test(kod)) return null;
  return SAYFA[createHash("sha256").update(kod).digest("hex")] ?? null;
}

async function sayac<T>(yol: string, govde: unknown, ms: number): Promise<T | null> {
  if (!SAYAC) return null;
  try {
    const y = await fetch(SAYAC + yol, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(govde),
      cache: "no-store",
      signal: AbortSignal.timeout(ms),
    });
    return y.ok ? ((await y.json()) as T) : null;
  } catch {
    return null;
  }
}

/** Okutmayı yazar, Cloudflare'de başka bir hedef tanımlıysa onu döner. */
export async function okut(kod: string, cihaz: string): Promise<string | null> {
  const y = await sayac<{ yol?: string | null }>("/okut", { kod, cihaz }, 1200);
  // Yalnızca site içi adres kabul edilir, sayaç müşteriyi başka siteye gönderemez.
  return y?.yol && /^\/teklif\/[a-z0-9-]+$/.test(y.yol) ? y.yol : null;
}

export const okutmalar = (kodlar: string[]) => sayac<Record<string, Okutma>>("/sayi", { kodlar }, 5000);
