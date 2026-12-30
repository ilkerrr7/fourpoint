import { depoVar, kayitlariOku, kayitlariYaz, type Kayit } from "@/lib/panel/depo";
import { anahtarOku, paketAc, PANEL_BASLIK, sifreHatasi } from "@/lib/panel/paket";

const cevap = (govde: object, status = 200) => Response.json(govde, { status, headers: PANEL_BASLIK });

const gecerli = (k: unknown): k is Kayit => {
  const x = k as Kayit | null;
  return (
    typeof x === "object" && x !== null &&
    typeof x.id === "string" && /^[\w-]{4,40}$/.test(x.id) &&
    typeof x.tur === "string" && /^[a-z]{2,20}$/.test(x.tur) &&
    // İleri tarihli bir an, sonraki bütün düzeltmeleri engellerdi.
    typeof x.g === "number" && x.g > 0 && x.g < Date.now() + 5 * 6e4 &&
    JSON.stringify(x).length < 30_000
  );
};

/** CRM kayıtları. Depo bağlı değilse `depo: false` döner, panel kayıtları cihazda tutar. */
export async function GET(istek: Request) {
  const anahtar = anahtarOku(istek);
  if (!(await paketAc(anahtar))) return sifreHatasi();
  if (!depoVar) return cevap({ depo: false });
  try {
    return cevap({ depo: true, kayit: await kayitlariOku(anahtar) });
  } catch {
    return cevap({ hata: "depo" }, 502);
  }
}

export async function POST(istek: Request) {
  const anahtar = anahtarOku(istek);
  if (!(await paketAc(anahtar))) return sifreHatasi();
  if (!depoVar) return cevap({ depo: false });
  const { kayit } = ((await istek.json().catch(() => null)) ?? {}) as { kayit?: unknown };
  if (!Array.isArray(kayit) || !kayit.length || kayit.length > 100 || !kayit.every(gecerli))
    return cevap({ hata: "gecersiz" }, 400);
  try {
    await kayitlariYaz(anahtar, kayit);
    return cevap({ depo: true, tamam: true });
  } catch {
    return cevap({ hata: "depo" }, 502);
  }
}
