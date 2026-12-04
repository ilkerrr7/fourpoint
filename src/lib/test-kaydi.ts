import { useSyncExternalStore } from "react";
import type { Cevap } from "@/lib/saglik-testi";
import { BUYUME_SURUMU, TEST_SURUMU } from "@/lib/test-sabitleri";

/**
 * Reklam Sağlık Testi'nin ve ikinci katının (Büyüme Testi) tarayıcıdaki
 * kaydı: menünün puanı hatırlaması.
 *
 * Test bitince (components/hizmetler/SaglikTesti) cevaplar ve sonucun kısa
 * özeti localStorage'a yazılır. Üst menü (puan bağlantısı, Hizmetler
 * panelindeki kart, telefon menüsü) buradan okur; test sayfası da sonucu
 * buradan geri açar. Kayıt bize gönderilmez, yalnızca bu tarayıcıda durur;
 * "Testi baştan al" ya da menüdeki "Puanı sil" siler.
 *
 * lib/cookie-consent.ts ile aynı desen: useSyncExternalStore, sunucu HTML'i
 * her zaman "kayıt yok" durumuyla çıkar, effect içinde setState gerekmez.
 * Değer olarak yalnızca "use client" bileşenlerinden içe aktarılır.
 */

export const TEMEL_KAYDI = "fp-reklam-testi";
export const BUYUME_KAYDI = "fp-buyume-testi";
type Anahtar = typeof TEMEL_KAYDI | typeof BUYUME_KAYDI;

const SURUMLER: Record<Anahtar, number> = { [TEMEL_KAYDI]: TEST_SURUMU, [BUYUME_KAYDI]: BUYUME_SURUMU };
const DEGISIM_OLAYI = "reklam-testi-degisti";

export interface TestKaydi {
  surum: number;
  /** Soru id'si → cevap; test sayfası sonucu bununla geri açar */
  cevaplar: Record<string, Cevap>;
  puan: number;
  /** Sonuç bandının başlığı (lib/saglik-testi.ts) */
  bant: string;
  /** En önemli eksik ve onu kapatan hizmet (site içi yol); eksik yoksa null */
  ilkAdim: { konu: string; etiket: string; href: string } | null;
}

const GECERLI_CEVAPLAR: readonly string[] = ["evet", "bilmiyorum", "hayir"];

/** Yalnızca site içi yol: "/hizmetler#..." olur, "//başka-site" ya da "javascript:" olmaz. */
function siteIciYol(deger: unknown): deger is string {
  return typeof deger === "string" && deger.startsWith("/") && !deger.startsWith("//");
}

/** localStorage elle de değiştirilebilir: biçimi ya da sürümü tutmayan kayıt yok sayılır. */
function cozumle(ham: string, surum: number): TestKaydi | null {
  let veri: unknown;
  try {
    veri = JSON.parse(ham);
  } catch {
    return null;
  }
  if (!veri || typeof veri !== "object") return null;
  const kayit = veri as Record<string, unknown>;

  if (kayit.surum !== surum) return null;
  const { puan, bant } = kayit;
  if (typeof puan !== "number" || !Number.isInteger(puan) || puan < 0 || puan > 100) return null;
  if (typeof bant !== "string") return null;

  if (!kayit.cevaplar || typeof kayit.cevaplar !== "object") return null;
  const cevaplar: Record<string, Cevap> = {};
  for (const [id, cevap] of Object.entries(kayit.cevaplar as Record<string, unknown>)) {
    if (typeof cevap !== "string" || !GECERLI_CEVAPLAR.includes(cevap)) return null;
    cevaplar[id] = cevap as Cevap;
  }

  let ilkAdim: TestKaydi["ilkAdim"] = null;
  if (kayit.ilkAdim !== null) {
    const adim = kayit.ilkAdim as Record<string, unknown> | undefined;
    if (!adim || typeof adim.konu !== "string" || typeof adim.etiket !== "string") return null;
    if (!siteIciYol(adim.href)) return null;
    ilkAdim = { konu: adim.konu, etiket: adim.etiket, href: adim.href };
  }

  return { surum, cevaplar, puan, bant, ilkAdim };
}

// useSyncExternalStore her okumada aynı kayıt için aynı nesneyi ister:
// ham metin değişmedikçe önceki çözümleme döner (anahtar başına).
const onbellek = new Map<Anahtar, { ham: string | null; kayit: TestKaydi | null }>();

export function kaydiOku(anahtar: Anahtar): TestKaydi | null {
  let ham: string | null;
  try {
    ham = localStorage.getItem(anahtar);
  } catch {
    return null;
  }
  const onceki = onbellek.get(anahtar);
  if (onceki && onceki.ham === ham) return onceki.kayit;
  const kayit = ham ? cozumle(ham, SURUMLER[anahtar]) : null;
  onbellek.set(anahtar, { ham, kayit });
  return kayit;
}

/** Yazabildiyse true; depolama kapalıysa (bazı gizli sekmeler) false. */
export function kaydiYaz(anahtar: Anahtar, kayit: TestKaydi): boolean {
  try {
    localStorage.setItem(anahtar, JSON.stringify(kayit));
  } catch {
    return false;
  }
  window.dispatchEvent(new Event(DEGISIM_OLAYI));
  return true;
}

export function kaydiSil(...anahtarlar: Anahtar[]): void {
  for (const anahtar of anahtarlar) {
    try {
      localStorage.removeItem(anahtar);
    } catch {
      // depolama kapalı: silinecek bir kayıt da yok
    }
  }
  window.dispatchEvent(new Event(DEGISIM_OLAYI));
}

/** Menüdeki "Puanı sil" ve temel testin sıfırlanması: iki katın kaydı birlikte gider. */
export function tumKayitlariSil(): void {
  kaydiSil(TEMEL_KAYDI, BUYUME_KAYDI);
}

function aboneOl(degisti: () => void): () => void {
  // başka bir sekmede yapılan ya da silinen test (key null: depolama temizlendi)
  const depolama = (olay: StorageEvent) => {
    if (olay.key === null || olay.key === TEMEL_KAYDI || olay.key === BUYUME_KAYDI) degisti();
  };
  window.addEventListener(DEGISIM_OLAYI, degisti);
  window.addEventListener("storage", depolama);
  return () => {
    window.removeEventListener(DEGISIM_OLAYI, degisti);
    window.removeEventListener("storage", depolama);
  };
}

const sunucudaKayitYok = (): TestKaydi | null => null;
const temeliOku = () => kaydiOku(TEMEL_KAYDI);
const buyumeyiOku = () => kaydiOku(BUYUME_KAYDI);

/** Temel testin kaydı; sunucuda ve hidrasyon sırasında null. */
export function useTestKaydi(): TestKaydi | null {
  return useSyncExternalStore(aboneOl, temeliOku, sunucudaKayitYok);
}

/** İkinci katın (Büyüme Testi) kaydı; sunucuda ve hidrasyon sırasında null. */
export function useBuyumeKaydi(): TestKaydi | null {
  return useSyncExternalStore(aboneOl, buyumeyiOku, sunucudaKayitYok);
}
