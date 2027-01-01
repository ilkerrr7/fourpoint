"use client";

import { useEffect, useRef, type RefObject } from "react";
import { hafifMi } from "@/lib/eski-tarayici";
import type { Cevap } from "@/lib/saglik-testi";

type Kol = {
  durum: (cevaplar: (Cevap | undefined)[], soru: number, hemen?: boolean) => void;
  tikla: (x: number, y: number) => void;
  cevir: (a: number) => void;
  oynat: (acik: boolean) => void;
  kapat: () => void;
};
type Paket = { testSahnesi: (tuval: HTMLCanvasElement, kat: 1 | 2, sec: (c: Cevap) => void) => Kol };

/** three.js sahnesi; kaynağı araclar/bomonti-ada/test.ts. */
const PAKET = "/3d/test.js";

/**
 * Testin oyun sahnesi: vinç her cevapta bir taş bırakır, son cevapla dükkân
 * (ikinci katta çatı) iner. Hazır olunca `hazir(true)` der; o ana kadar, zayıf
 * cihazda ve azaltılmış harekette test düz soru listesi olarak kalır.
 * Ekran okuyucu ve klavye radyo düğmelerini kullanır, sahne onlara gizlidir.
 */
export function TestOyunu({ kat, cevaplar, soru, sec, hazir, acik }: {
  kat: 1 | 2;
  cevaplar: (Cevap | undefined)[];
  /** Sıradaki sorunun yeri (0-4) */
  soru: number;
  /** Plakaya dokununca */
  sec: (c: Cevap) => void;
  hazir: (oldu: boolean) => void;
  acik: boolean;
}) {
  const kok = useRef<HTMLDivElement>(null);
  const tuval = useRef<HTMLCanvasElement>(null);
  const kol: RefObject<Kol | null> = useRef(null);
  const son = useRef({ cevaplar, soru, sec, hazir });
  const anahtar = `${cevaplar.map((c) => c ?? "-").join()}|${soru}`;

  useEffect(() => {
    son.current = { cevaplar, soru, sec, hazir };
  });
  useEffect(() => {
    kol.current?.durum(son.current.cevaplar, son.current.soru);
  }, [anahtar]);

  useEffect(() => {
    const k = kok.current?.parentElement;
    const c = tuval.current;
    if (!k || !c || hafifMi() || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let istendi = false;
    let bitti = false;
    let gorunur = false;
    const izle = new IntersectionObserver(
      ([e]) => {
        gorunur = e.isIntersecting;
        kol.current?.oynat(gorunur);
        if (!gorunur || istendi) return;
        istendi = true;
        (import(/* turbopackIgnore: true */ /* webpackIgnore: true */ PAKET) as Promise<Paket>)
          .then(({ testSahnesi }) => {
            if (bitti) return;
            const yeni = testSahnesi(c, kat, (cevap) => son.current.sec(cevap));
            yeni.durum(son.current.cevaplar, son.current.soru, true);
            yeni.oynat(gorunur);
            kol.current = yeni;
            son.current.hazir(true);
          })
          .catch(() => {
            /* düz liste yerinde kalır */
          });
      },
      { rootMargin: "500px 0px" },
    );
    // Telefon belleği azalınca tarayıcı sahneyi kapatabilir: düz listeye dönülür.
    const kayboldu = () => son.current.hazir(false);
    izle.observe(k);
    c.addEventListener("webglcontextlost", kayboldu);
    return () => {
      bitti = true;
      izle.disconnect();
      c.removeEventListener("webglcontextlost", kayboldu);
      kol.current?.kapat();
      kol.current = null;
    };
  }, [kat]);

  // Test ekranın ortasındayken telefonda çerez penceresi bekletilir (hizmet-adasi.css).
  useEffect(() => {
    const k = kok.current?.parentElement;
    if (!k || !acik) return;
    const html = document.documentElement;
    const benim = String(kat);
    // İki kat art arda durur: biri bırakırken ötekinin işaretini silmesin.
    const birak = () => { if (html.getAttribute("data-testte") === benim) html.removeAttribute("data-testte"); };
    const izle = new IntersectionObserver(
      ([e]) => (e.isIntersecting ? html.setAttribute("data-testte", benim) : birak()),
      { rootMargin: "-50% 0px -49% 0px" },
    );
    izle.observe(k);
    return () => {
      izle.disconnect();
      birak();
    };
  }, [acik, kat]);

  return (
    <div ref={kok} className="test-sahne" hidden={!acik} aria-hidden="true">
      <canvas
        ref={tuval}
        onClick={(e) => kol.current?.tikla(e.clientX, e.clientY)}
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          kol.current?.cevir(((e.clientX - r.left) / r.width - 0.5) * 0.35);
        }}
        onPointerLeave={() => kol.current?.cevir(0)}
      />
    </div>
  );
}
