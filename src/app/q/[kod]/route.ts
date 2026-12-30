import { KOD, okut } from "@/lib/qr";

// Bağlantı önizlemesi yapan programlar okutma sayılmaz.
const BOT = /bot|crawl|spider|preview|facebookexternalhit|whatsapp|telegram|curl|wget|headless/i;
const cihaz = (ua: string) => (/iphone|ipad/i.test(ua) ? "iphone" : /android/i.test(ua) ? "android" : "bilgisayar");

/** Basılı QR'ın açtığı adres. ?ic=1 ekipten gelen açılıştır, sayılmaz. */
export async function GET(istek: Request, { params }: { params: Promise<{ kod: string }> }) {
  const { kod } = await params;
  const baslik = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "no-referrer" };
  const yok = () => new Response("Bu bağlantı bulunamadı.", { status: 404, headers: { ...baslik, "Content-Type": "text/plain; charset=utf-8" } });
  if (!KOD.test(kod)) return yok();
  const ua = istek.headers.get("user-agent") ?? "";
  const say = !BOT.test(ua) && !new URL(istek.url).searchParams.has("ic");
  const hedef = say ? await okut(kod, cihaz(ua)) : "/rapor";
  if (!hedef) return yok();
  return new Response(null, { status: 302, headers: { ...baslik, Location: `${hedef}?k=${kod}` } });
}

/** Önizleme yoklaması okutma değildir. */
export async function HEAD() {
  return new Response(null, { status: 200, headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" } });
}
