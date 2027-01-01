"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Badge, Button } from "@/components/ui";
import { hafifMi } from "@/lib/eski-tarayici";
import type { PanelAdi } from "./OyunPaneli";
import "./ada.css";
import "./hero.css";

const OyunPaneli = dynamic(() => import("./OyunPaneli").then((m) => m.OyunPaneli), { ssr: false });

type Durum = { nokta: number; aksam: number; oyun: boolean; durak: number };
type Ada = {
  ilerle: (p: number) => void;
  oyna: (acik: boolean, acildi?: boolean) => void;
  git: (i: number) => void;
  tikla: (x: number, y: number) => void;
  panel: (acik: boolean) => void;
  etiketle: (l: (HTMLElement | null)[]) => void;
  yonver: (x: number, y: number) => void;
  cevir: (a: number) => void;
  zipla: () => void;
  oynat: (acik: boolean) => void;
  kapat: () => void;
};
type Paket = { adaSahnesi: (tuval: HTMLCanvasElement, hareketsiz: boolean, bildir: (d: Durum) => void) => Ada };

/** three.js dahil hazır paket; kaynağı araclar/bomonti-ada/ada.ts. */
const PAKET = "/3d/ada.js";

/** Kaydırınca toplanan dört nokta: üçü bizim işimiz, dördüncüsü ziyaretçi. */
const NOKTALAR = [
  { ad: "Birinci nokta: Instagram ve Facebook", metin: "Sizi henüz tanımayan ama ihtiyacı olan kişiye ulaşırız." },
  { ad: "İkinci nokta: Google", metin: "Sizi o an arayanın karşısına siz çıkarsınız." },
  { ad: "Üçüncü nokta: içerik, site ve otomasyon", metin: "Gelen kişinin göreceği videoyu, sayfayı ve mesajına gelecek cevabı hazırlarız." },
  {
    ad: "Dördüncü nokta sizsiniz",
    metin: "İşletmeniz gelince şekil tamamlanır. Hesap sizin adınıza kalır, bütçeye siz karar verirsiniz, üç noktayı tek ekip yürütür.",
  },
];

/** Oyundaki duraklar; sıra araclar/bomonti-ada/ada.ts içindeki GEZI ile aynıdır. */
const DURAKLAR: { ad: string; panel: PanelAdi }[] = [
  { ad: "Instagram ve Facebook", panel: "meta" },
  { ad: "Google", panel: "google" },
  { ad: "İçerik, site ve otomasyon", panel: "destek" },
  { ad: "Dördüncü nokta", panel: "siz" },
  { ad: "Hizmetler", panel: "hizmetler" },
  { ad: "Nasıl çalışıyoruz", panel: "surec" },
  { ad: "AR-GE", panel: "arge" },
  { ad: "Hakkımızda", panel: "hakkimizda" },
  { ad: "İletişim", panel: "iletisim" },
];

const YONLER: Record<string, [number, number]> = {
  ArrowUp: [0, 1], KeyW: [0, 1], ArrowDown: [0, -1], KeyS: [0, -1],
  ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0],
};

/**
 * Sitenin girişi: Bomonti adası. Kaydırdıkça karakter sokaktan ofise yürür;
 * "Kendin oyna" ile yön tuşlarına, tıklamaya ya da parmağa geçer. İlk üç
 * nokta hizmetleri açar, dördüncüsü ofistedir; onu da bulunca sitenin sayfaları
 * adada gezilir (OyunPaneli). Esc paneli, panel kapalıysa oyunu kapatır. Zayıf cihazda, azaltılmış harekette ya da 3B açılmazsa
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
  const [panel, setPanel] = useState<PanelAdi | null>(null);
  const [toplanan, setToplanan] = useState<PanelAdi[]>([]);
  const etiketler = useRef<(HTMLButtonElement | null)[]>([]);
  const acildi = toplanan.includes("siz");
  const kapatRef = useRef<() => void>(() => {});
  const panelRef = useRef<PanelAdi | null>(null);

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
    let sonDurak = -1;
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
          if (d.durak === sonDurak) return;
          sonDurak = d.durak;
          if (d.oyun && d.durak >= 0) {
            const ad = DURAKLAR[d.durak].panel;
            setPanel(ad);
            if (d.durak < 4) setToplanan((l) => (l.includes(ad) ? l : [...l, ad]));
          }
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

  const oncekiAcik = useRef(false);
  useEffect(() => {
    oncekiAcik.current = acildi;
  }, [acildi]);

  useEffect(() => {
    panelRef.current = panel;
    ada.current?.panel(panel !== null);
  }, [panel]);

  const panelKapat = useCallback(() => {
    ada.current?.git(-1);
    setPanel(null);
  }, []);
  /** Sıradaki noktaya yürür; panel varınca kendisi açılır. */
  const yuru = useCallback((ad: PanelAdi) => {
    setPanel(null);
    ada.current?.git(DURAKLAR.findIndex((d) => d.panel === ad));
  }, []);
  /** Ada açıldıktan sonra: sayfa hemen açılır, karakter arkada oraya yürür. */
  const gec = useCallback((ad: PanelAdi) => {
    setPanel(ad);
    ada.current?.git(DURAKLAR.findIndex((d) => d.panel === ad));
  }, []);
  const cik = useCallback(() => {
    setPanel(null);
    setToplanan((l) => (l.includes("siz") ? l : []));
    setOyun(false);
  }, []);
  useEffect(() => {
    kapatRef.current = () => (panelRef.current ? panelKapat() : cik());
  }, [panelKapat, cik]);

  // Oyun açıkken sayfa durur, tuşlar karakteri yürütür
  useEffect(() => {
    oynaniyor.current = oyun;
    if (!oyun) return;
    const kokOge = document.documentElement;
    const basili = new Set<string>();
    window.scrollTo({ top: 0, behavior: "instant" });
    kokOge.style.overflow = "hidden";
    kokOge.setAttribute("data-oyunda", "");
    ada.current?.oyna(true, oncekiAcik.current);
    ada.current?.etiketle(etiketler.current);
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
      if (e.code === "Escape") return kapatRef.current();
      if (panelRef.current) return;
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
      data-panel={(oyun && panel) || undefined}
      data-acildi={acildi || undefined}
    >
      <div ref={yol} className="ada-yol">
        <div
          className="ada-sahne"
          onPointerMove={(e) => {
            if (e.pointerType === "mouse") ada.current?.cevir((0.5 - e.clientX / window.innerWidth) * 0.7);
          }}
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("a,button,.ada-kart,.ada-kol,.oyun-panel,.oyun-cubuk")) return;
            if (oyun) ada.current?.tikla(e.clientX, e.clientY);
            else ada.current?.zipla();
          }}
        >
          <div className="ada-gece" aria-hidden="true" />
          <Image
            src="/media/ofis/ada-avlu.webp"
            alt="Bomontiada'nın izometrik çizimi: geniş merdivenli kemerli giriş, uzun gri salon, hardal bina, kiremit çatılı bina, teraslı cam bina ve masalı avlu"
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
            <p className="ada-soz">Üç noktayı biz kurarız: Instagram ve Facebook, Google, içerik ve yazılım. Dördüncüsü işletmeniz.</p>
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
                  <strong>{acildi ? "Ada senin" : nokta === 3 ? "Dördüncü nokta ofiste" : "Üç noktayı topla"}</strong>
                  <span>
                    {acildi ? (
                      "Bir nesneye yürü ya da alttan seç, sayfası açılsın."
                    ) : nokta === 3 ? (
                      "Merdivenden kapıya çık, girince sola dön, yukarı."
                    ) : (
                      <>
                        Her nokta hizmetlerimizin bir bölümünü açar.{" "}
                        <span className="pointer-coarse:hidden">Ok tuşlarıyla yürü ya da gideceğin yere tıkla.</span>
                        <span className="hidden pointer-coarse:inline">Gideceğin yere dokun ya da topuzu sürükle.</span>
                      </>
                    )}
                  </span>
                </div>
              ) : (
                <div className="ada-duraklar">
                  {NOKTALAR.map((d, i) => (
                    <div key={d.ad} className="ada-durak" data-acik={nokta === i + 1 || undefined}>
                      <strong>{d.ad}</strong>
                      <span>{d.metin}</span>
                    </div>
                  ))}
                </div>
              )}
              {!oyun && nokta === 4 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button variant="primary" size="sm" href="/iletisim">
                    Ofiste görüşelim
                  </Button>
                </div>
              )}
            </div>
          </div>
          {oyun && (
            <>
              {DURAKLAR.map((d, i) => (
                <button
                  key={d.panel}
                  ref={(e) => {
                    etiketler.current[i] = e;
                  }}
                  type="button"
                  className="oyun-etiket"
                  onClick={() => ada.current?.git(i)}
                >
                  {d.ad}
                </button>
              ))}
              <button type="button" className="oyun-esc" onClick={() => kapatRef.current()} aria-label={panel ? "Paneli kapat" : "Siteye dön"}>
                <span className="pointer-coarse:hidden">Esc</span>
                <svg className="hidden pointer-coarse:block" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <path d="M4 4l12 12M16 4L4 16" />
                </svg>
              </button>
              {acildi && (
                <nav className="oyun-cubuk" aria-label="Adadaki sayfalar">
                  {DURAKLAR.slice(4).map((d) => (
                    <button key={d.panel} type="button" data-acik={panel === d.panel || undefined} onClick={() => gec(d.panel)}>
                      {d.ad}
                    </button>
                  ))}
                </nav>
              )}
              {panel && <OyunPaneli key={panel} ad={panel} toplanan={toplanan} kapat={panelKapat} yuru={yuru} gec={gec} />}
            </>
          )}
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
