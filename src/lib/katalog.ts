/**
 * Paket kataloğu: tek kaynak.
 *
 * Kaynak: "33 Ürünlü Tıklanabilir Ajans Kataloğu" (2026). 2026-12-21 kararı
 * (Erdem Bey): geçerli fiyat listesi katalogdur; sitedeki hizmetlerle çakışan
 * yerde katalog geçerlidir. Fiyatlar katalogdaki gibi KDV hariçtir.
 *
 * Katalogdan siteye girmeyenler ve nedeni:
 * - 15 Google Haritalar ve İtibar: ayrı kart açılmadı; Google grubundaki
 *   Haritalar kartı katalogdaki fiyat ve kapsamla güncellendi (hizmetler.ts).
 * - 21 Dijital Teşhis ve Yol Haritası: sitede yok (2026-12-21 kararı). Sitenin
 *   ücretsiz yazılı dönüş sözü geçerli.
 * - Satış etiketleri, finans planı ve devir tarifesi: iç bilgi. Devir
 *   koşulları sözleşmede düzenlenir; sitede yalnızca var olduğu söylenir.
 *
 * Kural sitenin geri kalanıyla aynı: katalogda yazmayan söz eklenmez. Sağlık
 * paketlerinde mevzuata uygunluk güvencesi verilmez (hukukçu onayı bekliyor).
 */
import { SOZ } from "@/lib/sozler";

export interface KatalogUrunu {
  /** Katalogdaki ürün kodu: "01" … "33" */
  kod: string;
  ad: string;
  /** Tek cümle: ürün kim için, ne yapar */
  ozet: string;
  /** Kapsam maddeleri; kısa ürünlerde özet yeterlidir */
  kapsam?: string[];
  /** KDV hariç, TL. Aralıklı fiyatta alt ve üst sınır. */
  fiyat: number | [number, number];
  tur: "aylik" | "tek-sefer";
  /** Fiyatın yanında görünen ek bilgi: "30 gün", "3–4 hafta" */
  sure?: string;
  /** Kapsamın altında görünen koşul ya da uyarı */
  not?: string;
}

export interface KatalogGrubu {
  /** Sayfadaki çapa: /hizmetler#<id> */
  id: string;
  baslik: string;
  giris: string;
  urunler: KatalogUrunu[];
  /**
   * Bu başlığa taşınan eski çapalar. 2026-12-21'den önce paylaşılmış
   * /hizmetler#web-sitesi gibi bağlantılar boşa düşmesin diye sayfada
   * görünmez birer çapa olarak durur.
   */
  eskiCapalar?: string[];
}

/** Ürünün sayfadaki çapası: /hizmetler#paket-01 */
export function urunCapasi(urun: Pick<KatalogUrunu, "kod">): string {
  return `paket-${urun.kod}`;
}

const tl = (tutar: number) => tutar.toLocaleString("tr-TR");

/** "25.000 TL" ya da "65.000–120.000 TL": KDV ve dönem ayrı yazılır. */
export function fiyatTutari(urun: Pick<KatalogUrunu, "fiyat">): string {
  return Array.isArray(urun.fiyat) ? `${tl(urun.fiyat[0])}–${tl(urun.fiyat[1])} TL` : `${tl(urun.fiyat)} TL`;
}

/** "+ KDV / ay" ya da "+ KDV, tek sefer" */
export function fiyatKosulu(urun: Pick<KatalogUrunu, "tur" | "sure">): string {
  const donem = urun.tur === "aylik" ? "+ KDV / ay" : "+ KDV, tek sefer";
  return urun.sure ? `${donem} · ${urun.sure}` : donem;
}

/** Tek satırda: "25.000 TL + KDV / ay" (menü, odak sayfaları, SSS). */
export function fiyatSatiri(urun: Pick<KatalogUrunu, "fiyat" | "tur">): string {
  return `${fiyatTutari(urun)} ${urun.tur === "aylik" ? "+ KDV / ay" : "+ KDV"}`;
}

export const KATALOG_GRUPLARI: KatalogGrubu[] = [
  {
    id: "paketler-sosyal",
    baslik: "Sosyal Medya ve Bilinirlik",
    giris:
      "Site ya da randevu sistemi istemeyen markalar için üç kademe: düzenli görünüm, yoğun içerik, içerik ve reklam birlikte.",
    eskiCapalar: ["web-icerik", "sosyal-medya", "icerik-reels"],
    urunler: [
      {
        kod: "29",
        ad: "Sosyal Medya Başlangıç",
        ozet: "Reklamsız, düzenli ve profesyonel görünmek isteyen küçük işletmeler ve kişisel markalar için.",
        kapsam: [
          "Aylık 6 kısa video (Reels, Shorts) ve 6 görsel.",
          "Yayın takvimi, açıklama metni, etiket ve paylaşım.",
          "Biyografi, öne çıkanlar ve kapak düzeni.",
          "Aylık erişim, etkileşim ve takipçi raporu.",
        ],
        fiyat: 22500,
        tur: "aylik",
        not: "Reklam yönetimi dahil değildir.",
      },
      {
        kod: "08",
        ad: "Sosyal Medya Stüdyosu",
        ozet: "Kafe, restoran, otel ve bütün markalar için yoğun içerik ve tutarlı marka dili.",
        kapsam: [
          "Aylık 12 kısa video ve 8 görsel.",
          "Konsept kurgusu ve marka dilinin korunması.",
          "Yayın takvimi, öne çıkanlar, profil düzeni ve aylık analiz.",
        ],
        fiyat: 35000,
        tur: "aylik",
        not: "Reklam yönetimi dahil değildir; reklamla birlikte isteyenler için Sosyal Medya ve Bilinirlik Motoru.",
      },
      {
        kod: "30",
        ad: "Sosyal Medya ve Bilinirlik Motoru",
        ozet: "İçerik üretimi ile takipçi, izlenme ve bilinirlik reklamları tek pakette.",
        kapsam: [
          "Aylık 12 kısa video ve 8 görsel, yayın yönetimi.",
          "Meta ve TikTok'ta takipçi, profil ziyareti, izlenme ve erişim reklamları.",
          "En düşük maliyetle takipçi ve izlenme getiren içeriği bulan A/B testleri.",
          "İki haftada bir maliyet, erişim ve en iyi içerik raporu.",
        ],
        fiyat: 45000,
        tur: "aylik",
      },
    ],
  },
  {
    id: "paketler-randevu",
    baslik: "Güzellik, Pilates ve Yerel Hizmetler",
    giris: "Amaç boş saatleri doldurmak ve DM ile WhatsApp'tan gelen talebi kaçırmamak.",
    urunler: [
      {
        kod: "01",
        ad: "Randevu ve CRM Asistanı",
        ozet: "Seans ve paket takibi yapan, DM ve WhatsApp mesajlarını randevuya bağlayan sistem.",
        kapsam: [
          "Panel: müşteri kartları, işlem geçmişi, kalan seans ve paket hakkı, günlük takvim.",
          "Karşılama: mesai içinde gelen DM ve WhatsApp mesajlarının yanıtlanıp randevuya bağlanması.",
          "Otomasyon: randevudan 24 ve 2 saat önce otomatik onay ve hatırlatma.",
          "Doluluk: iptal edilen saatlere yedek listeden müşteri yerleştirme.",
          "Rapor: haftalık talep, dönüşüm ve gelmeyen randevu özeti.",
        ],
        fiyat: 25000,
        tur: "aylik",
        not: "Reklam yönetimi dahil değildir.",
      },
      {
        kod: "02",
        ad: "Randevu + Yerel Reklam Motoru",
        ozet: "Randevu sistemine ek olarak aylık video ve görsel üretimi ile semt hedefli Meta ve WhatsApp reklamı.",
        kapsam: [
          "Randevu ve CRM Asistanı'nın tamamı.",
          "Aylık 12 Reels ve kısa video, yayın takvimi ve metinler.",
          "Aylık 8 kampanya, paket ve duyuru görseli.",
          "İlçe, semt ve yaş hedefli Meta ve WhatsApp reklam yönetimi.",
          "İki haftada bir mesaj başı maliyet ve doluluk raporu.",
        ],
        fiyat: 45000,
        tur: "aylik",
      },
    ],
  },
  {
    id: "paketler-klinik",
    baslik: "Klinik ve Sağlık Turizmi",
    giris:
      "Diş klinikleri, muayenehaneler ve sağlık turizmi yapan kurumlar için üç kademe. İçerikler sağlık alanındaki tanıtım kuralları gözetilerek hazırlanır; tıbbi metinler hekim onayı olmadan yayınlanmaz.",
    urunler: [
      {
        kod: "03",
        ad: "Klinik Hasta Takip CRM",
        ozet: "Hekim bazlı randevu takvimi, başvuru kaydı ve izinli kontrol hatırlatma akışı.",
        kapsam: [
          "Hekim bazlı randevu takvimi; koltuk ve oda doluluğu.",
          "İlk başvuru, ön görüşme, muayene ve kontrol kaydı.",
          "Danışan sorularının kurumsal dille karşılanması.",
          "İzinli kontrol ve bakım hatırlatması; aylık dönüşüm raporu.",
        ],
        fiyat: 35000,
        tur: "aylik",
      },
      {
        kod: "04",
        ad: "Klinik Bilgilendirme ve SEO",
        ozet: "Bilgilendirme sitesi, arama görünürlüğü, Haritalar profili ve hekim anlatımlı videolar.",
        kapsam: [
          "Fiyat ve vaat içermeyen bilgilendirme sitesi ve SEO.",
          "Google Haritalar profil düzeni: saat, uzmanlık ve görseller.",
          "Hekim anlatımlı aylık 8 bilgilendirme videosu.",
          "Paylaşımlar yazılı onamla, rötuşsuz ve yorumlar kapalı yapılır.",
        ],
        fiyat: 50000,
        tur: "aylik",
      },
      {
        kod: "05",
        ad: "Sağlık Turizmi Paketi",
        ozet: "Yabancı dilde ayrı site, ülke hedefli reklam ve yurt dışından gelen başvuruların takibi.",
        kapsam: [
          "Hedef ülkelere özel, yabancı dilde ayrı web sitesi.",
          "Ülke ve dil hedefli Meta ve Google Ads yönetimi.",
          "Aylık 16 yabancı dilde bilgilendirme içeriği.",
          "Ayrı hesapta hasta başvuru takibi.",
          "Haftalık başvuru maliyeti ve hasta planlama raporu.",
        ],
        fiyat: 95000,
        tur: "aylik",
        not: "Kurumun uluslararası sağlık turizmi yetki belgesi olması gerekir.",
      },
    ],
  },
  {
    id: "paketler-eticaret",
    baslik: "E-Ticaret ve Kurumsal Web",
    giris:
      "Satış sitesi, ürün operasyonu ve teklif toplayan kurumsal site. Mevcut İkas ya da Shopify mağazanız varsa altyapı değiştirilmez; çalışma onun üzerinde yürür.",
    eskiCapalar: ["web-sitesi"],
    urunler: [
      {
        kod: "06",
        ad: "Butik Site ve Katalog",
        ozet: "Satış sitesi, teknik bakım, ayda 50 ürün yükleme ve kupon, vitrin yönetimi.",
        kapsam: [
          "Mobil uyumlu site; barındırma, güvenlik, ödeme ve kargo bakımı.",
          "Ayda 50 ürüne kadar görsel düzenleme, açıklama, varyant ve stok girişi.",
          "Ana sayfa görselleri ve kupon kurguları.",
        ],
        fiyat: 45000,
        tur: "aylik",
      },
      {
        kod: "07",
        ad: "Tam Paket Butik",
        ozet: "Site, ürün operasyonu, içerik üretimi ve Meta ile Google reklamları tek pakette.",
        kapsam: [
          "Butik Site ve Katalog'un tamamı.",
          "Aylık 16 kısa video ve 12 görsel.",
          "Meta ve Google Ads: arama, alışveriş ve yeniden pazarlama.",
          "Terk edilen sepet reklamları ve haftalık reklam getirisi raporu.",
        ],
        fiyat: 75000,
        tur: "aylik",
      },
      {
        kod: "09",
        ad: "Web ve Teklif Toplama",
        ozet: "Sepetsiz kurumsal site, Haritalar, SEO ve telefon, form, WhatsApp talebi getiren reklam.",
        kapsam: [
          "Kurumsal web sitesi, hizmet ve menü sayfaları, bakım.",
          "Google Haritalar ve temel site içi SEO ayarları.",
          "Teklif ve rezervasyon formları; talep toplama reklam yönetimi.",
        ],
        fiyat: 50000,
        tur: "aylik",
      },
    ],
  },
  {
    id: "paketler-muzik",
    baslik: "Müzisyen ve Sanatçı",
    giris:
      "Büyüme reklam ve organik içerikle yürür: sahte dinlenme kullanılmaz, dinlenme ya da takipçi garantisi verilmez. Şarkı ve kapak haklarının sanatçıya ya da yapımcıya ait olduğu sözleşmeye yazılır.",
    urunler: [
      {
        kod: "31",
        ad: "Single / Şarkı Çıkış Sprinti",
        ozet: "Yeni tekli çıkaran sanatçılar için 30 günlük çıkış paketi.",
        kapsam: [
          "8 duyuru görseli, nakarat kesitli 10 kısa video ve Spotify Canvas.",
          "Ön kayıt ve bütün platformları toplayan bağlantı sayfası.",
          "Meta, TikTok ya da YouTube'da 30 günlük dinleyici reklamı.",
          "Küratör ve editoryal çalma listesi başvuru metinleri ve takibi.",
          "30 gün sonunda dinlenme, kaydetme ve tıklama maliyeti raporu.",
        ],
        fiyat: 22500,
        tur: "tek-sefer",
        sure: "30 gün",
        not: "Önerilen ek reklam bütçesi 5.000–15.000 TL'dir. Çalma listesine giriş garantisi verilmez.",
      },
      {
        kod: "32",
        ad: "Sanatçı Bilinirlik ve Dinleyici",
        ozet: "Şarkılar arasında sessiz kalmadan dinleyici ve takipçi büyütmek isteyen sanatçılar için.",
        kapsam: [
          "Aylık 12 kısa video (nakarat, stüdyo, hikâye) ve 8 görsel.",
          "Meta, TikTok ve YouTube'da en iyi kesitlerle sürekli reklam.",
          "Spotify for Artists, Apple Music, YouTube ve sosyal profil düzeni.",
          "Yorum takibi; aylık dinleyici ve kaydetme raporu.",
        ],
        fiyat: 32500,
        tur: "aylik",
      },
      {
        kod: "33",
        ad: "Tam Paket Sanatçı: EP ve Konser",
        ozet: "Sanatçı sitesi ve basın kiti, şehir hedefli konser bileti reklamı ve PR koordinasyonu.",
        kapsam: [
          "Sanatçı Bilinirlik ve Dinleyici'nin tamamı.",
          "Sanatçı web sitesi ve dijital basın kiti.",
          "Aylık 16 kısa video ve 12 görsel, afiş ve konser tasarımı.",
          "Şehir hedefli konser bileti reklamları ve PR iş birliği planı.",
          "Haftalık şehir, bilet ve dinlenme raporu.",
        ],
        fiyat: 55000,
        tur: "aylik",
        not: "Üçüncü taraf PR ücretleri hariçtir.",
      },
    ],
  },
  {
    id: "paketler-sektor",
    baslik: "İnşaat, Toptan, Otomotiv ve Eğitim",
    giris:
      "Satış tutarı yüksek sektörler için site, reklam ve başvuru takibi tek pakette. Tutar, kapsam netleşince aralığın içinde yazılı teklifle bildirilir.",
    urunler: [
      {
        kod: "10",
        ad: "İnşaat ve Lüks Emlak",
        ozet: "Proje sitesi, kat planı galerisi, yatırımcı reklamı ve başvuruların ayrılması.",
        kapsam: [
          "Projeye özel tanıtım sitesi, kat planı galerisi ve dijital broşür.",
          "Yerli ve yabancı yatırımcı hedefli Meta ve Google Ads.",
          "Başvuruların sıcak ve soğuk olarak ayrılması; satış ofisine randevu aktarımı.",
        ],
        fiyat: [65000, 120000],
        tur: "aylik",
      },
      {
        kod: "11",
        ad: "Toptan ve İhracat (B2B)",
        ozet: "Çok dilli, teklif odaklı katalog sitesi; LinkedIn ve Google'da alıcı reklamı; talep takibi.",
        kapsam: [
          "Sepetsiz, teklif isteme odaklı çok dilli ürün kataloğu.",
          "LinkedIn, Google ve Meta'da toptan alıcı reklam yönetimi.",
          "Talep takibi ve katalog e-postası.",
        ],
        fiyat: [55000, 95000],
        tur: "aylik",
      },
      {
        kod: "12",
        ad: "Otomotiv ve Hızlı Satış",
        ozet: "Güncel araç vitrini, yeni araç kısa video serisi ve WhatsApp teklif hattı.",
        kapsam: [
          "Güncel stok ve araç vitrini, çevrim içi rezervasyon.",
          "Yeni gelen araçlar için kısa video tanıtım serisi.",
          "Bölgesel kampanya reklamı; WhatsApp takas ve teklif hattı.",
        ],
        fiyat: [40000, 65000],
        tur: "aylik",
      },
      {
        kod: "13",
        ad: "Özel Eğitim ve Kayıt Takibi",
        ozet: "Kayıt dönemi bilgi toplama sayfası, veli ve öğrenci reklamı, kayıt raporu.",
        kapsam: [
          "Bursluluk ve erken kayıt dönemi bilgi toplama sayfası.",
          "Veli ve öğrenci odaklı yerel Meta ve Google reklam yönetimi.",
          "Arama ve hatırlatma takibi; haftalık kesin kayıt raporu.",
        ],
        fiyat: [35000, 60000],
        tur: "aylik",
      },
    ],
  },
  {
    id: "paketler-ek",
    baslik: "Aylık Ek Hizmetler",
    giris: "Bir pakete eklenebilir ya da tek başına alınabilir.",
    urunler: [
      {
        kod: "14",
        ad: "Teknik Bakım ve Güncelleme",
        ozet: "Mevcut siteler için yedekleme, güvenlik ve ayda 5 küçük güncelleme.",
        kapsam: [
          "Sunucu güvenliği ve kesinti takibi.",
          "Düzenli yedekleme ve altyapı güncellemesi.",
          "Ayda 5 metin ya da görsel değişikliği.",
        ],
        fiyat: [7500, 12500],
        tur: "aylik",
      },
      {
        kod: "16",
        ad: "E-Posta, SMS ve WhatsApp Sadakat",
        ozet: "Bülten, hoş geldin serisi, özel gün ve kampanya dizisiyle tekrar satış.",
        kapsam: ["Bülten, hoş geldin serisi, özel gün ve kampanya mesajları.", "Açılma, tıklama ve satış raporu."],
        fiyat: [20000, 35000],
        tur: "aylik",
        not: "SMS ve WhatsApp gönderim ücretleri sağlayıcıya ödenir ve müşteriye aittir.",
      },
      {
        kod: "17",
        ad: "Eski Müşteri ve Terk Sepet Masası",
        ozet: "Klinik, butik ve spor salonları için eski müşterileri ve sepetini bırakanları geri kazanma.",
        kapsam: [
          "Eski müşteri listesinin temizlenmesi.",
          "Düzenli arama ve WhatsApp akışı.",
          "Haftalık kazanılan ciro raporu.",
        ],
        fiyat: [25000, 45000],
        tur: "aylik",
        not: "Arama ve mesajlar yalnızca iletişim izni olan kişilere yapılır.",
      },
      {
        kod: "18",
        ad: "Pazaryeri Mağaza Yönetimi",
        ozet: "Trendyol, Hepsiburada ve Amazon mağazaları için ürün, kampanya ve reklam paneli yönetimi.",
        kapsam: [
          "Ürün açıklamaları ve kategori özellik girişi.",
          "Kupon, indirim ve kampanya takvimi.",
          "Mağaza görselleri ve pazaryeri reklam paneli.",
          "Aylık satış raporu.",
        ],
        fiyat: [30000, 60000],
        tur: "aylik",
      },
      {
        kod: "19",
        ad: "Aylık Stratejik Marka Direktörlüğü",
        ozet: "Web, sosyal medya, basılı işler ve mağaza görsellerinde tek elden tasarım denetimi ve strateji.",
        kapsam: [
          "Bütün mecralarda tasarım tutarlılığı denetimi.",
          "Çeyreklik lansman stratejisi ve marka iş birlikleri.",
          "Aylık üst düzey toplantı.",
        ],
        fiyat: 40000,
        tur: "aylik",
      },
      {
        kod: "20",
        ad: "Çok Şubeli / Franchise Yönetim",
        ozet: "Tek merkezden ana içerik, her şubeye ayrı yerel reklam ve şube bazlı karşılaştırmalı rapor.",
        kapsam: [
          "Tek merkezden ana içerik üretimi.",
          "Her şubeye ayrı yerel reklam.",
          "Şube bazlı Haritalar ve yorum yönetimi.",
          "Karşılaştırmalı performans raporu.",
        ],
        fiyat: [75000, 150000],
        tur: "aylik",
      },
    ],
  },
  {
    id: "paketler-proje",
    baslik: "Tek Seferlik Projeler",
    giris: "Aylık anlaşma olmadan alınabilen sabit fiyatlı işler.",
    urunler: [
      {
        kod: "23",
        ad: "Özel Kampanya / Lansman Sayfası",
        ozet: "Telefonda hızlı açılan, form ve WhatsApp bağlantılı, pikseli kurulu tek sayfalık site.",
        fiyat: 15000,
        tur: "tek-sefer",
        not: `Logo, fotoğraf ve metinler bize ulaştıktan sonra ${SOZ.webTekSayfa} içinde yayında.`,
      },
      {
        kod: "24",
        ad: "14 Günlük Tanıtım ve Test Kiti",
        ozet: "6 kısa video, 8 görsel ve 1 test reklam kurgusu.",
        fiyat: 19500,
        tur: "tek-sefer",
        sure: "14 gün",
      },
      {
        kod: "22",
        ad: "+50 Ürün Katalog Girişi",
        ozet: "Görsel düzenleme, beden ve renk varyantları, açıklama ve stok girişi.",
        fiyat: 10000,
        tur: "tek-sefer",
      },
      {
        kod: "25",
        ad: "QR Menü ve Dijital Katalog",
        ozet: "Kolay güncellenen menü, mobil katalog ve kurumsal sunum.",
        fiyat: [15000, 35000],
        tur: "tek-sefer",
      },
      {
        kod: "26",
        ad: "Sezonluk Kampanya Sprinti",
        ozet: "Efsane Cuma, bayram ya da yeni sezon için kampanya sayfası, görseller, reklam ve duyuru metinleri.",
        fiyat: [35000, 65000],
        tur: "tek-sefer",
        sure: "3–4 hafta",
      },
      {
        kod: "27",
        ad: "Fuar Dijital Operasyonu",
        ozet: "Davet sayfası, ekran görseli, QR katalog ve fuar sonrası kartvizit, başvuru takibi.",
        fiyat: [45000, 85000],
        tur: "tek-sefer",
      },
      {
        kod: "28",
        ad: "Sıfırdan Marka İnşası",
        ozet: "Konumlandırma, strateji, logo, kurumsal kimlik ve marka kitabı teslimi.",
        fiyat: 65000,
        tur: "tek-sefer",
      },
    ],
  },
];

/** Katalogdaki ürünü koduyla bulur; yoksa derleme anında hata verir. */
export function katalogUrunu(kod: string): KatalogUrunu {
  for (const grup of KATALOG_GRUPLARI) {
    const urun = grup.urunler.find((u) => u.kod === kod);
    if (urun) return urun;
  }
  throw new Error(`Katalogda ${kod} kodlu ürün yok`);
}

export const KATALOG_URUN_SAYISI = KATALOG_GRUPLARI.reduce((toplam, grup) => toplam + grup.urunler.length, 0);

/**
 * Bütün paketler için geçerli koşullar (katalog). Devir tarifesi sitede
 * yazmaz (2026-12-21 kararı: sözleşmede düzenlenir); yalnızca var olduğu
 * söylenir, çünkü site başka yerlerde reklam yönetimi için "çıkış cezası
 * yoktur" diyor ve iki cümle birbirine karışmamalı.
 */
export const KATALOG_KOSULLARI: string[] = [
  "Fiyatlara KDV dahil değildir.",
  "Reklam harcaması pakete dahil değildir; doğrudan Meta'ya, Google'a ya da ilgili platforma ödenir.",
  "Site ya da yazılım içeren paketlerde kurulum ücreti alınmaz; ayrılış ve devir koşulları sözleşmede yazılıdır.",
  "Aralıklı fiyatlarda tutar, kapsam netleşince yazılı teklifle bildirilir.",
];
