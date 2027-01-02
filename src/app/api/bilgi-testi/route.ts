const BASLIK = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };
const DEPO = process.env.EGITIM_URL ?? "https://fourpoint-egitim.fourpointmedya.workers.dev";

/**
 * Çalışanların bilgi testi sonuçları (/bilgi-testi yazar, /bilgi-testi-sonuc okur). Çalışan takma ad
 * seçer; IP adresi iletilmez ve saklanmaz. Yetki ve puanlama: araclar/egitim.
 */
export async function POST(istek: Request) {
  const govde = await istek.text();
  // Yönetici soru anahtarını da buradan yeniler (yaklaşık 45 KB).
  if (govde.length > 100_000) return Response.json({ hata: "veri" }, { status: 400, headers: BASLIK });
  try {
    const y = await fetch(DEPO, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: istek.headers.get("authorization") ?? "",
      },
      body: govde,
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    return Response.json(await y.json(), { status: y.status, headers: BASLIK });
  } catch {
    return Response.json({ hata: "ulasilamadi" }, { status: 502, headers: BASLIK });
  }
}
