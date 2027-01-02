import { anahtarOku, paketAc, PANEL_BASLIK, sifreHatasi } from "@/lib/panel/paket";

const DEPO = process.env.YANIT_URL ?? "https://fourpoint-yanit.fourpointmedya.workers.dev";

/** CRM'de müşteri linkleri: kod verme, 7 gün uzatma, kapatma. Kodlar tarayıcıda şifrelenir. Kaynak: araclar/yanit. */
export async function POST(istek: Request) {
  if (!(await paketAc(anahtarOku(istek)))) return sifreHatasi();
  const g = (await istek.json().catch(() => null)) as { planlar?: unknown; yaz?: unknown } | null;
  try {
    const y = await fetch(`${DEPO}/baglanti/crm`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: istek.headers.get("authorization")! },
      body: JSON.stringify({ planlar: Array.isArray(g?.planlar) ? g.planlar : [], yaz: g?.yaz }),
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    return Response.json(await y.json(), { status: y.status, headers: PANEL_BASLIK });
  } catch {
    return Response.json({ hata: "ulasilamadi" }, { status: 502, headers: PANEL_BASLIK });
  }
}
