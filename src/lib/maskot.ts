import { useSyncExternalStore } from "react";

/**
 * Ziyaretçinin seçtiği maskot. Yalnızca bu tarayıcıda durur. 3B sahneler
 * (araclar/bomonti-ada/maskot.ts) aynı anahtarı okur ve aynı adlı olayı
 * dinler: seçim değişince ada, hizmet kartları ve test birlikte değişir.
 */
const ANAHTAR = "fp-maskot";

export const MASKOTLAR = [
  { id: "kedi", ad: "Kedi" },
  { id: "kopek", ad: "Köpek" },
  { id: "marti", ad: "Martı" },
  { id: "tilki", ad: "Tilki" },
  { id: "tavsan", ad: "Tavşan" },
  { id: "panda", ad: "Panda" },
] as const;
export type MaskotId = (typeof MASKOTLAR)[number]["id"];

function oku(): MaskotId {
  try {
    const ham = localStorage.getItem(ANAHTAR);
    return MASKOTLAR.find((m) => m.id === ham)?.id ?? "kedi";
  } catch {
    return "kedi";
  }
}
function dinle(haber: () => void) {
  window.addEventListener(ANAHTAR, haber);
  return () => window.removeEventListener(ANAHTAR, haber);
}

export function useMaskot(): MaskotId {
  return useSyncExternalStore(dinle, oku, () => "kedi");
}
export function maskotSec(id: MaskotId) {
  try {
    localStorage.setItem(ANAHTAR, id);
  } catch {
    return; // depolama kapalı: kedi kalır
  }
  window.dispatchEvent(new Event(ANAHTAR));
}
