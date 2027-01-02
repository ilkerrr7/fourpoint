import { KOD } from "@/lib/qr";

const BASLIK = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };
const DEPO = process.env.YANIT_URL ?? "https://fourpoint-yanit.fourpointmedya.workers.dev";
const kodMu = (k: unknown): k is string => typeof k === "string" && KOD.test(k);

/**
 * Haftalık plan sayfasının (/hafta) cevapları. Müşteri yazar, CRM okur; ikisi de
 * müşteri linkindeki kodu bilir, metin tarayıcıda o kodla şifrelenir.
 * { kodlar } okur, { kod, v, c } yazar. Kaynak: araclar/yanit.
 */
export async function POST(istek: Request) {
  const g = (await istek.json().catch(() => null)) as Record<string, unknown> | null;
  const oku = Array.isArray(g?.kodlar);
  if (oku ? !(g!.kodlar as unknown[]).every(kodMu) : !kodMu(g?.kod)) return Response.json({ hata: "kod" }, { status: 400, headers: BASLIK });
  try {
    const y = await fetch(DEPO + (oku ? "/oku" : "/yaz"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(oku ? { kodlar: g!.kodlar } : { kod: g!.kod, v: g!.v, c: g!.c }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    return Response.json(await y.json(), { status: y.status, headers: BASLIK });
  } catch {
    return Response.json({ hata: "ulasilamadi" }, { status: 502, headers: BASLIK });
  }
}
