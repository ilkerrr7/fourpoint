import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";

/**
 * Her sayfanın içeriğinin gerçekten son değiştiği gün. Derleme zamanı değil:
 * her deploy'da "bugün" yazmak arama motorlarının yoksaydığı bir sinyal
 * üretir. Bir sayfanın metni değişince yalnızca o satırın tarihini güncelleyin;
 * Google yeniden taramaya bu tarihe bakarak karar verir.
 */
const SAYFALAR: {
  path: string;
  degisti: string;
  changeFrequency: "weekly" | "monthly" | "yearly";
  priority: number;
}[] = [
  { path: "", degisti: "2026-12-21", changeFrequency: "weekly", priority: 1.0 },
  { path: "/hizmetler", degisti: "2026-12-21", changeFrequency: "monthly", priority: 0.8 },
  { path: "/nasil-calisiyoruz", degisti: "2026-12-04", changeFrequency: "monthly", priority: 0.8 },
  { path: "/instagram-reklam-ajansi", degisti: "2026-12-21", changeFrequency: "monthly", priority: 0.8 },
  { path: "/google-ads-ajansi", degisti: "2026-12-21", changeFrequency: "monthly", priority: 0.8 },
  { path: "/sosyal-medya-ajansi", degisti: "2026-12-21", changeFrequency: "monthly", priority: 0.8 },
  { path: "/yazilim-ve-otomasyon", degisti: "2026-12-21", changeFrequency: "monthly", priority: 0.8 },
  { path: "/istanbul-medya-ajansi", degisti: "2026-12-21", changeFrequency: "monthly", priority: 0.8 },
  { path: "/kibris", degisti: "2026-12-21", changeFrequency: "monthly", priority: 0.8 },
  { path: "/hakkimizda", degisti: "2026-12-21", changeFrequency: "monthly", priority: 0.7 },
  { path: "/iletisim", degisti: "2026-12-21", changeFrequency: "monthly", priority: 0.9 },
  { path: "/kvkk", degisti: "2026-12-17", changeFrequency: "yearly", priority: 0.3 },
  { path: "/gizlilik-politikasi", degisti: "2026-12-17", changeFrequency: "yearly", priority: 0.3 },
  { path: "/cerez-politikasi", degisti: "2026-12-05", changeFrequency: "yearly", priority: 0.3 },
  { path: "/mesafeli-satis-sozlesmesi", degisti: "2027-01-02", changeFrequency: "yearly", priority: 0.3 },
  { path: "/iptal-ve-iade", degisti: "2027-01-02", changeFrequency: "yearly", priority: 0.3 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return SAYFALAR.map((sayfa) => ({
    url: `${siteConfig.url}${sayfa.path}`,
    lastModified: new Date(sayfa.degisti),
    changeFrequency: sayfa.changeFrequency,
    priority: sayfa.priority,
  }));
}
