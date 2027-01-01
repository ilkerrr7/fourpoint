"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Badge, Button } from "@/components/ui";
import { hafifMi } from "@/lib/eski-tarayici";
import { MENU_GRUPLARI } from "@/lib/hizmetler";
import { MaskotSec } from "./MaskotSec";
import type { PanelAdi } from "./OyunPaneli";
import "./ada.css";
import "./hero.css";

const OyunPaneli = dynamic(() => import("./OyunPaneli").then((m) => m.OyunPaneli), { ssr: false });

type Durum = { nokta: number; aksam: number; oyun: boolean; durak: string; iceride: boolean };
type Ada = {
  ilerle: (p: number) => void;
  oyna: (acik: boolean, acildi?: boolean) => void;
  git: (ad: string) => void;
  tikla: (x: number, y: number) => void;
  panel: (acik: boolean) => void;
  etiketle: (l: Record<string, HTMLElement | null>) => void;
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

/** Ofisteki sayfalar. Adlar araclar/bomonti-ada/ofis.ts içindeki SAYFA ile aynıdır. */
const SAYFALAR: { ad: string; panel: PanelAdi }[] = [
  { ad: "Nasıl çalışıyoruz", panel: "surec" },
  { ad: "AR-GE", panel: "arge" },
  { ad: "Hakkımızda", panel: "hakkimizda" },
  { ad: "İletişim", panel: "iletisim" },
];
/** Sahnedeki etiketler: hizmetler (id'leriyle), sayfalar ve dışarıda oturmak, scooter */
const ETIKETLER: { ad: string; id: string; sade?: boolean }[] = [
  { ad: "Ofise gir", id: "ofis" },
  ...MENU_GRUPLARI.flatMap((g) => g.hizmetler.map((h) => ({ ad: h.kisaAd ?? h.title, id: h.id }))),
  { ad: "Dördüncü nokta", id: "siz" },
  ...SAYFALAR.map((s) => ({ ad: s.ad, id: s.panel as string })),
  { ad: "Avluya çık", id: "avlu", sade: true },
  { ad: "Scooter'a bin", id: "bin", sade: true },
  { ad: "İn", id: "in", sade: true },
  { ad: "Otur", id: "otur", sade: true },
  { ad: "Kalk", id: "kalk", sade: true },
];
const HIZMETLER = MENU_GRUPLARI.map((g) => g.hizmetler.map((h) => h.id));

/** Telefon ve tablet: kaydırmak adayı ilerletmez, oyun dokunarak oynanır (ada.css ile aynı koşul). */
const DOKUNMALI = "(pointer: coarse), (max-width: 767px)";

const YONLER: Record<string, [number, number]> = {
  ArrowUp: [0, 1], KeyW: [0, 1], ArrowDown: [0, -1], KeyS: [0, -1],
  ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0],
};

/**
 * Sitenin girişi: Bomonti adası. Bilgisayarda kaydırdıkça karakter avludan
 * 12 numaralı ofise yürür, "Kendin oyna" ile yön tuşlarına ve tıklamaya geçer.
 * Telefonda kaydırmak yalnızca sayfayı kaydırır; adaya dokununca oyun başlar,
 * karakter dokunulan yere ya da düğmedeki sıradaki durağa yürür. Hizmetlerin
 * hepsi ofisin içindedir; her bölümden birine bakınca dördüncü nokta, o da
 * bulununca sitenin öteki sayfaları açılır (OyunPaneli). Dışarıda yalnızca
 * oturulur ve scooter sürülür. Esc paneli, panel kapalıysa oyunu kapatır. Zayıf
 * cihazda, azaltılmış harekette ya da 3B açılmazsa bölüm kısalır ve adanın
 * resmi kalır (ada.css, "duran hâl").
 */
export function BomontiAda() {
  const yol = useRef<HTMLDivElement>(null);
  const kok = useRef<HTMLElement>(null);
  const tuval = useRef<HTMLCanvasElement>(null);
  const dokunma = useRef(0);
  const ada = useRef<Ada | null>(null);
  const [nokta, setNokta] = useState(0);
  const [hazir, setHazir] = useState(false);
  const [duz, setDuz] = useState(false);
  const [acilir, setAcilir] = useState(false);
  const [zorla, setZorla] = useState(false);
  const [oyun, setOyun] = useState(false);
  const [panel, setPanel] = useState<PanelAdi | null>(null);
  const [toplanan, setToplanan] = useState<PanelAdi[]>([]);
  const [iceride, setIceride] = useState(false);
  const etiketler = useRef<Record<string, HTMLButtonElement | null>>({});
  const acildi = toplanan.includes("siz");
  const bolum = HIZMETLER.findIndex((l) => !l.some((id) => toplanan.includes(id)));
  const siradaki = !iceride
    ? { ad: "Ofise gir", id: "ofis" }
    : bolum >= 0
      ? { ad: `Sıradaki: ${MENU_GRUPLARI[bolum].menuBaslik}`, id: HIZMETLER[bolum][0] }
      : { ad: "Sıradaki: Dördüncü nokta", id: "siz" };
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
    let sonDurak = "";
    const dokunmali = matchMedia(DOKUNMALI);
    const olc = () => {
      if (dokunmali.matches) return ada.current?.ilerle(0);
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
          setIceride(d.oyun && d.iceride);
          if (d.durak === sonDurak) return;
          sonDurak = d.durak;
          if (d.oyun && d.durak) {
            setPanel(d.durak);
            setToplanan((l) => (l.includes(d.durak) ? l : [...l, d.durak]));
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
    ada.current?.git("");
    setPanel(null);
  }, []);
  /** Sıradaki noktaya yürür; panel varınca kendisi açılır. */
  const yuru = useCallback((ad: PanelAdi) => {
    setPanel(null);
    ada.current?.git(ad);
  }, []);
  /** Ada açıldıktan sonra: sayfa hemen açılır, karakter arkada oraya yürür. */
  const gec = useCallback((ad: PanelAdi) => {
    setPanel(ad);
    if (ad !== "hizmetler") ada.current?.git(ad);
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
          onPointerDown={(e) => {
            if (!oyun || e.pointerType === "mouse" || e.target !== tuval.current) return;
            dokunma.current = e.timeStamp;
            ada.current?.tikla(e.clientX, e.clientY);
          }}
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("a,button,.ada-kart,.oyun-panel,.oyun-cubuk")) return;
            if (oyun) {
              // parmak basar basmaz yürüdü, ardından gelen tıklama sayılmaz
              if (e.timeStamp - dokunma.current > 800) ada.current?.tikla(e.clientX, e.clientY);
            } else if (hazir && matchMedia(DOKUNMALI).matches) setOyun(true);
            else ada.current?.zipla();
          }}
        >
          <div className="ada-gece" aria-hidden="true" />
          <Image
            src="/media/ofis/ada-maskot.webp"
            alt="Bomontiada'nın izometrik çizimi: Plaza Cubes'ün merdivenli kemerli girişi, Babylon'un uzun gri salonu, Kilimanjaro, teraslı cam bina ve masalı avlu"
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
                <span className="ada-fare">Kendin oyna</span>
                <span className="ada-dok">Adayı gez</span>
              </Button>
              <Button variant="secondary" size="sm" className="ada-ac" onClick={() => setZorla(true)}>
                3D adayı aç
              </Button>
            </div>
            {hazir && <MaskotSec className="ada-maskot" />}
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
                  <strong>{acildi ? "Ofis senin" : !iceride ? "Ofis 12'ye gel" : nokta === 3 ? "Dördüncü nokta masada" : "Üç bölümü gez"}</strong>
                  <span>
                    {!iceride ? (
                      <>
                        Bütün hizmetler içeride.{" "}
                        <span className="ada-fare">Ok tuşlarıyla yürü ya da kapıya tıkla.</span>
                        <span className="ada-dok">Alttaki düğmeye ya da kapıya dokun.</span>
                      </>
                    ) : acildi ? (
                      "Bir hizmete git ya da alttan bir sayfa seç."
                    ) : nokta === 3 ? (
                      "Uzun ahşap masaya gel."
                    ) : (
                      <>
                        Her bölümden bir hizmete bak, dördüncü nokta çıksın.{" "}
                        <span className="ada-fare">Yürü ya da tıkla.</span>
                        <span className="ada-dok">Dokun, yürüsün.</span>
                      </>
                    )}
                  </span>
                  <MaskotSec className="mt-3" />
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
              {ETIKETLER.map((e) => (
                <button
                  key={e.id}
                  ref={(o) => {
                    etiketler.current[e.id] = o;
                  }}
                  type="button"
                  className="oyun-etiket"
                  data-sade={e.sade}
                  onClick={() => ada.current?.git(e.id)}
                >
                  {e.ad}
                </button>
              ))}
              <button type="button" className="oyun-esc" onClick={() => kapatRef.current()} aria-label={panel ? "Paneli kapat" : "Siteye dön"}>
                <span className="ada-fare">Esc</span>
                <svg className="ada-dok" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <path d="M4 4l12 12M16 4L4 16" />
                </svg>
              </button>
              {!acildi && !panel && (
                <button type="button" className="oyun-git" onClick={() => yuru(siradaki.id)}>
                  {siradaki.ad}
                </button>
              )}
              {acildi && (
                <nav className="oyun-cubuk" aria-label="Adadaki sayfalar">
                  {[{ ad: "Hizmetler", panel: "hizmetler" }, ...SAYFALAR].map((d) => (
                    <button key={d.panel} type="button" data-acik={panel === d.panel || undefined} onClick={() => gec(d.panel)}>
                      {d.ad}
                    </button>
                  ))}
                </nav>
              )}
              {panel && <OyunPaneli key={panel} ad={panel} toplanan={toplanan} kapat={panelKapat} yuru={yuru} gec={gec} />}
            </>
          )}
          <a href="#hizmetler" className="ada-gec inline-flex min-h-11 items-center rounded-full bg-white px-5 text-15 font-medium text-fg">
            Hizmetlere geç
          </a>
        </div>
      </div>
    </section>
  );
}
