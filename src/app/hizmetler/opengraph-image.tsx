import { ogImage, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og-image";

export const alt = "Four Point Medya — Ne yapıyoruz, elinize ne geçiyor?";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return ogImage({ eyebrow: "Hizmetler", title: "Ne yapıyoruz, elinize ne geçiyor?" });
}
