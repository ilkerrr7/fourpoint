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
      "Ada küçük: aynı reklam aynı kişilere kısa sürede defalarca gösterilir. Reklamı ezberleyen artık tıklamaz, maliyet de yükselir.",
    yapiyoruz: `Aynı kişiye kaç kez gösterildiğini izleriz; yorulan kreatifi en geç ${SOZ.kreatifYenileme} içinde yenisiyle değiştiririz.`,
  },
  {
    baslik: "Tek ada, birbirine benzemeyen kitleler",
    eksik:
      "Yerleşikler, üniversite öğrencileri ve ziyaretçiler aynı reklama aynı tepkiyi vermez. Hepsine aynı reklamı gösterirseniz hiçbirine tam hitap edemezsiniz.",
    yapiyoruz:
      "Kitleleri konuma, yaşa ve dile göre ayrı kurar, hangisinin müşteri getirdiğini ayrı satırlarda gösteririz.",
  },
  {
    baslik: "Adaya yeni gelen önce haritaya bakar",
    eksik:
      "İşletmenizi bilmeyen kişi “yakınımdaki” diye arar. Google Haritalar profiliniz eksikse rakibinizi bulur.",
    yapiyoruz:
      "Google İşletme Profili'nizi eksiksiz doldurur, fotoğrafları yükler, müşterilerinizden kolayca yorum isteyebileceğiniz bir düzen kurarız. Sıralamayı yalnızca Google belirler; ilk sırayı garanti etmeyiz.",
  },
];

/** Adada verdiğimiz hizmetler; ayrıntısı /hizmetler sayfasında. */
export const KIBRIS_HIZMETLERI: { ad: string; ozet: string; href: string }[] = [
  {
    ad: "Instagram ve Facebook reklam yönetimi",
    ozet: "Amaç beğeni değil; mesaj, arama ve randevu.",
    href: "/hizmetler#hizmetler-meta",
  },
  {
    ad: "Google Arama ve Haritalar",
    ozet: "Google'da arayan sizi bulsun.",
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
      "Kuzey Kıbrıs'taki işletmelerin Instagram, Facebook ve Google reklamlarını yönetiyoruz: kampanyayı kurar, ölçümü yapar, sonucu her hafta raporlarız. Her hizmetin kapsamı Hizmetler sayfasında ayrıntısıyla yazılı.",
  },
  {
    question: "KKTC'de ofisiniz var mı?",
    answer:
      "Hayır. Ofisimiz İstanbul Bomonti'de. Adadaki işletmelerle yüz yüze görüşmeye randevuyla geliyoruz; reklam yönetimini, ölçümü ve raporlamayı uzaktan yapıyoruz.",
  },
  {
    question: "Kuzey Kıbrıs'ta hangi bölgelere hizmet veriyorsunuz?",
    answer: `${KIBRIS_BOLGELERI.join(", ")} başta olmak üzere Kuzey Kıbrıs'ın tamamına. Reklamı işletmenizin çevresindeki yarıçapa ya da seçtiğiniz bölgelere göre hedefleriz.`,
  },
  {
    question: "Reklam bütçesini kime ödüyorum?",
    answer:
      "Doğrudan Meta'ya ya da Google'a; bize değil. Ajans ücreti ayrı bir kalemdir ve başlamadan önce yazılı olarak bildirilir. Reklam hesabı sizin adınıza kalır, şifrenizi istemeyiz.",
  },
  {
    question: "Adada çekim yapıyor musunuz?",
    answer:
      "Hayır. Neyi, nasıl çekeceğinizi yazan bir liste göndeririz; telefonunuzla çektiğiniz fotoğraf ve videoları reklama uygun ölçüye ve kurguya getiririz.",
  },
  {
    question: "Uzun süreli sözleşme şart mı?",
    answer:
      "Hayır. Bir aylık sözleşmeyle başlayabilirsiniz; süre ve ayrılık koşulu imzadan önce konuşulur ve sözleşmede yazar. Ayrılırsanız reklam hesabı, ölçüm kurulumu ve kitleler zaten sizin adınıza kayıtlıdır.",
  },
];
