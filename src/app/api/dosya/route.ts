import { KOD } from "@/lib/qr";

const BASLIK = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };
const DEPO = process.env.DOSYA_URL ?? "https://fourpoint-dosya.fourpointmedya.workers.dev";
const EN_COK = 1_250_000;
const hata = (ad: string, status: number) => Response.json({ hata: ad }, { status, headers: BASLIK });

/** ?id=<32 hex>&n=<parça>. Geçersizse null. */
function adres(istek: Request) {
  const s = new URL(istek.url).searchParams, id = s.get("id") ?? "", n = s.get("n") ?? "";
  return /^[0-9a-f]{32}$/.test(id) && /^\d{1,2}$/.test(n) ? `${DEPO}/dosya?id=${id}&n=${Number(n)}` : null;
}

/**
 * Müşterinin plan sayfasından eklediği görsel ve videolar. Dosya tarayıcıda parça parça
 * şifrelenir; anahtarı yalnız bağlantının # kısmında durur, buraya gelmez. Kaynak: araclar/dosya.
 */
export async function GET(istek: Request) {
  const a = adres(istek);
  if (!a) return hata("veri", 400);
  try {
    const y = await fetch(a, { cache: "no-store", signal: AbortSignal.timeout(15000) });
    if (!y.ok) return hata("yok", y.status === 404 ? 404 : 502);
    return new Response(new Uint8Array(Buffer.from(await y.text(), "base64")), { headers: { ...BASLIK, "Content-Type": "application/octet-stream" } });
  } catch {
    return hata("ulasilamadi", 502);
  }
}

export async function POST(istek: Request) {
  const a = adres(istek), kod = istek.headers.get("x-kod") ?? "";
  if (!a || !KOD.test(kod) || Number(istek.headers.get("content-length") ?? 0) > EN_COK) return hata("veri", 400);
  const d = Buffer.from(await istek.arrayBuffer());
  if (!d.length || d.length > EN_COK) return hata("veri", 400);
  try {
    const y = await fetch(a, { method: "POST", headers: { "x-kod": kod, "Content-Type": "text/plain" }, body: d.toString("base64"), cache: "no-store", signal: AbortSignal.timeout(20000) });
    return Response.json(await y.json(), { status: y.status, headers: BASLIK });
  } catch {
    return hata("ulasilamadi", 502);
  }
}

/** Müşteri kendi gönderdiği dosyayı siler. Kodun o dosyaya ait olup olmadığına depo bakar. */
export async function DELETE(istek: Request) {
  const a = adres(istek), kod = istek.headers.get("x-kod") ?? "";
  if (!a || !KOD.test(kod)) return hata("veri", 400);
  try {
    const y = await fetch(a, { method: "DELETE", headers: { "x-kod": kod }, cache: "no-store", signal: AbortSignal.timeout(15000) });
    return Response.json(await y.json(), { status: y.status, headers: BASLIK });
  } catch {
    return hata("ulasilamadi", 502);
  }
}
