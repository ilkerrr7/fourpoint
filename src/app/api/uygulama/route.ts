/**
 * Müşteri sayfasının (/hafta) ana ekran uygulaması. Uygulama müşterinin kendi linkiyle
 * açıldığı için manifest linkteki koda göre üretilir; kod hiçbir yere yazılmaz.
 */
export function GET(istek: Request) {
  const k = new URL(istek.url).searchParams.get("k") ?? "";
  if (!/^[A-Za-z0-9-]{4,60}$/.test(k)) return Response.json({ hata: "kod" }, { status: 400, headers: { "Cache-Control": "no-store" } });
  const simge = (ad: string, boy: number, purpose: string) => ({ src: `/icons/${ad}.png`, sizes: `${boy}x${boy}`, type: "image/png", purpose });
  const git = (ad: string, yer: string) => ({ name: ad, url: `/hafta?k=${k}#${yer}` });
  return new Response(
    JSON.stringify({
      id: "/hafta",
      name: "Four Point",
      short_name: "Four Point",
      lang: "tr",
      start_url: `/hafta?k=${k}`,
      scope: "/hafta",
      display: "standalone",
      background_color: "#F7F4EE",
      theme_color: "#F7F4EE",
      icons: [simge("icon-192", 192, "any"), simge("icon-512", 512, "any"), simge("icon-maskable-512", 512, "maskable")],
      shortcuts: [git("Medya havuzu", "medya"), git("Kayıtlar", "kayit")],
    }),
    { headers: { "Content-Type": "application/manifest+json", "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" } },
  );
}
