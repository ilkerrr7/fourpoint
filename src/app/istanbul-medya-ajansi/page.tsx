import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { OdakSayfasiGorunumu } from "@/components/odak/OdakSayfasiGorunumu";
import { ISTANBUL_SAYFASI as SAYFA } from "@/lib/odak-sayfalari";

export const metadata: Metadata = pageMetadata({
  title: SAYFA.title,
  description: SAYFA.description,
  path: SAYFA.path,
  shareImage: "file",
});

export default function IstanbulMedyaAjansiPage() {
  return <OdakSayfasiGorunumu sayfa={SAYFA} />;
}
