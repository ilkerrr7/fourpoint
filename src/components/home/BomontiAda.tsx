"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Badge, Button } from "@/components/ui";
import { hafifMi } from "@/lib/eski-tarayici";
import { efekt, ortam, soyle, sus } from "@/lib/ada-ses";
import { MENU_GRUPLARI } from "@/lib/hizmetler";
import { MaskotSec } from "./MaskotSec";
import { HizmetSimgeleri } from "./Simge";
import type { PanelAdi } from "./OyunPaneli";
import { useSunum, type SunumSahnesi } from "./useSunum";
import "./ada.css";
import "./hero.css";

const OyunPaneli = dynamic(() => import("./OyunPaneli").then((m) => m.OyunPaneli), { ssr: false });

type Durum = { aksam: number; oyun: boolean; durak: string; iceride: boolean; sahne: number; etki: string; isikli: boolean };
type Ada = {
  ilerle: (p: number) => void;
  oyna: (acik: boolean) => void;
  git: (ad: string) => void;
  tikla: (x: number, y: number) => void;
  panel: (acik: boolean) => void;
  bak: (id: string) => void;
  cevirHizmet: (a: number) => void;
  hoplat: () => void;
  etiketle: (l: Record<string, HTMLElement | null>) => void;
  yonver: (x: number, y: number) => void;
  cevir: (a: number) => void;
  zipla: () => void;
  oynat: (acik: boolean) => void;
  kapat: () => void;
  sahneler: number[];
  yap: (ad: string) => void;
};
type Paket = { adaSahnesi: (tuval: HTMLCanvasElement, hareketsiz: boolean, bildir: (d: Durum) => void, ses?: (ad: string) => void) => Ada };

/** three.js dahil hazır paket; kaynağı araclar/bomonti-ada/ada.ts. */
const PAKET = "/3d/ada.js";

/** Sunumun sahneleri, kaydırma sırasıyla. Seslendirme aynı cümleleri okur (src/lib/ada-ses.ts). */
const SUNUM: SunumSahnesi[] = [
  { ses: "avlu", ad: "Bomontiada'ya hoş geldiniz", metin: "Ofisimiz, tarihi Bomonti Bira Fabrikası'nın içinde. Avludan birlikte geçelim." },
  { ses: "sahne", ad: "Karşımız Babylon", metin: "Konserin yerini bilen buraya gelir. İşletmenizin yeri de bilinsin diye çalışıyoruz." },
  { ses: "kapi-soz", ad: "Plaza Cubes, ofis 12", metin: "Basamakları çıkınca kapıdayız. Bütün hizmetlerimiz içeride." },
  { ses: "instagram", ad: "Instagram ve Facebook", metin: "Sizi henüz tanımayan ama ihtiyacı olan kişiye ulaşırız." },
  { ses: "google", ad: "Google", metin: "Sizi o an arayanın karşısına siz çıkarsınız." },
  { ses: "icerik", ad: "İçerik, site ve otomasyon", metin: "Gelen kişinin göreceği videoyu, sayfayı ve mesajına gelecek cevabı hazırlarız." },
  { ses: "masa", ad: "Masada yeriniz hazır", metin: "Reklam hesabı sizin adınıza kalır, bütçeye siz karar verirsiniz, işin hepsini tek ekip yürütür." },
];

/** Avludaki mekânlar: önünde durunca kart açılır, düğme mekânda bir şey yapar (ada.ts, MEKAN ve yap). */
const MEKANLAR = [
  { id: "m-giris", ses: "giris", ad: "Bomontiada girişi", metin: "Avlunun ışıkları sizi bekliyor. Yakın, akşam olsun.", yap: "Işıkları yak", birak: "Gündüze dön" },
  { id: "m-populist", ses: "populist", ad: "The Populist", metin: "Cam binanın altında, avluya bakıyor. Bir masa seçin, soluklanın.", yap: "Masaya otur", birak: "Masadan kalk" },
  { id: "m-babylon", ses: "babylon", ad: "Babylon", metin: "Avlunun konser sahnesi. Işıklar sizde, sahneye çıkın!", yap: "Sahneye çık", birak: "Sahneden in" },
  { id: "m-kilimanjaro", ses: "kilimanjaro", ad: "Kilimanjaro", metin: "Avlunun öbür ucunda, tuğla köşeli binada. Oturun, tabağınız gelsin.", yap: "Sipariş ver", birak: "Masadan kalk" },
];

/** Ofisteki sayfalar. Adlar araclar/bomonti-ada/ofis.ts içindeki SAYFA ile aynıdır. */
const SAYFALAR: { ad: string; panel: PanelAdi; kanca: string }[] = [
  { ad: "Nasıl çalışıyoruz", panel: "surec", kanca: "İlk görüşmeden aylık rapora, adım adım" },
  { ad: "AR-GE", panel: "arge", kanca: "Kendi yazdığımız sistemler" },
  { ad: "Hakkımızda", panel: "hakkimizda", kanca: "Kimiz, nasıl çalışırız" },
  { ad: "İletişim", panel: "iletisim", kanca: "WhatsApp, telefon ve form" },
];
/** Sahnedeki etiketler: hizmetler (id'leriyle), sayfalar ve dışarıda oturmak, scooter */
const ETIKETLER: { ad: string; id: string; sade?: boolean; hizmet?: boolean }[] = [
  { ad: "Ofise gir", id: "ofis" },
  ...MENU_GRUPLARI.flatMap((g) => g.hizmetler.map((h) => ({ ad: h.kisaAd ?? h.title, id: h.id, hizmet: true }))),
  ...SAYFALAR.map((s) => ({ ad: s.ad, id: s.panel as string })),
  { ad: "Avluya çık", id: "avlu", sade: true },
  { ad: "Scooter'a bin", id: "bin", sade: true },
  { ad: "İn", id: "in", sade: true },
  { ad: "Otur", id: "otur", sade: true },
  { ad: "Kalk", id: "kalk", sade: true },
  { ad: "Kediyi sev", id: "kedi", sade: true },
  ...MEKANLAR.map((m) => ({ ad: m.ad, id: m.id, sade: true })),
];
/** Ofiste önünde durulan her şey: adı ve kartındaki tek satır */
const HIZMETLER = MENU_GRUPLARI.flatMap((g) => g.hizmetler.map((h) => ({ id: h.id, ad: h.kisaAd ?? h.title, kanca: h.kanca })));
const DURAKLAR = [...HIZMETLER, ...SAYFALAR.map((s) => ({ id: s.panel as string, ad: s.ad, kanca: s.kanca }))];

/** Telefon ve tablet: adaya dokununca oyun başlar (ada.css ile aynı koşul). */
const DOKUNMALI = "(pointer: coarse), (max-width: 767px)";

const YONLER: Record<string, [number, number]> = {
  ArrowUp: [0, 1], KeyW: [0, 1], ArrowDown: [0, -1], KeyS: [0, -1],
  ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0],
};

/**
 * Sitenin girişi: Bomonti adası. Kaydırdıkça karakter avludan 12 numaralı
 * ofise yürür ve sahneler sunum gibi sırayla anlatılır; "Sesli izle" sunumu
 * seslendirmeyle kendi oynatır (useSunum). "Kendin oyna" ya da telefonda adaya
 * dokunmak, kalınan yerden oyunu başlatır: karakter yön tuşlarıyla, tıklanan
 * yere ya da düğmedeki durağa yürür. Avludaki mekânlarda küçük işler yapılır
 * (MEKANLAR). Hizmetlerin hepsi ofisin içindedir: önünde durup Enter'a ya da
 * düğmeye basınca kamera hizmete yaklaşır ve anlatımı açılır (OyunPaneli).
 * Enter, ekranda işaretli düğmeye basar. Esc paneli, panel kapalıysa oyunu
 * kapatır. Zayıf cihazda, azaltılmış harekette ya da 3B açılmazsa bölüm kısalır
 * ve adanın resmi kalır (ada.css, "duran hâl").
 */
export function BomontiAda() {
  const yol = useRef<HTMLDivElement>(null);
  const kok = useRef<HTMLElement>(null);
  const tuval = useRef<HTMLCanvasElement>(null);
  const dokunma = useRef(0);
  const ada = useRef<Ada | null>(null);
  const [hazir, setHazir] = useState(false);
  const [duz, setDuz] = useState(false);
  const [acilir, setAcilir] = useState(false);
  const [zorla, setZorla] = useState(false);
  const [oyun, setOyun] = useState(false);
  const [panel, setPanel] = useState<PanelAdi | null>(null);
  const [toplanan, setToplanan] = useState<PanelAdi[]>([]);
  const [iceride, setIceride] = useState(false);
  const [sahne, setSahne] = useState(0);
  const [mekan, setMekan] = useState("");
  const [gezilen, setGezilen] = useState<string[]>([]);
  const [etki, setEtki] = useState("");
  const [isikli, setIsikli] = useState(false);
  const [sahneler, setSahneler] = useState<number[]>([]);
  const sunumdu = useRef(false);
  const sesKapali = useRef(false);
  const sunum = useSunum({ yol, sahneler, sahne, hazir, oyun, liste: SUNUM });
  const sonSahne = sahne === SUNUM.length;
  const etiketler = useRef<Record<string, HTMLButtonElement | null>>({});
  const [durak, setDurak] = useState("");
  const onunde = DURAKLAR.find((a) => a.id === durak);
  const gorulen = HIZMETLER.filter((h) => toplanan.includes(h.id)).length;
  const yeni = HIZMETLER.find((h) => h.id !== durak && !toplanan.includes(h.id)) ?? { id: "iletisim", ad: "İletişim" };
  const burada = MEKANLAR.find((m) => m.id === mekan);
  const digerMekan = MEKANLAR.find((m) => m.id !== mekan && !gezilen.includes(m.id));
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
    const olc = () => {
      const kutu = y.getBoundingClientRect();
      const p = -kutu.top / Math.max(1, kutu.height - window.innerHeight);
      ada.current?.ilerle(p);
      // telefonda sunum sürerken çerez kutusu sahneyi kapatmaz, bölüm bitince geri gelir (ada.css)
      document.documentElement.toggleAttribute("data-sunumda", !!ada.current && p > 0.03 && kutu.bottom > window.innerHeight * 0.6);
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
          setIceride(d.oyun && d.iceride);
          setSahne(d.sahne);
          setEtki(d.etki);
          setIsikli(d.isikli);
          if (d.durak === sonDurak) return;
          sonDurak = d.durak;
          const avluda = d.durak.startsWith("m-");
          setMekan(avluda ? d.durak : "");
          if (avluda) setGezilen((l) => (l.includes(d.durak) ? l : [...l, d.durak]));
          setDurak(d.durak);
        }, efekt);
        setSahneler(ada.current.sahneler);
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
      document.documentElement.removeAttribute("data-sunumda");
      ada.current?.kapat();
      ada.current = null;
    };
  }, [zorla]);

  useEffect(() => {
    panelRef.current = panel;
    ada.current?.panel(panel !== null);
  }, [panel]);

  const panelKapat = useCallback(() => {
    ada.current?.git("");
    setPanel(null);
  }, []);
  const yuru = useCallback((ad: PanelAdi) => {
    setPanel(null);
    ada.current?.git(ad);
  }, []);
  const ac = useCallback((ad: PanelAdi) => {
    setPanel(ad);
    setToplanan((l) => (l.includes(ad) ? l : [...l, ad]));
  }, []);
  /** Alt çubuk: sayfa hemen açılır, karakter arkada oraya yürür. */
  const gec = useCallback((ad: PanelAdi) => {
    ac(ad);
    if (ad !== "hizmetler") ada.current?.git(ad);
  }, [ac]);
  const bak = useCallback((id: string) => ada.current?.bak(id), []);
  const hoplat = useCallback(() => ada.current?.hoplat(), []);
  const cik = useCallback(() => {
    setPanel(null);
    setMekan("");
    setGezilen([]);
    setDurak("");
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
    kokOge.style.overflow = "hidden";
    kokOge.setAttribute("data-oyunda", "");
    ada.current?.oyna(true);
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
      if (e.key === "Enter" && !e.repeat && !(e.target instanceof HTMLElement && e.target.closest("a,button,input,select,textarea"))) {
        // odak bir düğmede değilse ekranda işaretli düğmeye basar
        const d = panelRef.current
          ? panelRef.current === "iletisim" ? null : kok.current?.querySelector<HTMLElement>(".oyun-alt button")
          : kok.current?.querySelector<HTMLElement>('.oyun-etiket[data-enter="1"][data-acik="1"]') ?? kok.current?.querySelector<HTMLElement>(".oyun-git");
        if (d) {
          e.preventDefault();
          d.click();
        }
        return;
      }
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

  // Sunumda Enter: "Devam", sonda "Ofiste görüşelim"
  useEffect(() => {
    if (oyun || !hazir) return;
    const bas = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || e.repeat || (e.target instanceof HTMLElement && e.target.closest("a,button,input,select,textarea,[role=dialog]"))) return;
      const kutu = yol.current?.getBoundingClientRect();
      if (!kutu || kutu.bottom < window.innerHeight * 0.9) return;
      const d = kok.current?.querySelector<HTMLElement>(".sunum-devam, .ada-kart a");
      if (!d) return;
      e.preventDefault();
      d.click();
    };
    window.addEventListener("keydown", bas);
    return () => window.removeEventListener("keydown", bas);
  }, [oyun, hazir, sahne]);

  // Ses açıksa mekânın sözü söylenir, bulunulan yerin sesi ve müziği çalar
  const { sesli } = sunum;
  useEffect(() => {
    if (!oyun || !sesli) return;
    const m = MEKANLAR.find((a) => a.id === mekan);
    if (m) void soyle(m.ses);
    return sus;
  }, [oyun, sesli, mekan]);
  useEffect(() => {
    if (oyun && etki === "m-babylon") sus();
  }, [oyun, etki]);
  const sesIceride = oyun ? iceride : sahne > 3;
  const parti = oyun && etki === "m-babylon" ? "sahne" : (oyun ? mekan === "m-babylon" : sahne === 2) ? "uzak" : "";
  useEffect(() => {
    if (sesli) ortam({ iceride: sesIceride, parti });
  }, [sesli, sesIceride, parti]);

  const basla = () => {
    sunum.dur();
    sus();
    // oyuna bilerek girilir: ses, ziyaretçi kapatmadıysa açık başlar
    if (!sesKapali.current) sunum.sesAyarla(true);
    setOyun(true);
  };
  const sesCevir = () => {
    sesKapali.current = sesli;
    sunum.sesAyarla(!sesli);
  };
  const sesDugmesi = (
    <button type="button" className="ses-dugme" aria-pressed={sesli} aria-label={sesli ? "Sesi kapat" : "Sesi aç"} onClick={sesCevir}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor" />
        {sesli ? <path d="M15.5 9a4 4 0 010 6M18 6.5a8 8 0 010 11" /> : <path d="M16 9.5l5 5M21 9.5l-5 5" />}
      </svg>
    </button>
  );

  return (
    <section
      ref={kok}
      className="ada"
      aria-labelledby="giris-heading"
      data-sahne={sahne}
      data-hazir={hazir || undefined}
      data-duz={duz || undefined}
      data-acilir={acilir || undefined}
      data-zorla={zorla || undefined}
      data-oyun={oyun || undefined}
      data-panel={(oyun && panel) || undefined}
      data-iceride={(oyun && iceride) || undefined}
    >
      <div ref={yol} className="ada-yol">
        <div
          className="ada-sahne"
          onPointerMove={(e) => {
            // açık hizmet parmakla ya da basılı fareyle döner
            if (oyun && panel && e.buttons && e.target === tuval.current) return ada.current?.cevirHizmet(e.movementX * 0.012);
            if (e.pointerType === "mouse") ada.current?.cevir((0.5 - e.clientX / window.innerWidth) * 0.7);
          }}
          onPointerDown={(e) => {
            sunumdu.current = sunum.oynuyor;
            if (!oyun || e.pointerType === "mouse" || e.target !== tuval.current) return;
            dokunma.current = e.timeStamp;
            ada.current?.tikla(e.clientX, e.clientY);
          }}
          onClick={(e) => {
            const dugme = (e.target as HTMLElement).closest("a,button");
            if (dugme) efekt("dugme");
            // fareyle basılan düğmede odak kalmasın, Enter sıradakine bassın
            if (dugme instanceof HTMLButtonElement && e.detail > 0) dugme.blur();
            if (dugme || (e.target as HTMLElement).closest(".ada-kart,.oyun-panel,.oyun-cubuk,.sunum")) return;
            if (oyun) {
              // parmak basar basmaz yürüdü, ardından gelen tıklama sayılmaz
              if (e.timeStamp - dokunma.current > 800) ada.current?.tikla(e.clientX, e.clientY);
            } else if (sunumdu.current) return; // kendi oynuyordu, dokunuş durdurdu
            else if (hazir && matchMedia(DOKUNMALI).matches) basla();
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
              <span className="hero-line hero-l1">Reklam, içerik</span>
              <span className="hero-line hero-l2">ve yazılım</span>
              <span className="hero-line hero-l3 text-accent">tek ekipte.</span>
            </h1>
            <p className="ada-soz">{HIZMETLER.length} hizmet, Bomontiada&apos;daki ofisimizde. İzleyin ya da karakterinizle kendiniz gezin.</p>
            <div className="ada-dugmeler">
              <Button variant="primary" size="sm" href="/iletisim">
                Ücretsiz görüşme al
              </Button>
              <Button variant="secondary" size="sm" className="ada-oyna" onClick={basla} disabled={!hazir}>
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
              {oyun && burada ? (
                <div>
                  <strong>{burada.ad}</strong>
                  <span>{burada.metin}</span>
                </div>
              ) : oyun && onunde ? (
                <div>
                  <strong>
                    <HizmetSimgeleri id={onunde.id} b={26} />
                    {onunde.ad}
                  </strong>
                  <span>{onunde.kanca}</span>
                </div>
              ) : oyun ? (
                <div>
                  <strong>{iceride ? "Ofis 12" : "Ofis 12'ye gel"}</strong>
                  <span>
                    {iceride ? (
                      <>
                        {HIZMETLER.length} hizmetin {gorulen ? `${gorulen} tanesini açtın.` : "hepsi burada."}{" "}
                        <span className="ada-fare">Birinin önüne git, Enter&apos;a bas.</span>
                        <span className="ada-dok">Birine dokun, önüne gidince aç.</span>
                      </>
                    ) : (
                      <>
                        Bütün hizmetler içeride, yolda mekânlara uğra.{" "}
                        <span className="ada-fare">Ok tuşlarıyla yürü ya da tıkla.</span>
                        <span className="ada-dok">Nereye dokunursan oraya yürür.</span>
                      </>
                    )}
                  </span>
                  <MaskotSec className="mt-3" />
                </div>
              ) : (
                <div className="ada-duraklar">
                  {SUNUM.map((d, i) => (
                    <div key={d.ad} className="ada-durak" data-acik={sahne === i + 1 || undefined}>
                      <strong>{d.ad}</strong>
                      <span>{d.metin}</span>
                    </div>
                  ))}
                </div>
              )}
              {!oyun && sonSahne && (
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button variant="primary" size="sm" href="/iletisim">
                    Ofiste görüşelim
                  </Button>
                </div>
              )}
            </div>
          </div>
          {hazir && !oyun && (
            <div className="sunum" role="group" aria-label="Sunum">
              <div className="sunum-yer" aria-hidden="true">
                {[0, ...SUNUM.map((_, i) => i + 1)].map((i) => (
                  <i key={i} data-dolu={sahne >= i || undefined} />
                ))}
              </div>
              <div className="sunum-sira">
                <button type="button" className="sunum-oynat" onClick={() => (sunum.oynuyor ? (sunum.dur(), sus()) : sunum.ac(true))}>
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
                    {sunum.oynuyor ? <path d="M4 3h3.4v12H4zM10.6 3H14v12h-3.4z" /> : <path d="M4.5 2.6v12.8L15 9z" />}
                  </svg>
                  {sunum.oynuyor ? "Durdur" : "Sesli izle"}
                </button>
                {(sahne > 0 || sunum.oynuyor || sesli) && sesDugmesi}
                {!sonSahne && (
                  <button type="button" className="sunum-devam" onClick={sunum.devam}>
                    Devam
                  </button>
                )}
              </div>
            </div>
          )}
          {oyun && (
            <>
              <div className="oyun-ses">{sesDugmesi}</div>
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
                  {e.hizmet && <HizmetSimgeleri id={e.id} b={22} />}
                  {e.ad}
                </button>
              ))}
              <button type="button" className="oyun-esc" onClick={() => kapatRef.current()} aria-label={panel ? "Paneli kapat" : "Siteye dön"}>
                <span className="ada-fare">Esc</span>
                <svg className="ada-dok" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <path d="M4 4l12 12M16 4L4 16" />
                </svg>
              </button>
              {!panel && (
                <div className="oyun-dugmeler">
                  {iceride ? (
                    <>
                      <button type="button" className="oyun-git" onClick={() => (onunde ? ac(onunde.id) : yuru(yeni.id))}>
                        {onunde ? (SAYFALAR.some((s) => s.panel === onunde.id) ? "Sayfayı aç" : "Hizmeti aç") : `Şuna git: ${yeni.ad}`}
                      </button>
                      {onunde && (
                        <button type="button" className="oyun-git2" onClick={() => yuru(yeni.id)}>
                          Sıradaki: {yeni.ad}
                        </button>
                      )}
                    </>
                  ) : (
                    <>
                      <button type="button" className="oyun-git" onClick={() => (burada ? ada.current?.yap(burada.id) : yuru("ofis"))}>
                        {!burada ? "Ofise gir" : etki === burada.id || (burada.id === "m-giris" && isikli) ? burada.birak : burada.yap}
                      </button>
                      {(digerMekan || burada) && (
                        <button type="button" className="oyun-git2" onClick={() => ada.current?.git(digerMekan?.id ?? "ofis")}>
                          {digerMekan ? `Sıradaki: ${digerMekan.ad}` : "Ofise gir"}
                        </button>
                      )}
                    </>
                  )}
                </div>
              )}
              {iceride && (
                <nav className="oyun-cubuk" aria-label="Adadaki sayfalar">
                  {[{ ad: "Hizmetler", panel: "hizmetler" as PanelAdi }, ...SAYFALAR].map((d) => (
                    <button key={d.panel} type="button" data-acik={panel === d.panel || undefined} onClick={() => gec(d.panel)}>
                      {d.ad}
                    </button>
                  ))}
                </nav>
              )}
              {panel && <OyunPaneli key={panel} ad={panel} siradaki={yeni} kapat={panelKapat} yuru={yuru} gec={gec} bak={bak} hoplat={hoplat} />}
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
