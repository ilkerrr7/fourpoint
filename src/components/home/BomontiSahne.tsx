"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { hafifMi } from "@/lib/eski-tarayici";

type BomontiSahnesi = { cevir: (dx: number) => void; oynat: (acik: boolean) => void; kapat: () => void };
type Paket = { bomontiSahnesi: (tuval: HTMLCanvasElement, hareketsiz: boolean) => BomontiSahnesi };

/** three.js dahil hazır paket; kaynağı araclar/bomonti-sahne/sahne.ts. */
const PAKET = "/3d/bomonti.js";

/**
 * Bomontiada avlusu, 3B. three.js yalnızca bölüm yaklaşınca iner; WebGL yoksa
 * ya da inmezse sahnenin aynı açıdan alınmış resmi yerinde kalır.
 */
export function BomontiSahne() {
  const kutu = useRef<HTMLDivElement>(null);
  const tuval = useRef<HTMLCanvasElement>(null);
  const sahne = useRef<BomontiSahnesi | null>(null);
  const [hazir, setHazir] = useState(false);

  useEffect(() => {
    const el = kutu.current;
    const c = tuval.current;
    // Eski tarayıcı, zayıf cihaz, yavaş bağlantı: resim kalır, 600 KB inmez
    if (!el || !c || hafifMi()) return;
    let bitti = false;
    let gorunur = false;
    const izle = new IntersectionObserver(([e]) => {
      gorunur = e.isIntersecting;
      sahne.current?.oynat(gorunur && !document.hidden);
    });
    const yukle = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        yukle.disconnect();
        (import(/* turbopackIgnore: true */ /* webpackIgnore: true */ PAKET) as Promise<Paket>)
          .then(({ bomontiSahnesi }) => {
            if (bitti) return;
            sahne.current = bomontiSahnesi(c, matchMedia("(prefers-reduced-motion: reduce)").matches);
            sahne.current.oynat(gorunur);
            setHazir(true);
          })
          .catch(() => {
            /* resim yerinde kalır */
          });
      },
      { rootMargin: "500px" },
    );
    const sekme = () => sahne.current?.oynat(gorunur && !document.hidden);
    izle.observe(el);
    yukle.observe(el);
    document.addEventListener("visibilitychange", sekme);
    return () => {
      bitti = true;
      izle.disconnect();
      yukle.disconnect();
      document.removeEventListener("visibilitychange", sekme);
      sahne.current?.kapat();
      sahne.current = null;
    };
  }, []);

  return (
    <figure>
      <div
        ref={kutu}
        className="relative aspect-[4/3] w-full cursor-grab touch-pan-y overflow-hidden rounded-[var(--radius-card)] bg-[#0B1424] select-none active:cursor-grabbing md:aspect-[16/9]"
        onPointerDown={(e) => {
          if (e.isPrimary) e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (e.buttons & 1 && e.isPrimary) sahne.current?.cevir(e.movementX);
        }}
      >
        <Image
          src="/media/ofis/avlu-3d.webp"
          alt="Bomontiada'nın akşam avlusu: ışıklı kemerli pencereler, teras, masalar ve ampul dizileri"
          fill
          draggable={false}
          sizes="(min-width: 1280px) 1216px, 94vw"
          className="object-cover"
        />
        <canvas
          ref={tuval}
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${hazir ? "opacity-100" : "opacity-0"}`}
        />
      </div>
      <figcaption className="mt-3 text-13 text-fg-subtle">
        Bomontiada avlusu, 3D olarak yeniden kuruldu.{hazir ? " Sürükleyip çevirebilirsiniz." : ""}
      </figcaption>
    </figure>
  );
}
