import { anahtarOku, paketAc, PANEL_BASLIK, sifreHatasi } from "@/lib/panel/paket";
import { KOD, okutmalar } from "@/lib/qr";

/** Aday kartlarındaki QR okutmaları. Kodlar müşteriye özel olduğu için adrese yazılmaz, gövdede gelir. */
export async function POST(istek: Request) {
  if (!(await paketAc(anahtarOku(istek)))) return sifreHatasi();
  const g = (await istek.json().catch(() => null)) as { kodlar?: unknown } | null;
  const kodlar = (Array.isArray(g?.kodlar) ? g.kodlar : []).filter((k): k is string => typeof k === "string" && KOD.test(k)).slice(0, 100);
  const okutma = kodlar.length ? await okutmalar(kodlar) : {};
  return Response.json({ canli: Boolean(okutma), okutma: okutma ?? {} }, { headers: PANEL_BASLIK });
}
