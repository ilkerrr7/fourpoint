import type { SimgeAdi } from "./platform";

/**
 * Ofisteki dört istasyon: sahne (ofis.ts, ada.ts) ve panel (ServiceFlowHUD.tsx)
 * aynı listeyi okur. Ofiste bunlardan başka hiçbir şey tıklanmaz.
 */
export type StationId = "meta" | "google" | "studio_ai" | "quick_action";

export interface OfficeStation {
  id: StationId;
  /** En çok iki kelime */
  title: string;
  /** Kürsünün ortası; kamera buraya bakar. Hızlı Test'te kürsü yoktur, karakter tam burada durur */
  x: number;
  z: number;
  simge: SimgeAdi[];
  renk: string;
  /** Kürsüde sırayla sergilenen hizmetler (src/lib/hizmetler.ts id'leri) */
  hizmetler: string[];
}

export const ISTASYONLAR: OfficeStation[] = [
  { id: "meta", title: "Meta", x: -11.5, z: -5.4, simge: ["meta"], renk: "#0467DF", hizmetler: ["instagram-reklam", "facebook-reklam", "retargeting", "olcum-altyapisi", "raporlama"] },
  { id: "google", title: "Google", x: -1.5, z: -5.4, simge: ["google"], renk: "#C98F2F", hizmetler: ["google-arama", "google-haritalar", "performance-max", "donusum-takibi"] },
  { id: "studio_ai", title: "Kreatif & AI", x: 10, z: -5.4, simge: ["video", "robot"], renk: "#B2533A", hizmetler: ["web-sitesi", "icerik-reels", "sosyal-medya", "tiktok", "youtube", "e-ticaret", "yapay-zeka-asistani"] },
  { id: "quick_action", title: "Hızlı Test", x: 5.6, z: 3.2, simge: ["whatsapp"], renk: "#1F63E6", hizmetler: [] },
];
