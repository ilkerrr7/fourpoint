"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Fredoka } from "next/font/google";
import { useCallback, useEffect, useRef, useState } from "react";
import { Badge, Button } from "@/components/ui";
import { hafifMi } from "@/lib/eski-tarayici";
import { efekt, ortam, soyle, sus } from "@/lib/ada-ses";
import { ISTASYONLAR, SERVICES, istasyonOgeleri, type StationId } from "@/lib/fpServices";
import { Ikon, type IkonAdi } from "./Ikon";
import { MaskotSec } from "./MaskotSec";
import { ZamanCizgisi, type Bolum } from "./ZamanCizgisi";
import { useSunum, type SunumSahnesi } from "./useSunum";
import "./ada.css";
import "./hero.css";

// oyundaki tombul yazılar; sayfanın geri kalanı Poppins
const tombul = Fredoka({ subsets: ["latin", "latin-ext"], weight: ["600", "700"], variable: "--font-tombul", display: "swap", preload: false });

const ServiceFlowHUD = dynamic(() => import("./ServiceFlowHUD").then((m) => m.ServiceFlowHUD), { ssr: false });

type Durum = { aksam: number; oyun: boolean; durak: string; iceride: boolean; sahne: number; etki: string; isikli: boolean; cikti: boolean; suruyor: boolean; yakin: string };
type Ada = {
  ilerle: (p: number) => void;
  oyna: (acik: boolean) => void;
  git: (ad: string) => void;
  tikla: (x: number, y: number) => string;
  panel: (acik: boolean) => void;
  bak: (id: string) => void;
  cevirHizmet: (a: number) => void;
  hoplat: () => void;
  uzerinde: (x: number, y: number) => void;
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

/** Sunumun sahneleri, kaydırma sırasıyla. Ekranda ad ve semboller durur; cümleyi seslendirme (src/lib/ada-ses.ts) ve ekran okuyucu okur. */
const SUNUM: (SunumSahnesi & { simge: IkonAdi[] })[] = [
  { ses: "avlu", ad: "Bomontiada'ya hoş geldiniz", metin: "Ofisimiz, tarihi Bomonti Bira Fabrikası'nın içinde. Avludan birlikte geçelim.", simge: ["konum", "ayak"] },
  { ses: "sahne", ad: "Karşımız Babylon", metin: "Konserin yerini bilen buraya gelir. İşletmenizin yeri de bilinsin diye çalışıyoruz.", simge: ["nota", "konum"] },
  { ses: "kapi-soz", ad: "Plaza Cubes, ofis 12", metin: "Basamakları çıkınca kapıdayız. Bütün hizmetlerimiz içeride.", simge: ["kapi"] },
  { ses: "instagram", ad: "Instagram ve Facebook", metin: "Sizi henüz tanımayan ama ihtiyacı olan kişiye ulaşırız.", simge: ["hedef", "takvim", "grafik"] },
  { ses: "google", ad: "Google", metin: "Sizi o an arayanın karşısına siz çıkarsınız.", simge: ["ara", "konum", "oynat"] },
  { ses: "icerik", ad: "İçerik, site ve otomasyon", metin: "Gelen kişinin göreceği videoyu, sayfayı ve mesajına gelecek cevabı hazırlarız.", simge: ["klaket", "sayfa", "asistan"] },
  { ses: "masa", ad: "Masada yeriniz hazır", metin: "Reklam hesabı sizin adınıza kalır, bütçeye siz karar verirsiniz, işin hepsini tek ekip yürütür.", simge: ["koltuk", "mesaj"] },
];

/**
 * Avludaki mekânlar: önünde durunca düğme mekânda bir şey yapar (ada.ts, MEKAN
 * ve yap). Başladıktan sonra düğme bir yudum daha ya da alkıştır; kaldırmaz,
 * kalkmak isteyen yürür.
 */
const MEKANLAR: { id: string; ses: string; ad: string; simge: IkonAdi; yap: string; tekrar: string }[] = [
  { id: "m-giris", ses: "giris", ad: "Bomontiada", simge: "ampul", yap: "Işığı yak", tekrar: "Gündüz olsun" },
  { id: "m-populist", ses: "populist", ad: "The Populist", simge: "bardak", yap: "İçecek al", tekrar: "Yudumla" },
  { id: "m-babylon", ses: "babylon", ad: "Babylon", simge: "nota", yap: "Sahneye çık", tekrar: "Alkış" },
  { id: "m-kilimanjaro", ses: "kilimanjaro", ad: "Kilimanjaro", simge: "tabak", yap: "Sipariş ver", tekrar: "Yudumla" },
];

/** Avlunun sembolleri, nesnelerin üstünde durur. Ofiste etiket yoktur, yerde dört halka vardır. */
const ETIKETLER: { ad: string; id: string; simge: IkonAdi; ana?: boolean; kisa?: string }[] = [
  { ad: "Ofise gir", kisa: "Ofis", id: "ofis", simge: "kapi", ana: true },
  { ad: "Scooter'a bin", kisa: "Bin", id: "bin", simge: "teker" },
  { ad: "Scooter'dan in", kisa: "İn", id: "in", simge: "ayak" },
  { ad: "Aşağıdaki yol: sitenin devamı", kisa: "Hizmetler", id: "asagi", simge: "asagi", ana: true },
  { ad: "Otur", id: "otur", simge: "koltuk" },
  { ad: "Kediyi sev", kisa: "Sev", id: "kedi", simge: "pati" },
  ...MEKANLAR.map((m) => ({ ad: m.ad, id: m.id, simge: m.simge })),
];
const istasyonMu = (ad: string): ad is StationId => ISTASYONLAR.some((i) => i.id === ad);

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
 * yere ya da sembole yürür. Avluda mekânlarda bir şeyler içilir (MEKANLAR),
 * sevilen kedi peşe takılır, aşağıdaki yola sürülen scooter siteyi sıradaki
 * bölüme geçirir. Hizmetler ofisteki dört istasyondadır: halkasına gelince
 * kamera yaklaşır, akan ikonlu panel açılır (ServiceFlowHUD).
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
  const [panel, setPanel] = useState<StationId | null>(null);
  const [gorulen, setGorulen] = useState<string[]>([]);
  const [iceride, setIceride] = useState(false);
  const [sahne, setSahne] = useState(0);
  const [mekan, setMekan] = useState("");
  const [etki, setEtki] = useState("");
  const [isikli, setIsikli] = useState(false);
  const [suruyor, setSuruyor] = useState(false);
  const [yakin, setYakin] = useState("");
  /** Sahneden çıkınca sayfanın ineceği yer */
  const inis = useRef("hizmetler");
  const surukle = useRef(0);
  const [sahneler, setSahneler] = useState<number[]>([]);
  const sunumdu = useRef(false);
  const sesKapali = useRef(false);
  const sunum = useSunum({ yol, sahneler, sahne, hazir, oyun, liste: SUNUM });
  const sonSahne = sahne === SUNUM.length;
  const etiketler = useRef<Record<string, HTMLElement | null>>({});
  const acilan = SERVICES.filter((s) => gorulen.includes(s.id)).length;
  const burada = MEKANLAR.find((m) => m.id === mekan);
  const geciyor = useRef(false);
  const kapatRef = useRef<() => void>(() => {});
  const asagiRef = useRef<() => void>(() => {});
  const panelRef = useRef<StationId | null>(null);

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
          setSuruyor(d.suruyor);
          setYakin(d.yakin);
          if (d.cikti) asagiRef.current();
          if (d.durak === sonDurak) return;
          sonDurak = d.durak;
          setMekan(d.durak.startsWith("m-") ? d.durak : "");
          // halkaya gelince istasyon kendiliğinden açılır
          if (istasyonMu(d.durak)) setPanel(d.durak);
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
  /** Alt çubuk: istasyon hemen açılır, karakter arkada oraya yürür */
  const gec = useCallback((ad: StationId) => {
    setPanel(ad);
    ada.current?.git(ad);
  }, []);
  const gor = useCallback((id: string) => setGorulen((l) => (l.includes(id) ? l : [...l, id])), []);
  const bak = useCallback((id: string) => ada.current?.bak(id), []);
  const cik = useCallback(() => {
    setPanel(null);
    setMekan("");
    setOyun(false);
  }, []);
  useEffect(() => {
    kapatRef.current = () => (panelRef.current ? panelKapat() : cik());
  }, [panelKapat, cik]);

  // Scooter aşağıdan çıktı: sayfa arkada sıradaki bölüme gider, sahne perde gibi yukarı çekilir
  useEffect(() => {
    asagiRef.current = () => {
      const s = kok.current?.querySelector<HTMLElement>(".ada-sahne");
      const hedef = document.getElementById(inis.current) ?? document.getElementById("hizmetler");
      if (geciyor.current || !s || !hedef) return;
      geciyor.current = true;
      const kart = inis.current.startsWith("hizmet-");
      inis.current = "hizmetler";
      window.scrollTo({ top: hedef.getBoundingClientRect().top + window.scrollY - (kart ? 120 : 0), behavior: "instant" });
      if (kart) {
        hedef.setAttribute("data-geldi", "");
        window.setTimeout(() => hedef.removeAttribute("data-geldi"), 3200);
      }
      s.setAttribute("data-kalkiyor", "");
      window.setTimeout(() => {
        cik();
        s.removeAttribute("data-kalkiyor");
        geciyor.current = false;
      }, 900);
    };
  }, [cik]);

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
          ? kok.current?.querySelector<HTMLElement>(".hud-cta") ?? kok.current?.querySelector<HTMLElement>(".hud-oge[data-sirada]")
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

  /** Sahnede basılan yer; istasyonsa paneli beklemeden açar */
  const bas = (x: number, y: number) => {
    const d = ada.current?.tikla(x, y);
    if (d === "kapat") setPanel(null);
    else if (d === "sonraki") window.dispatchEvent(new Event("hud-sonraki"));
    else if (d && istasyonMu(d)) setPanel(d);
  };
  const yer = iceride ? (panel ?? (istasyonMu(yakin) ? yakin : "meta")) : (panel ?? "avlu");
  const tamam = ISTASYONLAR.filter((i) => istasyonOgeleri(i.id).every((id) => gorulen.includes(id))).map((i) => i.id);
  /** Zaman çizgisinden siteye: hizmetlerde, bulunulan istasyonun son açılan kartına iner */
  const bolum = (ad: Bolum) => {
    const l = yer === "avlu" || yer === "quick_action" ? [] : istasyonOgeleri(yer);
    const id = [...gorulen].reverse().find((g) => l.includes(g)) ?? l[0];
    inis.current = ad === "hizmetler" && id ? `hizmet-${id}` : ad;
    asagiRef.current();
  };
  const basla = () => {
    void import("./ServiceFlowHUD"); // ilk panel de beklemesin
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
  const isAdi = !burada ? "Ofise gir" : etki === burada.id || (burada.id === "m-giris" && isikli) ? burada.tekrar : burada.yap;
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
      className={`ada ${tombul.variable}`}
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
            if (oyun && panel && e.buttons && e.target === tuval.current) {
              surukle.current += Math.abs(e.movementX) + Math.abs(e.movementY);
              return ada.current?.cevirHizmet(e.movementX * 0.012);
            }
            if (e.pointerType !== "mouse") return;
            ada.current?.cevir((0.5 - e.clientX / window.innerWidth) * 0.7);
            if (oyun && e.target === tuval.current) ada.current?.uzerinde(e.clientX, e.clientY);
          }}
          onPointerDown={(e) => {
            sunumdu.current = sunum.oynuyor;
            surukle.current = 0;
            if (!oyun || panel || e.pointerType === "mouse" || e.target !== tuval.current) return;
            dokunma.current = e.timeStamp;
            bas(e.clientX, e.clientY);
          }}
          onClick={(e) => {
            const dugme = (e.target as HTMLElement).closest("a,button");
            if (dugme) efekt("dugme");
            // fareyle basılan düğmede odak kalmasın, Enter sıradakine bassın
            if (dugme instanceof HTMLButtonElement && e.detail > 0) dugme.blur();
            if (dugme || (e.target as HTMLElement).closest(".ada-kart,.hud,.cizgi,.sunum")) return;
            if (oyun) {
              // parmak basar basmaz yürüdü, ardından gelen tıklama sayılmaz
              if (e.timeStamp - dokunma.current > 800 && surukle.current < 8) bas(e.clientX, e.clientY);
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
            <p className="ada-soz">{SERVICES.length} hizmet, Bomontiada&apos;daki ofisimizde. İzleyin ya da karakterinizle kendiniz gezin.</p>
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
              {oyun ? (
                burada ? (
                  <strong className="ada-yer"><Ikon ad={burada.simge} b={22} />{burada.ad}</strong>
                ) : iceride ? (
                  <strong className="ada-yer" role="img" aria-label={`${SERVICES.length} hizmetin ${acilan} tanesi açıldı`}>
                    <Ikon ad="yildiz" b={22} />{acilan}/{SERVICES.length}
                  </strong>
                ) : (
                  <>
                    <MaskotSec />
                    <div className="ada-tuslar" role="img" aria-label="Ok tuşlarıyla yürüyün ya da gitmek istediğiniz yere dokunun, boşlukla zıplayın">
                      <span className="ada-fare"><kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd></span>
                      <Ikon ad="dokun" b={22} />
                    </div>
                  </>
                )
              ) : (
                <div className="ada-duraklar">
                  {SUNUM.map((d, i) => (
                    <div key={d.ad} className="ada-durak" data-acik={sahne === i + 1 || undefined}>
                      <span className="ada-simgeler" aria-hidden="true">{d.simge.map((a) => <i key={a}><Ikon ad={a} b={22} /></i>)}</span>
                      <strong>{d.ad}</strong>
                      <span className="sr-only">{d.metin}</span>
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
                  data-ana={e.ana}
                  aria-label={e.ad}
                  onClick={() => (e.id === "asagi" ? asagiRef.current() : ada.current?.git(e.id))}
                >
                  <Ikon ad={e.simge} b={24} />
                  <b className="tombul" aria-hidden="true">{e.kisa ?? e.ad}</b>
                </button>
              ))}
              <b ref={(o) => { etiketler.current.balon = o; }} className="tombul oyun-balon" aria-hidden="true" />
              <button type="button" className="oyun-esc" onClick={() => kapatRef.current()} aria-label={panel ? "Paneli kapat" : "Siteye dön"}>
                <span className="ada-fare">Esc</span>
                <svg className="ada-dok" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <path d="M4 4l12 12M16 4L4 16" />
                </svg>
              </button>
              {!panel && !iceride && !suruyor && (
                <div className="oyun-dugmeler">
                  <button type="button" className="oyun-git" aria-label={isAdi} onClick={() => (burada ? ada.current?.yap(burada.id) : ada.current?.git("ofis"))}>
                    <Ikon ad={burada?.simge ?? "kapi"} b={32} />
                    <b className="tombul" aria-hidden="true">{isAdi}</b>
                  </button>
                </div>
              )}
              <ZamanCizgisi
                yer={yer}
                panel={panel}
                tamam={tamam}
                sirada={ISTASYONLAR.find((i) => !tamam.includes(i.id) && i.id !== yer)?.id}
                git={(ad) => {
                  if (ad !== "avlu") return gec(ad);
                  setPanel(null);
                  ada.current?.git("avlu");
                }}
                bolum={bolum}
              />
              {panel && <ServiceFlowHUD key={panel} istasyon={panel} gorulen={gorulen} gor={gor} bak={bak} kapat={panelKapat} />}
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
