/**
 * 3B marka motoru (marka.js + yazi.js, marka kimliği sayfasındaki dosyaların
 * aynısı). three.js yalnızca bir 3B kutu ekrana yaklaşınca indirilir; o ana
 * kadar ve WebGL yoksa düz SVG (cizim.ts) görünür.
 */
export type Bicim =
  | "logo" | "arama" | "kamera" | "canta" | "mesaj" | "konum" | "grafik" | "oynat" | "yorunge";
export type Renk = "acik" | "koyu" | "mavi";

export interface MarkaSecenek {
  bicim?: Bicim;
  renk?: Renk;
  dizi?: Bicim[];
  bekle?: number;
  boy?: number;
  x?: number;
  y?: number;
  egim?: [number, number];
  tut?: boolean;
  alan?: HTMLElement;
  degisti?: (b: Bicim) => void;
}
export interface MarkaGorunum {
  git: (b: Bicim) => void;
  birak: () => void;
}
interface Motor {
  mount: (el: HTMLElement, o: MarkaSecenek) => MarkaGorunum;
}

let yukleme: Promise<Motor> | undefined;

export function motor(): Promise<Motor> {
  yukleme ??= (async () => {
    const w = window as unknown as { THREE: unknown; FourPoint: Motor };
    w.THREE = await import("three");
    await import("./yazi.js"); // önce harfler: marka.js yüklenirken okur
    await import("./marka.js");
    return w.FourPoint;
  })();
  return yukleme;
}
