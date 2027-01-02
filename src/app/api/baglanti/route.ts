const BASLIK = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };
const DEPO = process.env.YANIT_URL ?? "https://fourpoint-yanit.fourpointmedya.workers.dev";
const HEX = /^[0-9a-f]{64}$/;
const hexMi = (x: unknown): x is string => typeof x === "string" && HEX.test(x);

/**
 * Müşteri koduyla açılan link (/hafta?k=FP-…). { kimlik } planın şifreli anahtarını verir, 7 gün
 * dolduysa 410 döner; { plan } o sayfaya kod verilip verilmediğini söyler. Kaynak: araclar/yanit.
 */
export async function POST(istek: Request) {
  const g = (await istek.json().catch(() => null)) as Record<string, unknown> | null;
  const govde = hexMi(g?.kimlik) ? { kimlik: g.kimlik } : hexMi(g?.plan) ? { plan: g.plan } : null;
  if (!govde) return Response.json({ hata: "veri" }, { status: 400, headers: BASLIK });
  try {
    const y = await fetch(`${DEPO}/baglanti`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(govde), cache: "no-store", signal: AbortSignal.timeout(8000) });
    return Response.json(await y.json(), { status: y.status, headers: BASLIK });
  } catch {
    return Response.json({ hata: "ulasilamadi" }, { status: 502, headers: BASLIK });
  }
}
