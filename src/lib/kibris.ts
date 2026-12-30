/**
 * Kuzey Kıbrıs (KKTC) sayfasının metni: tek kaynak.
 *
 * Kural sitenin geri kalanıyla aynı: doğru olmayan hiçbir şey yazılmaz.
 * 2026-12-17 itibarıyla doğru olanlar (sahibi bildirdi): KKTC'de ofis yok,
 * ekip adada randevuyla yüz yüze görüşüyor, reklam yönetimi uzaktan yürüyor.
 * Adada müşteri, ofis ya da çekim ekibi olduğunda metin burada güncellenir;
 * sayfa ve SSS yapısal verisi aynı diziden okur.
 */
import type { FaqItem } from "@/lib/faq";
import { SOZ } from "@/lib/sozler";

export const KIBRIS_YOLU = "/kibris";

/** Sayfada ve SSS'de adı geçen bölgeler. */
export const KIBRIS_BOLGELERI = ["Lefkoşa", "Girne", "Gazimağusa", "Güzelyurt", "İskele", "Lefke"];

/** Adada reklamı Türkiye'den ayıran üç durum ve karşılığında yaptığımız iş. */
export const KIBRIS_FARKLARI: { baslik: string; eksik: string; yapiyoruz: string }[] = [
  {
    baslik: "Küçük pazarda reklam çabuk yorulur",
    eksik:
      "Ada küçük, aynı reklam aynı kişinin karşısına kısa sürede defalarca çıkıyor. İnsan ezberlediği reklama tıklamaz, maliyet artar.",
    yapiyoruz: `Bir kişinin reklamı kaç kez gördüğüne bakarız. Eskiyen reklamı en geç ${SOZ.kreatifYenileme} içinde değiştiririz.`,
  },
  {
    baslik: "Tek ada, çok farklı müşteriler",
    eksik:
      "Adada yaşayan, üniversite için gelen ve tatile gelen aynı şeye bakmıyor. Hepsine aynı reklamı gösterirseniz kimseye tam uymuyor.",
    yapiyoruz:
      "Yere, yaşa ve dile göre ayrı reklam hazırlar, hangisinin müşteri getirdiğini ayrı ayrı gösteririz.",
  },
  {
    baslik: "Adaya yeni gelen önce haritaya bakar",
    eksik:
      "İşletmenizi bilmeyen kişi “yakınımdaki” diye arar. Google Haritalar profiliniz eksikse karşısına rakibiniz çıkar.",
    yapiyoruz:
      "Google İşletme Profili'nizi eksiksiz doldurur, fotoğrafları yükler, müşterilerinizden yorum ister, yorumlara cevap yazarız. Sıraya yalnızca Google karar verir.",
  },
];

/** Adada verdiğimiz hizmetler; ayrıntısı /hizmetler sayfasında. */
export const KIBRIS_HIZMETLERI: { ad: string; ozet: string; href: string }[] = [
  {
    ad: "Marka ve rakip analizi",
    ozet: "İnternette nasıl göründüğünüz, yorumlarınız, adadaki rakipleriniz.",
    href: "/hizmetler#marka-itibar",
  },
  {
    ad: "Instagram ve Facebook reklam yönetimi",
    ozet: "Mesaj, arama ve randevu getiren reklamlar.",
    href: "/hizmetler#hizmetler-meta",
  },
  {
    ad: "Google Arama ve Haritalar",
    ozet: "Sizi arayan kişinin karşısına siz çıkın.",
    href: "/hizmetler#hizmetler-google",
  },
  {
    ad: "Ölçüm altyapısı",
    ozet: `Erişimden sonra ${SOZ.olcumKurulumu} içinde kurulu ve test edilmiş.`,
    href: "/hizmetler#olcum-altyapisi",
  },
  {
    ad: "Reklam içeriği",
    ozet: "Gönderdiğiniz fotoğraf ve videoları reklama uygun ölçüye ve kurguya getiririz.",
    href: "/hizmetler#icerik-reels",
  },
];

/** Sayfadaki SSS ve FAQPage yapısal verisi. */
export const KIBRIS_SSS: FaqItem[] = [
  {
    question: "Kıbrıs'ta reklam ajansı olarak ne yapıyorsunuz?",
    answer:
      "Önce markanıza ve adadaki rakiplerinize bakarız. Sonra Instagram, Facebook ve Google reklamlarınızı yönetir, ne geldiğini her hafta konuşuruz. Hepsi Hizmetler sayfasında yazılı.",
  },
  {
    question: "KKTC'de ofisiniz var mı?",
    answer:
      "Hayır. Ofisimiz İstanbul Bomonti'de. Adadaki işletmelerle yüz yüze görüşmeye randevuyla geliyoruz; reklam yönetimi, ölçüm ve raporlama uzaktan yürür.",
  },
  {
    question: "Kuzey Kıbrıs'ta hangi bölgelere hizmet veriyorsunuz?",
    answer: `${KIBRIS_BOLGELERI.join(", ")} başta olmak üzere Kuzey Kıbrıs'ın tamamına. Reklamınız işletmenizin çevresinde ya da sizin seçtiğiniz bölgelerde çıkar.`,
  },
  {
    question: "Reklam bütçesini kime ödüyorum?",
    answer:
      "Doğrudan Meta'ya ya da Google'a, bize değil. Bizim ücretimizi ayrı yazar, başlamadan önce göndeririz. Hesap sizin adınıza kalır, şifrenizi istemeyiz.",
  },
  {
    question: "Adada çekim yapıyor musunuz?",
    answer:
      "Çekim ihtiyacını ilk görüşmede birlikte planlarız. Çekim olmadan da başlanabilir: gönderdiğiniz fotoğraf ve videoları reklama uygun ölçüye ve kurguya getiririz.",
  },
  {
    question: "Uzun süreli sözleşme şart mı?",
    answer:
      "Hayır. Aylık çalışabilirsiniz. Aylık çalışmada çıkış cezası yoktur. Ayrılırsanız reklam hesabı, ölçüm kurulumu ve kitleler zaten sizin adınıza kayıtlıdır.",
  },
];
