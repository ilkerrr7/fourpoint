"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Baloo_2 } from "next/font/google";
import { useCallback, useEffect, useRef, useState } from "react";
import { Badge, Button } from "@/components/ui";
import { hafifMi } from "@/lib/eski-tarayici";
import { efekt, ortam, soyle, sus } from "@/lib/ada-ses";
import { ISTASYONLAR, SERVICES, istasyonOgeleri, type StationId } from "@/lib/fpServices";
import { Ikon, type IkonAdi } from "./Ikon";
import { Simge } from "./Simge";
import { HIZMET_RENGI } from "../../../araclar/bomonti-ada/platform";
import { MaskotSec } from "./MaskotSec";
import { ZamanCizgisi } from "./ZamanCizgisi";
import { OyunMenu, type Bolum } from "./OyunMenu";
import { OyunDurum } from "./OyunDurum";
import { useSunum, type SunumSahnesi } from "./useSunum";
import "./ada.css";
import "./hero.css";
import { dokunmatikMi, tamEkranAc, tamEkranKapat } from "@/lib/tam-ekran";

// oyundaki tombul yazılar; sayfanın geri kalanı Poppins. Fredoka olmaz: içinde ğ, ş, Ğ, İ, Ş yok
const tombul = Baloo_2({ subsets: ["latin", "latin-ext"], weight: ["700", "800"], variable: "--font-tombul", display: "swap", preload: false });

const Karsilama = dynamic(() => import("./Karsilama").then((m) => m.Karsilama), { ssr: false });
const ServiceFlowHUD = dynamic(() => import("./ServiceFlowHUD").then((m) => m.ServiceFlowHUD), { ssr: false });

type Durum = { aksam: number; oyun: boolean; durak: string; iceride: boolean; sahne: number; etki: string; isikli: boolean; cikti: boolean; suruyor: boolean; yakin: string };
type Ada = {
  ilerle: (p: number) => void;
  oyna: (acik: boolean) => void;
  git: (ad: string) => void;
  tikla: (x: number, y: number) => string;
  panel: (acik: boolean, genis?: boolean) => void;
  basta: (acik: boolean) => void;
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
const SUNUM: (SunumSahnesi & { simge: IkonAdi[]; ist?: StationId })[] = [
  { ses: "avlu", ad: "Bomontiada'ya hoş geldiniz", metin: "Ofisimiz, tarihi Bomonti Bira Fabrikası'nın içinde. Avludan birlikte geçelim.", simge: ["konum", "ayak"] },
  { ses: "sahne", ad: "Karşımız Babylon", metin: "Konserin yerini bilen buraya gelir. İşletmenizin yeri de bilinsin diye çalışıyoruz.", simge: ["nota", "konum"] },
  { ses: "kapi-soz", ad: "Plaza Cubes, ofis 12", metin: "Basamakları çıkınca kapıdayız. Bütün hizmetlerimiz içeride.", simge: ["kapi"] },
  { ses: "instagram", ad: "Instagram ve Facebook", metin: "Sizi henüz tanımayan ama ihtiyacı olan kişiye ulaşırız.", simge: [], ist: "meta" },
  { ses: "google", ad: "Google", metin: "Sizi o an arayanın karşısına siz çıkarsınız.", simge: [], ist: "google" },
  { ses: "icerik", ad: "İçerik, site ve otomasyon", metin: "Gelen kişinin göreceği videoyu, sayfayı ve mesajına gelecek cevabı hazırlarız.", simge: [], ist: "studio_ai" },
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

/** Oyundayken sayfa bu kadar kayınca sunuma geçilir (piksel) */
const KAYDI = 40;

const YONLER: Record<string, [number, number]> = {
  ArrowUp: [0, 1], KeyW: [0, 1], ArrowDown: [0, -1], KeyS: [0, -1],
  ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0],
};

/**
 * Sitenin girişi: Bomonti adası. Site açılınca oyun zaten başlamıştır
 * (`basta`: başlık ve üst menü durur, ilk dokunuşta ekran oyuna kalır).
 * Karakter yön tuşlarıyla, tıklanan yere ya da sembole yürür. Sayfayı
 * kaydırmak sunuma geçirir: karakter avludan 12 numaralı ofise sabit hikâyeyi
 * yürür, "Sesli izle" onu seslendirmeyle kendi oynatır (useSunum). Sunumda
 * sahneye dokunmak ya da "Oyuna gir" kalınan yerden oyunu sürdürür; sayfanın
 * başına dönmek de oyuna döndürür. Avluda mekânlarda bir şeyler içilir (MEKANLAR),
 * sevilen kedi peşe takılır, aşağıdaki yola sürülen scooter siteyi sıradaki
 * bölüme geçirir. Hizmetler ofisteki dört istasyondadır: halkasına gelince
 * kamera yaklaşır, akan ikonlu panel açılır (ServiceFlowHUD); ofise ilk
 * girişte bütün hizmetler madde madde karşılar (Karsilama).
 * Enter, ekranda işaretli düğmeye basar. Esc paneli kapatır, panel kapalıysa
 * başlığa döndürür. Zayıf cihazda, azaltılmış harekette ya da 3B açılmazsa bölüm kısalır
 * ve adanın resmi kalır (ada.css, "duran hâl").
 */
export function BomontiAda() {
  const yol = useRef<HTMLDivElement>(null);
  const kok = useRef<HTMLElement>(null);
  const tuval = useRef<HTMLCanvasElement>(null);
  const ada = useRef<Ada | null>(null);
  const [hazir, setHazir] = useState(false);
  const [duz, setDuz] = useState(false);
  const [acilir, setAcilir] = useState(false);
  const [zorla, setZorla] = useState(false);
  const [oyun, setOyun] = useState(false);
  const [basta, setBasta] = useState(false);
  const [karsila, setKarsila] = useState(false);
  const karsilandi = useRef(false);
  const [detay, setDetay] = useState(false);
  const [menu, setMenu] = useState(false);
  /** İlk kez bir yere yürüyünce "dokunun" ipucu kalkar */
  const [yurudu, setYurudu] = useState(false);
  const [ilk, setIlk] = useState<string>();
  /** Sayfa başına dönünce oyun sürer; sunum oynarken sürmez */
  const basaRef = useRef<() => void>(() => {});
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
  const sesKapali = useRef(false);
  const sunum = useSunum({ yol, sahneler, sahne, hazir, oyun, liste: SUNUM });
  const sonSahne = sahne === SUNUM.length;
  const etiketler = useRef<Record<string, HTMLElement | null>>({});
  const acilan = SERVICES.filter((s) => gorulen.includes(s.id)).length;
  const burada = MEKANLAR.find((m) => m.id === mekan);
  const geciyor = useRef(false);
  const kapatRef = useRef<() => void>(() => {});
  const baslaRef = useRef<() => void>(() => {});
  const asagiRef = useRef<() => void>(() => {});
  const panelRef = useRef(false);
  const menuRef = useRef(false);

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
    let indi = false;
    const olc = () => {
      if (window.scrollY > KAYDI) indi = true;
      else if (indi && window.scrollY < 4) { indi = false; basaRef.current(); }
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
        if (window.scrollY < 10) { setBasta(true); setOyun(true); }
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
    panelRef.current = panel !== null || karsila;
    ada.current?.panel(panelRef.current, detay || karsila);
    // popup açıkken sayfa durur; kapalıyken bilgisayarda kaydırmak sunuma geçirir
    // telefonda oyun da uygulama gibidir: parmak sayfayı değil oyunu oynatır, çıkış çarpıdan
    document.documentElement.style.overflow = oyun && (panelRef.current || (!basta && dokunmatikMi())) ? "hidden" : "";
    return () => { document.documentElement.style.overflow = ""; };
  }, [panel, karsila, detay, oyun, basta]);
  useEffect(() => { menuRef.current = menu; }, [menu]);
  useEffect(() => {
    ada.current?.basta(basta);
  }, [basta]);
  // ofise ilk giriş: karşılama. Zaman çizgisinden bir istasyona gelindiyse o açık kalır
  useEffect(() => {
    if (!oyun || !iceride || karsilandi.current || panelRef.current) return;
    karsilandi.current = true;
    const z = window.setTimeout(() => { if (!panelRef.current) setKarsila(true); }, 500);
    return () => clearTimeout(z);
  }, [oyun, iceride]);

  const panelKapat = useCallback(() => {
    ada.current?.git("");
    setPanel(null);
    setIlk(undefined);
    setKarsila(false);
  }, []);
  /** Alt çubuk: istasyon hemen açılır, karakter arkada oraya yürür */
  const gec = useCallback((ad: StationId, hizmet?: string) => {
    karsilandi.current = true;
    setYurudu(true);
    setKarsila(false);
    setIlk(hizmet);
    setPanel(ad);
    ada.current?.git(ad);
  }, []);
  const gor = useCallback((id: string) => setGorulen((l) => (l.includes(id) ? l : [...l, id])), []);
  const bak = useCallback((id: string) => ada.current?.bak(id), []);
  const cik = useCallback(() => {
    setMenu(false);
    setPanel(null);
    setIlk(undefined);
    setKarsila(false);
    setBasta(false);
    setMekan("");
    setOyun(false);
  }, []);
  useEffect(() => {
    kapatRef.current = () => {
      if (menuRef.current) return setMenu(false);
      if (panelRef.current) return panelKapat();
      setBasta(true);
      ada.current?.git("avlu");
    };
  }, [panelKapat]);

  // Scooter aşağıdan çıktı: sayfa arkada sıradaki bölüme gider, sahne perde gibi yukarı çekilir
  useEffect(() => {
    asagiRef.current = () => {
      const s = kok.current?.querySelector<HTMLElement>(".ada-sahne");
      const hedef = document.getElementById(inis.current) ?? document.getElementById("hizmetler");
      if (geciyor.current || !s || !hedef) return;
      geciyor.current = true;
      const kart = inis.current.startsWith("hizmet-");
      inis.current = "hizmetler";
      const in1 = () => window.scrollTo({ top: hedef.getBoundingClientRect().top + window.scrollY - (kart ? 120 : 0), behavior: "instant" });
      // tam ekrandan çıkınca bölümlerin boyu değişir, sahne kalkmadan yeniden hizalanır
      if (document.fullscreenElement) {
        window.addEventListener("resize", in1);
        window.setTimeout(() => window.removeEventListener("resize", in1), 850);
        void tamEkranKapat();
      }
      in1();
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

  // Tuşlar karakteri yürütür, sayfayı kaydırmak sunuma geçirir
  useEffect(() => {
    if (!oyun) return;
    const basili = new Set<string>();
    const y0 = window.scrollY;
    const kaydi = () => {
      if (!geciyor.current && !panelRef.current && document.documentElement.style.overflow !== "hidden" && Math.abs(window.scrollY - y0) > KAYDI) cik();
    };
    window.addEventListener("scroll", kaydi, { passive: true });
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
      if (e.target instanceof HTMLElement && e.target.closest("input,textarea,select,#site-header,#cookie-banner")) return;
      if (e.code === "Escape") return kapatRef.current();
      if (e.key === "Enter" || e.code === "Space" || (YONLER[e.code] && !e.metaKey && !e.ctrlKey)) baslaRef.current();
      if (e.key === "Enter" && !e.repeat && !(e.target instanceof HTMLElement && e.target.closest("a,button,input,select,textarea"))) {
        // odak bir düğmede değilse ekranda işaretli düğmeye basar
        const d = panelRef.current
          ? kok.current?.querySelector<HTMLElement>(".detay-ileri") ?? kok.current?.querySelector<HTMLElement>(".hud-cta") ?? kok.current?.querySelector<HTMLElement>(".hud-oge[data-sirada]")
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
      setYurudu(true);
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
      window.removeEventListener("scroll", kaydi);
      ada.current?.oyna(false);
      window.removeEventListener("keydown", bas);
      window.removeEventListener("keyup", birak);
      window.removeEventListener("blur", birakHepsi);
    };
  }, [oyun, cik]);
  // ekran oyunun: üst menü ve çerez kutusu çekilir, başlığa dönünce gelir
  useEffect(() => {
    document.documentElement.toggleAttribute("data-oyunda", oyun && !basta);
    if (!oyun || basta) void tamEkranKapat();
    return () => document.documentElement.removeAttribute("data-oyunda");
  }, [oyun, basta]);

  // Sunumda Enter: "Devam", sonda "Ofiste görüşelim"
  useEffect(() => {
    if (oyun || !hazir) return;
    const bas = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || e.repeat || (e.target instanceof HTMLElement && e.target.closest("a,button,input,select,textarea,[role=dialog]"))) return;
      const kutu = yol.current?.getBoundingClientRect();
      if (!kutu || kutu.bottom < window.innerHeight * 0.9) return;
      const d = kok.current?.querySelector<HTMLElement>(".sunum-devam, .ada-kart > div > a");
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
    if (d === "kapat") { setPanel(null); setIlk(undefined); setKarsila(false); }
    else if (d === "sonraki") window.dispatchEvent(new Event("hud-sonraki"));
    else if (d && istasyonMu(d)) { setIlk(undefined); setKarsila(false); setPanel(d); }
  };
  const yer = iceride ? (panel ?? (istasyonMu(yakin) ? yakin : "meta")) : (panel ?? "avlu");
  const sirada = ISTASYONLAR.find((i) => !istasyonOgeleri(i.id).every((id) => gorulen.includes(id)));
  /** Zaman çizgisinden siteye: hizmetlerde, bulunulan istasyonun son açılan kartına iner */
  const bolum = (ad: Bolum) => {
    const l = yer === "avlu" || yer === "quick_action" ? [] : istasyonOgeleri(yer);
    const id = [...gorulen].reverse().find((g) => l.includes(g)) ?? l[0];
    setMenu(false);
    inis.current = ad === "hizmetler" && id ? `hizmet-${id}` : ad;
    asagiRef.current();
  };
  /** İlk dokunuş ya da tuş: başlık çekilir, ses açılır. Sunumdaysa oyun kalınan yerden başlar */
  const basla = () => {
    if (oyun && !basta) return;
    tamEkranAc();
    void import("./ServiceFlowHUD"); // ilk panel de beklemesin
    void import("./Karsilama");
    sunum.dur();
    sus();
    // oyuna bilerek girilir: ses, ziyaretçi kapatmadıysa açık başlar
    if (!sesKapali.current) sunum.sesAyarla(true);
    setBasta(false);
    ada.current?.basta(false);
    ada.current?.oyna(true);
    setOyun(true);
  };
  useEffect(() => {
    baslaRef.current = basla;
    basaRef.current = () => {
      if (sunum.oynuyor || geciyor.current || !ada.current) return;
      ada.current.basta(true);
      setBasta(true);
      setOyun(true);
    };
  });
  const sunumaGec = () => {
    cik();
    sunum.ac(true);
  };
  const hizmetAc = (id: string) => {
    const s = SERVICES.find((a) => a.id === id);
    if (!s) return;
    basla();
    gec(s.station, id);
  };
  const sesCevir = () => {
    sesKapali.current = sesli;
    sunum.sesAyarla(!sesli);
  };
  /** Altta duran tek büyük düğme: her zaman sıradaki adım */
  const is = burada && !iceride
    ? { ad: burada.ad, metin: "", simge: burada.simge }
    : !iceride
      ? { ad: "", metin: "Ofise gir", simge: "kapi" as IkonAdi }
      : sirada
        ? { ad: "Sıradaki", metin: sirada.title, simge: null }
        : { ad: "Hepsini gördünüz", metin: "Görüşelim", simge: "mesaj" as IkonAdi };
  const isYap = () => {
    setYurudu(true);
    if (burada && !iceride) ada.current?.yap(burada.id);
    else if (!iceride) ada.current?.git("ofis");
    else if (sirada) gec(sirada.id);
    else bolum("gorusme");
  };
  const isAdi = !burada ? "Ofise gir" : etki === burada.id || (burada.id === "m-giris" && isikli) ? burada.tekrar : burada.yap;
  const tuslar = (
    <div className="ada-tuslar" role="img" aria-label="Ok tuşlarıyla yürüyün ya da gitmek istediğiniz yere dokunun, boşlukla zıplayın">
      <span className="ada-fare"><kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd></span>
      <Ikon ad="dokun" b={22} />
    </div>
  );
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
      data-panel={(oyun && (panel || karsila)) || undefined}
      data-detay={(oyun && (detay || karsila)) || undefined}
      data-basta={(oyun && basta) || undefined}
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
          onPointerDown={() => {
            surukle.current = 0;
          }}
          onClick={(e) => {
            const dugme = (e.target as HTMLElement).closest("a,button");
            if (dugme) efekt("dugme");
            // fareyle basılan düğmede odak kalmasın, Enter sıradakine bassın
            if (dugme instanceof HTMLButtonElement && e.detail > 0) dugme.blur();
            if (dugme || (e.target as HTMLElement).closest(".hud,.cizgi,.oyun-durum,.oyun-ust,.sunum,.detay,.ada-baslik,.ada-kart")) {
              if (dugme && basta && !dugme.closest(".ada-baslik,.ada-gec")) basla();
              return;
            }
            if (!hazir || surukle.current > 8) return;
            if (menu) return setMenu(false);
            if (oyun && !basta) setYurudu(true);
            // nerede olursa olsun sahneye dokunmak oyuna sokar ve oraya yürütür
            basla();
            bas(e.clientX, e.clientY);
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
            <p className="ada-soz">{SERVICES.length} hizmet, Bomontiada&apos;daki ofisimizde. Nereye dokunursanız oraya yürür, kaydırınca hikâyeyi anlatır.</p>
            <div className="ada-dugmeler">
              <Button variant="primary" size="sm" href="/iletisim">
                Ücretsiz görüşme al
              </Button>
              <Button variant="secondary" size="sm" className="ada-oyna" onClick={sunumaGec} disabled={!hazir}>
                Sesli izle
              </Button>
              <Button variant="secondary" size="sm" className="ada-ac" onClick={() => setZorla(true)}>
                3D adayı aç
              </Button>
            </div>
            {hazir && tuslar}
            {hazir && <MaskotSec className="ada-maskot" />}
          </div>
          {!oyun && <div className="ada-yazi">
            <div className="ada-kart" aria-live="polite">
                <div className="ada-duraklar">
                  {SUNUM.map((d, i) => (
                    <div key={d.ad} className="ada-durak" data-acik={sahne === i + 1 || undefined}>
                      {!d.ist && <span className="ada-simgeler" aria-hidden="true">{d.simge.map((a) => <i key={a}><Ikon ad={a} b={22} /></i>)}</span>}
                      <strong>{d.ad}</strong>
                      <span className={d.ist ? undefined : "sr-only"}>{d.metin}</span>
                      {d.ist && (
                        <ul className="ada-hizmetler">
                          {SERVICES.filter((s) => s.station === d.ist).map((s) => (
                            <li key={s.id}>
                              <button type="button" onClick={() => hizmetAc(s.id)}>
                                <Simge ad={HIZMET_RENGI[s.id].simge[0]} b={30} renk={HIZMET_RENGI[s.id].renk} />{s.label}
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              {sonSahne && (
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button variant="primary" size="sm" href="/iletisim">
                    Ofiste görüşelim
                  </Button>
                </div>
              )}
            </div>
          </div>}
          {hazir && !oyun && (
            <div className="sunum" role="group" aria-label="Sunum">
              <button type="button" className="sunum-oyun" onClick={basla}><Ikon ad="oyun" b={22} />Oyuna gir</button>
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
              {!basta && !panel && !karsila && <OyunDurum acilan={acilan} toplam={SERVICES.length} liste={() => { setMenu(false); setKarsila(true); }} />}
              <div className="oyun-ust">
                {sesDugmesi}
                <button type="button" className="oyun-esc" aria-label={menu ? "Menüyü kapat" : "Menü"} aria-expanded={menu} aria-controls="oyun-menu" onClick={() => setMenu(!menu)}>
                  <Ikon ad={menu ? "kapat" : "menu"} b={22} />
                </button>
                {menu && (
                  <OyunMenu
                    iceride={iceride}
                    bolum={bolum}
                    avlu={() => { setMenu(false); panelKapat(); ada.current?.git("avlu"); }}
                    cik={() => { setMenu(false); panelKapat(); setBasta(true); ada.current?.git("avlu"); }}
                  />
                )}
              </div>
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
              {!basta && !panel && !karsila && !suruyor && (
                <div className="oyun-dugmeler">
                  {!yurudu && (
                    <p className="oyun-ipucu">
                      <span className="ada-dok"><Ikon ad="dokun" b={20} />Yere dokunun, yürüsün</span>
                      <span className="ada-fare"><kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd>ya da yere tıklayın</span>
                    </p>
                  )}
                  <button type="button" className="oyun-git" onClick={isYap}>
                    {is.simge ? <Ikon ad={is.simge} b={24} /> : sirada && <Simge ad={sirada.simge[0]} b={36} renk="#FFFFFF" />}
                    <span>{is.ad && <small>{is.ad}</small>}{is.metin || isAdi}</span>
                    <Ikon ad="ileri" b={20} />
                  </button>
                </div>
              )}
              {!basta && <ZamanCizgisi yer={panel ?? (iceride && istasyonMu(yakin) ? yakin : null)} gorulen={gorulen} sirada={sirada?.id} git={(ad) => { setMenu(false); gec(ad); }} />}
              {karsila && !panel && <Karsilama gorulen={gorulen} ac={hizmetAc} kapat={panelKapat} />}
              {panel && <ServiceFlowHUD key={panel} istasyon={panel} ilk={ilk} sesli={sesli} detayda={setDetay} gecIst={gec} gorulen={gorulen} gor={gor} bak={bak} kapat={panelKapat} />}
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
