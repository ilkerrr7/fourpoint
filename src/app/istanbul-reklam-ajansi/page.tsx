import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { OdakSayfasiGorunumu } from "@/components/odak/OdakSayfasiGorunumu";
import { ISTANBUL_SAYFASI as SAYFA } from "@/lib/odak-sayfalari";

export const metadata: Metadata = pageMetadata({
  title: SAYFA.title,
  description: SAYFA.description,
  path: SAYFA.path,
});

export default function IstanbulReklamAjansiPage() {
  return <OdakSayfasiGorunumu sayfa={SAYFA} />;
}
