import { ADIMLAR } from "@/lib/surec";

/**
 * Üst menü: her başlığın altında, arkasında ne olduğunu söyleyen kısa bir
 * satır ("bilgi kokusu"). Adım sayısı surec.ts'den gelir; değişince menü de değişir.
 *
 * Yalnızca sunucuda okunur (components/layout/Header): metinler tarayıcıya
 * hazır HTML olarak gider, veri dosyaları istemci paketine girmez.
 */

export interface MenuOgesi {
  etiket: string;
  /** Başlığın altındaki satır: masaüstünde 1280px ve üstünde, telefonda her zaman */
  alt: string;
  /** Telefon menüsünde daha uzun satır sığar; yoksa `alt` */
  altTelefon?: string;
  href: string;
  /** Hizmetler: üzerine gelince ya da tıklanınca hizmetler paneli açılır */
  panel?: boolean;
}

export const UST_MENU: MenuOgesi[] = [
  { etiket: "Hizmetler", alt: "Markanız, reklam, içerik, web", href: "/hizmetler", panel: true },
  { etiket: "Nasıl Çalışıyoruz", alt: `${ADIMLAR.length} adım, baştan sona`, href: "/nasil-calisiyoruz" },
  // AR-GE projelerinin çoğu "Geliştiriliyor": bitmiş ürün iddiası yok, ekip var
  { etiket: "AR-GE", alt: "Kendi yazdığımız araçlar", href: "/#ar-ge" },
  // /hakkimizda'daki bölüm başlığı ("Değerlerimiz: Neye inanıyoruz?")
  { etiket: "Hakkımızda", alt: "Kimiz, nasıl çalışırız", href: "/hakkimizda" },
  // surec.ts BIZDEN: hafta içi mesai saatlerinde yazılan mesaja aynı iş günü dönüş.
  // Ofis (site-config.ts, Bomonti) /iletisim'de haritayla duruyor.
  {
    etiket: "İletişim",
    alt: "Mesaide aynı gün dönüş",
    altTelefon: "Bomonti ofisi · mesaide aynı gün dönüş",
    href: "/iletisim",
  },
];
