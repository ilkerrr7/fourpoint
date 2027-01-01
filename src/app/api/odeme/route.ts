import { ODEME_BASLIK, ODEME_DEPO } from "@/lib/odeme";

const YOL = new Set(["hazir", "basla", "durum"]);

/** Plan sayfasındaki (/hafta) kart ödemesi. { is: "hazir" | "basla" | "durum", ... } Kaynak: araclar/odeme. */
export async function POST(istek: Request) {
  const g = (await istek.json().catch(() => null)) as Record<string, unknown> | null;
  if (typeof g?.is !== "string" || !YOL.has(g.is)) return Response.json({ hata: "veri" }, { status: 400, headers: ODEME_BASLIK });
  // PayTR müşterinin adresini imzaya katar; tarayıcının yazdığı değil, Vercel'in gördüğü adres gider.
  const ip = istek.headers.get("x-real-ip") ?? istek.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "";
  try {
    const y = await fetch(`${ODEME_DEPO}/${g.is}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...g, ip }),
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
    });
    return Response.json(await y.json(), { status: y.status, headers: ODEME_BASLIK });
  } catch {
    return Response.json({ hata: "ulasilamadi" }, { status: 502, headers: ODEME_BASLIK });
  }
}
