/**
 * Odak sayfaları: insanların Google'da gerçekten yazdığı aramalara karşılık
 * gelen dört sayfanın metni (tek kaynak).
 *
 * Neden var: /hizmetler tek sayfada 13 hizmeti anlatır; "instagram reklam
 * ajansı" ya da "istanbul reklam ajansı" diye arayan kişiye doğrudan cevap
 * veren ayrı bir sayfa yoktu. Bu sayfalar hizmetin ayrıntısını tekrar etmez;
 * kısa cevap verir ve ayrıntı için /hizmetler'deki ilgili karta bağlanır.
 *
 * Kural sitenin geri kalanıyla aynı: sitede zaten verilen sözler dışında
 * yeni bir söz yazılmaz. Süreler lib/sozler.ts'den okunur.
 */
import type { FaqItem } from "@/lib/faq";
import { REKLAM_GRUPLARI, type Hizmet } from "@/lib/hizmetler";
import { katalogUrunu, fiyatSatiri, urunCapasi } from "@/lib/katalog";
import { SOZ, BEKLENTI } from "@/lib/sozler";
import { siteConfig } from "@/lib/site-config";

export interface OdakSayfasi {
  /** Adres: "/instagram-reklam-ajansi" gibi */
  path: string;
  /** Kırıntı ve footer'daki kısa ad */
  kisaAd: string;
  /** <title> (şablon " | Four Point Medya" ekler) */
  title: string;
  /** Meta açıklama */
  description: string;
  /** Yapısal verideki hizmet türü */
  hizmetTuru: string;
  rozet: string;
  h1: string;
  giris: string;
  /** "Kimin için" bölümü */
  kimIcin: { baslik: string; maddeler: string[] };
  /** Bağlanan hizmet kartları: ad, tek satır, /hizmetler çapası */
  hizmetler: { ad: string; ozet: string; href: string }[];
  hizmetBasligi: string;
  sss: FaqItem[];
  /** Yalnızca İstanbul sayfasında: ofis adresi bloğu gösterilir */
  adresGoster?: boolean;
  /**
   * "Başlamadan önce bildikleriniz" maddeleri. Boşken reklam sayfalarının
   * ortak maddeleri (hesap, bütçe, süre) gösterilir; reklam dışı sayfa kendi
   * maddelerini verir.
   */
  sozler?: { baslik: string; metin: string }[];
  /** Kapanış bölümü. Boşken reklam sayfalarının ortak kapanışı gösterilir. */
  kapanis?: { baslik: string; metin: string };
}

const [META, GOOGLE] = REKLAM_GRUPLARI;

function kartlar(hizmetler: Hizmet[]): OdakSayfasi["hizmetler"] {
  return hizmetler.map((h) => ({ ad: h.kisaAd ?? h.title, ozet: h.kanca, href: `/hizmetler#${h.id}` }));
}

/** Katalog paketlerinden kart: ad, fiyat ve özet; paketin /hizmetler'deki çapasına iner. */
function paketKartlari(kodlar: string[]): OdakSayfasi["hizmetler"] {
  return kodlar.map((kod) => {
    const urun = katalogUrunu(kod);
    return { ad: urun.ad, ozet: `${fiyatSatiri(urun)}. ${urun.ozet}`, href: `/hizmetler#${urunCapasi(urun)}` };
  });
}

const ORTAK_BUTCE: FaqItem = {
  question: "Reklam bütçesi ajans ücretine dahil mi?",
  answer:
    "Hayır. Reklam bütçesi doğrudan Meta'ya ya da Google'a ödenir; bize değil. Ajans ücreti ayrı bir kalemdir ve başlamadan önce yazılı olarak bildirilir.",
};

const ORTAK_HESAP: FaqItem = {
  question: "Reklam hesabı kimin adına olur?",
  answer: `Sizin. İş ortağı erişimiyle çalışırız, şifrenizi istemeyiz. Ayrılırsanız erişimimizi ${SOZ.erisimKaldirma} kaldırırız; hesap, ölçüm kurulumu ve kitleler sizde kalır.`,
};

const ORTAK_SURE: FaqItem = {
  question: "En az ne kadar süre çalışmak gerekiyor?",
  answer: "Aylık çalışırız; uzun süreli taahhüt ve çıkış cezası yoktur.",
};

export const INSTAGRAM_SAYFASI: OdakSayfasi = {
  path: "/instagram-reklam-ajansi",
  kisaAd: "Instagram Reklam Ajansı",
  title: "Instagram ve Facebook Reklam Ajansı",
  description:
    "Instagram ve Facebook reklamlarınızı ölçümle yöneten reklam ajansı. Hesap sizin adınıza, her pazartesi özet, aylık çalışma, çıkış cezası yok.",
  hizmetTuru: "Instagram ve Facebook (Meta) reklam yönetimi",
  rozet: "Instagram ve Facebook Reklamları",
  h1: "Instagram reklamınız beğeni değil, müşteri getirsin.",
  giris:
    "Four Point Medya, işletmelerin Instagram ve Facebook (Meta) reklamlarını yöneten bir reklam ajansıdır. Kampanyayı işletmenizin istediği sonuca göre kurar, ölçümü baştan yapar, ne harcandığını ve karşılığında ne geldiğini her hafta gösteririz.",
  kimIcin: {
    baslik: "Bu hizmet kimin için?",
    maddeler: [
      "“Öne çıkar” butonuyla reklam veren ama karşılığında ne geldiğini göremeyen işletmeler.",
      "Reklama para harcayan ama kaç müşteri geldiğini ve müşteri başına kaça geldiğini bilmeyen işletmeler.",
      "Daha önce bir ajansla çalışmış, reklam hesabı ajansın adına kalmış işletmeler.",
    ],
  },
  hizmetBasligi: "Instagram ve Facebook'ta ne yapıyoruz?",
  hizmetler: kartlar(META.hizmetler),
  sss: [
    {
      question: "Instagram reklam ajansı ne yapar?",
      answer:
        "Kampanyanın amacını, kitlesini ve bütçe dağılımını kurar; kreatifleri hazırlar ve birbiriyle yarıştırır; ölçümü kurar ve sonucu raporlar. Biz her adımı yayından önce onayınıza sunarız; onayınız olmadan reklam yayına girmez.",
    },
    ORTAK_BUTCE,
    {
      question: "Sonuçları ne zaman görürüm?",
      answer: `Meta'nın öğrenme dönemi genellikle ${BEKLENTI.ogrenmeDonemi} sürer; anlamlı sonuçlar genellikle ${BEKLENTI.anlamliSonuc} içinde netleşir. Bunlar söz değil, beklentidir: süreyi Meta'nın sistemi belirler. Bizim sözümüz ölçümün erişimden sonra ${SOZ.olcumKurulumu} içinde kurulmasıdır.`,
    },
    ORTAK_HESAP,
    ORTAK_SURE,
  ],
};

export const GOOGLE_SAYFASI: OdakSayfasi = {
  path: "/google-ads-ajansi",
  kisaAd: "Google Ads Ajansı",
  title: "Google Ads Ajansı: Arama ve Haritalar",
  description:
    "Google Ads reklamlarınızı ve Haritalar görünürlüğünüzü yöneten reklam ajansı. Kelime bazında rapor, ilk günden negatif kelime listesi, aylık çalışma.",
  hizmetTuru: "Google Ads reklam yönetimi",
  rozet: "Google Reklamları",
  h1: "Sizi arayan müşterinin karşısına siz çıkın.",
  giris:
    "Four Point Medya, işletmelerin Google Ads reklamlarını ve Google Haritalar görünürlüğünü yöneten bir reklam ajansıdır. Satın alma niyeti taşıyan aramaları seçer, alakasız aramaları ilk günden dışlar; aramayı, WhatsApp tıklamasını ve formu ayrı ayrı ölçeriz.",
  kimIcin: {
    baslik: "Bu hizmet kimin için?",
    maddeler: [
      "Müşterisi hizmeti Google'da arayan işletmeler: klinik, hukuk bürosu, tesisat, kuaför.",
      "Google reklamı veren ama hangi kelimenin müşteri getirdiğini bilmeyen işletmeler.",
      "Haritada rakibinin altında kalan ya da hiç görünmeyen işletmeler.",
    ],
  },
  hizmetBasligi: "Google'da ne yapıyoruz?",
  hizmetler: kartlar(GOOGLE.hizmetler),
  sss: [
    {
      question: "Google Ads ajansı ne yapar?",
      answer:
        "Anahtar kelimeleri ve dışlanacak aramaları seçer, reklam metinlerini yazar, dönüşüm takibini kurar ve bütçeyi sonuç getiren kelimelere kaydırır. Size hangi kelimenin ne harcadığını ve ne getirdiğini gösteren kelime bazında rapor veririz.",
    },
    {
      question: "Google'da ilk sıraya çıkarır mısınız?",
      answer:
        "Garanti etmeyiz; kimse dürüstçe edemez. Reklam sırasını açık artırma ve kalite puanı, haritadaki sırayı ise yalnızca Google belirler. Sıralamayı etkileyen her şeyi eksiksiz yaparız.",
    },
    ORTAK_BUTCE,
    {
      question: "Instagram reklamı mı, Google reklamı mı?",
      answer:
        "Müşteriniz hizmeti zaten arıyorsa Google'la, sizi henüz tanımıyorsa Instagram'la başlamak genellikle daha doğrudur. Hangisinin işletmenize uyduğuna ücretsiz görüşmede birlikte bakarız.",
    },
    ORTAK_HESAP,
    ORTAK_SURE,
  ],
};

export const SOSYAL_MEDYA_SAYFASI: OdakSayfasi = {
  path: "/sosyal-medya-ajansi",
  kisaAd: "Sosyal Medya Ajansı",
  title: "Sosyal Medya Ajansı: Yönetim ve İçerik",
  description:
    "Instagram profilinizi yöneten, içeriğini ve Reels'ini üreten sosyal medya ajansı. Onaylı aylık takvim, işletmenizde çekim, aylık profil özeti.",
  hizmetTuru: "Sosyal medya yönetimi ve içerik üretimi",
  rozet: "Sosyal Medya Yönetimi",
  h1: "Profilinize giren kişi kalmak için bir sebep görsün.",
  giris:
    "Four Point Medya, işletmelerin Instagram profilini yöneten, içeriğini ve Reels'ini üreten bir sosyal medya ajansıdır. Aylık takvimi onayınıza sunar, içerikleri üretir ve yayınlar, profilin gidişatını her ay raporlarız.",
  kimIcin: {
    baslik: "Bu hizmet kimin için?",
    maddeler: [
      "Son paylaşımı haftalar önce kalmış işletmeler.",
      "Reklam vermek isteyen ama profili buna henüz hazır olmayan işletmeler.",
      "İçerik üretmeye vakti olmayan işletme sahipleri.",
    ],
  },
  hizmetBasligi: "Sosyal medyada ne yapıyoruz?",
  // Katalogdaki üç kademe (2026-12-21: sosyal medya ve içerik kartlarının yerini aldı)
  hizmetler: paketKartlari(["29", "08", "30"]),
  sss: [
    {
      question: "Sosyal medya yönetimi ne kadar?",
      answer: `Üç kademe var: ${katalogUrunu("29").ad} ${fiyatSatiri(katalogUrunu("29"))}, ${katalogUrunu("08").ad} ${fiyatSatiri(katalogUrunu("08"))}, içerikle reklamı birleştiren ${katalogUrunu("30").ad} ${fiyatSatiri(katalogUrunu("30"))}. Reklam harcaması ayrıdır ve doğrudan platforma ödenir.`,
    },
    {
      question: "Sosyal medya ajansı ne yapar?",
      answer:
        "Paylaşım takvimini hazırlar, içerikleri üretir ve yayınlar; profilin erişimini, etkileşimini ve takipçisini raporlar. Biz takvimi ve her içeriği yayından önce onayınıza sunarız.",
    },
    {
      question: "Çekimi siz mi yapıyorsunuz?",
      answer: `Evet. Çekim, sözleşmeden sonra en geç ${SOZ.cekimGunu} içinde işletmenizde yapılır ve yaklaşık ${SOZ.cekimSuresi} sürer.`,
    },
    {
      question: "İçerikleri yayınlanmadan önce görür müyüm?",
      answer: `Evet. Her içerik için ${SOZ.revizyon} revizyon hakkınız vardır; onayınız olmadan hiçbir içerik yayınlanmaz.`,
    },
    {
      question: "Sosyal medya yönetimi reklamın yerini tutar mı?",
      answer:
        "Hayır. Yönetim profilinizi güçlendirir; sizi tanımayan kişiye ulaşmak için reklam gerekir. İkisi birlikte çalıştığında reklamdan gelen kişi güven veren bir profille karşılaşır.",
    },
    ORTAK_SURE,
  ],
};

const OFIS = siteConfig.contact.office;

export const ISTANBUL_SAYFASI: OdakSayfasi = {
  path: "/istanbul-medya-ajansi",
  kisaAd: "İstanbul Medya Ajansı",
  title: "İstanbul Medya ve Reklam Ajansı, Şişli",
  description:
    "İstanbul Şişli Bomonti'de dijital medya ve reklam ajansı. Instagram, Facebook ve Google reklam yönetimi; çekim işletmenizde, hesap sizin adınıza.",
  hizmetTuru: "Dijital medya ve reklam ajansı",
  rozet: "İstanbul · Şişli · Bomonti",
  h1: "İstanbul'da medya ve reklam ajansı: ofisimiz Bomonti'de.",
  giris:
    "Four Point Medya, İstanbul Şişli'de, Tarihi Bomonti Bira Fabrikası'ndaki Plaza Cubes'ta çalışan bir dijital medya ve reklam ajansıdır. İstanbul'daki işletmelerin Instagram, Facebook ve Google reklamlarını planlar ve yönetir, çekim için işletmenize geliriz.",
  kimIcin: {
    baslik: "İstanbul'da nasıl çalışıyoruz?",
    maddeler: [
      "Görüşme: Bomonti'deki ofisimizde, işletmenizde ya da görüntülü; randevuyla.",
      `Çekim: işletmenizde, yaklaşık ${SOZ.cekimSuresi}.`,
      "Hedefleme: reklamı işletmenizin çevresindeki yarıçapa ya da seçtiğiniz ilçelere göre kurarız.",
    ],
  },
  hizmetBasligi: "İstanbul'daki işletmeler için ne yapıyoruz?",
  hizmetler: [
    { ad: INSTAGRAM_SAYFASI.kisaAd, ozet: "Instagram ve Facebook reklam yönetimi.", href: INSTAGRAM_SAYFASI.path },
    { ad: GOOGLE_SAYFASI.kisaAd, ozet: "Google Arama ve Haritalar reklamları.", href: GOOGLE_SAYFASI.path },
    { ad: SOSYAL_MEDYA_SAYFASI.kisaAd, ozet: "Profil yönetimi, içerik ve Reels.", href: SOSYAL_MEDYA_SAYFASI.path },
    { ad: "Tüm hizmetler", ozet: "Kapsamı, teslimatı ve süresiyle.", href: "/hizmetler" },
  ],
  sss: [
    {
      question: "Medya ajansı ne yapar, siz hangisini yapıyorsunuz?",
      answer:
        "Medya ajansı, reklamın nerede, kime ve hangi bütçeyle gösterileceğini planlar ve reklam alanını satın alır. Biz bu işin dijital tarafını yapıyoruz: Instagram, Facebook ve Google. Televizyon, radyo ve açık hava reklamı yapmıyoruz. Reklamın yanında web sitesi, e-ticaret ve randevu sistemi de kuruyoruz; kendi yazılım ekibimiz var.",
    },
    {
      question: "Ofisiniz nerede?",
      answer: `${OFIS.building}, ${OFIS.street}, ${OFIS.postalCode} ${OFIS.district}/${OFIS.city}. Görüşmeler randevuyladır.`,
    },
    {
      question: "İstanbul'un hangi ilçelerine hizmet veriyorsunuz?",
      answer:
        "Tamamına. Avrupa ve Anadolu yakasındaki işletmelerle çalışıyoruz; reklam yönetimi uzaktan yürür, çekim ve yüz yüze görüşme için işletmenize geliriz.",
    },
    {
      question: "İstanbul dışına hizmet veriyor musunuz?",
      answer:
        "Evet. Türkiye genelinde ve Kuzey Kıbrıs'ta çalışıyoruz. İstanbul dışında reklam yönetimi uzaktan yürür; çekim ihtiyacını ilk görüşmede birlikte planlarız.",
    },
    {
      question: "Yüz yüze görüşmek şart mı?",
      answer: `Hayır. Ücretsiz keşif görüşmesi ${SOZ.kesifGorusmesi} sürer ve görüntülü de yapılabilir.`,
    },
    ORTAK_BUTCE,
  ],
  adresGoster: true,
};

const OLCUM = META.hizmetler.find((h) => h.id === "olcum-altyapisi")!;
const ASISTAN = katalogUrunu("01");

/**
 * Teknoloji tarafı. Tanım (sahibi, 2026-12-21): Four Point yalnızca ajans
 * değil, aynı zamanda bir teknoloji şirketidir. Bu sayfa o cümlenin
 * karşılığıdır; yeni söz yazmaz. Ürünler katalogdan (lib/katalog.ts),
 * AR-GE durumu ana sayfadaki AR-GE bölümünden (components/home/RnD.tsx)
 * okunan bilgiyle aynıdır: ölçüm altyapısı kullanımda, reklam otomasyonu ve
 * kreatif yenileme geliştiriliyor, rapor paneli sırada. O bölüm değişirse
 * buradaki "Yazılımı kendiniz mi geliştiriyorsunuz?" cevabı da güncellenir.
 */
export const TEKNOLOJI_SAYFASI: OdakSayfasi = {
  path: "/yazilim-ve-otomasyon",
  kisaAd: "Yazılım ve Otomasyon",
  title: "Yazılım ve Otomasyon: Randevu, CRM, Web",
  description:
    "Randevu ve CRM sistemi, web sitesi ve e-ticaret kuran, reklam altyapısını kendi yazılım ekibiyle geliştiren teknoloji şirketi. İstanbul, Bomonti.",
  hizmetTuru: "Randevu ve CRM sistemi, web sitesi ve otomasyon",
  rozet: "Teknoloji ve Yazılım",
  h1: "Reklamı da, arkasındaki sistemi de biz kuruyoruz.",
  giris:
    "Four Point Medya yalnızca bir ajans değil, kendi yazılım ekibi olan bir teknoloji şirketidir. İşletmenizin web sitesini ve satış sitesini kurar, mesajları randevuya bağlayan randevu ve CRM sistemini devreye alır, reklamları yöneten altyapıyı kendimiz geliştiririz.",
  kimIcin: {
    baslik: "Bu hizmet kimin için?",
    maddeler: [
      "DM ve WhatsApp'tan gelen randevu talebini kaçıran işletmeler.",
      "Reklamdan gelen kişinin yavaş açılan ya da formu bulunmayan bir siteye düştüğü işletmeler.",
      "Randevuları ve mesaj atan müşterileri elle takip eden işletmeler.",
    ],
  },
  hizmetBasligi: "Teknoloji tarafında ne yapıyoruz?",
  hizmetler: [
    ...paketKartlari(["01", "03", "09", "06", "14"]),
    ...kartlar([OLCUM]),
    {
      ad: "AR-GE",
      ozet: "Kendi yazılım ekibimizin geliştirdikleri ve bugünkü durumları.",
      href: "/#ar-ge",
    },
  ],
  sozler: [
    { baslik: "Görüşme", metin: `${SOZ.kesifGorusmesi}, ücretsiz ve bağlayıcı değil.` },
    { baslik: "Yazılı dönüş", metin: `Görüşmeden sonra ${SOZ.yaziliDonus} içinde.` },
    {
      baslik: "Web sitesi",
      metin: `Logo, fotoğraf ve metinler bize ulaştıktan sonra tek sayfa ${SOZ.webTekSayfa}, çok sayfalı site ${SOZ.webCokSayfa}.`,
    },
    { baslik: "Randevu sistemi", metin: "Kurulum süresi işletmenizin akışına göre görüşmede belirlenir." },
    {
      baslik: "Ücret",
      metin: "Kurulum ücreti alınmaz; aylık paket ücreti ödenir. Ayrılış ve devir koşulları sözleşmede yazılıdır.",
    },
    {
      baslik: "Ölçüm",
      metin: "Siteyi Meta Pikseli, Dönüşüm API'si ve Google Etiketi kurulu teslim ederiz.",
    },
  ],
  kapanis: {
    baslik: "Sisteminize birlikte bakalım.",
    metin: `Sitenizi, mesajlaşma akışınızı ve ölçümünüzü görüşmede birlikte inceleriz; gördüklerimizi ${SOZ.yaziliDonus} içinde yazılı göndeririz.`,
  },
  sss: [
    {
      question: "Ajans mısınız, yazılım şirketi mi?",
      answer:
        "İkisi de. Ajans tarafında Instagram, Facebook ve Google reklamlarını yönetiyor, içerik üretiyor, sosyal medya hesaplarını yürütüyoruz. Teknoloji tarafında web sitesi, satış sitesi, randevu ve CRM sistemi kuruyor, reklamları yöneten altyapıyı kendi yazılım ekibimizle geliştiriyoruz.",
    },
    {
      question: `${ASISTAN.ad} ne yapar, ne kadar?`,
      answer: `Müşteri kartlarını, kalan seans ve paket haklarını ve günlük takvimi tek panelde tutar; mesai içinde gelen DM ve WhatsApp mesajlarını randevuya bağlar; randevudan 24 ve 2 saat önce otomatik hatırlatma gönderir; iptal edilen saate yedek listeden müşteri yerleştirir. Ücreti ${fiyatSatiri(ASISTAN)}; kurulum ücreti alınmaz.`,
    },
    {
      question: "Yazılımı kendiniz mi geliştiriyorsunuz?",
      answer:
        "Evet. Reklamları yöneten altyapıyı kendi yazılım ekibimiz geliştiriyor. Ölçüm altyapısı bugün kullanımda; 7/24 reklam otomasyonu ve kreatif yenileme geliştirme aşamasında, müşteri rapor paneli sırada.",
    },
    {
      question: "Web sitesi ne kadar sürede teslim edilir?",
      answer: `Logo, fotoğraf ve metinler bize ulaştıktan sonra tek sayfa ${SOZ.webTekSayfa}, çok sayfalı site ${SOZ.webCokSayfa} içinde. Alan adı, barındırma ve SSL kurulumunu biz yaparız.`,
    },
    {
      question: "Randevu sisteminin kurulumu ne kadar sürer?",
      answer: "Kurulum süresi işletmenizin akışına göre değişir; ilk görüşmede birlikte belirleriz.",
    },
    {
      question: "Web sitesi hangi kurulumlarla teslim edilir?",
      answer:
        "Meta Pikseli, Dönüşüm API'si ve Google Etiketi kurulu teslim ederiz. WhatsApp, tek dokunuşla arama, konum ve form her sayfada hazır olur; formlarda KVKK onay kutusu ve çerez tercih penceresi hazır gelir.",
    },
  ],
};

export const ODAK_SAYFALARI: OdakSayfasi[] = [
  INSTAGRAM_SAYFASI,
  GOOGLE_SAYFASI,
  SOSYAL_MEDYA_SAYFASI,
  TEKNOLOJI_SAYFASI,
  ISTANBUL_SAYFASI,
];
