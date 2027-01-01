"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Badge, Button } from "@/components/ui";
import { hafifMi } from "@/lib/eski-tarayici";
import "./ada.css";

type Ada = { ilerle: (p: number) => void; oynat: (acik: boolean) => void; kapat: () => void };
type Paket = {
  adaSahnesi: (tuval: HTMLCanvasElement, hareketsiz: boolean, bildir: (d: { nokta: number; aksam: number }) => void) => Ada;
};

/** three.js dahil hazır paket; kaynağı araclar/bomonti-ada/ada.ts. */
const PAKET = "/3d/ada.js";

/** Karakterin yolda topladığı dört nokta. */
const DURAKLAR = [
  { ad: "Birahane Sokak, No 42", metin: "Tarihi Bomonti Bira Fabrikası'nın kapısındayız." },
  { ad: "Bomontiada avlusu", metin: "Eski fabrikanın ortasında masalar, ağaçlar, akşam ışıkları." },
  { ad: "Plaza Cubes", metin: "Ofisimiz burada. Buyurun, çıkalım." },
  { ad: "Hoş geldiniz", metin: "Kahveniz hazır. İşletmenizi bu masada birlikte konuşalım." },
];

/**
 * Bomonti adası: kaydırdıkça tek karakter sokaktan ofise yürür. Paket yalnızca
 * bölüm yaklaşınca iner. Zayıf cihazda, azaltılmış harekette ya da 3B
 * açılmazsa bölüm kısalır ve adanın resmi kalır (ada.css, "duran hâl").
 */
export function BomontiAda() {
  const kok = useRef<HTMLDivElement>(null);
  const yol = useRef<HTMLDivElement>(null);
  const tuval = useRef<HTMLCanvasElement>(null);
  const [nokta, setNokta] = useState(0);
  const [hazir, setHazir] = useState(false);
  const [duz, setDuz] = useState(false);

  useEffect(() => {
    const k = kok.current;
    const y = yol.current;
    const c = tuval.current;
    if (!k || !y || !c || hafifMi() || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let ada: Ada | null = null;
    let bitti = false;
    let gorunur = false;
    const olc = () => {
      const kutu = y.getBoundingClientRect();
      ada?.ilerle(-kutu.top / Math.max(1, kutu.height - window.innerHeight));
    };
    const oynat = () => ada?.oynat(gorunur && !document.hidden);
    const izle = new IntersectionObserver(([e]) => {
      gorunur = e.isIntersecting;
      oynat();
    });
    const yukle = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        yukle.disconnect();
        (import(/* turbopackIgnore: true */ /* webpackIgnore: true */ PAKET) as Promise<Paket>)
          .then(({ adaSahnesi }) => {
            if (bitti) return;
            ada = adaSahnesi(c, false, (d) => {
              k.style.setProperty("--aksam", d.aksam.toFixed(3));
              setNokta(d.nokta);
            });
            olc();
            oynat();
            setHazir(true);
          })
          .catch(() => {
            // Ziyaretçi bölümün içindeyse boyu değiştirmek sayfayı zıplatır; resim yeter
            if (!bitti && y.getBoundingClientRect().top > window.innerHeight) setDuz(true);
          });
      },
      { rootMargin: "1200px" },
    );
    izle.observe(y);
    yukle.observe(y);
    window.addEventListener("scroll", olc, { passive: true });
    window.addEventListener("resize", olc);
    document.addEventListener("visibilitychange", oynat);
    return () => {
      bitti = true;
      izle.disconnect();
      yukle.disconnect();
      window.removeEventListener("scroll", olc);
      window.removeEventListener("resize", olc);
      document.removeEventListener("visibilitychange", oynat);
      ada?.kapat();
    };
  }, []);

  return (
    <div ref={kok} className="ada" data-nokta={nokta} data-hazir={hazir || undefined} data-duz={duz || undefined}>
      <div ref={yol} className="ada-yol">
        <div className="ada-sahne">
          <div className="ada-gece" aria-hidden="true" />
          <div className="ada-baslik">
            <Badge>Ofisimiz</Badge>
            <h2 id="bomonti-heading">Plaza Cubes, Bomontiada&apos;dayız.</h2>
            <p>Kaydırın, Nokta sizi sokaktan masamıza kadar götürsün.</p>
          </div>
          <Image
            src="/media/ofis/ada.webp"
            alt="Bomontiada'nın izometrik çizimi: hardal renkli kule, kemerli taş bina, kiremit çatılı tuğla bina, masalı avlu ve teraslı cam bina"
            width={1400}
            height={1400}
            sizes="(min-width: 1280px) 1000px, 100vw"
            className="ada-resim"
          />
          <canvas ref={tuval} aria-hidden="true" className="ada-tuval" />
          <a href="#ofis-bilgi" className="ada-gec rounded-full bg-white px-5 py-3 text-15 text-fg">
            Yürüyüşü geç
          </a>
          <div className="ada-yazi">
            <div className="ada-kart">
              <div className="ada-noktalar" aria-hidden="true">
                {[1, 2, 3, 4].map((n) => (
                  <i key={n} data-dolu={nokta >= n || undefined} />
                ))}
              </div>
              <div className="ada-duraklar">
                {DURAKLAR.map((d, i) => (
                  <div key={d.ad} className="ada-durak" data-acik={nokta === i + 1 || undefined}>
                    <strong>{d.ad}</strong>
                    <span>{d.metin}</span>
                  </div>
                ))}
              </div>
              {nokta === 4 && (
                <Button variant="primary" size="sm" href="/iletisim" className="mt-4">
                  Ofiste görüşelim
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
