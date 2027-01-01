import { anahtarOku, paketAc, PANEL_BASLIK, sifreHatasi } from "@/lib/panel/paket";

const DEPO = process.env.TAHSILAT_URL ?? "https://fourpoint-tahsilat.fourpointmedya.workers.dev";

/** Müşteri ödemeleri. Hatırlatma bilgisayar kapalıyken de gitsin diye kayıtlar araclar/tahsilat Worker'ında durur. */
export async function POST(istek: Request) {
  if (!(await paketAc(anahtarOku(istek)))) return sifreHatasi();
  const g = (await istek.json().catch(() => null)) as { yaz?: unknown } | null;
  try {
    const y = await fetch(DEPO, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: istek.headers.get("authorization")! },
      body: JSON.stringify({ yaz: Array.isArray(g?.yaz) ? g.yaz : [] }),
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    return Response.json(await y.json(), { status: y.status, headers: PANEL_BASLIK });
  } catch {
    return Response.json({ hata: "ulasilamadi" }, { status: 502, headers: PANEL_BASLIK });
  }
}
