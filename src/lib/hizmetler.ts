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

/**
 * Reklamdan önceki iş: markanın internetteki sicili, itibarı, rakipleri, yeri
 * ve satış artırma garantisi. Garantinin oranı, süresi ve tutmazsa ne olacağı
 * burada YAZMAZ; görüşmede belirlenip sözleşmeye girer (surec.ts GARANTI).
 */
const MARKA: HizmetGrubu = {
  id: "marka-itibar",
  label: "Marka ve İtibar",
  title: "Önce markanıza bakarız",
  menuBaslik: "Markanız",
  intro:
    "Reklamı gören kişi hemen aramıyor. Adınızı Google'a yazıyor, yorumlarınızı okuyor, bir de rakibinize bakıyor. Orada kötü bir şey görürse reklama verdiğiniz para gitti. O yüzden işe buradan başlarız.",
  hizmetler: [
    {
      id: "internet-sicili",
      title: "Markanızın internet sicili",
      kisaAd: "İnternet Sicili",
      kanca: "Adınız aranınca ne çıkıyor",
      eksik:
        "İki yıl önce yazılmış bir şikâyet, yanlış telefon numarası, sizinle karıştırılan benzer adlı bir firma… Müşteri bunları görüyor, siz görmüyorsunuz. Neden aramadığını da söylemiyor.",
      yapiyoruz: [
        "Google puanınıza ve yorumlarınıza, Instagram, Facebook ve TikTok hesaplarınıza, sitenize, hakkınızda çıkan haberlere ve şikâyetlere tek tek bakarız.",
        "Adınıza benzeyen başka markalar var mı, ona da bakarız. Bu bir ön taramadır, marka tescil sorgusunun yerini tutmaz.",
        "Müşterilerinizin sizde en çok neyi beğendiğini, neden yakındığını yorumlardan çıkarırız.",
        "Bulduklarımızı önem sırasına koyarız: hemen düzeltilecekler, sonra bakılacaklar.",
      ],
      teslimler: [
        "100 üzerinden puanı, iyi yanları ve eksikleriyle markanızın durum raporu.",
        "İlk iki ayda ne yapılacağını yazan bir plan.",
      ],
      not: {
        baslik: "Nereden bakıyoruz",
        metin: "Herkesin görebildiği kaynaklara bakarız. Bir müşteriniz sizi araştırsa ne bulacaksa, biz de onu buluruz.",
      },
    },
    {
      id: "marka-itibari",
      title: "Marka itibarı",
      kisaAd: "Marka İtibarı",
      kanca: "Yorumlar cevapsız kalmasın",
      eksik:
        "Cevapsız kalmış tek bir kötü yorum, iyi yorumların arasında hemen göze çarpar. Cevabı da aslında yazana değil, onu okuyan yeni müşteriye verirsiniz.",
      yapiyoruz: [
        "Hizmet verdiğiniz gerçek müşterilerden yorum isteriz; bir mesaj ya da kasadaki QR kodla.",
        "Gelen yoruma cevap yazarız. Cevap yayına çıkmadan önce size gelir.",
        `Yönettiğimiz hesaplarda kötü bir yorum ya da şikâyet görürsek ${SOZ.yaziliDonus} içinde haber verir, ne yazılabileceğini de öneririz.`,
        "Aylık raporda itibarınızı ayrıca yazarız: kaç yeni yorum geldi, ne dediler, ne cevap verdik.",
      ],
      teslimler: ["Cevaplanmış yorumlar ve her ay itibar durumunuz."],
      not: {
        baslik: "Yapmadığımız",
        metin:
          "Sahte yorum yazmaz, takipçi satın almayız. Gerçek bir müşterinin yorumunu sildirme sözü de vermeyiz; doğru cevapla ve yeni yorumlarla etkisini azaltırız.",
      },
    },
    {
      id: "rakip-analizi",
      title: "Rakip analizi",
      kisaAd: "Rakip Analizi",
      kanca: "Müşteri neden ona gidiyor",
      eksik:
        "“Onlar ucuz, ondan” deyip geçmek kolay. Bazen fark fiyatta değil; onun 200 yorumu vardır, sizin 12. Bakmadan bilemezsiniz.",
      yapiyoruz: [
        "Çevrenizdeki ve sektörünüzdeki rakipleri yan yana koyarız: puan, yorum sayısı, site, sosyal medya, fiyat, kampanya.",
        "Müşterilerinin onları neden övdüğünü, neden şikâyet ettiğini okuruz.",
        "Kimsenin yapmadığı ama müşterinin istediği şeyi ararız. Fırsat çoğu zaman oradadır.",
        "Bölgenizde kaç kişi yaşıyor, kaç rakip var, ona göre ne kadar büyüyebileceğinizi konuşuruz.",
      ],
      teslimler: ["Rakiplerinizle sizi aynı tabloda gösteren karşılaştırma ve ondan çıkan öneriler."],
    },
    {
      id: "marka-konumlandirma",
      title: "Marka konumlandırma",
      kisaAd: "Marka Konumlandırma",
      kanca: "Neden sizi seçsinler",
      eksik:
        "“Kaliteli hizmet, uygun fiyat” diyen o kadar çok yer var ki kimse duymuyor. Farkınızı siz söylemezseniz müşteri fiyata bakar.",
      yapiyoruz: [
        "Kime sattığınızı ve neden seçildiğinizi netleştiririz; bunu yorumlarınızdan ve rakip analizinden çıkarırız.",
        "Bunu tek bir cümleye indiririz. Reklamınız, siteniz, profiliniz ve tabelanız aynı şeyi söyler.",
        "Fiyatınızı ve kampanyanızı bu yere göre konuşuruz: ucuz olan mı olacaksınız, en iyisi mi?",
        "Gerekirse logonuzu ve kurumsal kimliğinizi yeniler, nasıl kullanılacağını marka kitabına yazarız.",
      ],
      teslimler: ["Markanızı anlatan net bir cümle ve ona göre düzenlenmiş profil, reklam ve site dili."],
    },
    {
      id: "satis-garantisi",
      title: "Satış artırma garantisi",
      kisaAd: "Satış Artırma Garantisi",
      kanca: "Şartları sözleşmede yazar",
      eksik:
        "Çoğu ajans size erişim ve beğeni raporlar. Onlar artarken kasa yerinde sayıyorsa siz ne kazandınız?",
      yapiyoruz: [
        "Önce bugünkü satışınızı, randevu ya da müşteri sayınızı birlikte yazarız. Artışı buna göre ölçeriz.",
        "Hedefi işinize ve bütçenize bakarak birlikte koyarız.",
        "Garantinin şartlarını sözleşmeye yazarız; sonradan yorum yapmaya yer kalmaz.",
        "Her pazartesi hedefin neresinde olduğumuza bakar, geride kaldıysak planı değiştiririz.",
      ],
      teslimler: ["Başlangıç rakamı, hedefi ve şartları yazılı bir sözleşme."],
    },
  ],
};

const META: HizmetGrubu = {
  id: "hizmetler-meta",
  label: "Meta Reklamları",
  title: "Instagram ve Facebook",
  menuBaslik: "Instagram ve Facebook",
  intro:
    "En çok yaptığımız iş bu. Reklamınız, sizden gerçekten alışveriş yapabilecek kişilere çıkar. Ne harcandığını, ne geldiğini her hafta görürsünüz.",
  hizmetler: [
    {
      id: "instagram-reklam",
      title: "Instagram Reklam Yönetimi",
      kanca: "Beğeni değil, randevu getirsin",
      diagram: "instagram",
      eksik:
        "“Öne çıkar”a basınca beğeni gelir, randevu gelmeyebilir. Meta'ya beğeni istediğinizi söylemişsinizdir çünkü; o da beğenen kişileri bulur, gelecek kişileri değil.",
      yapiyoruz: [
        "Reklamı ne istiyorsanız ona göre kurarız: mesaj, randevu, site ziyareti ya da satış.",
        "Kime çıkacağını oturduğu yere, yaşına, ilgisine ve bugünkü müşterilerinize benzemesine göre seçeriz.",
        "Reels, Hikâye ve akış için görselleri ayrı ayrı ölçüsünde hazırlarız.",
        "En az iki görseli ve iki metni aynı anda deneriz. İyi gidene para ekler, gitmeyeni kapatırız.",
        "İnsanlar aynı reklamı görmekten sıkılınca maliyet artar. O noktada yenisini koyarız.",
      ],
      teslimler: [
        "Yayından önce kısa bir plan: ne istiyoruz, kime çıkacak, para nereye gidecek. Siz tamam demeden yayına girmez.",
        "Her ay paketinizde yazan sayıda yeni reklam görseli ya da videosu.",
        `${cumleBasi(SOZ.haftalikOzet)} kısa özet, her ay rapor.`,
      ],
      sure: `İlk plan ve reklamlar çekimden sonra en geç ${SOZ.kreatifOnay} içinde onayınızda. Eskiyen reklam en geç ${SOZ.kreatifYenileme} içinde değişir.`,
    },
    {
      id: "facebook-reklam",
      title: "Facebook Reklam Yönetimi",
      kanca: "Instagram'da olmayan müşteriye ulaşın",
      diagram: "facebook",
      eksik:
        "Müşterilerinizin bir kısmı Instagram'a girmiyor, Facebook'ta vakit geçiriyor; özellikle yaşı biraz daha büyük olanlar. Orada yoksanız onlar sizi hiç görmüyor.",
      yapiyoruz: [
        "İlgilenen kişi siteye gitmeden adını ve telefonunu bırakır. Gelenleri sizin de açabildiğiniz bir tabloda toplarız.",
        "Kime çıkacağını yaşa, semte ve ilgi alanına göre seçeriz.",
        "Bugünkü müşterilerinize benzeyen kişileri buluruz.",
        "İnternetten satıyorsanız ürünlerinizi fiyatıyla birlikte gösteren reklamları kurarız.",
        "Bütçeyi Instagram ile ortak kullanır, sonuç nerede ucuza geliyorsa oraya kaydırırız.",
      ],
      teslimler: [
        "Kaç form, mesaj ya da satış geldi, biri kaça mal oldu; Facebook ve Instagram ayrı ayrı.",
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
        "Siz de bir şeye bakıp “sonra alırım” demişsinizdir. Müşteriniz de öyle yapıyor, sonra telefon çalıyor ve unutuyor. Ona yeniden görünmezseniz aklına gelmezsiniz.",
      yapiyoruz: [
        "Sitenize girenleri, profilinize bakanları ve videonuzu izleyenleri ayrı ayrı toplarız.",
        "Sepeti yarım bırakana ürünü, fiyat sorana kampanyayı yeniden gösteririz.",
        "İnternetten satıyorsanız kişiye baktığı ürünün kendisini gösteririz.",
        "Aynı kişinin karşısına bıktıracak kadar çıkmayız, reklamı değiştiririz.",
      ],
      teslimler: [
        "Sizi zaten tanıyanlardan ne geldi, yeni gelenlerden ne geldi, ayrı görürsünüz.",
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
        "Reklam müşteri getirdi mi, getirmedi mi, bilemezsiniz. Meta da bilemez ve reklamı kime göstereceğini öğrenemez. Yalnızca Piksel kuruluysa bazı satışlar hiç kaydedilmez.",
      yapiyoruz: [
        "Meta Pikseli'ni ve Dönüşüm API'sini (CAPI) birlikte kurarız; Meta da iki yöntemin aynı olayları birlikte göndermesini öneriyor.",
        "Aynı satışın iki kez sayılmamasını sağlarız.",
        "İşinize yarayan şeyleri sayarız: form, WhatsApp'a tıklama, arama, randevu ve satış.",
        "Kurduktan sonra deneme yapar, hepsinin doğru sayıldığını kontrol ederiz.",
        "Siteniz yoksa Instagram mesajlarını ve gelen formları sayarız.",
      ],
      teslimler: ["Neyin nasıl sayıldığını anlatan kısa bir not."],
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
        "“Reklamlar iyi gidiyor” derler, siz de inanırsınız. Rakamı görmeden bütçeyi artırmak da kesmek de zar atmaktır.",
      yapiyoruz: [
        "Ne harcadık, kaç mesaj, form, arama ya da satış geldi, biri kaça mal oldu: hepsi tek sayfada.",
        "En iyi giden ve hiç gitmeyen reklamı, nedeniyle birlikte gösteririz.",
        "Bir önceki ayla karşılaştırırız. Kötüyse de yazarız.",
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
    "Google'da sizi değil, işinizi arıyorlar: “yakınımda kuaför”, “klima tamiri fiyat”. O anda karşılarına sizin çıkmanızı sağlarız.",
  hizmetler: [
    {
      id: "google-arama",
      title: "Google Arama Ağı Reklamları",
      kisaAd: "Arama Ağı Reklamları",
      kanca: "Arayanın karşısına siz çıkın",
      diagram: "arama",
      eksik:
        "Biri semtinizin adını yazıp sizin işinizi arıyor ve karşısına rakibiniz çıkıyor. Reklamınız varsa bile iyi ayarlanmadıysa paranız “ücretsiz”, “iş ilanı”, “nasıl yapılır” diye arayanlara gidiyor.",
      yapiyoruz: [
        "Almaya niyetli kişinin yazdığı kelimeleri seçeriz: “fiyatı”, “randevu”, “en yakın” gibi.",
        "Reklamın çıkmaması gereken kelimeleri ilk günden engeller, listeyi her hafta temizleriz.",
        "Farklı başlıklar dener, tıklanmayanı değiştiririz.",
        "Gitmediğiniz semtte reklam çıkmaz. Gerekirse kapalı olduğunuz saatlerde bütçeyi kısarız.",
      ],
      teslimler: [
        "Hangi kelimeye ne harcandı, karşılığında ne geldi, kelime kelime.",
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
        "Haritada çıkmıyorsanız, iki sokak ötedeki müşteri sizin varlığınızdan habersiz. Google'a göre yerel sıralama üç şeye bakar: aramayla ne kadar alakalı olduğunuz, arayana uzaklığınız ve ne kadar bilindiğiniz. Yorum sayısı ve olumlu puanlar da sıralamaya yardım eder.",
      yapiyoruz: [
        "Google İşletme Profili'ni kurar ve doğrulatırız; mevcut profil varsa devralırız.",
        "Kategoriyi, hizmetleri, çalışma saatlerini ve açıklamayı eksiksiz doldururuz. Google da bilgileri eksiksiz ve doğru olan işletmelerin yerel sonuçlarda daha çok çıktığını söylüyor.",
        "Gerçek fotoğraf ve videoları düzenli yükleriz.",
        "Gerçek müşterilerinizden QR kod ya da WhatsApp mesajıyla yorum ister, gelen yorumlara cevap yazarız.",
      ],
      teslimler: [
        "Kaç kişi profilinizi gördü, kaçı aradı, kaçı yol tarifi aldı; aylık raporda.",
      ],
      sure: "Profil doğrulamasının süresini Google belirler; birkaç gün de sürebilir, birkaç hafta da.",
      not: {
        baslik: "Baştan söyleyelim",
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
        "Herkes arama yapmıyor. YouTube'da video izleyen ya da Gmail'ine bakan kişi de müşteriniz olabilir ama sizi görmüyor.",
      yapiyoruz: [
        "Reklamınızı tek kampanyayla Arama, YouTube, Haritalar, Gmail ve Discover'da yayınlarız.",
        "Gereken görselleri, videoları ve yazıları hazırlarız.",
        "Google'a kimi araması gerektiğini, bugünkü müşterilerinizden ve sitenize girenlerden yola çıkarak gösteririz.",
        "Zaten adınızı arayan kişiye para harcamayız. Çıkmasını istemediğiniz yerleri kapatırız.",
      ],
      teslimler: ["Nereden ne geldiğinin özeti; aylık raporda."],
      sure:
        "Ölçüm doğru çalışıyorsa ve Arama kampanyası veri biriktirdiyse açarız; ilk gün açmıyoruz. Ölçümü olmayan Performance Max, bütçeyi neyin getirdiğini göstermeden harcar.",
      sureEtiketi: "Ne zaman",
    },
    {
      id: "donusum-takibi",
      title: "Dönüşüm Takibi ve Raporlama",
      kisaAd: "Dönüşüm Takibi",
      kanca: "Tıklamayı değil, müşteriyi sayın",
      diagram: "kanallar",
      eksik:
        "Google tıklamayı sayar ama sizi arayanı, WhatsApp'tan yazanı siz göstermezseniz bilemez. Sonra önünüze “çok tıklama, sıfır müşteri” diye bir rapor gelir.",
      yapiyoruz: [
        "Google Etiketi ve GA4'ü kurarız.",
        "Formu, telefon aramasını, WhatsApp'a tıklamayı ve randevuyu ayrı ayrı sayarız.",
        "Daha isabetli ölçüm için gelişmiş dönüşümleri, çerez onayınıza uygun şekilde açarız.",
        "Hangi kelimenin müşteriyi kaça getirdiğini çıkarırız.",
      ],
      teslimler: ["Aylık raporda: şu kelime şu kadar arama ya da form getirdi, biri şu kadara geldi."],
      sure: `Erişimler bize ulaştıktan sonra ${SOZ.olcumKurulumu} içinde kurulu ve test edilmiş; Meta ölçümüyle aynı takvimde.`,
    },
  ],
};

/** Reklamın etrafındaki iş. Footer buraya /hizmetler#web-icerik olarak bağlanır. */
const DESTEK: HizmetGrubu = {
  id: "web-icerik",
  label: "Destek Hizmetleri",
  title: "Reklam tek başına satmaz",
  menuBaslik: "Reklamın çalışması için",
  intro:
    "Kişi reklama tıkladı, siteniz açılmadı. Ya da açıldı ama telefon numarasını bulamadı. Ya da gece yazdı, sabaha kadar cevap gelmedi. Bu kısımları da biz hallediyoruz.",
  hizmetler: [
    {
      id: "web-sitesi",
      title: "Web Sitesi",
      kanca: `İçerikler gelince tek sayfa ${SOZ.webTekSayfa}`,
      eksik:
        "Site yavaş açılıyorsa kimse beklemiyor. Telefonda yazılar taşıyorsa, WhatsApp düğmesi yoksa da çıkıp gidiyor.",
      yapiyoruz: [
        "Telefonda hızlı açılan, müşteriyi mesaja, randevuya ya da satışa götüren sayfalar yaparız.",
        "WhatsApp, tek dokunuşla arama, konum ve form her sayfada bulunur.",
        "Formlarda KVKK onay kutusu ve çerez tercih penceresi hazır gelir.",
        "Reklam ölçümünü kurulu teslim ederiz: Meta Pikseli, Dönüşüm API'si ve Google Etiketi.",
        "Alan adı, barındırma ve SSL kurulumunu biz yaparız.",
      ],
      teslimler: ["Yayında, ölçümü kurulu ve telefonda test edilmiş site."],
      sure: `Logo, fotoğraf ve metinler bize ulaştıktan sonra tek sayfa ${SOZ.webTekSayfa}, çok sayfalı site ${SOZ.webCokSayfa}.`,
    },
    {
      id: "icerik-reels",
      title: "İçerik ve Reels Üretimi",
      kanca: "Çekime işletmenize geliriz",
      eksik:
        "İnsanlar parmağıyla kaydırıp geçiyor. Videonuz ilk bir iki saniyede “dur bir bakayım” dedirtmezse gerisini kimse izlemiyor.",
      yapiyoruz: [
        `İşletmenizde tek günlük çekim yaparız: yaklaşık ${SOZ.cekimSuresi}, gimbal, ışık ve yaka mikrofonuyla.`,
        "Reels'leri kurgular, reklamda denemek için farklı başlangıçlarını da hazırlarız.",
        "Her videoyu Reels, Hikâye ve akış ölçülerinde teslim ederiz.",
        "Kurguda ve seslendirmede yapay zekâdan da yararlanırız, iş daha çabuk biter.",
      ],
      teslimler: [
        "Örnek paket: 1 çekim günü, 12–14 içerik, bunların 4–6'sı reklam için.",
        `Her iş için ${SOZ.revizyon} düzeltme hakkı.`,
      ],
      sure: `Çekim, ilk yüz yüze görüşmede ya da sözleşmeden sonra en geç ${SOZ.cekimGunu} içinde. İlk içerikler çekimden sonra en geç ${SOZ.kreatifOnay} içinde onayınızda.`,
    },
    {
      id: "sosyal-medya",
      title: "Sosyal Medya Yönetimi",
      kanca: "Profiliniz reklama yakışsın",
      eksik:
        "Reklamı gören önce profilinize girer. Son paylaşım aylar öncesinden kalmışsa “kapanmış herhâlde” der, çıkar.",
      yapiyoruz: [
        "Paylaşımları önceden hazırlar, onayınıza göndeririz.",
        "Profilinize ilk bakışta görünen yerleri düzeltiriz: açıklama, öne çıkan hikâyeler, en üstteki üç gönderi.",
        "Düzenli paylaşırız; hepsi aynı elden çıkmış gibi durur.",
        "Yorumlara ve mesajlara bakarız. Ne cevap verileceğini sizinle belirleriz.",
      ],
      teslimler: [
        "Onayladığınız paylaşımlar ve ay sonunda hesabın durumu: kaç kişi gördü, kaç kişi yazdı, kaç yeni takipçi geldi.",
      ],
      sure: "Haftalık paylaşım sayısı paketinizde yazılıdır.",
      sureEtiketi: "Sıklık",
    },
    {
      id: "yapay-zeka-asistani",
      title: "Yapay Zekâ Asistanı ve WhatsApp Otomasyonu",
      kisaAd: "Yapay Zekâ Asistanı",
      kanca: "Gece 23.00'te de cevap verir",
      eksik:
        "Gece 23.00'te gelen “fiyat ne kadar?” mesajı sabaha kadar cevapsız kalır; müşteri o arada başkasına yazar.",
      yapiyoruz: [
        "Instagram ve WhatsApp'tan gelen “fiyat ne”, “neredesiniz”, “açık mısınız” sorularına asistan hemen cevap verir.",
        "Randevuyu alır, günü yaklaşınca hatırlatır.",
        "Yazan herkesi müşteri listenize kaydeder.",
        "İsterseniz randevuyu kapora ödemesine bağlarız.",
      ],
      teslimler: [
        "Sizin fiyatlarınızı, adresinizi ve saatlerinizi bilen, işletmenize göre kurulmuş bir asistan.",
      ],
      sure: "Ne kadar süreceği işinize göre değişir, görüşmede söyleriz.",
    },
  ],
};

/** Reklamdan önceki iş; /hizmetler'de ilk bölüm. */
export const MARKA_GRUBU: HizmetGrubu = MARKA;

/** Reklam platformları: Meta ve Google, sayfada bu sırayla. */
export const REKLAM_GRUPLARI: HizmetGrubu[] = [META, GOOGLE];

/** Reklamın etrafındaki destek hizmetleri. */
export const DESTEK_GRUBU: HizmetGrubu = DESTEK;

/** Üst menünün Hizmetler paneli: dört grup, sayfadaki sırayla. */
export const MENU_GRUPLARI: HizmetGrubu[] = [MARKA_GRUBU, ...REKLAM_GRUPLARI, DESTEK_GRUBU];

/** "Hangi hizmetle başlamalısınız?": en sık görülen beş durum ve önerimiz. */
export const BASLANGIC_ONERILERI: {
  durum: string;
  oneri: string;
  href: string;
  neden: string;
}[] = [
  {
    durum: "İşiniz iyi ama müşteri rakibe gidiyor",
    oneri: "İnternet sicili + rakip analizi",
    href: "#marka-itibar",
    neden: "Müşterinin ne gördüğünü bilmeden reklama para koymak erken olur.",
  },
  {
    durum: "Yeni açtınız, sizi bilen az",
    oneri: "Meta reklamları + içerik üretimi",
    href: "#hizmetler-meta",
    neden: "Sizi bilmeyen kişi arayamaz da. Önce görmesi lazım.",
  },
  {
    durum: "Müşteri sizi zaten arıyor (tesisat, hukuk, klinik gibi)",
    oneri: "Google Arama + Haritalar",
    href: "#hizmetler-google",
    neden: "Musluğu akıtan kişi Instagram'da gezmez, Google'a yazar.",
  },
  {
    durum: "Takipçiniz çok, satışınız az",
    oneri: "Ölçüm altyapısı + yeniden hedefleme",
    href: "#olcum-altyapisi",
    neden: "Sizi zaten tanıyan birine satmak, çoğu zaman yeni birini bulmaktan ucuzdur.",
  },
  {
    durum: "Reklam verdiniz, sonuç alamadınız",
    oneri: "Önce ölçüm ve hesap kontrolü, sonra yeni kampanya",
    href: "#saglik-testi",
    neden: "Neyin bozuk olduğunu bulmadan yeniden para koyarsanız çoğu zaman yine aynısı olur.",
  },
];
