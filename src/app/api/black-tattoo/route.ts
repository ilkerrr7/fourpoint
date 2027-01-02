const BASLIK = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };
const ADRES = process.env.BLAC_URL ?? "https://fourpoint-blac.fourpointmedya.workers.dev";

export const maxDuration = 60;

/** BLAC Tattoo fiyat asistanı. Konuşma, fiyat hesabı ve stüdyo paneli Worker'dadır. Kaynak: araclar/blac. */
export async function POST(istek: Request) {
  if (Number(istek.headers.get("content-length") ?? 0) > 3_500_000) return Response.json({ hata: "buyuk" }, { status: 413, headers: BASLIK });
  try {
    const y = await fetch(ADRES, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: istek.headers.get("authorization") ?? "" },
      body: await istek.text(),
      cache: "no-store",
      signal: AbortSignal.timeout(55000),
    });
    return Response.json(await y.json(), { status: y.status, headers: BASLIK });
  } catch {
    return Response.json({ hata: "ulasilamadi" }, { status: 502, headers: BASLIK });
  }
}
