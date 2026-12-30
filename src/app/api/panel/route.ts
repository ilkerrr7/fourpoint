import { canliOku } from "@/lib/panel/meta";
import { paketAc } from "@/lib/panel/paket";

export const maxDuration = 30;

const BASLIK = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };

/** Müşteri merkezinin (/panel) verisi. Anahtar yalnızca Authorization başlığında gelir, adrese yazılmaz. */
export async function GET(istek: Request) {
  const anahtar = /^Bearer ([\w-]+)$/.exec(istek.headers.get("authorization") ?? "")?.[1];
  const paket = anahtar ? await paketAc(anahtar) : null;
  if (!paket) return Response.json({ hata: "sifre" }, { status: 401, headers: BASLIK });

  const { hesap, ig, yedek, ...ek } = paket;
  const token = process.env.META_PANEL_TOKEN;
  const canli = token ? await canliOku(token, hesap, ig) : null;
  // Meta'dan hiçbir şey okunamadıysa (token yok ya da süresi dolmuş) son kayıt gider.
  const dolu = canli && canli.hesap.length + canli.ig.length > 0;
  return Response.json(
    { ...ek, veri: dolu ? canli : yedek, canli: Boolean(dolu), neden: dolu ? null : token ? "okunamadi" : "token-yok" },
    { headers: BASLIK },
  );
}
