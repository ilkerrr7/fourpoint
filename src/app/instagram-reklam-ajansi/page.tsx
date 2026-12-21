import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { OdakSayfasiGorunumu } from "@/components/odak/OdakSayfasiGorunumu";
import { INSTAGRAM_SAYFASI as SAYFA } from "@/lib/odak-sayfalari";

export const metadata: Metadata = pageMetadata({
  title: SAYFA.title,
  description: SAYFA.description,
  path: SAYFA.path,
  shareImage: "file",
});

export default function InstagramReklamAjansiPage() {
  return <OdakSayfasiGorunumu sayfa={SAYFA} />;
}
