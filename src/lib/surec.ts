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
    baslik: "Tanışma görüşmesi",
    zaman: `Gün 0 · ${SOZ.kesifGorusmesi}`,
    metin: `İşinizi, nerede tıkandığınızı ve daha önce ne denediğinizi konuşuruz. Reklam hesabınız varsa birlikte açar, gördüğümüz eksikleri ${SOZ.yaziliDonus} içinde WhatsApp'tan yazarız. Size göre değilsek onu da söyleriz.`,
  },
  {
    baslik: "Teklif ve sözleşme",
    zaman: `Görüşmeden sonra ${SOZ.yaziliDonus} içinde`,
    metin: `Ne yapacağımızı, bizim ücretimizi ve reklam bütçesini ayrı ayrı yazarız. Satış hedefiniz ve garantinin şartları da sözleşmeye girer. Telefonunuzdan imzalarsınız.`,
  },
  {
    baslik: "Markanızın durum raporu",
    zaman: "Başlarken",
    metin:
      "Google puanınıza, yorumlarınıza, sosyal medyanıza, sitenize, hakkınızdaki haber ve şikâyetlere bakarız. Rakiplerinizi yanınıza koyarız. Neyiniz iyi, ne eksik, müşteri neden sizi seçsin, önce bunu netleştiririz.",
  },
  {
    baslik: "Erişim ve ölçüm kurulumu",
    zaman: `Erişimler gelince ${SOZ.olcumKurulumu} içinde`,
    metin: `Reklam hesabınız sizin adınıza açılır ya da mevcut hesabınıza iş ortağı erişimi alırız; şifrenizi istemeyiz. Erişimler bize ulaştıktan sonra Meta Pikseli, Dönüşüm API'si ve Google Etiketi'ni ${SOZ.olcumKurulumu} içinde kurup test ederiz.`,
  },
  {
    baslik: "Plan ve çekim günü",
    zaman: `En geç ${SOZ.cekimGunu} içinde`,
    metin: `Reklamın kime, ne söyleyeceğini belirleriz. Çekimi işletmenizde, ilk yüz yüze görüşmede ya da sözleşmeden sonra en geç ${SOZ.cekimGunu} içinde yaparız; yaklaşık ${SOZ.cekimSuresi} sürer.`,
  },
  {
    baslik: "Reklamlar onayınızda",
    zaman: `Çekimden sonra en geç ${SOZ.kreatifOnay}`,
    metin: `Videolar, yazılar, kime çıkacağı ve paranın nereye gideceği tek mesajda önünüze gelir. Beğenmediğinizi söyleyin; her iş için ${SOZ.revizyon} düzeltme hakkınız var. Yalnızca Google reklamı alıyorsanız bu süre sözleşmeden itibaren işler.`,
  },
  {
    baslik: "Onay ve yayın",
    zaman: `Onaydan sonra en geç ${SOZ.yayin}`,
    metin:
      "Siz tamam demeden tek kuruş harcanmaz. Bütçeyi siz belirler, doğrudan Meta'ya ve Google'a ödersiniz. Para bizim üzerimizden geçmez.",
  },
  {
    baslik: "İlk haftalar",
    zaman: `Genellikle ilk ${BEKLENTI.ogrenmeDonemi}`,
    metin: `Meta'nın, reklamı kime göstereceğini öğrenmesi biraz sürer; bunun için bir hafta içinde yaklaşık 50 sonuç görmek ister. O yüzden ilk günlerde reklamı kurcalamayız, her büyük değişiklik öğrenmeyi baştan başlatır. İlk rakamlar birkaç günde gelir, ne işe yaradığı genellikle ${BEKLENTI.anlamliSonuc} içinde belli olur.`,
    kaynak: {
      metin: "Meta İşletme Yardım Merkezi: Öğrenme aşaması",
      url: "https://www.facebook.com/business/help/112167992830700",
    },
  },
  {
    baslik: "Pazartesi görüşmesi",
    zaman: cumleBasi(SOZ.haftalikOzet),
    tekrarEder: true,
    metin:
      "Geçen hafta ne yaptık, ne harcandı, ne geldi, bu hafta ne yapacağız: online oturup konuşuruz, özeti WhatsApp grubunuza düşer. Gelecek haftanın işleri de cuma ile pazar arasında onayınıza gelir.",
  },
  {
    baslik: "Aylık rapor ve görüşme",
    zaman: cumleBasi(SOZ.aylikRapor),
    metin: `Raporu alırsınız, ${SOZ.degerlendirme}da birlikte üzerinden geçeriz. Satışınız hedefin neresinde, yorumlarınız ne durumda, gelecek ay ne yapacağız, konuşuruz.`,
    tekrarEder: true,
  },
];

/** Sayfanın başındaki rakam şeridi: en çok sorulan sözler, rakamla. */
export const SOZ_SERIDI: { sayi: string; birim: string; aciklama: string }[] = [
  { ...sayiVeBirim(SOZ.yaziliDonus), aciklama: "Görüşmeden sonra yazılı teklif ve eksik listesi" },
  { ...sayiVeBirim(SOZ.olcumKurulumu), aciklama: "Erişimler gelince ölçüm kurulumu, test edilmiş" },
  { ...sayiVeBirim(SOZ.kreatifOnay), aciklama: "Çekimden sonra reklamlar onayınızda" },
  { ...sayiVeBirim(SOZ.yayin), aciklama: "Onayınızdan sonra reklamlar yayında" },
  { ...sayiVeBirim(SOZ.aylikRapor), aciklama: `Aylık rapor, ${SOZ.aylikRapor} içinde` },
  { sayi: "0", birim: "TL", aciklama: "Çıkış cezası, aylık çalışıyorsanız" },
];

/** "Her ay elinize geçenler" tablosu: ne, ne zaman, nasıl. */
export const TESLIMATLAR: { ne: string; zaman: string; nasil: string }[] = [
  { ne: "Haftalık görüşme ve özet", zaman: cumleBasi(SOZ.haftalikOzet), nasil: "Online görüşme, özeti WhatsApp grubunuza" },
  { ne: "Aylık rapor", zaman: cumleBasi(SOZ.aylikRapor), nasil: "WhatsApp grubunuza ve e-postanıza" },
  { ne: "Değerlendirme görüşmesi", zaman: `Rapordan sonra, ${SOZ.degerlendirme}`, nasil: "Telefonla ya da online" },
  { ne: "Yeni reklam görselleri ve videoları", zaman: "Her ay, paketinizdeki adet kadar", nasil: "Önce onayınıza gelir" },
  { ne: "Reklam hesabınıza erişim", zaman: "Her an", nasil: "Hesap zaten sizin adınıza" },
];

/** "Raporda neler var?" */
export const RAPOR_ICERIGI: { etiket: string; metin: string }[] = [
  { etiket: "Harcama", metin: "Bu ay reklama ne kadar gitti, günde ortalama kaça geldi." },
  { etiket: "Sonuç", metin: "Gelen mesaj, form, arama, randevu ya da satış sayısı. Beğeni sonuç sayılmaz." },
  { etiket: "Biri kaça geldi", metin: "Bir mesaj, bir form ya da bir satış size kaça mal oldu, geçen ay kaçtı." },
  { etiket: "İtibarınız", metin: "Kaç yeni yorum ya da şikâyet geldi, ne dediler, ne cevap verdik." },
  { etiket: "En iyi ve en kötü reklam", metin: "Hangisi neden tuttu, hangisini neden kapattık." },
  { etiket: "Gelecek ay", metin: "Neye devam, neyi deniyoruz, bütçe ne olsun." },
];

/** "Sizden ne istiyoruz?" */
export const SIZDEN: string[] = [
  "Reklam hesabınıza ve sayfanıza iş ortağı erişimi. Şifre istemiyoruz.",
  "Bugünkü satış, randevu ya da müşteri sayınız. Artışı buna göre ölçeceğiz.",
  `Çekim günü için ${SOZ.cekimSuresi} ve çekime uygun bir alan.`,
  "Reklamdan gelen mesaja ve aramaya hızlı dönüş. Parasını verip getirdiğiniz müşteri, geç cevap yüzünden gitmesin.",
  "Güncel fiyat ve kampanya bilgisi; değiştiğinde bize haber.",
  "Reklam bütçesinin zamanında ödenmesi. Ödeme aksarsa Meta ve Google reklamı durdurur.",
];

export const BIZDEN = `Hafta içi mesai saatlerinde yazdığınız her mesaja ${SOZ.mesajDonus} içinde dönüş.`;

/** İlk üç ayın kontrol noktaları. */
export const ILK_90_GUN: { gun: string; metin: string }[] = [
  { gun: "30. gün", metin: "Kimin ilgilendiği, hangi reklamın tuttuğu belli olur. Tutmayanları kapatırız." },
  { gun: "60. gün", metin: "Parayı tutanlara kaydırır, yenilerini deneriz." },
  {
    gun: "90. gün",
    metin:
      "Oturup bakarız: başladığımız günkü satışınız neydi, şimdi ne? Böyle devam mı, bütçeyi artıralım mı, Google gibi yeni bir yer mi ekleyelim, birlikte karar veririz.",
  },
];

/**
 * Satış artırma garantisi (sahibinin kararı, 2026-12-30). Oran, süre ve tutmazsa
 * ne olacağı henüz belirlenmedi: belirlenene kadar buraya şart ya da rakam yazılmaz.
 */
export const GARANTI = {
  giris:
    "Evet, satışınızı artırmayı garanti ediyoruz. Önce bugünkü rakamınızı yazar, hedefi birlikte koyarız. Garantinin şartları işinize göre görüşmede belirlenir ve sözleşmenizde yazar. Google'daki sıranızı ise garanti etmeyiz, çünkü ona yalnızca Google karar verir.",
  verdiklerimiz: [
    `Bize bağlı süreler: teklif ${SOZ.yaziliDonus}, ölçüm kurulumu ${SOZ.olcumKurulumu} (erişimler geldikten sonra), reklamların onayınıza gelmesi ${SOZ.kreatifOnay}, yayın ${SOZ.yayin}.`,
    "Siz tamam demeden tek kuruş harcanmaz.",
    "Reklam hesabı ve içindeki her şey sizde kalır.",
    `${cumleBasi(SOZ.haftalikOzet)} görüşme, her ay rapor.`,
  ],
};

/** Ayrılık koşulları: sayfa ve SSS aynı cümleleri kullanır. */
export const AYRILIK_OZET =
  "Aylık çalışabilirsiniz. Aylık çalışmada çıkış cezası yoktur.";

export const AYRILIK = {
  giris: `${AYRILIK_OZET} Ayrılmak istediğinizde:`,
  maddeler: [
    "Reklam hesabı, Piksel ve kitleler zaten sizin adınıza kayıtlıdır.",
    "Hazırladığımız reklam ve içerik dosyalarını teslim ederiz.",
    `İş ortağı erişimimizi ${SOZ.erisimKaldirma} kaldırırız.`,
  ],
};
