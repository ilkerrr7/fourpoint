/**
 * Sitede müşteriye verilen sözler: tek kaynak.
 *
 * Hizmetler, Nasıl Çalışıyoruz ve SSS metinleri süreleri buradan okur. Bir
 * söz değişirse yalnızca bu dosya değişir; sayfalar, SSS ve yapısal veri
 * kendiliğinden güncellenir. Buradaki her değer ekibin müşteriye verdiği bir
 * taahhüttür: tutulamayacak bir değer yazılmaz.
 *
 * Değerler cümlenin içine olduğu gibi girer ("… 1 iş günü içinde …"), o yüzden
 * küçük harfle ve birimiyle yazılır. Cümle başında `cumleBasi()` kullanılır.
 */
export const SOZ = {
  /** Ücretsiz keşif görüşmesinin süresi */
  kesifGorusmesi: "15–30 dakika",
  /** Görüşmeden sonra yazılı eksik listesi ve teklif */
  yaziliDonus: "1 iş günü",
  /** Sözleşmeden sonra Meta Pikseli, Dönüşüm API ve Google Etiketi kurulumu */
  olcumKurulumu: "3 iş günü",
  /** Sözleşmeden sonra çekimin en geç yapılacağı süre */
  cekimGunu: "7 gün",
  /** Çekim gününün yaklaşık süresi */
  cekimSuresi: "3–4 saat",
  /** Çekimden (yalnızca Google'da sözleşmeden) sonra plan ve kreatiflerin onaya gelmesi */
  kreatifOnay: "7 iş günü",
  /** Onaydan sonra yayına alma */
  yayin: "1 iş günü",
  /** Haftalık özetin günü */
  haftalikOzet: "her pazartesi",
  /** Aylık raporun teslim aralığı */
  aylikRapor: "ayın ilk 5 iş günü",
  /** Rapordan sonraki değerlendirme görüşmesi ("20 dakikalık", "20 dakikada" diye çekimlenir) */
  degerlendirme: "20 dakika",
  /** Yorulan kreatifin değiştirilmesi */
  kreatifYenileme: "7 gün",
  /** Her içerik ve kreatif için revizyon hakkı */
  revizyon: "2 tur",
  /** Web sitesi teslimi: içerikler ulaştıktan sonra */
  webTekSayfa: "7 iş günü",
  webCokSayfa: "14 iş günü",
  /** Hafta içi mesai saatlerinde yazılan mesaja dönüş */
  mesajDonus: "aynı iş günü",
  /** Ayrılıkta iş ortağı erişimimizin kaldırılması */
  erisimKaldirma: "aynı gün",
} as const;

/**
 * Görüşmeden sonraki yazılı dönüş: eksik görürsek listesi, görmezsek bunu da
 * yazarız. Sahibin onayıyla (Aralık 2026). Reklam Sağlık Testi'nin ikinci
 * katında iki testte de tam puan alana söylenir.
 */
export const YAZILI_DONUS_SOZU = `Görüşmeden sonra ${SOZ.yaziliDonus} içinde yazılı dönüş: değiştirilecek bir şey görürsek listesi, görmezsek bunu da açıkça yazarız. Bizimle çalışmasanız da bu yazı sizde kalır.`;

/**
 * Beklentiler: söz değil. Bunları Meta ve Google'ın sistemleri belirler; sayfa
 * "genellikle" diye yazar ve garanti listesine girmez.
 */
export const BEKLENTI = {
  /** Meta'nın öğrenme dönemi */
  ogrenmeDonemi: "1–2 hafta",
  /** Anlamlı sonuçların netleşmesi */
  anlamliSonuc: "2–4 hafta",
} as const;

const SAYI_YAZI = ["sıfır", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz", "on"];

/** Küçük sayıları yazıyla verir (metindeki adetler listelerden türesin diye): 5 → "beş". */
export function sayiYazi(sayi: number): string {
  return SAYI_YAZI.at(sayi) ?? String(sayi);
}

/** Değeri cümle başına taşır: "her pazartesi" → "Her pazartesi" (Türkçe büyük harf kuralıyla). */
export function cumleBasi(deger: string): string {
  return deger.charAt(0).toLocaleUpperCase("tr-TR") + deger.slice(1);
}

/**
 * Değerin sonundaki sayıyı ve birimini ayırır, rakam şeridi için:
 * "1 iş günü" → { sayi: "1", birim: "iş günü" },
 * "ayın ilk 5 iş günü" → { sayi: "5", birim: "iş günü" }.
 */
export function sayiVeBirim(deger: string): { sayi: string; birim: string } {
  const eslesme = /(\d+(?:–\d+)?)\s+([^\d]+)$/.exec(deger);
  return eslesme ? { sayi: eslesme[1], birim: eslesme[2] } : { sayi: deger, birim: "" };
}
