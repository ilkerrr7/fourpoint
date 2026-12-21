import { ogImage, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og-image";

export const alt = "Four Point Medya: sosyal medya ajansı";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return ogImage({ eyebrow: "Sosyal Medya Yönetimi", title: "Profilinize giren kişi kalmak için bir sebep görsün." });
}
