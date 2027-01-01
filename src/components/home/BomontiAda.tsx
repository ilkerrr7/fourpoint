"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Badge, Button } from "@/components/ui";
import { hafifMi } from "@/lib/eski-tarayici";
import "./ada.css";
import "./hero.css";

type Durum = { nokta: number; aksam: number; oyun: boolean };
type Ada = {
  ilerle: (p: number) => void;
  oyna: (acik: boolean) => void;
  yonver: (x: number, y: number) => void;
  cevir: (a: number) => void;
  zipla: () => void;
  oynat: (acik: boolean) => void;
  kapat: () => void;
};
type Paket = { adaSahnesi: (tuval: HTMLCanvasElement, hareketsiz: boolean, bildir: (d: Durum) => void) => Ada };

/** three.js dahil hazır paket; kaynağı araclar/bomonti-ada/ada.ts. */
const PAKET = "/3d/ada.js";

/** Karakterin yolda topladığı dört nokta. */
const DURAKLAR = [
  { ad: "Birahane Sokak, No 42", metin: "Tarihi Bomonti Bira Fabrikası'nın kapısındayız." },
  { ad: "Bomontiada avlusu", metin: "Eski fabrikanın ortasında masalar, ağaçlar, akşam ışıkları." },
  { ad: "Plaza Cubes", metin: "Merdivenden kemerli kapıya, girince sola, yukarı. Ofisimiz orada." },
  { ad: "Hoş geldiniz", metin: "Kahveniz hazır. İşletmenizi bu masada birlikte konuşalım." },
];

const YONLER: Record<string, [number, number]> = {
  ArrowUp: [0, 1], KeyW: [0, 1], ArrowDown: [0, -1], KeyS: [0, -1],
  ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0],
};

/**
 * Sitenin girişi: Bomonti adası. Kaydırdıkça karakter sokaktan ofise yürür;
 * "Kendin oyna" ile yön tuşlarına ya da parmağa geçer, adaya dağılan dört
 * noktayı toplar. Zayıf cihazda, azaltılmış harekette ya da 3B açılmazsa
 * bölüm kısalır ve adanın resmi kalır (ada.css, "duran hâl").
 */
export function BomontiAda() {
  const yol = useRef<HTMLDivElement>(null);
  const kok = useRef<HTMLElement>(null);
  const tuval = useRef<HTMLCanvasElement>(null);
  const kol = useRef<HTMLDivElement>(null);
  const topuz = useRef<HTMLElement>(null);
  const ada = useRef<Ada | null>(null);
  const oynaniyor = useRef(false);
  const [nokta, setNokta] = useState(0);
  const [hazir, setHazir] = useState(false);
  const [duz, setDuz] = useState(false);
  const [acilir, setAcilir] = useState(false);
  const [zorla, setZorla] = useState(false);
  const [oyun, setOyun] = useState(false);

  useEffect(() => {
    const k = kok.current;
    const y = yol.current;
    const c = tuval.current;
    if (!k || !y || !c) return;
    if (!zorla && (hafifMi() || matchMedia("(prefers-reduced-motion: reduce)").matches)) {
      // Tarayıcı yeniyse 3B'yi isteyen açabilsin
      const acabilir = CSS.supports("color", "color-mix(in lab,red,red)") && "WebGL2RenderingContext" in window;
      const kare = requestAnimationFrame(() => setAcilir(acabilir));
      return () => cancelAnimationFrame(kare);
    }
    let bitti = false;
    let gorunur = false;
    const olc = () => {
      const kutu = y.getBoundingClientRect();
      ada.current?.ilerle(-kutu.top / Math.max(1, kutu.height - window.innerHeight));
    };
    const oynat = () => ada.current?.oynat(gorunur && !document.hidden);
    const izle = new IntersectionObserver(([e]) => {
      gorunur = e.isIntersecting;
      oynat();
    });
    (import(/* turbopackIgnore: true */ /* webpackIgnore: true */ PAKET) as Promise<Paket>)
      .then(({ adaSahnesi }) => {
        if (bitti) return;
        ada.current = adaSahnesi(c, false, (d) => {
          k.style.setProperty("--aksam", d.aksam.toFixed(3));
          setNokta(d.nokta);
        });
        olc();
        oynat();
        setHazir(true);
      })
      .catch(() => {
        // Ziyaretçi bölümü geçmişse boyu değiştirmek sayfayı zıplatır; resim yeter
        if (!bitti && window.scrollY < 200) setDuz(true);
      });
    izle.observe(y);
    window.addEventListener("scroll", olc, { passive: true });
    window.addEventListener("resize", olc);
    document.addEventListener("visibilitychange", oynat);
    return () => {
      bitti = true;
      izle.disconnect();
      window.removeEventListener("scroll", olc);
      window.removeEventListener("resize", olc);
      document.removeEventListener("visibilitychange", oynat);
      ada.current?.kapat();
      ada.current = null;
    };
  }, [zorla]);

  // Oyun açıkken sayfa durur, tuşlar karakteri yürütür
  useEffect(() => {
    oynaniyor.current = oyun;
    if (!oyun) return;
    const kokOge = document.documentElement;
    const basili = new Set<string>();
    window.scrollTo({ top: 0, behavior: "instant" });
    kokOge.style.overflow = "hidden";
    kokOge.setAttribute("data-oyunda", "");
    ada.current?.oyna(true);
    const yonla = () => {
      let x = 0;
      let y = 0;
      basili.forEach((t) => {
        x += YONLER[t][0];
        y += YONLER[t][1];
      });
      ada.current?.yonver(x, y);
    };
    const bas = (e: KeyboardEvent) => {
      if (e.code === "Escape") return setOyun(false);
      if (e.code === "Space" && !(e.target instanceof HTMLElement && e.target.closest("a,button"))) {
        e.preventDefault();
        ada.current?.zipla();
      }
      if (!YONLER[e.code] || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      basili.add(e.code);
      yonla();
    };
    const birak = (e: KeyboardEvent) => {
      if (basili.delete(e.code)) yonla();
    };
    const birakHepsi = () => {
      basili.clear();
      yonla();
    };
    window.addEventListener("keydown", bas);
    window.addEventListener("keyup", birak);
    window.addEventListener("blur", birakHepsi);
    return () => {
      kokOge.style.overflow = "";
      kokOge.removeAttribute("data-oyunda");
      ada.current?.oyna(false);
      window.removeEventListener("keydown", bas);
      window.removeEventListener("keyup", birak);
      window.removeEventListener("blur", birakHepsi);
    };
  }, [oyun]);

  const kolla = (e: React.PointerEvent, birakildi = false) => {
    const k = kol.current;
    const t = topuz.current;
    if (!k || !t) return;
    const r = k.getBoundingClientRect();
    let x = birakildi ? 0 : (e.clientX - r.left - r.width / 2) / 44;
    let y = birakildi ? 0 : (e.clientY - r.top - r.height / 2) / 44;
    const u = Math.max(1, Math.hypot(x, y));
    x /= u;
    y /= u;
    t.style.transform = `translate(${x * 44}px, ${y * 44}px)`;
    ada.current?.yonver(x, -y);
  };

  return (
    <section
      ref={kok}
      className="ada"
      aria-labelledby="giris-heading"
      data-nokta={nokta}
      data-hazir={hazir || undefined}
      data-duz={duz || undefined}
      data-acilir={acilir || undefined}
      data-zorla={zorla || undefined}
      data-oyun={oyun || undefined}
    >
      <div ref={yol} className="ada-yol">
        <div
          className="ada-sahne"
          onPointerMove={(e) => {
            if (e.pointerType === "mouse") ada.current?.cevir((0.5 - e.clientX / window.innerWidth) * 0.7);
          }}
          onClick={(e) => {
            if (!(e.target as HTMLElement).closest("a,button,.ada-kart,.ada-kol")) ada.current?.zipla();
          }}
        >
          <div className="ada-gece" aria-hidden="true" />
          <Image
            src="/media/ofis/ada-giris.webp"
            alt="Bomontiada'nın izometrik çizimi: hardal renkli kule, merdivenli kemerli kapısıyla gri taş bina, kiremit çatılı tuğla bina, masalı avlu ve teraslı cam bina"
            width={1400}
            height={1400}
            sizes="(min-width: 1280px) 1000px, 100vw"
            priority
            className="ada-resim"
          />
          <canvas ref={tuval} aria-hidden="true" className="ada-tuval" />
          <div className="ada-baslik">
            <Badge>Plaza Cubes, Bomontiada · İstanbul</Badge>
            <h1 id="giris-heading">
              <span className="hero-line hero-l1">Dördüncü</span>
              <span className="hero-line hero-l2">nokta</span>
              <span className="hero-line hero-l3 text-accent">sizsiniz.</span>
            </h1>
            <p className="ada-soz">Reklam, sosyal medya, web ve yapay zekâ tek ekipte. Kaydırın, ofise yürüyelim.</p>
            <div className="ada-dugmeler">
              <Button variant="primary" size="sm" href="/iletisim">
                Ücretsiz görüşme al
              </Button>
              <Button variant="secondary" size="sm" className="ada-oyna" onClick={() => setOyun(true)} disabled={!hazir}>
                Kendin oyna
              </Button>
              <Button variant="secondary" size="sm" className="ada-ac" onClick={() => setZorla(true)}>
                3D adayı aç
              </Button>
            </div>
          </div>
          <div className="ada-yazi">
            <div className="ada-kart" aria-live="polite">
              <div className="ada-noktalar" aria-hidden="true">
                {[1, 2, 3, 4].map((n) => (
                  <i key={n} data-dolu={nokta >= n || undefined} />
                ))}
              </div>
              {oyun ? (
                <div>
                  <strong>{nokta === 4 ? "Dördüncü nokta sizsiniz." : nokta ? `${nokta} nokta toplandı` : "Dört noktayı topla"}</strong>
                  <span>
                    {nokta === 4 ? (
                      "Hepsini buldun. Sıradaki durak gerçek ofisimiz."
                    ) : (
                      <>
                        <span className="pointer-coarse:hidden">Ok tuşlarıyla yürü, boşlukla zıpla. Biri ofisin içinde.</span>
                        <span className="hidden pointer-coarse:inline">Soldaki topuzu sürükle, zıplamak için adaya dokun. Biri ofisin içinde.</span>
                      </>
                    )}
                  </span>
                </div>
              ) : (
                <div className="ada-duraklar">
                  {DURAKLAR.map((d, i) => (
                    <div key={d.ad} className="ada-durak" data-acik={nokta === i + 1 || undefined}>
                      <strong>{d.ad}</strong>
                      <span>{d.metin}</span>
                    </div>
                  ))}
                </div>
              )}
              {(oyun || nokta === 4) && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {nokta === 4 && (
                    <Button variant="primary" size="sm" href="/iletisim">
                      Ofiste görüşelim
                    </Button>
                  )}
                  {oyun && (
                    <Button variant="secondary" size="sm" onClick={() => setOyun(false)}>
                      Oyundan çık
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
          <div
            ref={kol}
            className="ada-kol"
            aria-hidden="true"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              kolla(e);
            }}
            onPointerMove={(e) => {
              if (e.buttons) kolla(e);
            }}
            onPointerUp={(e) => kolla(e, true)}
            onPointerCancel={(e) => kolla(e, true)}
          >
            <b ref={topuz} />
          </div>
          <a href="#hizmetler" className="ada-gec inline-flex min-h-11 items-center rounded-full bg-white px-5 text-15 font-medium text-fg">
            Hizmetlere geç
          </a>
        </div>
      </div>
    </section>
  );
}
