import { ogImage, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og-image";

export const alt = "Four Point Medya: İstanbul medya ve reklam ajansı";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return ogImage({ eyebrow: "İstanbul, Şişli, Bomonti", title: "İstanbul'da medya ve reklam ajansı." });
}
