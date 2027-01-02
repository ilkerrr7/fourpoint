import { bilgi } from "@/lib/onizleme/bilgi";

const ka = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** Önizleme isteğine sayfanın kendisini, müşterinin adı ve konusu yazan başlık ve kapakla verir (next.config.ts, ONIZLEME). */
export async function GET(istek: Request, { params }: { params: Promise<{ yol: string[] }> }) {
  const { yol } = await params, u = new URL(istek.url), k = u.searchParams.get("k") ?? "", b = await bilgi(yol, k, u.origin);
  if (!b) {
    // Adı listede olmayan sayfa (ör. /teklif/piguet) olduğu gibi kalır.
    const y = yol.every((x) => /^[a-z0-9-]+$/.test(x)) ? await fetch(`${u.origin}/${yol.join("/")}/index.html`) : null;
    return new Response(y?.ok ? await y.text() : "Sayfa bulunamadı.", { status: y?.ok ? 200 : 404, headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex, nofollow" } });
  }
  const baslik = b.ad ? `${b.ad}: ${b.konu}` : b.konu, kapak = `${u.origin}/api/kapak/${yol.join("/")}${k ? `?k=${encodeURIComponent(k)}` : ""}`;
  const html = await (await fetch(u.origin + b.dosya)).text();
  const etiket = `<title>${ka(baslik)} | Four Point</title><meta property="og:title" content="${ka(baslik)}"><meta property="og:description" content="${ka(b.ne)}"><meta property="og:image" content="${ka(kapak)}"><meta property="og:image:type" content="image/png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image">`;
  return new Response(html.replace(/<title>[^<]*<\/title>|<meta (?:property="og:|name="twitter:)[^>]*>/g, "").replace(/<meta charset="?utf-8"?\s*\/?>/i, (x) => x + etiket), { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" } });
}
