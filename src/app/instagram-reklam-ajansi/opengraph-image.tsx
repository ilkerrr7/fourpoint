import { ogImage, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og-image";

export const alt = "Four Point Medya: Instagram ve Facebook reklam ajansı";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return ogImage({ eyebrow: "Instagram ve Facebook Reklamları", title: "Instagram reklamınız beğeni değil, müşteri getirsin." });
}
