/**
 * Odak sayfaları: insanların Google'da gerçekten yazdığı aramalara karşılık
 * gelen dört sayfanın metni (tek kaynak).
 *
 * Neden var: /hizmetler tek sayfada bütün hizmetleri anlatır; "instagram reklam
 * ajansı" ya da "istanbul reklam ajansı" diye arayan kişiye doğrudan cevap
 * veren ayrı bir sayfa yoktu. Bu sayfalar hizmetin ayrıntısını tekrar etmez;
 * kısa cevap verir ve ayrıntı için /hizmetler'deki ilgili karta bağlanır.
 *
 * Kural sitenin geri kalanıyla aynı: sitede zaten verilen sözler dışında
 * yeni bir söz yazılmaz. Süreler lib/sozler.ts'den okunur.
 */
import type { FaqItem } from "@/lib/faq";
import { REKLAM_GRUPLARI, DESTEK_GRUBU, type Hizmet } from "@/lib/hizmetler";
import { SOZ, BEKLENTI } from "@/lib/sozler";
import { AYRILIK_OZET } from "@/lib/surec";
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
  answer: AYRILIK_OZET,
};

export const INSTAGRAM_SAYFASI: OdakSayfasi = {
  path: "/instagram-reklam-ajansi",
  kisaAd: "Instagram Reklam Ajansı",
  title: "Instagram ve Facebook Reklam Ajansı",
  description:
    "Instagram ve Facebook reklamlarınızı ölçümle yöneten reklam ajansı. Hesap sizin adınıza, her pazartesi özet, bir aylık başlangıç.",
  hizmetTuru: "Instagram ve Facebook (Meta) reklam yönetimi",
  rozet: "Instagram ve Facebook Reklamları",
  h1: "Instagram reklamınız beğeni değil, müşteri getirsin.",
  giris:
    "Four Point Medya, işletmelerin Instagram ve Facebook (Meta) reklamlarını yöneten bir reklam ajansıdır. Kampanyayı işletmenizin istediği sonuca göre kurar, ölçümü baştan yapar, ne harcandığını ve karşılığında ne geldiğini her hafta gösteririz.",
  kimIcin: {
    baslik: "Bu hizmet kimin için?",
    maddeler: [
      "“Öne çıkar” butonuyla reklam veren ama karşılığında ne geldiğini göremeyen işletmeler.",
      "Reklama para harcayan ama kaç müşteri geldiğini ve bir müşterinin kaça mal olduğunu bilmeyen işletmeler.",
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
  h1: "Müşteri Google'da aradığında sizi bulsun.",
  giris:
    "Four Point Medya, işletmelerin Google Ads reklamlarını ve Google Haritalar görünürlüğünü yöneten bir reklam ajansıdır. Gerçekten almak isteyenlerin yaptığı aramaları seçer, alakasız aramaları ilk günden dışlar; aramayı, WhatsApp tıklamasını ve formu ayrı ayrı ölçeriz.",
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
        "Garanti veremeyiz, dürüst olan kimse de veremez. Reklam sırasını açık artırma ve kalite puanı, haritadaki sırayı ise yalnızca Google belirler. Sıralamayı etkileyen her şeyi eksiksiz yaparız.",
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
    "Instagram profilinizi yöneten, içeriğini ve Reels'ini üreten sosyal medya ajansı. Onaylı aylık takvim, Reels kurgusu, aylık profil özeti.",
  hizmetTuru: "Sosyal medya yönetimi ve içerik üretimi",
  rozet: "Sosyal Medya Yönetimi",
  h1: "Profilinize giren takip etmeden çıkmasın.",
  giris:
    "Four Point Medya, işletmelerin Instagram profilini yöneten, içeriğini ve Reels'ini üreten bir sosyal medya ajansıdır. Aylık takvimi onayınıza sunar, içerikleri üretir ve yayınlar, profilin gidişatını her ay raporlarız.",
  kimIcin: {
    baslik: "Bu hizmet kimin için?",
    maddeler: [
      "Haftalardır paylaşım yapmayan işletmeler.",
      "Reklam vermek isteyen ama profili buna henüz hazır olmayan işletmeler.",
      "İçerik üretmeye vakti olmayan işletme sahipleri.",
    ],
  },
  hizmetBasligi: "Sosyal medyada ne yapıyoruz?",
  hizmetler: kartlar(
    DESTEK_GRUBU.hizmetler.filter((h) => ["sosyal-medya", "icerik-reels", "tiktok", "youtube"].includes(h.id)),
  ),
  sss: [
    {
      question: "Sosyal medya ajansı ne yapar?",
      answer:
        "Paylaşım takvimini hazırlar, içerikleri üretir ve yayınlar; profilin erişimini, etkileşimini ve takipçisini raporlar. Biz takvimi ve her içeriği yayından önce onayınıza sunarız.",
    },
    {
      question: "Çekimi siz mi yapıyorsunuz?",
      answer: "Çekimi siz telefonunuzla yaparsınız; neyi, nasıl çekeceğinizi yazan listeyi biz hazırlarız. Kurgu, yazı, seslendirme ve yayın bizde.",
    },
    {
      question: "İçerikleri yayınlanmadan önce görür müyüm?",
      answer: `Evet. Her içerik için ${SOZ.revizyon} revizyon hakkınız vardır; onayınız olmadan hiçbir içerik yayınlanmaz.`,
    },
    {
      question: "Sosyal medya yönetimi reklamın yerini tutar mı?",
      answer:
        "Hayır. Yönetim profilinizi güçlendirir; sizi tanımayan kişiye ulaşmak için reklam gerekir. İkisi birlikte yürüdüğünde reklamdan gelen kişi güven veren bir profil görür.",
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
    "İstanbul Şişli Bomonti'de dijital medya ve reklam ajansı. Instagram, Facebook ve Google reklam yönetimi, içerik ve web sitesi; hesap sizin adınıza.",
  hizmetTuru: "Dijital medya ve reklam ajansı",
  rozet: "İstanbul · Şişli · Bomonti",
  h1: "İstanbul'da medya ve reklam ajansı: ofisimiz Bomontiada'da.",
  giris:
    "Four Point Medya, İstanbul Şişli'de, Tarihi Bomonti Bira Fabrikası'ndaki Plaza Cubes'ta çalışan bir dijital medya ve reklam ajansıdır. İstanbul'daki işletmelerin Instagram, Facebook ve Google reklamlarını planlar ve yönetir, içeriğini hazırlarız.",
  kimIcin: {
    baslik: "İstanbul'da nasıl çalışıyoruz?",
    maddeler: [
      "Görüşme: Bomontiada'daki ofisimizde, işletmenizde ya da görüntülü; randevuyla.",
      "İçerik: çekim listesini biz hazırlarız, siz çekip gönderirsiniz, kurgusu bizde.",
      "Hedefleme: reklamı işletmenizin çevresindeki yarıçapa ya da seçtiğiniz ilçelere göre kurarız.",
    ],
  },
  hizmetBasligi: "İstanbul'daki işletmeler için ne yapıyoruz?",
  hizmetler: [
    { ad: INSTAGRAM_SAYFASI.kisaAd, ozet: "Instagram ve Facebook reklam yönetimi.", href: INSTAGRAM_SAYFASI.path },
    { ad: GOOGLE_SAYFASI.kisaAd, ozet: "Google Arama ve Haritalar reklamları.", href: GOOGLE_SAYFASI.path },
    { ad: SOSYAL_MEDYA_SAYFASI.kisaAd, ozet: "Profil yönetimi, içerik ve Reels.", href: SOSYAL_MEDYA_SAYFASI.path },
    { ad: "Tüm hizmetler", ozet: "Ne yaptığımız, ne teslim ettiğimiz ve ne kadar sürdüğü.", href: "/hizmetler" },
  ],
  sss: [
    {
      question: "Medya ajansı ne yapar, siz hangisini yapıyorsunuz?",
      answer:
        "Medya ajansı, reklamın nerede, kime ve hangi bütçeyle gösterileceğini planlar ve reklam alanını satın alır. Biz bu işin dijital tarafını yapıyoruz: Instagram, Facebook, Google, YouTube ve TikTok. Televizyon, radyo ve açık hava reklamı yapmıyoruz. Reklamın yanında web sitesi, yapay zekâ asistanı ve otomasyon da kuruyoruz; kendi yazılım ekibimiz var.",
    },
    {
      question: "Ofisiniz nerede?",
      answer: `${OFIS.building}, ${OFIS.street}, ${OFIS.postalCode} ${OFIS.district}/${OFIS.city}. Görüşmeler randevuyladır.`,
    },
    {
      question: "İstanbul'un hangi ilçelerine hizmet veriyorsunuz?",
      answer:
        "Tamamına. Avrupa ve Anadolu yakasındaki işletmelerle çalışıyoruz; reklamları uzaktan yönetiriz, yüz yüze görüşmek isterseniz işletmenize geliriz.",
    },
    {
      question: "İstanbul dışına hizmet veriyor musunuz?",
      answer:
        "Evet. Türkiye genelinde ve Kuzey Kıbrıs'ta çalışıyoruz. İstanbul dışındaki işlerin hepsini uzaktan yaparız.",
    },
    {
      question: "Yüz yüze görüşmek şart mı?",
      answer: `Hayır. Ücretsiz keşif görüşmesi ${SOZ.kesifGorusmesi} sürer ve görüntülü de yapılabilir.`,
    },
    ORTAK_BUTCE,
  ],
  adresGoster: true,
};

const WEB_SITESI = DESTEK_GRUBU.hizmetler.find((h) => h.id === "web-sitesi")!;
const ASISTAN = DESTEK_GRUBU.hizmetler.find((h) => h.id === "yapay-zeka-asistani")!;
const OLCUM = META.hizmetler.find((h) => h.id === "olcum-altyapisi")!;

/**
 * Teknoloji tarafı. Tanım (sahibi, 2026-12-21): Four Point yalnızca ajans
 * değil, aynı zamanda bir teknoloji şirketidir. Bu sayfa o cümlenin
 * karşılığıdır; yeni söz yazmaz. Hizmetler /hizmetler'deki kartlardan,
 * AR-GE durumu ana sayfadaki AR-GE bölümünden (components/home/RnD.tsx)
 * okunan bilgiyle aynıdır: ölçüm altyapısı kullanımda, reklam otomasyonu ve
 * kreatif yenileme geliştiriliyor, rapor paneli sırada. O bölüm değişirse
 * buradaki "Yazılımı kendiniz mi geliştiriyorsunuz?" cevabı da güncellenir.
 */
export const TEKNOLOJI_SAYFASI: OdakSayfasi = {
  path: "/yazilim-ve-otomasyon",
  kisaAd: "Yazılım ve Otomasyon",
  title: "Yazılım ve Otomasyon: Yapay Zekâ Asistanı",
  description:
    "Web sitesi, yapay zekâ asistanı ve WhatsApp otomasyonu kuran, reklam altyapısını kendi yazılım ekibiyle geliştiren teknoloji şirketi. İstanbul, Bomonti.",
  hizmetTuru: "Web sitesi, yapay zekâ asistanı ve otomasyon",
  rozet: "Teknoloji ve Yazılım",
  h1: "Reklamı da, arkasındaki sistemi de biz kuruyoruz.",
  giris:
    "Four Point Medya yalnızca bir ajans değil, kendi yazılım ekibi olan bir teknoloji şirketidir. İşletmenizin web sitesini kurar, mesajlara cevap veren yapay zekâ asistanını ve WhatsApp otomasyonunu devreye alır, reklamları yöneten altyapıyı kendimiz geliştiririz.",
  kimIcin: {
    baslik: "Bu hizmet kimin için?",
    maddeler: [
      "Gece gelen “fiyat ne kadar?” mesajına sabaha kadar cevap veremeyen işletmeler.",
      "Sitesi yavaş açılan ya da formu bulunmayan, reklamdan geleni kaçıran işletmeler.",
      "Randevuları ve mesaj atan müşterileri elle takip eden işletmeler.",
    ],
  },
  hizmetBasligi: "Teknoloji tarafında ne yapıyoruz?",
  hizmetler: [
    ...kartlar([ASISTAN, WEB_SITESI, OLCUM]),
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
    { baslik: "Asistan", metin: "Kurulum süresi işletmenizin akışına göre görüşmede belirlenir." },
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
        "İkisi de. Ajans tarafında Instagram, Facebook ve Google reklamlarını yönetiyor, içerik üretiyor, sosyal medya hesaplarını yürütüyoruz. Teknoloji tarafında web sitesi, yapay zekâ asistanı ve otomasyon kuruyor, reklamları yöneten altyapıyı kendi yazılım ekibimizle geliştiriyoruz.",
    },
    {
      question: "Yapay zekâ asistanı ne yapar?",
      answer:
        "Instagram DM ve WhatsApp'a gelen sık soruları (fiyat, adres, saat) otomatik yanıtlar, randevu talebini alır, hatırlatma mesajı gönderir ve mesaj atan her kişiyi müşteri listenize kaydeder. İsterseniz randevuyu kapora ödemesine bağlarız.",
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
      question: "Asistanın kurulumu ne kadar sürer?",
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
