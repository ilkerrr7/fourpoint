"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { hafifMi } from "@/lib/eski-tarayici";
import "./hizmet-adasi.css";

type Kol = { goster: (acik: boolean) => void; vurgula: (v: number) => void; cevir: (a: number) => void; kapat: () => void };
type Paket = { hizmetKarti: (tuval: HTMLCanvasElement, id: string) => Kol };

/** three.js sahneleri; kaynağı araclar/bomonti-ada/hizmet.ts. */
const PAKET = "/3d/hizmet.js";

/**
 * Bir hizmetin hareketli mini adası. Görünür olunca canlanır; fareyle üstüne
 * gelince yaklaşır ve fareye doğru döner. Zayıf cihazda ve azaltılmış harekette
 * resmi kalır.
 */
export function HizmetAdasi({ id, sizes, className = "", oyunda = false }: {
  id: string;
  sizes: string;
  className?: string;
  /** Oyun panelinde: telefonda büyük ada zaten çiziliyor, ikinci 3B sahne açılmaz */
  oyunda?: boolean;
}) {
  const kok = useRef<HTMLSpanElement>(null);
  const tuval = useRef<HTMLCanvasElement>(null);
  const [canli, setCanli] = useState(false);

  useEffect(() => {
    const k = kok.current;
    const c = tuval.current;
    if (!k || !c || hafifMi() || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (oyunda && matchMedia("(pointer: coarse)").matches) return;
    const alan = k.closest<HTMLElement>("[data-kart]") ?? k;
    let kol: Kol | null = null;
    let istendi = false;
    let bitti = false;
    let gorunur = false;
    const izle = new IntersectionObserver(
      ([e]) => {
        gorunur = e.isIntersecting;
        kol?.goster(gorunur);
        if (!gorunur || istendi) return;
        istendi = true;
        (import(/* turbopackIgnore: true */ /* webpackIgnore: true */ PAKET) as Promise<Paket>)
          .then(({ hizmetKarti }) => {
            if (bitti) return;
            kol = hizmetKarti(c, id);
            kol.goster(gorunur);
            setCanli(true);
          })
          .catch(() => {
            /* resim yerinde kalır */
          });
      },
      { rootMargin: "120px" },
    );
    const uzerinde = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = alan.getBoundingClientRect();
      kol?.vurgula(1);
      kol?.cevir(((e.clientX - r.left) / r.width - 0.5) * 0.9);
    };
    const ayrildi = () => {
      kol?.vurgula(0);
      kol?.cevir(0);
    };
    izle.observe(k);
    alan.addEventListener("pointermove", uzerinde);
    alan.addEventListener("pointerleave", ayrildi);
    return () => {
      bitti = true;
      izle.disconnect();
      alan.removeEventListener("pointermove", uzerinde);
      alan.removeEventListener("pointerleave", ayrildi);
      kol?.kapat();
    };
  }, [id, oyunda]);

  return (
    <span ref={kok} className={`mini-ada ${className}`} data-canli={canli || undefined} aria-hidden="true">
      <Image src={`/media/hizmet-kart/${id}.webp`} alt="" width={640} height={589} sizes={sizes} />
      <canvas ref={tuval} />
    </span>
  );
}
