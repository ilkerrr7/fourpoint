import { SOZ, BEKLENTI, cumleBasi, sayiVeBirim } from "@/lib/sozler";

/**
 * /nasil-calisiyoruz sayfasının metni: tek kaynak.
 *
 * Adımların çoğu bir kez yaşanır; `tekrarEder` olanlar her hafta ve her ay
 * döner. Süreler lib/sozler.ts'den gelir; burada elle süre yazılmaz.
 */

export interface SurecAdimi {
  baslik: string;
  /** Adımın ne zaman olduğu: sayfada başlığın üstünde vurgulu satır */
  zaman: string;
  metin: string;
  kaynak?: { metin: string; url: string };
  /** Her hafta ya da her ay tekrar eden adım */
  tekrarEder?: boolean;
}

export const ADIMLAR: SurecAdimi[] = [
  {
    baslik: "Keşif görüşmesi",
    zaman: `Gün 0 · ${SOZ.kesifGorusmesi}`,
    metin: `Hedefinizi, geçmiş reklamlarınızı ve bütçe aralığınızı konuşuruz. Reklam hesabınız varsa birlikte açarız; gördüğümüz eksikleri ${SOZ.yaziliDonus} içinde WhatsApp'tan yazılı göndeririz. Size uygun olmadığımızı düşünürsek bunu da açıkça söyleriz.`,
  },
  {
    baslik: "Teklif ve sözleşme",
    zaman: `Görüşmeden sonra ${SOZ.yaziliDonus} içinde`,
    metin: `Kapsamı, ajans ücretini ve reklam bütçesini ayrı satırlarda gösteren teklifi ${SOZ.yaziliDonus} içinde alırsınız. Sözleşmeyi telefonunuzdan elektronik olarak imzalarsınız.`,
  },
  {
    baslik: "Erişim ve ölçüm kurulumu",
    zaman: `Erişimler gelince ${SOZ.olcumKurulumu} içinde`,
    metin: `Reklam hesabınız sizin adınıza açılır ya da mevcut hesabınıza iş ortağı erişimi alırız; şifrenizi istemeyiz. Erişimler bize ulaştıktan sonra Meta Pikseli, Dönüşüm API'si ve Google Etiketi'ni ${SOZ.olcumKurulumu} içinde kurup test ederiz.`,
  },
  {
    baslik: "Strateji ve içerik listesi",
    zaman: "Ölçüm kurulurken",
    metin: `Hedef kitleyi ve kampanya planını çıkarırız. Elinizdeki fotoğraf ve videolara bakar, eksik kalanlar için telefonunuzla neyi nasıl çekeceğinizi yazan kısa bir liste göndeririz.`,
  },
  {
    baslik: "Plan ve kreatifler onayınızda",
    zaman: `Görüntüler gelince en geç ${SOZ.kreatifOnay}`,
    metin: `Reklam videoları, metinler, kitle ve bütçe dağılımı tek mesajda önünüze gelir. Her içerik ve kreatif için ${SOZ.revizyon} revizyon hakkınız var. Sadece Google reklamı veriyorsanız bu süre sözleşmeyle başlar.`,
  },
  {
    baslik: "Onay ve yayın",
    zaman: `Onaydan sonra en geç ${SOZ.yayin}`,
    metin:
      "Onayınız olmadan tek kuruş harcanmaz. Bütçeyi siz belirlersiniz; reklam bütçesi sizin ödeme yönteminizle doğrudan Meta'ya ve Google'a ödenir, bizim üzerimizden geçmez.",
  },
  {
    baslik: "Öğrenme dönemi",
    zaman: `Genellikle ilk ${BEKLENTI.ogrenmeDonemi}`,
    metin: `Meta, yeni bir reklam setinin dengeye oturması için son büyük değişiklikten sonraki bir hafta içinde yaklaşık 50 sonuç toplamasını bekler. Bu yüzden ilk günlerde reklama sık dokunmayız; kitle, kreatif ya da optimizasyon hedefi değişikliği öğrenmeyi baştan başlatır. İlk veriler birkaç gün içinde gelir, anlamlı sonuçlar genellikle ${BEKLENTI.anlamliSonuc} içinde netleşir.`,
    kaynak: {
      metin: "Meta İşletme Yardım Merkezi: Öğrenme aşaması",
      url: "https://www.facebook.com/business/help/112167992830700",
    },
  },
  {
    baslik: "Haftalık özet",
    zaman: cumleBasi(SOZ.haftalikOzet),
    tekrarEder: true,
    metin:
      "WhatsApp grubunuza kısa özet gelir: ne harcandı, ne geldi, sonuç başı maliyet ve bu hafta ne değişti.",
  },
  {
    baslik: "Aylık rapor ve görüşme",
    zaman: cumleBasi(SOZ.aylikRapor),
    metin: `Raporu alırsınız, ${SOZ.degerlendirme}da birlikte üzerinden geçeriz ve gelecek ayın planına karar veririz.`,
    tekrarEder: true,
  },
];

/** Sayfanın başındaki rakam şeridi: en çok sorulan sözler, rakamla. */
export const SOZ_SERIDI: { sayi: string; birim: string; aciklama: string }[] = [
  { ...sayiVeBirim(SOZ.yaziliDonus), aciklama: "Görüşmeden sonra yazılı teklif ve eksik listesi" },
  { ...sayiVeBirim(SOZ.olcumKurulumu), aciklama: "Erişimler gelince ölçüm kurulumu, test edilmiş" },
  { ...sayiVeBirim(SOZ.kreatifOnay), aciklama: "Görüntüler gelince kreatifler onayınızda" },
  { ...sayiVeBirim(SOZ.yayin), aciklama: "Onayınızdan sonra reklamlar yayında" },
  { ...sayiVeBirim(SOZ.aylikRapor), aciklama: `Aylık rapor, ${SOZ.aylikRapor} içinde` },
  { sayi: "0", birim: "TL", aciklama: "Onayınız olmadan harcanan reklam parası" },
];

/** "Her ay elinize geçenler" tablosu: ne, ne zaman, nasıl. */
export const TESLIMATLAR: { ne: string; zaman: string; nasil: string }[] = [
  { ne: "Haftalık özet", zaman: cumleBasi(SOZ.haftalikOzet), nasil: "WhatsApp grubunuza" },
  { ne: "Aylık rapor", zaman: cumleBasi(SOZ.aylikRapor), nasil: "WhatsApp grubunuza ve e-postanıza" },
  { ne: "Değerlendirme görüşmesi", zaman: `Rapordan sonra, ${SOZ.degerlendirme}`, nasil: "Telefonla ya da online" },
  { ne: "Yeni test kreatifleri", zaman: "Her ay, paketinizdeki adet kadar", nasil: "Önce onayınıza gelir" },
  { ne: "Reklam hesabınıza erişim", zaman: "Her an", nasil: "Hesap zaten sizin adınıza" },
];

/** "Raporda neler var?" */
export const RAPOR_ICERIGI: { etiket: string; metin: string }[] = [
  { etiket: "Harcama", metin: "Bu ay reklama ne kadar gitti, günlük ortalaması ne." },
  { etiket: "Sonuç", metin: "Gelen mesaj, form, arama, randevu ya da satış sayısı. Beğeniyi sonuçtan saymayız." },
  { etiket: "Sonuç başı maliyet", metin: "Bir mesajın, formun ya da satışın size kaça mal olduğu; geçen ayla karşılaştırmalı." },
  { etiket: "Erişim ve sıklık", metin: "Kaç kişiye ulaştık, bir kişi reklamı ortalama kaç kez gördü." },
  { etiket: "En iyi ve en zayıf kreatif", metin: "Hangisi neden işe yaradı, hangisini neden kapattık." },
  { etiket: "Gelecek ay", metin: "Neyi büyütüyoruz, neyi test ediyoruz, bütçe önerimiz ne." },
];

/** "Sizden ne istiyoruz?" */
export const SIZDEN: string[] = [
  "Reklam hesabınıza ve sayfanıza iş ortağı erişimi.",
  "İşletmenizden fotoğraf ve video. Ne çekileceğini liste olarak göndeririz; telefon yeter.",
  "Reklamdan gelen mesaj ve aramalara hızlı dönüş. Geç cevap verilen mesajda reklamın parası ödenir ama müşteri kaçar.",
  "Güncel fiyat ve kampanya bilgisi; değişince bize haber vermeniz yeter.",
  "Reklam bütçesinin zamanında ödenmesi; ödeme aksarsa reklam durur.",
];

export const BIZDEN = `Hafta içi mesai saatlerinde yazdığınız her mesaja ${SOZ.mesajDonus} içinde dönüş.`;

/** İlk üç ayın kontrol noktaları. */
export const ILK_90_GUN: { gun: string; metin: string }[] = [
  { gun: "30. gün", metin: "Hangi kitlenin ve kreatifin işe yaradığı belli olur, zayıfları kapatırız." },
  { gun: "60. gün", metin: "Bütçeyi kazananlara kaydırır, yeni testler açarız." },
  {
    gun: "90. gün",
    metin:
      "Birlikte karar veririz: aynı düzende devam, bütçe artışı ya da henüz kullanmadığınız bir kanal (Google ya da sosyal medya yönetimi gibi).",
  },
];

export const GARANTI = {
  giris:
    "Satış ya da sıralama garantisi vermiyoruz. Reklamın sonucu ürününüze, fiyatınıza, rekabete ve mesajlara verdiğiniz dönüşe de bağlıdır; bunları garanti eden ajansa dikkat edin.",
  verdiklerimiz: [
    `Bize bağlı süreler: teklif ${SOZ.yaziliDonus}, ölçüm kurulumu ${SOZ.olcumKurulumu} (erişimler geldikten sonra), kreatif onayı ${SOZ.kreatifOnay} (görüntüler geldikten sonra), yayın ${SOZ.yayin}.`,
    "Onayınız olmadan tek kuruş harcanmaması.",
    "Reklam hesabının ve verilerin sizde kalması.",
    `${cumleBasi(SOZ.haftalikOzet)} özet, her ay rapor.`,
  ],
};

/** Ayrılık koşulları: sayfa ve SSS aynı cümleleri kullanır. */
export const AYRILIK_OZET =
  "Bir aylık sözleşmeyle başlayabilirsiniz; süre ve ayrılık koşulu imzadan önce konuşulur ve sözleşmede yazar.";

export const AYRILIK = {
  giris: `${AYRILIK_OZET} Ayrılmak istediğinizde:`,
  maddeler: [
    "Reklam hesabı, Piksel ve kitleler zaten sizin adınıza kayıtlıdır.",
    "Ürettiğimiz kreatif dosyalarını teslim ederiz.",
    `İş ortağı erişimimizi ${SOZ.erisimKaldirma} kaldırırız.`,
  ],
};
