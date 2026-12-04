import { useSyncExternalStore } from "react";
import type { Cevap } from "@/lib/saglik-testi";

/**
 * Reklam Sağlık Testi'nin tarayıcıdaki kaydı: menünün puanı hatırlaması.
 *
 * Test bitince (components/hizmetler/SaglikTesti) cevaplar ve sonucun kısa
 * özeti localStorage'a yazılır. Üst menü (puan bağlantısı, Hizmetler
 * panelindeki kart, telefon menüsü) buradan okur; test sayfası da sonucu
 * buradan geri açar. Kayıt bize gönderilmez, yalnızca bu tarayıcıda durur;
 * "Testi baştan al" ya da menüdeki "Sil" siler.
 *
 * lib/cookie-consent.ts ile aynı desen: useSyncExternalStore, sunucu HTML'i
 * her zaman "kayıt yok" durumuyla çıkar, effect içinde setState gerekmez.
 */

export const TEST_KAYDI_ANAHTARI = "fp-reklam-testi";
const DEGISIM_OLAYI = "reklam-testi-degisti";

/**
 * Testin sürümü. lib/saglik-testi.ts'de sorular, puanlar ya da sonuç
 * bantları değişirse bir artırılır: eski kayıtlar yok sayılır, menü artık
 * geçerli olmayan bir puanı göstermez.
 */
export const TEST_SURUMU = 1;

/** Beş soruluk testin tahmini süresi: menü, kartlar ve kısayol tek kaynaktan yazar. */
export const TEST_SURESI = "1 dakika";
export const TEST_SURESI_KISA = "1 dk";

export interface TestKaydi {
  surum: number;
  /** Soru id'si → cevap; test sayfası sonucu bununla geri açar */
  cevaplar: Record<string, Cevap>;
  puan: number;
  /** Sonuç bandının başlığı (lib/saglik-testi.ts SONUC_BANTLARI) */
  bant: string;
  /** En önemli eksik ve onu kapatan hizmet (site içi yol); eksik yoksa null */
  ilkAdim: { konu: string; etiket: string; href: string } | null;
}

const GECERLI_CEVAPLAR: readonly string[] = ["evet", "bilmiyorum", "hayir"];

/** Yalnızca site içi yol: "/hizmetler#..." olur, "//başka-site" ya da "javascript:" olmaz. */
function siteIciYol(deger: unknown): deger is string {
  return typeof deger === "string" && deger.startsWith("/") && !deger.startsWith("//");
}

/** localStorage elle de değiştirilebilir: biçimi tutmayan kayıt yok sayılır. */
function cozumle(ham: string): TestKaydi | null {
  let veri: unknown;
  try {
    veri = JSON.parse(ham);
  } catch {
    return null;
  }
  if (!veri || typeof veri !== "object") return null;
  const kayit = veri as Record<string, unknown>;

  if (kayit.surum !== TEST_SURUMU) return null;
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

  return { surum: TEST_SURUMU, cevaplar, puan, bant, ilkAdim };
}

// useSyncExternalStore her okumada aynı kayıt için aynı nesneyi ister:
// ham metin değişmedikçe önceki çözümleme döner.
let onbellekHam: string | null = null;
let onbellekKayit: TestKaydi | null = null;

export function testKaydiniOku(): TestKaydi | null {
  let ham: string | null;
  try {
    ham = localStorage.getItem(TEST_KAYDI_ANAHTARI);
  } catch {
    return null;
  }
  if (ham !== onbellekHam) {
    onbellekHam = ham;
    onbellekKayit = ham ? cozumle(ham) : null;
  }
  return onbellekKayit;
}

/** Yazabildiyse true; depolama kapalıysa (bazı gizli sekmeler) false. */
export function testKaydiniYaz(kayit: TestKaydi): boolean {
  try {
    localStorage.setItem(TEST_KAYDI_ANAHTARI, JSON.stringify(kayit));
  } catch {
    return false;
  }
  window.dispatchEvent(new Event(DEGISIM_OLAYI));
  return true;
}

export function testKaydiniSil(): void {
  try {
    localStorage.removeItem(TEST_KAYDI_ANAHTARI);
  } catch {
    // depolama kapalı: silinecek bir kayıt da yok
  }
  window.dispatchEvent(new Event(DEGISIM_OLAYI));
}

function aboneOl(degisti: () => void): () => void {
  // başka bir sekmede yapılan ya da silinen test (key null: depolama temizlendi)
  const depolama = (olay: StorageEvent) => {
    if (olay.key === null || olay.key === TEST_KAYDI_ANAHTARI) degisti();
  };
  window.addEventListener(DEGISIM_OLAYI, degisti);
  window.addEventListener("storage", depolama);
  return () => {
    window.removeEventListener(DEGISIM_OLAYI, degisti);
    window.removeEventListener("storage", depolama);
  };
}

const sunucudaKayitYok = (): TestKaydi | null => null;

/** Kayıtlı test sonucu; sunucuda ve hidrasyon sırasında null. */
export function useTestKaydi(): TestKaydi | null {
  return useSyncExternalStore(aboneOl, testKaydiniOku, sunucudaKayitYok);
}
