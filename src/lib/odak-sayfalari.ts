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
import { REKLAM_GRUPLARI, DESTEK_GRUBU, type Hizmet } from "@/lib/hizmetler";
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

const ORTAK_BUTCE: FaqItem = {
  question: "Reklam bütçesi ajans ücretine dahil mi?",
  answer:
    "Hayır. Reklam parasını doğrudan Meta'ya ya da Google'a ödersiniz, bize değil. Bizim ücretimizi ayrı yazar, başlamadan önce size göndeririz.",
};

const ORTAK_HESAP: FaqItem = {
  question: "Reklam hesabı kimin adına olur?",
  answer: `Sizin. İş ortağı erişimiyle çalışırız, şifrenizi istemeyiz. Ayrılırsanız erişimimizi ${SOZ.erisimKaldirma} kaldırırız; hesap, ölçüm kurulumu ve kitleler sizde kalır.`,
};

const ORTAK_SURE: FaqItem = {
  question: "En az ne kadar süre çalışmak gerekiyor?",
  answer: "Aylık çalışabilirsiniz. Aylık çalışmada çıkış cezası yoktur.",
};

export const INSTAGRAM_SAYFASI: OdakSayfasi = {
  path: "/instagram-reklam-ajansi",
  kisaAd: "Instagram Reklam Ajansı",
  title: "Instagram ve Facebook Reklam Ajansı",
  description:
    "Instagram ve Facebook reklamlarınızı yöneten ajans. Önce rakiplerinize ve markanıza bakarız. Hesap sizin adınıza, her pazartesi görüşme.",
  hizmetTuru: "Instagram ve Facebook (Meta) reklam yönetimi",
  rozet: "Instagram ve Facebook Reklamları",
  h1: "Instagram reklamınız beğeni değil, müşteri getirsin.",
  giris:
    "Four Point Medya, işletmelerin Instagram ve Facebook reklamlarını yöneten bir ajanstır. Reklamı vermeden önce rakiplerinize ve profilinizin nasıl göründüğüne bakarız. Sonra ne harcandığını, kaç kişinin yazdığını her hafta konuşuruz.",
  kimIcin: {
    baslik: "Bu hizmet kimin için?",
    maddeler: [
      "“Öne çıkar”a basıp ne geldiğini göremeyenler.",
      "Reklama para veren ama bir müşterinin kaça geldiğini bilmeyenler.",
      "Eski ajansından ayrılmış, reklam hesabı onlarda kalmış olanlar.",
    ],
  },
  hizmetBasligi: "Instagram ve Facebook'ta ne yapıyoruz?",
  hizmetler: kartlar(META.hizmetler),
  sss: [
    {
      question: "Instagram reklam ajansı ne yapar?",
      answer:
        "Reklamın kime çıkacağını ve paranın nereye gideceğini ayarlar, görselleri ve videoları hazırlar, hangisi işe yarıyor diye bakar. Biz yayından önce hepsini size gösteririz; siz tamam demeden reklam çıkmaz.",
    },
    ORTAK_BUTCE,
    {
      question: "Sonuçları ne zaman görürüm?",
      answer: `Meta'nın reklamı kime göstereceğini öğrenmesi genellikle ${BEKLENTI.ogrenmeDonemi} sürer. Neyin işe yaradığı genellikle ${BEKLENTI.anlamliSonuc} içinde belli olur. Bu süreye biz değil Meta karar veriyor. Bizim sözümüz, erişim geldikten sonra ölçümü ${SOZ.olcumKurulumu} içinde kurmak.`,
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
    "Google Ads reklamlarınızı ve Haritalar kaydınızı yöneten ajans. Hangi kelime ne getirdi görürsünüz, yorumlarınız cevapsız kalmaz.",
  hizmetTuru: "Google Ads reklam yönetimi",
  rozet: "Google Reklamları",
  h1: "Sizi arayan müşterinin karşısına siz çıkın.",
  giris:
    "Four Point Medya, işletmelerin Google Ads reklamlarını ve Google Haritalar kaydını yöneten bir ajanstır. Almaya niyetli kişinin yazdığı kelimelerde sizi gösterir, işinize yaramayan aramalara para harcatmayız. Kaç kişi aradı, kaç kişi yazdı, ayrı ayrı sayarız.",
  kimIcin: {
    baslik: "Bu hizmet kimin için?",
    maddeler: [
      "Müşterisi Google'a yazıp arayanlar: klinik, hukuk bürosu, tesisatçı, kuaför.",
      "Google reklamı veren ama hangi kelimenin müşteri getirdiğini bilmeyenler.",
      "Haritada rakibinin altında kalan ya da hiç çıkmayanlar.",
    ],
  },
  hizmetBasligi: "Google'da ne yapıyoruz?",
  hizmetler: kartlar(GOOGLE.hizmetler),
  sss: [
    {
      question: "Google Ads ajansı ne yapar?",
      answer:
        "Hangi aramada çıkacağınızı, hangisinde çıkmayacağınızı seçer, reklam yazılarını yazar, parayı müşteri getiren kelimelere kaydırır. Biz size her kelimenin ne harcadığını ve ne getirdiğini gösteririz.",
    },
    {
      question: "Google'da ilk sıraya çıkarır mısınız?",
      answer:
        "Bunu garanti edemeyiz, çünkü sıraya Google karar veriyor. Sırayı etkileyen ne varsa eksiksiz yaparız. Bizim garantimiz sıra için değil, satış için: şartlarını görüşmede konuşur, sözleşmeye yazarız.",
    },
    ORTAK_BUTCE,
    {
      question: "Instagram reklamı mı, Google reklamı mı?",
      answer:
        "Müşteriniz işinizi zaten arıyorsa genellikle Google'la, sizi hiç duymadıysa Instagram'la başlarız. Hangisi size uyar, ücretsiz görüşmede bakarız.",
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
    "Instagram hesabınızı yöneten, çekimini ve Reels'ini yapan sosyal medya ajansı. Paylaşımlar önce onayınıza gelir, çekim işletmenizde.",
  hizmetTuru: "Sosyal medya yönetimi ve içerik üretimi",
  rozet: "Sosyal Medya Yönetimi",
  h1: "Profilinize giren kişi hemen çıkmasın.",
  giris:
    "Four Point Medya, işletmelerin Instagram hesabını yöneten, çekimini ve Reels'ini yapan bir sosyal medya ajansıdır. Gelecek haftanın paylaşımlarını önce size göndeririz, onaylarsanız yayınlarız. Yorumlara ve mesajlara da bakarız.",
  kimIcin: {
    baslik: "Bu hizmet kimin için?",
    maddeler: [
      "Son paylaşımı haftalar önce kalmış olanlar.",
      "Reklam vermek isteyen ama profilini göstermeye çekinenler.",
      "Dükkânla uğraşmaktan paylaşım yapmaya vakit bulamayanlar.",
    ],
  },
  hizmetBasligi: "Sosyal medyada ne yapıyoruz?",
  hizmetler: kartlar(DESTEK_GRUBU.hizmetler.filter((h) => h.id === "sosyal-medya" || h.id === "icerik-reels")),
  sss: [
    {
      question: "Sosyal medya ajansı ne yapar?",
      answer:
        "Ne paylaşılacağını planlar, çeker, yazar ve yayınlar. Ay sonunda kaç kişinin gördüğünü ve yazdığını söyler. Biz her paylaşımı önce size gösteririz.",
    },
    {
      question: "Çekimi siz mi yapıyorsunuz?",
      answer: `Evet. Çekim, sözleşmeden sonra en geç ${SOZ.cekimGunu} içinde işletmenizde yapılır ve yaklaşık ${SOZ.cekimSuresi} sürer.`,
    },
    {
      question: "İçerikleri yayınlanmadan önce görür müyüm?",
      answer: `Evet. Beğenmediğinizi söyleyin, her iş için ${SOZ.revizyon} düzeltme hakkınız var. Siz tamam demeden hiçbir şey yayınlanmaz.`,
    },
    {
      question: "Sosyal medya yönetimi reklamın yerini tutar mı?",
      answer:
        "Hayır. Paylaşımlarınızı çoğunlukla sizi zaten takip edenler görür. Sizi hiç duymamış kişiye reklamla ulaşırsınız. O da reklamı görünce profilinize bakar, orası derli toplu olmalı.",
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
    "İstanbul Şişli Bomonti'de dijital medya ve reklam ajansı. Marka analizi, Instagram, Facebook ve Google reklamı; çekim işletmenizde.",
  hizmetTuru: "Dijital medya ve reklam ajansı",
  rozet: "İstanbul · Şişli · Bomonti",
  h1: "İstanbul'da medya ve reklam ajansı: ofisimiz Bomonti'de.",
  giris:
    "Four Point Medya, İstanbul Şişli'de, Tarihi Bomonti Bira Fabrikası'ndaki Plaza Cubes'ta çalışan bir dijital medya ve reklam ajansıdır. İstanbul'daki işletmelerin markasına ve rakiplerine bakar, Instagram, Facebook ve Google reklamlarını yönetir, çekim için işletmenize geliriz.",
  kimIcin: {
    baslik: "İstanbul'da nasıl çalışıyoruz?",
    maddeler: [
      "Görüşme: Bomonti'deki ofisimizde, işletmenizde ya da görüntülü; randevuyla.",
      `Çekim: işletmenizde, yaklaşık ${SOZ.cekimSuresi}.`,
      "Reklam: işletmenizin çevresinde ya da sizin seçtiğiniz ilçelerde çıkar.",
    ],
  },
  hizmetBasligi: "İstanbul'daki işletmeler için ne yapıyoruz?",
  hizmetler: [
    { ad: INSTAGRAM_SAYFASI.kisaAd, ozet: "Instagram ve Facebook reklam yönetimi.", href: INSTAGRAM_SAYFASI.path },
    { ad: GOOGLE_SAYFASI.kisaAd, ozet: "Google Arama ve Haritalar reklamları.", href: GOOGLE_SAYFASI.path },
    { ad: SOSYAL_MEDYA_SAYFASI.kisaAd, ozet: "Hesap yönetimi, çekim ve Reels.", href: SOSYAL_MEDYA_SAYFASI.path },
    { ad: "Tüm hizmetler", ozet: "Rakip analizinden web sitesine kadar.", href: "/hizmetler" },
  ],
  sss: [
    {
      question: "Medya ajansı ne yapar, siz hangisini yapıyorsunuz?",
      answer:
        "Medya ajansı reklamın nerede, kime çıkacağına ve ne kadar harcanacağına karar verir, reklam yerini satın alır. Biz bunun dijital tarafını yapıyoruz: Instagram, Facebook ve Google. Televizyon, radyo ve açık hava reklamı yapmıyoruz. Bunun yanında marka itibarınıza ve rakiplerinize bakıyor, web sitesi ve WhatsApp asistanı da kuruyoruz.",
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

const WEB_SITESI = DESTEK_GRUBU.hizmetler.find((h) => h.id === "web-sitesi")!;
const ASISTAN = DESTEK_GRUBU.hizmetler.find((h) => h.id === "yapay-zeka-asistani")!;
const OLCUM = META.hizmetler.find((h) => h.id === "olcum-altyapisi")!;

/**
 * Teknoloji tarafı. Tanım (sahibi, 2026-12-21): Four Point yalnızca ajans
 * değil, aynı zamanda bir teknoloji şirketidir. Bu sayfa o cümlenin
 * karşılığıdır; hizmetler /hizmetler'deki kartlardan,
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
    "Web sitesi, yapay zekâ asistanı ve WhatsApp otomasyonu kuran, kendi araçlarını yazan ajans ve yazılım ekibi. İstanbul, Bomonti.",
  hizmetTuru: "Web sitesi, yapay zekâ asistanı ve otomasyon",
  rozet: "Teknoloji ve Yazılım",
  h1: "Sitenizi de yaparız, mesajlarınıza da cevap yetiştiririz.",
  giris:
    "Four Point Medya'nın kendi yazılım ekibi var. Web sitenizi yaparız, WhatsApp'tan ve Instagram'dan gelen sorulara cevap veren bir asistan kurarız, randevularınızın kaydını tutmasını sağlarız.",
  kimIcin: {
    baslik: "Bu hizmet kimin için?",
    maddeler: [
      "Gece gelen “fiyat ne kadar?” mesajını sabah görenler.",
      "Sitesi yavaş açılan ya da telefonda düzgün görünmeyenler.",
      "Randevuları deftere yazıp takip edenler.",
    ],
  },
  hizmetBasligi: "Bu tarafta ne yapıyoruz?",
  hizmetler: [
    ...kartlar([ASISTAN, WEB_SITESI, OLCUM]),
    {
      ad: "AR-GE",
      ozet: "Kendimiz için yazdığımız araçlar; hangisi hazır, hangisi yolda.",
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
    { baslik: "Asistan", metin: "Ne kadar süreceği işinize göre değişir, görüşmede söyleriz." },
    {
      baslik: "Ölçüm",
      metin: "Siteyi Meta Pikseli, Dönüşüm API'si ve Google Etiketi kurulu teslim ederiz.",
    },
  ],
  kapanis: {
    baslik: "Sitenize birlikte bakalım.",
    metin: `Sitenizi açar, müşterilerin size nasıl yazdığına bakarız. Gördüklerimizi ${SOZ.yaziliDonus} içinde yazılı göndeririz.`,
  },
  sss: [
    {
      question: "Ajans mısınız, yazılım şirketi mi?",
      answer:
        "İkisi de. Reklam, çekim ve sosyal medya işlerini de yapıyoruz, web sitesi ve asistan da kuruyoruz. Aynı ekip olduğu için birinin yaptığından diğerinin haberi oluyor.",
    },
    {
      question: "Yapay zekâ asistanı ne yapar?",
      answer:
        "Instagram ve WhatsApp'tan gelen fiyat, adres, saat gibi sorulara hemen cevap verir. Randevu alır, günü yaklaşınca hatırlatır, yazan herkesi müşteri listenize kaydeder. İsterseniz randevuyu kapora ödemesine bağlarız.",
    },
    {
      question: "Yazılımı kendiniz mi geliştiriyorsunuz?",
      answer:
        "Evet. Satış ölçümünü bugün kullanıyoruz. Reklam takip sistemini ve eskiyen reklamı yakalayan aracı yazıyoruz, müşteri paneli sırada.",
    },
    {
      question: "Web sitesi ne kadar sürede teslim edilir?",
      answer: `Logo, fotoğraf ve metinler bize ulaştıktan sonra tek sayfa ${SOZ.webTekSayfa}, çok sayfalı site ${SOZ.webCokSayfa} içinde. Alan adı, barındırma ve SSL kurulumunu biz yaparız.`,
    },
    {
      question: "Asistanın kurulumu ne kadar sürer?",
      answer: "İşinize göre değişir. İlk görüşmede ne kadar süreceğini söyleriz.",
    },
    {
      question: "Web sitesi hangi kurulumlarla teslim edilir?",
      answer:
        "Meta Pikseli, Dönüşüm API'si ve Google Etiketi kurulu teslim ederiz. WhatsApp, tek dokunuşla arama, konum ve form her sayfada bulunur. KVKK onayı ve çerez penceresi de hazırdır.",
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
