import type { IkonAdi } from "@/components/home/Ikon";
import { siteConfig, officeMapsUrl } from "@/lib/site-config";
import { SOZ, cumleBasi } from "@/lib/sozler";
import type { SimgeAdi } from "../../araclar/bomonti-ada/platform";
import { ISTASYONLAR, type OfficeStation, type StationId } from "../../araclar/bomonti-ada/istasyon";

export { ISTASYONLAR, type OfficeStation, type StationId };

/**
 * 3D ofisteki panelin bütün yazısı: tek kaynak. Etiket en çok iki kelime, hizmet
 * başına tam üç rozet; cümle yazılmaz. Logolar platform.ts'deki HIZMET_RENGI'nden gelir. Süreler lib/sozler.ts'den gelir, uzun
 * anlatım lib/hizmetler.ts'de ve /hizmetler sayfasındadır.
 */
export interface ServiceNode {
  id: string;
  station: Exclude<StationId, "quick_action">;
  /** En çok iki kelime */
  label: string;
  badges: [string, string, string];
}

const S = (station: ServiceNode["station"], id: string, label: string, ...badges: [string, string, string]): ServiceNode => ({ id, station, label, badges });

export const SERVICES: ServiceNode[] = [
  S("meta", "instagram-reklam", "IG Reklam", "9:16", "Randevu", SOZ.kreatifOnay),
  S("meta", "facebook-reklam", "FB Reklam", "Form", "Katalog", "Advantage+"),
  S("meta", "retargeting", "Retargeting", "Sıcak Kitle", "Sepet", "Dinamik"),
  S("meta", "olcum-altyapisi", "Ölçüm / CAPI", "Pixel", "CAPI", SOZ.olcumKurulumu),
  S("meta", "raporlama", "Raporlama", "Pzt Özet", "Aylık", SOZ.degerlendirme),
  S("google", "google-arama", "Arama Ağı", "Niyet", "Negatif", SOZ.kreatifOnay),
  S("google", "google-haritalar", "Haritalar", "Profil", "QR Yorum", "Yerel"),
  S("google", "performance-max", "PMax / YT", "5 Kanal", "Sinyal", "Dışlama"),
  S("google", "donusum-takibi", "Dönüşüm", "GA4", "Çağrı", SOZ.olcumKurulumu),
  S("studio_ai", "web-sitesi", "Web Sitesi", `Tek: ${SOZ.webTekSayfa}`, `Çok: ${SOZ.webCokSayfa}`, "KVKK"),
  S("studio_ai", "icerik-reels", "Reels / Çekim", "Çekim Listesi", "Hook", "AI Kurgu"),
  S("studio_ai", "sosyal-medya", "Sosyal Medya", "Vitrin", "Takvim", "Etkileşim"),
  S("studio_ai", "tiktok", "TikTok", "Dikey Video", "Takvim", "Reklam"),
  S("studio_ai", "youtube", "YouTube", "Uzun Video", "Shorts", "Kapak"),
  S("studio_ai", "e-ticaret", "E-ticaret", "Mağaza", "Katalog", "Sepet"),
  S("studio_ai", "yapay-zeka-asistani", "AI Asistan", "23:00+", "DM / WA", "Randevu"),
];

export interface HizliIs {
  id: string;
  label: string;
  simge: SimgeAdi;
  renk: string;
  badges: { metin: string; icon?: IkonAdi }[];
  cta?: { metin: string; href: string; dis?: boolean };
}

/** Hızlı Test istasyonu: test, WhatsApp, ofis ve süreler */
export const HIZLI_ISLER: HizliIs[] = [
  { id: "test", label: "Sağlık Testi", simge: "test", renk: "#0B1424", badges: [{ metin: "5 soru" }, { metin: "1 dk" }, { metin: "0–100 puan" }], cta: { metin: "Testi Aç", href: "/hizmetler#saglik-testi" } },
  { id: "whatsapp", label: "WhatsApp", simge: "whatsapp", renk: "#0B1424", badges: [{ metin: "Ücretsiz" }, { metin: SOZ.kesifGorusmesi }, { metin: cumleBasi(SOZ.mesajDonus) }], cta: { metin: "WhatsApp", href: siteConfig.contact.whatsapp, dis: true } },
  { id: "ofis-karti", label: "Ofis 12", simge: "haritalar", renk: "#0B1424", badges: [{ metin: "Plaza Cubes" }, { metin: "Bomontiada" }, { metin: "Şişli" }], cta: { metin: "Yol Tarifi", href: officeMapsUrl, dis: true } },
  {
    id: "sureler", label: "Süreler", simge: "saat", renk: "#0B1424",
    badges: [
      { metin: `Teklif ${SOZ.yaziliDonus}`, icon: "belge" },
      { metin: `Ölçüm ${SOZ.olcumKurulumu}`, icon: "nabiz" },
      { metin: `Kreatif ${SOZ.kreatifOnay}`, icon: "kreatif" },
      { metin: `Yayın ${SOZ.yayin}`, icon: "yayin" },
      { metin: "Rapor 5 iş günü", icon: "grafik" },
    ],
  },
];

/** İstasyonun panelindeki simgelerin id'leri */
export const istasyonOgeleri = (id: StationId): string[] => (id === "quick_action" ? HIZLI_ISLER : SERVICES.filter((s) => s.station === id)).map((o) => o.id);
