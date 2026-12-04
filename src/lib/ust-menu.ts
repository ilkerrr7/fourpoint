import { HIZMET_SAYISI } from "@/lib/hizmetler";
import { ADIMLAR } from "@/lib/surec";
import { SOZ, cumleBasi } from "@/lib/sozler";

/**
 * Üst menü: her başlığın altında, arkasında ne olduğunu söyleyen kısa bir
 * satır ("bilgi kokusu"). Sayılar ve süreler tek kaynaktan gelir
 * (hizmetler.ts, surec.ts, sozler.ts); biri değişince menü de değişir.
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
  { etiket: "Hizmetler", alt: `${HIZMET_SAYISI} hizmet, süreleriyle`, href: "/hizmetler", panel: true },
  // "çıkış cezası yok": surec.ts AYRILIK_OZET ile aynı söz
  { etiket: "Nasıl Çalışıyoruz", alt: `${ADIMLAR.length} adım, çıkış cezası yok`, href: "/nasil-calisiyoruz" },
  // AR-GE projelerinin çoğu "Geliştiriliyor": bitmiş ürün iddiası yok, ekip var
  { etiket: "AR-GE", alt: "Kendi yazılım ekibimiz", href: "/#ar-ge" },
  // site-config.ts contact.office: Plaza Cubes, Tarihi Bomonti Bira Fabrikası
  { etiket: "Hakkımızda", alt: "Bomonti'deki ofisimiz", href: "/hakkimizda" },
  {
    etiket: "İletişim",
    alt: `${cumleBasi(SOZ.mesajDonus)} dönüş`,
    altTelefon: `WhatsApp · ${SOZ.mesajDonus} dönüş`,
    href: "/iletisim",
  },
];
