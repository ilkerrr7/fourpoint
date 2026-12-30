import { anahtarOku, paketAc, PANEL_BASLIK, sifreHatasi } from "@/lib/panel/paket";
import { KOD, raporYaz, type Sifreli } from "@/lib/qr";

const B64 = /^[A-Za-z0-9+/]+=*$/;

/** CRM'in hazırladığı raporu kaydeder ya da (rapor: null) kaldırır. Rapor buraya tarayıcıda şifrelenmiş gelir. */
export async function POST(istek: Request) {
  const k = anahtarOku(istek);
  if (!(await paketAc(k))) return sifreHatasi();
  const g = (await istek.json().catch(() => null)) as { kod?: unknown; ad?: unknown; rapor?: Partial<Sifreli> | null } | null;
  const r = g?.rapor ?? null;
  const uygun = typeof g?.kod === "string" && KOD.test(g.kod) && typeof g.ad === "string" && (r === null || (typeof r.v === "string" && typeof r.c === "string" && r.v.length === 16 && r.c.length < 1_800_000 && B64.test(r.c)));
  if (!uygun) return Response.json({ hata: "veri" }, { status: 400, headers: PANEL_BASLIK });
  const y = await raporYaz(g.kod as string, (g.ad as string).slice(0, 80), r as Sifreli | null, `Bearer ${k}`);
  return Response.json({ tamam: Boolean(y.veri?.tamam) }, { status: y.veri?.tamam ? 200 : 502, headers: PANEL_BASLIK });
}
