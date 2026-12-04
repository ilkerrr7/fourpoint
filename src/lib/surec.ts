import { SOZ, cumleBasi, sayiVeBirim } from "@/lib/sozler";

/**
 * /nasil-calisiyoruz sayfasının metni: tek kaynak.
 *
 * İlk altı adım bir kez yaşanır, son üçü her hafta ve her ay tekrar eder.
 * Süreler lib/sozler.ts'den gelir; burada elle süre yazılmaz.
 */

export interface SurecAdimi {
  baslik: string;
  /** Adımın ne zaman olduğu: sayfada başlığın üstünde vurgulu satır */
  zaman: string;
  metin: string;
  kaynak?: { metin: string; url: string };
}

export const ADIMLAR: SurecAdimi[] = [
  {
    baslik: "Keşif görüşmesi",
    zaman: `Gün 0 · ${SOZ.kesifGorusmesi}`,
    metin: `Hedefinizi, geçmiş reklamlarınızı ve bütçe aralığınızı konuşuruz. Reklam hesabınız varsa birlikte açarız; gördüğümüz eksikleri ${SOZ.yaziliDonus} içinde WhatsApp'tan yazılı göndeririz. Size uygun olmadığımızı düşünürsek bunu da açıkça söyleriz.`,
  },
  {
    baslik: "Teklif ve sözleşme",
    zaman: "Gün 1",
    metin: `Kapsamı, ajans ücretini ve reklam bütçesini ayrı satırlarda gösteren teklifi ${SOZ.yaziliDonus} içinde alırsınız. Sözleşmeyi telefonunuzdan elektronik olarak imzalarsınız.`,
  },
  {
    baslik: "Erişim ve ölçüm kurulumu",
    zaman: `İlk ${SOZ.olcumKurulumu}`,
    metin:
      "Reklam hesabınız sizin adınıza açılır ya da mevcut hesabınıza iş ortağı erişimi alırız; şifrenizi istemeyiz. Meta Pikseli, Dönüşüm API ve Google Etiketi'ni kurup test ederiz.",
  },
  {
    baslik: "Strateji ve çekim günü",
    zaman: `En geç ${SOZ.cekimGunu} içinde`,
    metin: `Hedef kitleyi ve kampanya planını çıkarırız. Çekimi işletmenizde, ilk yüz yüze görüşmede ya da sözleşmeden sonra en geç ${SOZ.cekimGunu} içinde yaparız; yaklaşık ${SOZ.cekimSuresi} sürer.`,
  },
  {
    baslik: "Plan ve kreatifler onayınızda",
    zaman: `Çekimden sonra en geç ${SOZ.kreatifOnay}`,
    metin: `Reklam videoları, metinler, kitle ve bütçe dağılımı tek mesajda önünüze gelir. Her içerik ve kreatif için ${SOZ.revizyon} revizyon hakkınız var. Yalnızca Google reklamı alıyorsanız bu süre sözleşmeden itibaren işler.`,
  },
  {
    baslik: "Onay ve yayın",
    zaman: `Onaydan sonra en geç ${SOZ.yayin}`,
    metin:
      "Onayınız olmadan tek kuruş harcanmaz. Bütçeyi siz belirlersiniz; reklam bütçesi sizin ödeme yönteminizle doğrudan Meta'ya ve Google'a ödenir, bizim üzerimizden geçmez.",
  },
  {
    baslik: "Öğrenme dönemi",
    zaman: "İlk 1–2 hafta",
    metin:
      "Meta, yeni bir reklam setinin dengeye oturması için son büyük değişiklikten sonraki bir hafta içinde yaklaşık 50 sonuç toplamasını bekler. Bu yüzden ilk günlerde reklama sık dokunmayız; kitle, kreatif ya da optimizasyon hedefi değişikliği öğrenmeyi baştan başlatır. İlk veriler birkaç gün içinde gelir, anlamlı sonuçlar genellikle 2–4 hafta sürer.",
    kaynak: {
      metin: "Meta İşletme Yardım Merkezi: Öğrenme aşaması",
      url: "https://www.facebook.com/business/help/112167992830700",
    },
  },
  {
    baslik: "Haftalık özet",
    zaman: cumleBasi(SOZ.haftalikOzet),
    metin:
      "WhatsApp grubunuza kısa özet gelir: ne harcandı, ne geldi, sonuç başı maliyet ve bu hafta ne değişti.",
  },
  {
    baslik: "Aylık rapor ve görüşme",
    zaman: cumleBasi(SOZ.aylikRapor),
    metin: `Raporu alırsınız, ${SOZ.degerlendirme}da birlikte üzerinden geçeriz ve gelecek ayın planına birlikte karar veririz.`,
  },
];

/** Sayfanın başındaki rakam şeridi: en çok sorulan sözler, rakamla. */
export const SOZ_SERIDI: { sayi: string; birim: string; aciklama: string }[] = [
  { ...sayiVeBirim(SOZ.yaziliDonus), aciklama: "Görüşmeden sonra yazılı teklif ve eksik listesi" },
  { ...sayiVeBirim(SOZ.olcumKurulumu), aciklama: "Ölçüm kurulumu, test edilmiş halde" },
  { ...sayiVeBirim(SOZ.kreatifOnay), aciklama: "Çekimden sonra kreatifler onayınızda" },
  { ...sayiVeBirim(SOZ.yayin), aciklama: "Onayınızdan sonra reklamlar yayında" },
  { ...sayiVeBirim(SOZ.aylikRapor), aciklama: `Aylık rapor, ${SOZ.aylikRapor} içinde` },
  { sayi: "0", birim: "TL", aciklama: "Çıkış cezası; uzun vadeli taahhüt yok" },
];

/** "Her ay elinize geçenler" tablosu. */
export const TESLIMATLAR: { ne: string; zaman: string; nereden: string }[] = [
  { ne: "Haftalık özet", zaman: cumleBasi(SOZ.haftalikOzet), nereden: "WhatsApp grubunuz" },
  { ne: "Aylık rapor", zaman: cumleBasi(SOZ.aylikRapor), nereden: "WhatsApp grubunuz ve e-posta" },
  { ne: "Değerlendirme görüşmesi", zaman: `Rapordan sonra, ${SOZ.degerlendirme}`, nereden: "Telefon ya da online" },
  { ne: "Yeni test kreatifleri", zaman: "Her ay, paketinizdeki adet kadar", nereden: "Önce onayınıza gelir" },
  { ne: "Reklam hesabınıza erişim", zaman: "Her an", nereden: "Hesap zaten sizin adınıza" },
];

/** "Raporda neler var?" */
export const RAPOR_ICERIGI: { etiket: string; metin: string }[] = [
  { etiket: "Harcama", metin: "Bu ay reklama ne kadar gitti, günlük ortalaması ne." },
  { etiket: "Sonuç", metin: "Gelen mesaj, form, arama, randevu ya da satış sayısı. Beğeni sonuç sayılmaz." },
  { etiket: "Sonuç başı maliyet", metin: "Bir mesajın, formun ya da satışın size kaça geldiği; geçen ayla karşılaştırmalı." },
  { etiket: "Erişim ve sıklık", metin: "Kaç kişiye ulaştık, bir kişi reklamı ortalama kaç kez gördü." },
  { etiket: "En iyi ve en zayıf kreatif", metin: "Hangisi neden çalıştı, hangisi neden kapatıldı." },
  { etiket: "Gelecek ay", metin: "Neyi büyütüyoruz, neyi test ediyoruz, bütçe önerimiz ne." },
];

/** "Sizden ne istiyoruz?" */
export const SIZDEN: string[] = [
  "Reklam hesabınıza ve sayfanıza iş ortağı erişimi.",
  `Çekim günü için ${SOZ.cekimSuresi} ve çekime uygun bir alan.`,
  "Reklamdan gelen mesaj ve aramalara hızlı dönüş. Geç cevaplanan mesaj, parası ödenmiş ama kaçırılmış müşteridir.",
  "Güncel fiyat ve kampanya bilgisi; değiştiğinde bize haber.",
  "Reklam bütçesinin zamanında ödenmesi; ödeme aksarsa reklam durur.",
];

export const BIZDEN = `Hafta içi mesai saatlerinde yazdığınız her mesaja ${SOZ.mesajDonus} içinde dönüş.`;

/** İlk üç ayın kontrol noktaları. */
export const ILK_90_GUN: { gun: string; metin: string }[] = [
  { gun: "30. gün", metin: "Hangi kitle ve kreatifin çalıştığı belli olur; zayıfları kapatırız." },
  { gun: "60. gün", metin: "Bütçeyi kazananlara kaydırır, yeni testler açarız." },
  {
    gun: "90. gün",
    metin:
      "Birlikte karar veririz: aynı düzende devam, bütçe artışı ya da Google, içerik ve sosyal medya gibi yeni kanallar.",
  },
];

export const GARANTI = {
  giris:
    "Satış ya da sıralama garantisi vermiyoruz. Reklamın sonucu ürününüze, fiyatınıza, rekabete ve mesajlara verdiğiniz dönüşe de bağlıdır; bunları garanti eden ajansa dikkat edin.",
  verdiklerimiz: [
    "Bu sayfada yazan süreler.",
    "Onayınız olmadan tek kuruş harcanmaması.",
    "Reklam hesabının ve verilerin sizde kalması.",
    `${cumleBasi(SOZ.haftalikOzet)} özet, her ay rapor.`,
  ],
};

export const AYRILIK = {
  giris:
    "Uzun vadeli taahhüt istemiyoruz; çalışma aylık devam eder ve çıkış cezası yoktur. Ayrılmak istediğinizde:",
  maddeler: [
    "Reklam hesabı, Piksel ve kitleler zaten sizin adınıza kayıtlıdır.",
    "Ürettiğimiz kreatif dosyalarını teslim ederiz.",
    "İş ortağı erişimimizi aynı gün kaldırırız.",
  ],
};
