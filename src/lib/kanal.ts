/**
 * Ziyaretçi siteye hangi kanaldan geldi? Form ve WhatsApp bağlantıları bunu
 * taleple birlikte yollar, CRM'de "nereden geldi" olarak görünür.
 *
 * Yalnızca giriş adresine ve yönlendiren siteye bakılır; sonuç sayfanın
 * belleğinde durur, çereze ya da tarayıcı deposuna yazılmaz.
 */
export interface Kanal {
  ad: string;
  kampanya: string;
  /** Ziyaretçinin siteye girdiği sayfa */
  sayfa: string;
}

const SITELER: [RegExp, string][] = [
  [/instagram|^ig$/, "Instagram"],
  [/facebook|^fb$|(^|\.)fb\.(com|me)$/, "Facebook"],
  [/google/, "Google"],
  [/youtube|youtu\.be/, "YouTube"],
  [/tiktok/, "TikTok"],
  [/linkedin|lnkd\.in/, "LinkedIn"],
  [/whatsapp/, "WhatsApp"],
  [/bing\.|yandex\.|duckduckgo|yahoo\./, "Arama motoru"],
];
const tani = (s: string) => SITELER.find(([r]) => r.test(s))?.[1];
const temiz = (s: string, n: number) => s.replace(/[[\],\u0000-\u001f]/g, " ").trim().slice(0, n);

export function kanalBul(adres: string, gelinen: string): Kanal {
  const u = new URL(adres);
  const p = u.searchParams;
  const kaynak = (p.get("utm_source") ?? "").toLowerCase();
  const ucretli = /cpc|ppc|paid|ads?$|reklam/.test((p.get("utm_medium") ?? "").toLowerCase());
  let host = "";
  try {
    host = new URL(gelinen).hostname.replace(/^www\./, "");
  } catch {
    // yönlendiren yok
  }
  if (host === u.hostname.replace(/^www\./, "")) host = "";

  let ad: string;
  if (p.has("gclid") || p.has("gbraid") || p.has("wbraid")) ad = "Google reklamı";
  else if (kaynak) ad = (tani(kaynak) ?? temiz(kaynak, 40)) + (ucretli ? " reklamı" : "");
  else if (host) ad = tani(host) ?? temiz(host, 50);
  else if (p.has("fbclid")) ad = "Facebook ya da Instagram";
  else ad = "Doğrudan";
  return { ad, kampanya: temiz(p.get("utm_campaign") ?? "", 100), sayfa: temiz(u.pathname, 70) };
}

let bulunan: Kanal | null = null;
/** Tarayıcıda: ilk çağrıdaki adres ve yönlendiren geçerlidir, site içinde gezinmek sonucu değiştirmez. */
export function kanal(): Kanal {
  return (bulunan ??= kanalBul(location.href, document.referrer));
}
export const kanalMetni = () => JSON.stringify(kanal());

/** Sunucuda: formdan gelen metin ziyaretçinin elindedir, yalnızca beklenen alanlar alınır. */
export function kanalCoz(ham: string): Kanal {
  let g: Partial<Record<keyof Kanal, unknown>> = {};
  try {
    g = JSON.parse(ham.slice(0, 600)) ?? {};
  } catch {
    // boş ya da bozuk: kanal bilinmiyor
  }
  const al = (k: keyof Kanal, n: number) => (typeof g[k] === "string" ? temiz(g[k], n) : "");
  return { ad: al("ad", 60) || "Web sitesi", kampanya: al("kampanya", 100), sayfa: al("sayfa", 70) };
}

/** WhatsApp bağlantısının mesajına kanal izini ekler. Worker bunu okur (araclar/talep). */
export function izliAdres(href: string, k: Kanal): string {
  const u = new URL(href);
  const metin = u.searchParams.get("text") || "Merhaba, sitenizden yazıyorum.";
  if (metin.includes("[Site: ")) return href;
  return `${u.origin}${u.pathname}?text=${encodeURIComponent(`${metin}\n\n[Site: ${k.ad}, ${k.sayfa}]`)}`;
}
