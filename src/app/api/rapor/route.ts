import { KOD, raporOku } from "@/lib/qr";

const BASLIK = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };

/** Müşterinin şifreli raporu. Kod adrese yazılmaz, gövdede gelir; çözme işi tarayıcıda yapılır. */
export async function POST(istek: Request) {
  const g = (await istek.json().catch(() => null)) as { kod?: unknown } | null;
  if (typeof g?.kod !== "string" || !KOD.test(g.kod)) return Response.json({ hata: "kod" }, { status: 400, headers: BASLIK });
  const y = await raporOku(g.kod);
  return y.veri ? Response.json(y.veri, { headers: BASLIK }) : Response.json({ hata: "yok" }, { status: y.durum === 404 ? 404 : 502, headers: BASLIK });
}
