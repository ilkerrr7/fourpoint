import { CIZIM } from "@/lib/marka/cizim";
import type { Bicim, Renk } from "@/lib/marka/motor";

/** Düz marka biçimi: logonun üç yayı ve noktasından çizilmiş küçük ikon. */
export function Ikon({ bicim, renk = "acik", className = "" }: { bicim: Bicim; renk?: Renk; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 ${className}`}
      dangerouslySetInnerHTML={{ __html: CIZIM[renk][bicim] }}
    />
  );
}
