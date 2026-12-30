import { Ikon } from "@/components/marka/Ikon";
import { Sekil } from "@/components/marka/Sekil";
import type { Bicim } from "@/lib/marka/motor";

export type ServiceDiagramId =
  | "instagram"
  | "facebook"
  | "retargeting"
  | "arama"
  | "haritalar"
  | "pmax"
  | "youtube"
  | "alisveris"
  | "raporlama"
  | "donusum"
  | "kanallar";

/** Hizmet → marka biçimi. Hepsi logonun üç yayı ve noktasından kurulur. */
export const HIZMET_BICIMI: Record<ServiceDiagramId, Bicim> = {
  instagram: "kamera",
  facebook: "mesaj",
  retargeting: "canta",
  arama: "arama",
  haritalar: "konum",
  pmax: "yorunge",
  youtube: "oynat",
  alisveris: "canta",
  raporlama: "grafik",
  donusum: "arama",
  kanallar: "yorunge",
};

/** Sahnede (stage) canlı 3B biçim, satır içinde (small) aynı biçimin düz ikonu. */
export function ServiceDiagram({ id, size = "stage" }: { id: ServiceDiagramId; size?: "stage" | "small" }) {
  const bicim = HIZMET_BICIMI[id];
  return size === "small" ? (
    <Ikon bicim={bicim} className="block aspect-square w-full" />
  ) : (
    <Sekil bicim={bicim} boy={0.78} className="aspect-square w-full" />
  );
}
