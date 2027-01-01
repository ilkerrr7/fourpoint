"use client";

import { useEffect, useRef, type RefObject } from "react";
import { MaskotSec } from "@/components/home/MaskotSec";
import { hafifMi } from "@/lib/eski-tarayici";
import type { Cevap } from "@/lib/saglik-testi";

type Kol = {
  durum: (cevaplar: (Cevap | undefined)[], soru: number, kapanan: boolean[], hemen?: boolean) => void;
  tikla: (x: number, y: number) => number;
  cevir: (a: number) => void;
  oynat: (acik: boolean) => void;
  kapat: () => void;
};
type Paket = { testSahnesi: (tuval: HTMLCanvasElement, kat: 1 | 2) => Kol };

/** three.js sahnesi; kaynağı araclar/bomonti-ada/test.ts. */
const PAKET = "/3d/test.js";

/**
 * Testin sahnesi: sorular dükkânın sisli beş yeridir, maskot gidip bakar,
 * cevapla sis dağılır ve eksik olan yerde müşteri geri döner. Hazır olunca `hazir(true)` der; o ana kadar, zayıf
 * cihazda ve azaltılmış harekette test düz soru listesi olarak kalır.
 * Ekran okuyucu ve klavye radyo düğmelerini kullanır, sahne onlara gizlidir.
 */
export function TestOyunu({ kat, cevaplar, soru, kapanan, git, hazir, acik }: {
  kat: 1 | 2;
  cevaplar: (Cevap | undefined)[];
  /** Bakılan yer (0-4); -1 bütün dükkân */
  soru: number;
  /** Sonuçta çözümüne bakılan eksikler: sahnede yerine konur */
  kapanan: boolean[];
  /** Sahnede bir yere dokununca */
  git: (yer: number) => void;
  hazir: (oldu: boolean) => void;
  acik: boolean;
}) {
  const kok = useRef<HTMLDivElement>(null);
  const tuval = useRef<HTMLCanvasElement>(null);
  const kol: RefObject<Kol | null> = useRef(null);
  const son = useRef({ cevaplar, soru, kapanan, git, hazir });
  const anahtar = `${cevaplar.map((c) => c ?? "-").join()}|${soru}|${kapanan.join()}`;

  useEffect(() => {
    son.current = { cevaplar, soru, kapanan, git, hazir };
  });
  useEffect(() => {
    kol.current?.durum(son.current.cevaplar, son.current.soru, son.current.kapanan);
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
            const yeni = testSahnesi(c, kat);
            yeni.durum(son.current.cevaplar, son.current.soru, son.current.kapanan, true);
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

  // Test ekranın ortasındayken çerez penceresi bekletilir (hizmet-adasi.css).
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
    <div ref={kok} className="test-sahne" hidden={!acik}>
      <canvas
        aria-hidden="true"
        ref={tuval}
        onClick={(e) => {
          const yer = kol.current?.tikla(e.clientX, e.clientY) ?? -1;
          if (yer >= 0) git(yer);
        }}
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          kol.current?.cevir(((e.clientX - r.left) / r.width - 0.5) * 0.35);
        }}
        onPointerLeave={() => kol.current?.cevir(0)}
      />
      {acik && <MaskotSec kucuk />}
    </div>
  );
}
