import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { sesAc, sesBeklet, sesKapat, soyle, sus } from "@/lib/ada-ses";

export type SunumSahnesi = { ses: string; ad: string; metin: string };

const GORULDU = "fp-sunum";
/** Ziyaretçi hiçbir şeye dokunmazsa sunumun kendi başlayacağı süre */
const BEKLE = 6000;

/**
 * Adanın sunumu. Sahne sayfanın kaydırmasına bağlıdır: ziyaretçi kaydırınca da,
 * "Devam" deyince de, kendi oynayınca da aynı çubuk ilerler. Kendi oynarken
 * sayfaya dokunmak ya da kaydırmak onu durdurur. Ses yalnızca düğmeyle açılır,
 * açıkken kaydırarak gelinen sahne de seslendirilir.
 */
export function useSunum({ yol, sahneler, sahne, hazir, oyun, liste }: {
  yol: RefObject<HTMLDivElement | null>;
  /** Sahnelerin kaydırmadaki yeri, 0..1 */
  sahneler: number[];
  sahne: number;
  hazir: boolean;
  oyun: boolean;
  /** Sahne 1'den başlar; 0 başlıktır */
  liste: SunumSahnesi[];
}) {
  const [oynuyor, setOynuyor] = useState(false);
  const [sesli, setSesli] = useState(false);
  const sesliRef = useRef(false);
  const is = useRef(0); // her yeni iş eskisini geçersiz kılar
  const son = liste.length;

  const dur = useCallback(() => {
    is.current++;
    setOynuyor(false);
  }, []);

  /** Sayfayı sahnenin yerine yumuşakça kaydırır */
  const git = useCallback(
    (i: number, no: number) =>
      new Promise<void>((bitti) => {
        const y = yol.current;
        if (!y) return bitti();
        const bas = window.scrollY;
        const kutu = y.getBoundingClientRect();
        const hedef = bas + kutu.top + sahneler[i] * (kutu.height - window.innerHeight);
        const sure = Math.min(3200, Math.max(700, (Math.abs(hedef - bas) / window.innerHeight) * 2600));
        const t0 = performance.now();
        const kare = (t: number) => {
          if (no !== is.current) return bitti();
          const k = Math.min(1, Math.max(0, (t - t0) / sure));
          window.scrollTo({ top: bas + (hedef - bas) * (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2), behavior: "instant" });
          if (k < 1) requestAnimationFrame(kare);
          else bitti();
        };
        requestAnimationFrame(kare);
      }),
    [yol, sahneler],
  );

  const sesAyarla = useCallback((acik: boolean) => {
    sesliRef.current = acik;
    setSesli(acik);
    if (acik) sesAc();
    else sesKapat();
  }, []);

  const oynat = useCallback(
    async (ilk: number) => {
      const no = ++is.current;
      setOynuyor(true);
      try {
        sessionStorage.setItem(GORULDU, "1");
      } catch {}
      for (let i = ilk; i <= liste.length; i++) {
        const s = liste[i - 1];
        const basla = performance.now();
        // ses dokunuşla aynı anda başlamalı, yoksa iPhone çalmaz
        const soz = sesliRef.current ? soyle(s.ses) : null;
        await git(i, no);
        const okuma = 2600 + s.ad.length * 52; // cümle yalnız sesle okunur
        const caldi = soz ? await soz : false;
        if (no !== is.current) return;
        // ses yoksa ya da kapandıysa okuma süresi kadar bekler
        const kalan = caldi ? 500 : Math.max(500, okuma - (performance.now() - basla));
        await new Promise((b) => setTimeout(b, kalan));
        if (no !== is.current) return;
      }
      setOynuyor(false);
    },
    [git, liste],
  );

  /** Düğme: sonda ya da başta baştan, ortada kaldığı yerden oynar */
  const ac = useCallback(
    (sesle: boolean) => {
      if (sesle) sesAyarla(true);
      void oynat(sahne >= son || sahne === 0 ? 1 : sahne);
    },
    [oynat, sahne, son, sesAyarla],
  );
  const devam = useCallback(() => {
    const no = ++is.current;
    setOynuyor(false);
    void git(Math.min(sahne + 1, son), no);
  }, [git, sahne, son]);

  // Kendi oynarken el değince durur
  useEffect(() => {
    if (!oynuyor) return;
    const el = (e: Event) => {
      if (e instanceof KeyboardEvent && !/^(Arrow|Page|Home|End|Space|Escape|Tab)/.test(e.code)) return;
      if (e.target instanceof Element && e.target.closest(".sunum")) return;
      dur();
    };
    const gizli = () => {
      if (document.hidden) {
        dur();
        sus();
      }
    };
    const olaylar = ["wheel", "touchstart", "keydown", "mousedown"];
    olaylar.forEach((o) => window.addEventListener(o, el, { passive: true }));
    document.addEventListener("visibilitychange", gizli);
    return () => {
      olaylar.forEach((o) => window.removeEventListener(o, el));
      document.removeEventListener("visibilitychange", gizli);
    };
  }, [oynuyor, dur]);

  // Dokunulmazsa kendi başlar: sessiz, oturumda bir kez
  useEffect(() => {
    if (!hazir || oyun) return;
    try {
      if (sessionStorage.getItem(GORULDU)) return;
    } catch {
      return;
    }
    const saat = window.setTimeout(() => {
      birak();
      if (window.scrollY < 10 && !document.hidden) void oynat(1);
    }, BEKLE);
    const olaylar = ["wheel", "touchstart", "keydown", "mousedown", "scroll"];
    const birak = () => {
      clearTimeout(saat);
      olaylar.forEach((o) => window.removeEventListener(o, birak));
    };
    olaylar.forEach((o) => window.addEventListener(o, birak, { passive: true }));
    return birak;
  }, [hazir, oyun, oynat]);

  // Ses açıkken kaydırarak gelinen sahne de konuşur
  useEffect(() => {
    if (!sesli || oynuyor || oyun || sahne === 0) return;
    const saat = window.setTimeout(() => void soyle(liste[sahne - 1].ses), 350);
    return () => clearTimeout(saat);
    // yalnız sahne değişince: oynatma durunca aynı cümle baştan başlamasın
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sahne]);

  // Bölümden çıkınca ya da oyuna geçince susar
  useEffect(() => {
    const y = yol.current;
    if (!y) return;
    const izle = new IntersectionObserver(([e]) => {
      sesBeklet(!e.isIntersecting);
    });
    izle.observe(y);
    return () => {
      izle.disconnect();
      // eslint-disable-next-line react-hooks/exhaustive-deps -- sayaç, öğe değil
      is.current++;
      sesKapat();
    };
  }, [yol]);

  return { oynuyor, sesli, ac, dur, devam, sesAyarla };
}
