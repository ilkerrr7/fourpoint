import { canliOku } from "@/lib/panel/meta";
import { anahtarOku, paketAc, PANEL_BASLIK, sifreHatasi } from "@/lib/panel/paket";

export const maxDuration = 30;

/** Müşteri merkezinin (/panel) verisi. */
export async function GET(istek: Request) {
  const paket = await paketAc(anahtarOku(istek));
  if (!paket) return sifreHatasi();

  const { hesap, ig, yedek, ...ek } = paket;
  const token = process.env.META_PANEL_TOKEN;
  const canli = token ? await canliOku(token, hesap, ig) : null;
  // Meta'dan hiçbir şey okunamadıysa (token yok ya da süresi dolmuş) son kayıt gider.
  const dolu = canli && canli.hesap.length + canli.ig.length > 0;
  return Response.json(
    { ...ek, veri: dolu ? canli : yedek, canli: Boolean(dolu), neden: dolu ? null : token ? "okunamadi" : "token-yok" },
    { headers: PANEL_BASLIK },
  );
}
