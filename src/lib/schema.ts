import { siteConfig, officeMapsUrl } from "@/lib/site-config";
import { OG_IMAGE } from "@/lib/metadata";
import type { FaqItem } from "@/lib/faq";

/**
 * schema.org yapısal verisi.
 *
 * Kural: sitede yazmayan hiçbir bilgi şemaya girmez. Açılış saati,
 * puan/yorum ve fiyat yoktur, çünkü sitede yoktur. Boş alanlar (telefon,
 * sosyal profiller) hiç yazılmaz.
 */

const ORGANIZATION_ID = `${siteConfig.url}/#organization`;
const WEBSITE_ID = `${siteConfig.url}/#website`;

/**
 * Hizmet bölgesi. Türkiye sitenin tamamında, Kuzey Kıbrıs /kibris sayfasında
 * yazılıdır; sitede yazmayan bölge buraya girmez.
 */
const HIZMET_BOLGESI = [
  { "@type": "Country", name: "Türkiye" },
  { "@type": "AdministrativeArea", name: "Kuzey Kıbrıs (KKTC)" },
];

/** JSON-LD'yi inline <script> için güvenli metne çevirir ("<" kaçışı). */
export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/**
 * /hizmetler sayfasındaki hizmetler. Şemadaki teklifler bunlardan üretilir;
 * fiyat yazılmaz, sitede fiyat yoktur. `path`: hizmetin kendi sayfası varsa o,
 * yoksa /hizmetler'deki çapası (2026-12-21: hepsi /hizmetler'e gidiyordu).
 */
const SERVICES: { name: string; description: string; path: string }[] = [
  { name: "Marka durum raporu (internet sicili)", description: "Google puanı, yorumlar, sosyal medya, site, haber ve şikâyetlerin taranması; güçlü yanlar, eksikler ve ilk iki ayın planı.", path: "/hizmetler#internet-sicili" },
  { name: "Marka itibarı yönetimi", description: "Gerçek müşterilerden yorum isteme, yorumlara cevap yazma ve şikâyet takibi.", path: "/hizmetler#marka-itibari" },
  { name: "Rakip analizi", description: "Rakiplerin puan, yorum, fiyat, kampanya, site ve sosyal medyasının karşılaştırılması.", path: "/hizmetler#rakip-analizi" },
  { name: "Marka konumlandırma", description: "Markanın neden seçileceğinin belirlenmesi; reklam, site ve profil dilinin buna göre düzenlenmesi.", path: "/hizmetler#marka-konumlandirma" },
  { name: "Meta reklam yönetimi (Instagram ve Facebook)", description: "Instagram ve Facebook reklamlarının kurulması ve yönetilmesi.", path: "/instagram-reklam-ajansi" },
  { name: "Google reklam yönetimi", description: "Google Arama, Haritalar, Performance Max ve YouTube reklamlarının yönetimi.", path: "/google-ads-ajansi" },
  { name: "Retargeting", description: "Siteyi ziyaret edip ayrılanları geri kazanan yeniden hedefleme kampanyaları.", path: "/hizmetler#retargeting" },
  { name: "Ölçüm altyapısı (Meta Pikseli ve Dönüşüm API'si)", description: "Meta Pikseli ve Dönüşüm API'sinin birlikte kurulumu, olay eşleştirmesi ve testi.", path: "/hizmetler#olcum-altyapisi" },
  { name: "Raporlama ve analiz", description: "Haftalık özet ve aylık rapor: harcama, gelen sonuç ve sonuç başı maliyet.", path: "/hizmetler#raporlama" },
  { name: "Web sitesi", description: "Telefonda hızlı açılan, mesaja, randevuya ya da satışa götüren sayfalar.", path: "/hizmetler#web-sitesi" },
  { name: "İçerik ve Reels üretimi", description: "İşletmede çekim, Reels kurgusu ve reklam videoları.", path: "/hizmetler#icerik-reels" },
  { name: "Sosyal medya yönetimi", description: "Düzenli paylaşım, tutarlı görsel dil ve mesaj yanıtlama.", path: "/sosyal-medya-ajansi" },
  { name: "Yapay zekâ asistanı ve WhatsApp otomasyonu", description: "Instagram ve WhatsApp mesajlarına otomatik yanıt, randevu ve hatırlatma.", path: "/hizmetler#yapay-zeka-asistani" },
];

/** LocalBusiness + ProfessionalService: ofis, iletişim, uzmanlık, teklifler. */
export function organizationJsonLd(): Record<string, unknown> {
  const o = siteConfig.contact.office;
  // Yalnızca doğrulanmış hesaplar: site-config'te boş bırakılan hiç yazılmaz.
  const sameAs = Object.values(siteConfig.social).filter((href) => href.length > 0);

  const data: Record<string, unknown> = {
    "@type": ["LocalBusiness", "ProfessionalService"],
    "@id": ORGANIZATION_ID,
    name: siteConfig.displayName,
    alternateName: siteConfig.alternateNames,
    url: siteConfig.url,
    email: siteConfig.contact.email,
    description: siteConfig.description,
    image: `${siteConfig.url}${OG_IMAGE.url}`,
    // Google logo için raster tercih eder: 180x180 PNG (app/apple-icon.png).
    logo: `${siteConfig.url}/apple-icon.png`,
    // Google İşletme Profili kaydının kendisi (site-config: mapsCid).
    hasMap: officeMapsUrl,
    address: {
      "@type": "PostalAddress",
      streetAddress: `${o.street}, ${o.building}`,
      addressLocality: o.district,
      addressRegion: o.city,
      postalCode: o.postalCode,
      addressCountry: "TR",
    },
    areaServed: HIZMET_BOLGESI,
    knowsAbout: [
      "Rakip analizi",
      "Marka konumlandırma",
      "Marka itibarı yönetimi",
      "Meta reklam yönetimi",
      "Instagram reklamları",
      "Facebook reklamları",
      "Google Ads",
      "Google Haritalar ve yerel görünürlük",
      "Performance Max",
      "Retargeting",
      "Dönüşüm API (CAPI)",
      "Sosyal medya yönetimi",
      "İçerik ve Reels üretimi",
      "Web sitesi kurulumu",
      "Yapay zekâ asistanı",
      "WhatsApp otomasyonu",
    ],
    makesOffer: SERVICES.map((service) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: service.name,
        description: service.description,
        provider: { "@id": ORGANIZATION_ID },
        areaServed: HIZMET_BOLGESI,
      },
      url: `${siteConfig.url}${service.path}`,
    })),
  };

  // Unvan marka adından farklıysa yazılır (aynıyken tekrarın anlamı yok).
  if (siteConfig.companyName !== siteConfig.displayName) data.legalName = siteConfig.companyName;
  if (siteConfig.contact.phone) {
    data.telephone = siteConfig.contact.phone;
    // Görüşme dili sitenin dilidir; başka dil sitede yazmadığı için eklenmez.
    data.contactPoint = {
      "@type": "ContactPoint",
      contactType: "customer service",
      telephone: siteConfig.contact.phone,
      email: siteConfig.contact.email,
      availableLanguage: "Turkish",
    };
  }
  if (sameAs.length > 0) data.sameAs = sameAs;

  return data;
}

/** WebSite: ad, adres, dil, yayıncı. */
export function webSiteJsonLd(): Record<string, unknown> {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: siteConfig.displayName,
    alternateName: siteConfig.alternateNames,
    url: siteConfig.url,
    inLanguage: "tr-TR",
    publisher: { "@id": ORGANIZATION_ID },
  };
}

/** Her sayfada <head> içine basılan tek blok: organizasyon + web sitesi. */
export function siteJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@graph": [organizationJsonLd(), webSiteJsonLd()],
  };
}

/** FAQPage: ana sayfadaki SSS verisinden programatik üretilir (lib/faq.ts). */
export function faqPageJsonLd(items: FaqItem[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export interface BreadcrumbItem {
  name: string;
  /** Rota yolu, "/hizmetler" gibi; mutlak adrese burada çevrilir. */
  path: string;
}

/** BreadcrumbList: alt sayfalarda "Ana Sayfa › Sayfa". */
export function breadcrumbJsonLd(items: BreadcrumbItem[]): Record<string, unknown> {
  const trail: BreadcrumbItem[] = [{ name: "Ana Sayfa", path: "/" }, ...items];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.path === "/" ? siteConfig.url : `${siteConfig.url}${item.path}`,
    })),
  };
}

/**
 * Tek bir hizmet sayfası için Service kaydı (odak sayfaları). Sağlayıcı,
 * kök layout'taki kuruluş kaydına @id ile bağlanır; ad ve açıklama sayfanın
 * kendi başlığı ve meta açıklamasıdır.
 */
export function serviceJsonLd(service: {
  name: string;
  description: string;
  serviceType: string;
  path: string;
}): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    description: service.description,
    serviceType: service.serviceType,
    url: `${siteConfig.url}${service.path}`,
    provider: { "@id": ORGANIZATION_ID },
    areaServed: HIZMET_BOLGESI,
  };
}

/**
 * Hakkımızda ve İletişim sayfalarının türü (AboutPage / ContactPage). Sayfanın
 * konusu kök layout'taki kuruluş kaydıdır; yeni bilgi taşımaz, yalnızca
 * "bu sayfa bu kuruluşu anlatıyor" bağını kurar.
 */
export function kurumSayfasiJsonLd(page: {
  type: "AboutPage" | "ContactPage";
  name: string;
  description: string;
  path: string;
}): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": page.type,
    "@id": `${siteConfig.url}${page.path}#webpage`,
    url: `${siteConfig.url}${page.path}`,
    name: page.name,
    description: page.description,
    inLanguage: "tr-TR",
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": ORGANIZATION_ID },
    mainEntity: { "@id": ORGANIZATION_ID },
  };
}
