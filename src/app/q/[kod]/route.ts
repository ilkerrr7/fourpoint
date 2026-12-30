// Basılı QR'ların kalıcı adresi. Müşteri paneline yönlendirir, burada müşteri bilgisi yoktur. Bu dosya kaldırılmaz.
// Okutmayı panel sayar. Geri dönüş: bu dosyanın önceki hali (/rapor sayfası duruyor).
const PANEL = "https://fourpoint-panel.fourpointmedya.workers.dev";

export async function GET(istek: Request, { params }: { params: Promise<{ kod: string }> }) {
  const { kod } = await params;
  const baslik = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "no-referrer" };
  if (!/^[a-z0-9]{16,40}$/.test(kod)) return new Response("Bu bağlantı bulunamadı.", { status: 404, headers: { ...baslik, "Content-Type": "text/plain; charset=utf-8" } });
  return new Response(null, { status: 302, headers: { ...baslik, Location: `${PANEL}/q/${kod}${new URL(istek.url).searchParams.has("ic") ? "?ic=1" : ""}` } });
}
