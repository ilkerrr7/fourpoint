import { anahtarOku, paketAc, PANEL_BASLIK, sifreHatasi } from "@/lib/panel/paket";
import { talepOku } from "@/lib/talep";

/** CRM'in almadığı yeni talepler. Metin şifreli gelir, panelde açılır. */
export async function POST(istek: Request) {
  if (!(await paketAc(anahtarOku(istek)))) return sifreHatasi();
  const g = (await istek.json().catch(() => null)) as { son?: unknown } | null;
  const son = typeof g?.son === "number" && g.son > 0 ? Math.floor(g.son) : 0;
  const L = await talepOku(son, istek.headers.get("authorization")!);
  return L ? Response.json(L, { headers: PANEL_BASLIK }) : Response.json({ hata: "ulasilamadi" }, { status: 502, headers: PANEL_BASLIK });
}
