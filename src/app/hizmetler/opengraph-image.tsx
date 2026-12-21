import { ogImage, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og-image";

export const alt = "Four Point Medya: hizmetler ve paketler";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return ogImage({ eyebrow: "Hizmetler ve Paketler", title: "Kapsamı ve fiyatı yazılı hizmetler." });
}
