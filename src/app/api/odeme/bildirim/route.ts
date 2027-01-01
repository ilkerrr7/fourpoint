import { ODEME_BASLIK, ODEME_DEPO } from "@/lib/odeme";

/**
 * PayTR mağaza panelindeki "Bildirim URL". Gövde olduğu gibi Worker'a gider,
 * imza orada denetlenir. Worker'a ulaşılamazsa "OK" dönülmez, PayTR yeniden gönderir.
 */
export async function POST(istek: Request) {
  const metin = (t: string, status: number) => new Response(t, { status, headers: { ...ODEME_BASLIK, "Content-Type": "text/plain" } });
  try {
    const y = await fetch(`${ODEME_DEPO}/bildirim`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: await istek.text(),
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    return metin(await y.text(), y.status);
  } catch {
    return metin("ulasilamadi", 502);
  }
}
