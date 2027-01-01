"use client";

import { useEffect, useRef, useState } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useMotionAllowed } from "@/hooks/useMotionAllowed";
import { hafifMi } from "@/lib/eski-tarayici";
import { FourPointMark } from "./FourPointMark";

interface Gorunum {
  birak(): void;
}
interface Motor {
  mount(kutu: HTMLElement, secenek: Record<string, unknown>): Gorunum;
}

/** Yaptığımız işlerin biçimleri: logo sırayla reklam, arama, mesaj ve videoya dönüşür. */
const DIZI = ["logo", "grafik", "arama", "mesaj", "oynat"];

let yukleme: Promise<Motor> | undefined;

function betik(src: string): Promise<void> {
  return new Promise((tamam, hata) => {
    const s = document.createElement("script");
    s.src = src;
    s.onload = () => tamam();
    s.onerror = () => hata(new Error(src));
    document.head.append(s);
  });
}

function motoruYukle(): Promise<Motor> {
  yukleme ??= betik("/marka/three.min.js")
    .then(() => betik("/marka/fourpoint.js"))
    .then(() => (window as unknown as { FourPoint: Motor }).FourPoint);
  return yukleme;
}

/**
 * Hero'daki büyük işaret. İlk boyamada düz SVG'dir. Geniş ekranda, hareket
 * serbestse, sayfa yüklendikten sonra marka motoru (public/marka) gelir ve
 * aynı işareti 3B, hareketli çizer. Motor gelmezse SVG yerinde kalır.
 */
export function CanliIsaret() {
  const kutuRef = useRef<HTMLDivElement>(null);
  const [canli, setCanli] = useState(false);
  const genis = useMediaQuery("(min-width: 1024px)");
  const serbest = useMotionAllowed();

  useEffect(() => {
    if (!genis || !serbest || hafifMi()) return;
    let iptal = false;
    let gorunum: Gorunum | undefined;
    const basla = () => {
      motoruYukle()
        .then((motor) => {
          if (iptal || !kutuRef.current) return;
          gorunum = motor.mount(kutuRef.current, { bicim: "logo", dizi: DIZI, bekle: 3.4, boy: 0.86, golge: false });
          setCanli(true);
        })
        .catch(() => undefined);
    };
    const zaman = window.setTimeout(basla, 1200);
    return () => {
      iptal = true;
      window.clearTimeout(zaman);
      gorunum?.birak();
      setCanli(false);
    };
  }, [genis, serbest]);

  return (
    <>
      <div className={canli ? "invisible" : undefined}>
        <FourPointMark interactive={false} className="block w-full" />
      </div>
      <div ref={kutuRef} className="hero-canli" />
    </>
  );
}
