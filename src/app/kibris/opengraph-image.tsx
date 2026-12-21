import { ogImage, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og-image";

export const alt = "Four Point Medya: Kıbrıs'ta reklam yönetimi";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return ogImage({ eyebrow: "Kuzey Kıbrıs (KKTC)", title: "Kıbrıs'ta reklamınız doğru kişiye ulaşsın." });
}
