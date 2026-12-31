/**
 * Merkezi site yapılandırması.
 * Tüm iletişim bilgileri, sosyal medya linkleri ve şirket bilgileri
 * tek bu dosyadan okunur. Hiçbir bileşende elle yazılmış iletişim
 * bilgisi bulunmamalıdır.
 */

/** SEO anahtar kelimeler — as const dışında, Next.js Metadata string[] bekliyor */
const keywords: string[] = [
  "four point medya",
  "dijital ajans istanbul",
  "istanbul medya ajansı",
  "dijital reklam ajansı",
  "yapay zeka asistanı",
  "whatsapp otomasyonu",
  "instagram reklam ajansı",
  "google ads ajansı",
  "sosyal medya ajansı",
  "meta reklam yönetimi",
  "kıbrıs reklam yönetimi",
  "e-ticaret ajansı",
  "tiktok ajansı",
  "youtube kanal yönetimi",
];

export const siteConfig = {
  /** Site adı (başlıklarda, OG etiketlerinde) */
  name: "Four Point Medya",

  /** Canlı URL */
  url: "https://fourpointmedya.com",

  /**
   * İşletmenin unvanı. 2026-12-17: sahibi bildirdi; işletme şahıs şirketi,
   * "A.Ş." kaldırıldı. Vergi levhasındaki tam unvan farklıysa burası güncellenir;
   * KVKK, gizlilik metni, footer ve şema buradan okur.
   */
  companyName: "Four Point Medya",

  /**
   * Ana sayfanın <title> etiketi (layout varsayılanı ve ana sayfa aynı metni
   * kullanır). 2026-12-21 denetimi: eski başlıkta şehir ve "ajans" yoktu;
   * Google işletmeyi şehirle eşleştirirken en çok ana sayfaya bakar.
   *
   * Tanım (sahibi, 2026-12-21): Four Point yalnızca reklam ya da sosyal medya
   * ajansı değildir; işletmenin dijitaldeki işlerini yapan bir dijital ajans
   * ve aynı zamanda bir teknoloji şirketidir. Marka düzeyindeki her metin
   * (başlık, açıklama, şema, Hakkımızda) bu tanımı kullanır.
   */
  homeTitle: "Four Point Medya: İstanbul Dijital Ajans ve Teknoloji Şirketi",

  /** Site açıklaması — meta description, OG vb. */
  description:
    "Bomontiada'da dijital ajans ve teknoloji şirketi. Reklam, sosyal medya, TikTok, YouTube, e-ticaret, web sitesi ve yapay zekâ asistanı tek ekipte.",

  keywords,

  /** Footer ve LocalBusiness şemasında görünen marka adı */
  displayName: "Four Point Medya",

  /**
   * İnsanların markayı aradığı öteki yazılışlar (Search Console: "fourpoint").
   * Yalnızca şemada alternateName olarak geçer; sitede marka hep iki kelime yazılır.
   */
  alternateNames: ["Fourpoint Medya", "Fourpoint"] as string[],

  contact: {
    email: "info@fourpointmedya.com",

    /**
     * Telefon. Boşken footer'da ve şemada hiç gösterilmez; dolduğunda
     * E.164 biçiminde yazılmalı (örn. "+905XXXXXXXXX"), footer tel: linkini
     * ve okunur biçimi bundan türetir.
     */
    phone: "+905433082859",

    /** WhatsApp sohbet linki (iletişim sayfası ve footer). Boşken gösterilmez. */
    whatsapp: "https://wa.me/905433082859",

    /** Ofis adresi (footer, iletişim sayfası, LocalBusiness şeması) */
    office: {
      /** Bina / plaza adı */
      building: "Plaza Cubes, Tarihi Bomonti Bira Fabrikası",
      street: "Merkez Mah. Silahşör Cad. Birahane Sk. No:42",
      postalCode: "34384",
      district: "Şişli",
      city: "İstanbul",
      /** Google Maps'te yeni sekmede açılan arama (kayıt kimliği boşken yedek) */
      mapsQuery: "Plaza Cubes Bomonti Bira Fabrikası Şişli",
      /**
       * Google İşletme Profili kaydının kimliği (CID). 2026-12-21: doğrulanmış
       * "Four Point Medya" kaydı. Doluyken "Haritada açın" bağlantıları ve
       * şemadaki hasMap aramaya değil doğrudan bu kayda gider.
       */
      mapsCid: "9125534574091096635",
      /** İletişim sayfasındaki harita iframe'i */
      mapsEmbedSrc:
        "https://maps.google.com/maps?q=Plaza+Cubes+Bomonti+Bira+Fabrikası,+Birahane+Sk.+No:42,+Şişli,+İstanbul&output=embed",
    },

    /** Sicil (merkez) adresi — KVKK ve yasal metinler için. 2026-11-13: resmi adres Bomonti ofisi. */
    address: "Plaza Cubes, Tarihi Bomonti Bira Fabrikası, Merkez Mah. Silahşör Cad. Birahane Sk. No:42, 34384 Şişli/İstanbul",
  },

  /**
   * Footer'daki ticari künye. `showInFooter` false iken hiçbiri render
   * edilmez; true yapıldığında unvan, sicil adresi, telefon ve MERSİS
   * (dolu olanlar) footer'ın alt şeridinde gösterilir.
   */
  legal: {
    showInFooter: false,
    mersisNo: "",
  },

  social: {
    instagram: "https://www.instagram.com/fourpoint2026/",
    // 2026-12-17: Google'da çıkan "Four Point Medya" sayfası (sahibi: sayfa bizim). Footer ve JSON-LD otomatik gösterir.
    facebook: "https://www.facebook.com/profile.php?id=61596424441918",
    linkedin: "", // TODO: LinkedIn profili oluşturulduğunda ekle
  },
} as const;

/** Kolaylık tip çıkarımı */
export type SiteConfig = typeof siteConfig;

/** Ofis adresi, tek satır (footer, iletişim sayfası). */
export const officeAddressLine = (() => {
  const o = siteConfig.contact.office;
  return `${o.building}, ${o.street}, ${o.postalCode} ${o.district}/${o.city}`;
})();

/**
 * Ofisin Google Haritalar bağlantısı (yeni sekme için): İşletme Profili
 * kaydının kendisi; kayıt kimliği boşsa adres araması.
 */
export const officeMapsUrl = siteConfig.contact.office.mapsCid
  ? `https://www.google.com/maps?cid=${siteConfig.contact.office.mapsCid}`
  : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(siteConfig.contact.office.mapsQuery)}`;

/**
 * Telefonu okunur biçime çevirir: "+905433082859" → "0543 308 28 59".
 * Tanınmayan biçimler olduğu gibi döner.
 */
export function formatPhone(e164: string): string {
  const m = /^\+90(\d{3})(\d{3})(\d{2})(\d{2})$/.exec(e164);
  return m ? `0${m[1]} ${m[2]} ${m[3]} ${m[4]}` : e164;
}
