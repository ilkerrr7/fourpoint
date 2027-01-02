import type { ServiceDiagramId } from "@/components/hizmetler/ServiceDiagram";
import { SOZ, cumleBasi } from "@/lib/sozler";

/**
 * /hizmetler sayfasının metni: tek kaynak.
 *
 * Her hizmet dört şeyi söyler: o hizmet yoksa ne kaybedilir (`eksik`), biz
 * tam olarak ne yaparız, müşterinin eline ne geçer ve ne zaman. Süreler
 * lib/sozler.ts'den gelir; burada elle süre yazılmaz.
 *
 * `id`ler sayfa içi çapadır (/hizmetler#olcum-altyapisi gibi). Reklam Sağlık
 * Testi (lib/saglik-testi.ts) ve "Nereden başlamalı" kartları bu çapalara
 * bağlanır; bir id değişirse oradaki bağlantı da değişmeli.
 */

export interface Hizmet {
  id: string;
  title: string;
  /** Üst menüdeki Hizmetler panelinde görünen kısa ad; yoksa `title` */
  kisaAd?: string;
  /**
   * Paneldeki adın altında tek satır. Kartın kendi metninden çıkar: sonuç
   * vaadi vermez, bir süre yazıyorsa koşuluyla yazar ("erişimden sonra").
   */
  kanca: string;
  /** Hizmetin çizimi (components/hizmetler/ServiceDiagram); destek hizmetlerinde yok */
  diagram?: ServiceDiagramId;
  /** "Bu yoksa ne oluyor?": ziyaretçiye kendi eksiğini gösteren iki cümle */
  eksik: string;
  yapiyoruz: string[];
  teslimler: string[];
  /** Kartta her zaman görünen süre satırı */
  sure?: string;
  /** Süre satırının etiketi; varsayılan "Süre" */
  sureEtiketi?: string;
  /** Görünür ek not: "Dürüst not", "Ne zaman öneriyoruz?" gibi */
  not?: { baslik: string; metin: string };
  /** Karttaki platform bilgisinin kaynağı (yeni sekmede açılır) */
  kaynak?: { metin: string; url: string };
}

export interface HizmetGrubu {
  /** Footer ve ana sayfa doğrudan buraya bağlanır: /hizmetler#<id> */
  id: string;
  label: string;
  title: string;
  /** Üst menü panelindeki sütun başlığı */
  menuBaslik: string;
  intro: string;
  hizmetler: Hizmet[];
}

const META: HizmetGrubu = {
  id: "hizmetler-meta",
  label: "Meta Reklamları",
  title: "Instagram ve Facebook",
  menuBaslik: "Instagram ve Facebook",
  intro:
    "Ana işimiz. Instagram ve Facebook'ta bütçenizi, müşteriye dönüşme ihtimali en yüksek kişilere ulaşmak için harcıyoruz; ne harcandığını ve kaç müşteri adayı geldiğini her hafta görürsünüz.",
  hizmetler: [
    {
      id: "instagram-reklam",
      title: "Instagram Reklam Yönetimi",
      kanca: "Amaç beğeni değil, randevu",
      diagram: "instagram",
      eksik:
        "“Öne çıkar” butonu hızlıdır ama hedefleme ve ölçüm seçenekleri sınırlıdır: beğeni gelir, randevu gelmeyebilir. Kampanya amacı yanlış seçildiğinde bütçe, size hiç gelmeyecek kişilere harcanır.",
      yapiyoruz: [
        "Kampanyayı işletmenizin gerçekten istediği sonuca göre kurarız: mesaj, randevu formu, site ziyareti ya da satış.",
        "Kitleyi konum yarıçapı, yaş, ilgi alanı ve mevcut müşterilerinize benzeyen kişiler (benzer kitle) üzerinden kurarız.",
        "Reels, Hikâye ve akış için ayrı ölçülerde kreatif hazırlarız: 9:16, 4:5 ve 1:1.",
        "Aynı bütçeyle en az iki kreatifi ve iki metni yarıştırır, kazananı büyütür, kaybedeni kapatırız.",
        "Sıklık ve maliyet yükseldiğinde yorulan kreatifi yenisiyle değiştiririz.",
      ],
      teslimler: [
        "Yayından önce kampanya planı: amaç, kitle ve bütçe dağılımı. Onayınız olmadan yayına girmez.",
        "Her ay paketinizdeki adet kadar yeni test kreatifi.",
        `${cumleBasi(SOZ.haftalikOzet)} kısa özet, her ay rapor.`,
      ],
      sure: `İlk plan ve kreatifler görüntüler bize ulaştıktan sonra en geç ${SOZ.kreatifOnay} içinde onayınızda. Yorulan kreatif en geç ${SOZ.kreatifYenileme} içinde değişir.`,
    },
    {
      id: "facebook-reklam",
      title: "Facebook Reklam Yönetimi",
      kanca: "Instagram'da olmayan müşteriye ulaşın",
      diagram: "facebook",
      eksik:
        "Müşterilerinizin bir kısmı Instagram'da değil, Facebook'ta vakit geçiriyor; özellikle olgun yaş gruplarında. Facebook'ta reklam vermezseniz bu kişilerin çoğuna ulaşamazsınız.",
      yapiyoruz: [
        "Form reklamlarıyla kişi siteye gitmeden adını ve telefonunu bırakır; gelenleri sizinle paylaşılan bir tabloda toplarız.",
        "Yaş, konum ve ilgi alanına göre hedefleme yaparız.",
        "Mevcut müşteri listenizden benzer kitle oluştururuz.",
        "E-ticaret yapıyorsanız ürün kataloğu reklamlarını kurarız.",
        "Instagram ile aynı bütçeyi, Meta'nın sonucu en uygun maliyete getirdiği yerlere dağıtırız (Advantage+ reklam alanları).",
      ],
      teslimler: [
        "Form, mesaj ya da satış sayısı ve sonuç başı maliyet; Facebook ve Instagram ayrı satırlarda.",
      ],
      sure: "Instagram kampanyasıyla aynı takvimde kurulur.",
    },
    {
      id: "retargeting",
      title: "Yeniden Hedefleme (Retargeting)",
      kisaAd: "Yeniden Hedefleme",
      kanca: "Bakıp çıkana yeniden görünün",
      diagram: "retargeting",
      eksik:
        "İnsanların çoğu ilk görüşte karar vermez. Sitenize ya da profilinize bakıp çıkan kişi almaya en yakın müşterinizdir. Karşısına yeniden çıkmazsanız sizi unutabilir.",
      yapiyoruz: [
        "Sitenizi ziyaret edenleri, profilinizle etkileşime girenleri ve videolarınızı izleyenleri ayrı kitlelere ayırırız.",
        "Sepeti yarım bırakana ürünü, fiyat sorana kampanyayı yeniden gösteririz.",
        "E-ticarette kişinin baktığı ürünü otomatik gösteren dinamik reklamlar kurarız.",
        "Sıklığı takip eder, aynı kişiye fazla gösterilen reklamı değiştiririz.",
      ],
      teslimler: [
        "Sizi daha önce görmüş olanlarla ilk kez görenlerden gelen sonuçları ayrı ayrı görürsünüz.",
      ],
      sure:
        "Kitlelerin dolması için Piksel'in bir süre veri toplaması gerekir. Siteniz az ziyaret alıyorsa Instagram etkileşimi ve video izleyenlerle başlarız.",
    },
    {
      id: "olcum-altyapisi",
      title: "Ölçüm Altyapısı: Meta Pikseli ve Dönüşüm API'si",
      kisaAd: "Ölçüm Altyapısı",
      kanca: `Erişimden sonra ${SOZ.olcumKurulumu}`,
      diagram: "donusum",
      eksik:
        "Reklamın müşteri getirip getirmediğini göremezsiniz; Meta da reklamı kime göstereceğini öğrenemez. Yalnızca Piksel'e dayanan kurulum, bağlantı sorunları ve sayfa yükleme hataları yüzünden bazı dönüşümleri hiç kaydetmez.",
      yapiyoruz: [
        "Meta Pikseli'ni ve Dönüşüm API'sini (CAPI) birlikte kurarız; Meta da iki yöntemin aynı olayları birlikte göndermesini öneriyor.",
        "Aynı olayın iki kez sayılmaması için olay eşleştirmesini ayarlarız.",
        "Sizin için gerçekten önemli olayları tanımlarız: form, WhatsApp tıklaması, arama, randevu ve satış.",
        "Kurulumdan sonra test olayı gönderip her olayın Meta'ya bir kez ulaştığını doğrularız.",
        "Siteniz yoksa ölçümü Instagram mesajları ve form başvuruları üzerinden kurarız.",
      ],
      teslimler: ["Hangi olayın ölçüldüğünü gösteren kısa kurulum özeti."],
      sure: `Erişimler bize ulaştıktan sonra ${SOZ.olcumKurulumu} içinde kurulu ve test edilmiş.`,
      kaynak: {
        metin: "Meta for Developers: Dönüşüm API en iyi uygulamalar",
        url: "https://developers.facebook.com/docs/marketing-api/conversions-api/best-practices",
      },
    },
    {
      id: "raporlama",
      title: "Raporlama ve Analiz",
      kanca: `${cumleBasi(SOZ.haftalikOzet)} kısa özet`,
      diagram: "raporlama",
      eksik:
        "“Reklamlar iyi gidiyor” cümlesinin arkasında ne olduğunu bilemezsiniz. Rakamı görmeden bütçeyi artırmak ya da kısmak, göz kararı iş yapmaktır.",
      yapiyoruz: [
        "Harcamayı, gelen sonucu (mesaj, form, arama, satış) ve sonuç başı maliyeti tek sayfada toplarız.",
        "En iyi ve en zayıf kreatifi gerekçesiyle gösteririz.",
        "Her ayı bir önceki ayla karşılaştırırız.",
        "Raporun sonunda gelecek ay ne yapacağımızı yazarız.",
      ],
      teslimler: [
        `${cumleBasi(SOZ.haftalikOzet)} WhatsApp grubunuza kısa özet.`,
        `${cumleBasi(SOZ.aylikRapor)} içinde aylık rapor ve ${SOZ.degerlendirme}lık değerlendirme görüşmesi.`,
      ],
      not: {
        baslik: "Ayrıca",
        metin:
          "Reklam hesabı sizin adınıza olduğu için rakamları istediğiniz an kendiniz de görebilirsiniz.",
      },
    },
  ],
};

const GOOGLE: HizmetGrubu = {
  id: "hizmetler-google",
  label: "Google Reklamları",
  title: "Arama, Haritalar ve YouTube",
  menuBaslik: "Google",
  intro:
    "Google'da sizin yaptığınız işi zaten arayanlar var. Biz o aramalarda sizi öne çıkarır, tıklayanın sizi aramasını, yazmasını ya da randevu almasını sağlamaya çalışırız.",
  hizmetler: [
    {
      id: "google-arama",
      title: "Google Arama Ağı Reklamları",
      kisaAd: "Arama Ağı Reklamları",
      kanca: "Arayan sizi bulsun",
      diagram: "arama",
      eksik:
        "Biri şu an hizmetinizi semtinizin adıyla arıyor ve karşısına rakibiniz çıkıyor. Negatif kelime listesi olmayan kampanyada bütçenin bir kısmı “ücretsiz”, “iş ilanı” ya da “nasıl yapılır” gibi alakasız aramalara gider.",
      yapiyoruz: [
        "Gerçekten almak isteyenlerin yaptığı aramaları seçeriz: “fiyatı”, “randevu”, “en yakın” gibi.",
        "İlk günden negatif kelime listesi kurar, arama terimleri raporunu her hafta temizleriz.",
        "Başlık ve açıklamaları test eder, tıklanma oranı düşük olanı değiştiririz.",
        "Teklif ve bölge ayarını hizmet verdiğiniz alana göre yapar, gerekirse mesai dışı saatlerde bütçeyi kısarız.",
      ],
      teslimler: [
        "Hangi kelimenin ne kadar harcadığını ve ne getirdiğini gösteren kelime bazında rapor.",
      ],
      sure: `İlk plan sözleşmeden sonra en geç ${SOZ.kreatifOnay} içinde onayınızda.`,
    },
    {
      id: "google-haritalar",
      title: "Google Haritalar ve Yerel Görünürlük",
      kisaAd: "Haritalar ve Yerel Görünürlük",
      kanca: "Eksiksiz profil, yorum akışı",
      diagram: "haritalar",
      eksik:
        "“Yakınımdaki” diye arayınca haritada çıkmıyorsanız, kapınızın önünden geçen müşteriyi bile kaçırırsınız. Google'a göre yerel sıralama üç şeye bakar: aramayla ne kadar alakalı olduğunuz, arayana uzaklığınız ve ne kadar bilindiğiniz. Yorum sayısı ve olumlu puanlar da sıralamaya yardım eder.",
      yapiyoruz: [
        "Google İşletme Profili'ni kurar ve doğrulatırız; mevcut profil varsa devralırız.",
        "Kategori, hizmetler, çalışma saatleri ve açıklamayı arayanın kullandığı kelimelerle eksiksiz doldururuz. Google da bilgileri eksiksiz ve doğru olan işletmelerin yerel sonuçlarda daha çok çıktığını söylüyor.",
        "Gerçek fotoğraf ve videoları düzenli yükleriz.",
        "Müşterilerinizden yorum istemenin kolay yolunu kurarız (QR kod, WhatsApp mesajı) ve gelen yorumlara yanıt yazarız.",
      ],
      teslimler: [
        "Profilinizin kaç kez görüntülendiği, kaç kişinin aradığı ve yol tarifi aldığı; aylık raporda.",
      ],
      sure: "Profil doğrulamasının süresini Google belirler; birkaç gün de sürebilir, birkaç hafta da.",
      not: {
        baslik: "Dürüst not",
        metin:
          "Haritadaki sırayı yalnızca Google belirler. Google'ın kendi ifadesiyle daha iyi bir sıra ne talep edilerek ne de para ödenerek alınabilir; ilk sırayı garanti eden ajansa dikkat edin. Biz sıralamayı etkileyen her şeyi eksiksiz yaparız.",
      },
      kaynak: {
        metin: "Google İşletme Profili Yardım: Yerel sıralama",
        url: "https://support.google.com/business/answer/7091?hl=tr",
      },
    },
    {
      id: "performance-max",
      title: "Performance Max ve YouTube",
      kanca: "Arama yapmayana da ulaşın",
      diagram: "pmax",
      eksik:
        "Arama yapmayan ama YouTube'da video izleyen, Gmail'ini açan ya da Haritalar'da gezinen müşterinin sizden haberi olmaz.",
      yapiyoruz: [
        "Tek kampanyayla Google'ın kanallarında yayın kurarız: Arama, YouTube, Haritalar, Gmail ve Discover.",
        "Görsel, video, başlık ve açıklama setlerini (öğe grupları) hazırlarız.",
        "Müşteri listeniz ve sitenizi ziyaret edenlerle Google'a kitle sinyali veririz.",
        "Marka adınızla yapılan aramaları ve istemediğiniz yerleşimleri dışlarız.",
      ],
      teslimler: ["Kanal ve öğe bazında performans özeti; aylık raporda."],
      sure:
        "Ölçüm doğru çalışıyorsa ve Arama kampanyası veri biriktirdiyse açarız; ilk gün açmıyoruz. Ölçüm yoksa Performance Max parayı harcar ama neyin işe yaradığını göremezsiniz.",
      sureEtiketi: "Ne zaman",
    },
    {
      id: "donusum-takibi",
      title: "Dönüşüm Takibi ve Raporlama",
      kisaAd: "Dönüşüm Takibi",
      kanca: "Tıklamayı değil, müşteriyi sayın",
      diagram: "kanallar",
      eksik:
        "Google tıklamayı sayar ama telefon açanı, WhatsApp'tan yazanı ya da form dolduranı siz tanımlamadan sayamaz. Sonuç: “çok tıklama, sıfır müşteri” raporu.",
      yapiyoruz: [
        "Google Etiketi ve GA4'ü kurarız.",
        "Form, telefon tıklaması, WhatsApp tıklaması ve randevuyu ayrı dönüşümler olarak tanımlarız.",
        "Gelişmiş dönüşümleri, çerez onayı ayarlarınızla uyumlu şekilde açarız.",
        "Kelime bazında maliyet raporu çıkarırız.",
      ],
      teslimler: ["Aylık raporda hangi kelimenin hangi dönüşümü kaç liraya getirdiği."],
      sure: `Erişimler bize ulaştıktan sonra ${SOZ.olcumKurulumu} içinde kurulu ve test edilmiş; Meta ölçümüyle aynı takvimde.`,
    },
  ],
};

/** Reklamın etrafındaki iş. Footer buraya /hizmetler#web-icerik olarak bağlanır. */
const DESTEK: HizmetGrubu = {
  id: "web-icerik",
  label: "Destek Hizmetleri",
  title: "Reklamın çalışması için gerekenler",
  menuBaslik: "İçerik, site ve otomasyon",
  intro:
    "Reklam ne kadar iyi kurulursa kurulsun, tıklayanın karşısına kötü bir sayfa ya da sıradan bir video çıkarsa para boşa gider. Bu hizmetleri reklamın verimini artırmak için veriyoruz.",
  hizmetler: [
    {
      id: "web-sitesi",
      title: "Web Sitesi",
      kanca: `İçerikler gelince tek sayfa ${SOZ.webTekSayfa}`,
      eksik:
        "Sayfa yavaş açılıyor, telefonda kayıyor ya da form bulunamıyorsa reklamdan gelen kişi çıkar gider. Ölçüm de kurulu değilse reklamın ne getirdiğini göremezsiniz.",
      yapiyoruz: [
        "Telefonda hızlı açılan, tek amaca odaklanan sayfalar kurarız: mesaj, form ya da randevu.",
        "WhatsApp, tek dokunuşla arama, konum ve form her sayfada hazır olur.",
        "Formlarda KVKK onay kutusu ve çerez tercih penceresi hazır gelir.",
        "Meta Pikseli, Dönüşüm API'si ve Google Etiketi kurulu teslim ederiz.",
        "Alan adı, barındırma ve SSL kurulumunu biz yaparız.",
      ],
      teslimler: ["Yayında, ölçümü kurulu ve telefonda test edilmiş site."],
      sure: `Logo, fotoğraf ve metinler bize ulaştıktan sonra tek sayfa ${SOZ.webTekSayfa}, çok sayfalı site ${SOZ.webCokSayfa}.`,
    },
    {
      id: "icerik-reels",
      title: "İçerik ve Reels Üretimi",
      kanca: "İlk saniyede ilgi çeken Reels",
      eksik:
        "Bir reklamın izlenip izlenmeyeceği çoğu zaman ilk birkaç saniyede belli olur. Aceleyle çekilmiş, ilk saniyede ilgi çekmeyen bir videoyu en iyi hedefleme bile kurtaramaz.",
      yapiyoruz: [
        "Neyi, nasıl çekeceğinizi yazan bir çekim listesi hazırlarız; telefonunuzla çekip bize gönderirsiniz.",
        "Elinizdeki eski videoları da değerlendirir, yeniden kurgularız.",
        "Güncel açılışlarla (hook) Reels kurgularız; reklam için ayrıca test versiyonları hazırlarız.",
        "Her videoyu Reels, Hikâye ve akış ölçülerinde teslim ederiz.",
        "Yapay zekâ destekli kurgu ve seslendirmeyle üretimi hızlandırırız.",
      ],
      teslimler: [
        "Paketinizdeki adet kadar kurgulanmış Reels, gönderi ve reklam kreatifi.",
        `Her içerik ve kreatif için ${SOZ.revizyon} revizyon.`,
      ],
      sure: `İlk içerikler görüntüler bize ulaştıktan sonra en geç ${SOZ.kreatifOnay} içinde onayınızda.`,
    },
    {
      id: "sosyal-medya",
      title: "Sosyal Medya Yönetimi",
      kanca: "Reklamdan gelen dolu bir profil görsün",
      eksik:
        "Reklamı gören kişi önce profilinize girer. Son paylaşım aylar önce yapılmışsa, yorumlar cevapsız kalmışsa reklamla kazandığınız güven orada biter.",
      yapiyoruz: [
        "Aylık paylaşım takvimi hazırlar, onayınıza sunarız.",
        "Profilinizin vitrinini kurarız: biyografi, öne çıkan hikâyeler ve ızgaranın en üstündeki üç gönderi.",
        "Paylaşımları düzenli yayınlar, görsel dilin tutarlı kalmasını sağlarız.",
        "Yorum ve mesajları takip eder, yanıt metinlerini sizinle birlikte belirleriz.",
      ],
      teslimler: [
        "Aylık takvim, onaylı paylaşımlar ve aylık profil özeti: takipçi, erişim, etkileşim.",
      ],
      sure: "Haftalık paylaşım sayısı paketinizde yazılıdır.",
      sureEtiketi: "Sıklık",
    },
    {
      id: "tiktok",
      title: "TikTok Yönetimi ve Reklamı",
      kisaAd: "TikTok",
      kanca: "Dikey video, kendi diliyle",
      eksik:
        "Instagram için hazırlanan video TikTok'ta çoğu zaman sırıtır. Hesabı olmayan ya da aylardır paylaşım yapmayan işletme, orada vakit geçiren müşteriye hiç ulaşamaz.",
      yapiyoruz: [
        "Hesabı işletme hesabı olarak kurar, profili ve bağlantıları düzenleriz.",
        "Telefonunuzla çektiğiniz görüntüyü TikTok'un temposuna göre kurgular, yazı ve seslendirme ekleriz.",
        "Yayın takvimini hazırlar, onayınızla paylaşırız.",
        "İsterseniz reklam hesabını sizin adınıza açar, kampanyayı yönetiriz.",
      ],
      teslimler: ["Paketinizdeki adet kadar video, aylık izlenme ve etkileşim özeti."],
      sure: "Haftalık video sayısı paketinizde yazılıdır.",
      sureEtiketi: "Sıklık",
    },
    {
      id: "youtube",
      title: "YouTube Kanal Yönetimi",
      kisaAd: "YouTube",
      kanca: "Uzun video ve Shorts",
      eksik:
        "Uzmanlığınızı anlatan video YouTube'da ve Google aramalarında bulunabilir. Başlığına, kapağına ve açıklamasına özenilmeden yüklenen videoyu ise çoğu zaman kimse izlemez.",
      yapiyoruz: [
        "Kanalın kapağını, açıklamasını ve oynatma listelerini düzenleriz.",
        "Konu listesi ve çekim notları hazırlarız; görüntüyü siz çekersiniz.",
        "Uzun videoyu kurgular, içinden Shorts çıkarırız.",
        "Başlık, açıklama ve kapak görselini hazırlar, onayınızla yayınlarız.",
      ],
      teslimler: ["Kurgulanmış videolar, kapak görselleri ve aylık kanal özeti."],
      sure: "Aylık video sayısı paketinizde yazılıdır.",
      sureEtiketi: "Sıklık",
    },
    {
      id: "e-ticaret",
      title: "E-ticaret",
      kanca: "Mağaza, katalog ve reklam birlikte",
      eksik:
        "Ürün sayfası yavaş, kargo ve iade bilgisi belirsiz ya da ölçümü eksik bir mağazada müşteri sepete kadar gelir, almadan çıkar.",
      yapiyoruz: [
        "Online mağazayı kurar ya da mevcut mağazanızı düzenleriz: ürün sayfaları, ödeme ve kargo bağlantıları.",
        "Ürün kataloğunu Meta ve Google'a bağlarız.",
        "Alışveriş reklamlarını ve sepeti yarım bırakana hatırlatmayı kurarız.",
        "Satışı, sepete eklemeyi ve ürün görüntülemeyi ayrı ayrı ölçeriz.",
      ],
      teslimler: ["Ölçümü kurulu mağaza ve aylık raporda satış başına reklam maliyeti."],
      sure: "Kurulum süresi ürün sayısına ve altyapıya göre görüşmede belirlenir.",
    },
    {
      id: "yapay-zeka-asistani",
      title: "Yapay Zekâ Asistanı ve WhatsApp Otomasyonu",
      kisaAd: "Yapay Zekâ Asistanı",
      kanca: "Gece 23.00'te de cevap verir",
      eksik:
        "Gece 23.00'te gelen “fiyat ne kadar?” mesajı sabaha kadar cevapsız kalır; müşteri o arada başka bir yere yazar.",
      yapiyoruz: [
        "Instagram DM ve WhatsApp'a gelen sık soruları (fiyat, adres, saat) otomatik yanıtlarız.",
        "Randevu talebini alır, hatırlatma mesajı göndeririz.",
        "Mesaj atan her kişiyi müşteri listenize kaydederiz.",
        "İsterseniz randevuyu kapora ödemesine bağlarız.",
      ],
      teslimler: [
        "İşletmenize göre kurulan bir asistan: sık sorulara anında cevap verir, randevuları kaydeder, mesaj atan herkesi listeler.",
      ],
      sure: "Kurulum süresi işletmenin akışına göre görüşmede belirlenir.",
    },
  ],
};

/** Reklam platformları: Meta ve Google, sayfada bu sırayla. */
export const REKLAM_GRUPLARI: HizmetGrubu[] = [META, GOOGLE];

/** Reklamın etrafındaki destek hizmetleri. */
export const DESTEK_GRUBU: HizmetGrubu = DESTEK;

/** Üst menünün Hizmetler paneli: üç grup, sayfadaki sırayla. */
export const MENU_GRUPLARI: HizmetGrubu[] = [...REKLAM_GRUPLARI, DESTEK_GRUBU];

/** Menüde "13 hizmet" diye yazan sayı; hizmet eklenip çıkınca kendiliğinden değişir. */
export const HIZMET_SAYISI = MENU_GRUPLARI.reduce((toplam, grup) => toplam + grup.hizmetler.length, 0);

/** "Hangi hizmetle başlamalısınız?": en sık görülen dört durum ve önerimiz. */
export const BASLANGIC_ONERILERI: {
  durum: string;
  oneri: string;
  href: string;
  neden: string;
}[] = [
  {
    durum: "Yeni açtınız, sizi bilen az",
    oneri: "Meta reklamları + içerik üretimi",
    href: "#hizmetler-meta",
    neden: "İhtiyacı olduğu hâlde sizi henüz bilmeyenlere ulaşmanın en hızlı yolu budur.",
  },
  {
    durum: "Müşteri sizi zaten arıyor (tesisat, hukuk, klinik gibi)",
    oneri: "Google Arama + Haritalar",
    href: "#hizmetler-google",
    neden: "Arayan kişi o an karar vermek üzere.",
  },
  {
    durum: "Takipçiniz çok, satışınız az",
    oneri: "Ölçüm altyapısı + yeniden hedefleme",
    href: "#olcum-altyapisi",
    neden: "Sizi zaten takip edenleri müşteriye çevirmek, çoğu zaman yeni müşteri bulmaktan ucuza gelir.",
  },
  {
    durum: "Reklam verdiniz, sonuç alamadınız",
    oneri: "Önce ölçüm ve hesap kontrolü, sonra yeni kampanya",
    href: "#saglik-testi",
    neden: "Neyin aksadığını görmeden yeniden para harcarsanız çoğu zaman aynı sonucu alırsınız.",
  },
];
