import { rakipOku } from "@/lib/panel/meta";
import { anahtarOku, paketAc, PANEL_BASLIK, sifreHatasi } from "@/lib/panel/paket";

/** Rakiplerin güncel Instagram sayıları: /api/panel/rakip?kadi=a,b,c. Okunamayan hesap null döner. */
export async function GET(istek: Request) {
  const paket = await paketAc(anahtarOku(istek));
  if (!paket) return sifreHatasi();
  const token = process.env.META_PANEL_TOKEN;
  // Sorguyu ajansın kendi Instagram hesabı yapar; kim sorarsa sorsun sonuç aynıdır.
  const ig = Object.entries(paket.ig).find(([, m]) => m === "Fourpoint")?.[0];
  const adlar = (new URL(istek.url).searchParams.get("kadi") ?? "").split(",").filter((k) => /^[a-z0-9._]{2,30}$/.test(k));
  if (!token || !ig || !adlar.length) return Response.json({ canli: false, rakip: {} }, { headers: PANEL_BASLIK });
  const s = await Promise.allSettled(adlar.slice(0, 20).map((k) => rakipOku(token, ig, k)));
  return Response.json(
    { canli: true, rakip: Object.fromEntries(s.map((x, i) => [adlar[i], x.status === "fulfilled" ? x.value : null])) },
    { headers: PANEL_BASLIK },
  );
}
