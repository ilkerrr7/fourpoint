import { ogImage, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og-image";

export const alt = "Four Point Medya: yazılım ve otomasyon";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return ogImage({ eyebrow: "Teknoloji ve Yazılım", title: "Sitenizi de yaparız, mesajlarınıza da cevap yetiştiririz." });
}
