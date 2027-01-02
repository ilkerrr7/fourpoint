import { PANEL_BASLIK } from "@/lib/panel/paket";

const DEPO = process.env.GIRIS_URL ?? "https://fourpoint-giris.fourpointmedya.workers.dev";

/** CRM giriş şifresi. Şifrenin kendisi buraya gelmez; kural ve deneme sınırı araclar/giris Worker'ındadır. */
export async function POST(istek: Request) {
  const govde = await istek.text();
  if (govde.length > 1000) return Response.json({ hata: "veri" }, { status: 400, headers: PANEL_BASLIK });
  try {
    const y = await fetch(DEPO, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: istek.headers.get("authorization") ?? "",
        "X-Kim": (istek.headers.get("x-forwarded-for") ?? "").split(",")[0].trim(),
      },
      body: govde,
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    return Response.json(await y.json(), { status: y.status, headers: PANEL_BASLIK });
  } catch {
    return Response.json({ hata: "ulasilamadi" }, { status: 502, headers: PANEL_BASLIK });
  }
}
