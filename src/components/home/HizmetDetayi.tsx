"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { efekt, konus, sus } from "@/lib/ada-ses";
import { MENU_GRUPLARI } from "@/lib/hizmetler";
import { siteConfig } from "@/lib/site-config";
import { HIZMET_RENGI, ustRenk } from "../../../araclar/bomonti-ada/platform";
import { FILM } from "./HizmetFilmi";
import { Ikon } from "./Ikon";
import { Simge } from "./Simge";

const HIZMETLER = MENU_GRUPLARI.flatMap((g) => g.hizmetler);
/** Sahnenin, adıma gelir gelmez kendiliğinden oynayan başı (ms) */
const GIRIS = 900;

/**
 * Hizmetin popup'ı: üstte sabit duran sahne, altında kaydırılan maddeler. Her
 * maddenin kendi sahnesi vardır ve sahnenin zamanını kaydırma ilerletir. Oynat
 * deyince (ses açıksa kendiliğinden) adımlar seslendirmeyle sırayla akar;
 * kaydırmak ya da dokunmak durdurur. Maddeler lib/hizmetler.ts, sahneler
 * HizmetFilmi.tsx.
 */
export function HizmetDetayi({ id, sesli, geri, kapat, sonraki }: {
  id: string;
  sesli: boolean;
  /** Simge şeridine döner */
  geri: () => void;
  kapat: () => void;
  sonraki: { ad: string; git: () => void };
}) {
  const h = HIZMETLER.find((x) => x.id === id)!;
  const film = FILM[id];
  const r = HIZMET_RENGI[id];
  const son = film.length - 1;
  const govde = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  /** Etkin adımın ne kadarı kaydırıldı, 0..1 */
  const oran = useRef(0);
  const is = useRef(0);
  const ilkOynat = useRef(0);
  const sesliRef = useRef(sesli);
  const [no, setNo] = useState(0);
  const [oynuyor, setOynuyor] = useState(false);

  /** Adımın başladığı kaydırma yeri ve boyu */
  const olcu = useCallback((i: number) => {
    const g = govde.current!, a = g.querySelectorAll<HTMLElement>(".detay-adim")[i];
    const sahne = g.querySelector<HTMLElement>(".detay-sahne")!.offsetHeight;
    return { bas: Math.max(0, a.offsetTop - sahne - (g.clientHeight - sahne) * 0.45), boy: a.offsetHeight };
  }, []);

  const kaydi = useCallback(() => {
    const g = govde.current;
    if (!g) return;
    let i = 0;
    while (i < son && olcu(i + 1).bas <= g.scrollTop + 1) i++;
    const o = olcu(i), bitis = i < son ? olcu(i + 1).bas : g.scrollHeight - g.clientHeight;
    oran.current = Math.min(1, Math.max(0, (g.scrollTop - o.bas) / Math.max(1, bitis - o.bas)));
    setNo(i);
  }, [olcu, son]);

  // maddenin yazısı, sahnesi oynarken altında sabit durur
  useLayoutEffect(() => {
    const g = govde.current, s = g?.querySelector<HTMLElement>(".detay-sahne");
    if (!g || !s) return;
    const izle = new ResizeObserver(() => g.style.setProperty("--sahne", `${s.offsetHeight}px`));
    izle.observe(s);
    return () => izle.disconnect();
  }, []);

  // sahnenin zamanı: kaydırma nereye geldiyse oraya yumuşakça varır
  useLayoutEffect(() => {
    const hepsi = svg.current?.getAnimations({ subtree: true }) ?? [];
    const sonlu = hepsi.filter((a) => Number.isFinite(a.effect?.getComputedTiming().endTime as number));
    const boy = Math.max(GIRIS, ...sonlu.map((a) => a.effect!.getComputedTiming().endTime as number));
    let t = 0, onceki = performance.now(), kare = 0;
    sonlu.forEach((a) => { a.pause(); a.currentTime = 0; });
    const don = (ms: number) => {
      kare = requestAnimationFrame(don);
      const dt = Math.min(0.05, (ms - onceki) / 1000);
      onceki = ms;
      const hedef = GIRIS + (boy - GIRIS) * Math.min(1, oran.current * 1.25);
      if (Math.abs(hedef - t) < 1) return;
      t += (hedef - t) * (1 - Math.exp(-dt * 5));
      sonlu.forEach((a) => { a.currentTime = t; });
    };
    kare = requestAnimationFrame(don);
    return () => cancelAnimationFrame(kare);
  }, [no]);

  const dur = useCallback(() => {
    is.current++;
    setOynuyor(false);
    sus();
  }, []);

  const oynat = useCallback(async (ilk: number) => {
    const g = govde.current;
    if (!g) return;
    const benim = ++is.current;
    const gecerli = () => benim === is.current;
    setOynuyor(true);
    const kay = (hedef: number, sure: number) => new Promise<void>((bitti) => {
      const bas = g.scrollTop, t0 = performance.now();
      const kare = (t: number) => {
        if (!gecerli()) return bitti();
        const k = Math.min(1, Math.max(0, (t - t0) / sure));
        g.scrollTop = bas + (hedef - bas) * k;
        if (k < 1) requestAnimationFrame(kare);
        else bitti();
      };
      requestAnimationFrame(kare);
    });
    for (let i = ilk; i <= son; i++) {
      const bas = olcu(i).bas + 2, bitis = i < son ? olcu(i + 1).bas - 4 : g.scrollHeight - g.clientHeight;
      const soz = sesliRef.current ? konus(film[i].yazi) : null;
      await kay(bas, 450);
      // maddeyi okuyacak kadar da bekler
      await Promise.all([soz, kay(Math.max(bas, bitis), 5200)]);
      if (!gecerli()) return;
    }
    setOynuyor(false);
  }, [film, olcu, son]);

  useEffect(() => {
    sesliRef.current = sesli;
  }, [sesli]);
  useEffect(() => {
    govde.current?.focus({ preventScroll: true });
    if (sesliRef.current) ilkOynat.current = window.setTimeout(() => void oynat(0), 350);
    return () => {
      clearTimeout(ilkOynat.current);
      is.current++;
      sus();
    };
  }, [oynat]);

  // ses açıkken kaydırarak gelinen madde de konuşur
  useEffect(() => {
    if (oynuyor || !no) return;
    const z = window.setTimeout(() => { if (sesliRef.current) void konus(film[no].yazi); }, 400);
    return () => clearTimeout(z);
    // yalnız adım değişince: durdurunca aynı cümle baştan başlamasın
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [no]);

  const git = (i: number) => {
    clearTimeout(ilkOynat.current);
    dur();
    govde.current?.scrollTo({ top: olcu(i).bas + 2, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };
  const el = () => { clearTimeout(ilkOynat.current); if (oynuyor) dur(); };
  const baslik = `detay-${id}`;

  return (
    <div className="detay" role="dialog" aria-labelledby={baslik} style={{ "--hizmet": r.renk, "--acik": r.acik, "--ust": ustRenk(r.renk) } as CSSProperties}>
      <div className="detay-bas">
        <button type="button" className="hud-kapat" aria-label="Simgelere dön" onClick={geri}><Ikon ad="geri" b={20} /></button>
        <Simge ad={r.simge[0]} b={40} renk={r.renk} />
        <h2 id={baslik}>{h.kisaAd ?? h.title}</h2>
        <button type="button" className="hud-kapat" aria-label="Kapat" onClick={kapat}><Ikon ad="kapat" b={20} /></button>
      </div>
      <div
        ref={govde}
        className="detay-govde"
        tabIndex={-1}
        onScroll={kaydi}
        onWheel={el}
        onTouchStart={el}
        onKeyDown={(e) => { if (/^(ArrowUp|ArrowDown|Page|Home|End| )/.test(e.key)) el(); }}
      >
        <div className="detay-sahne" style={{ background: r.acik }}>
          <svg key={no} ref={svg} viewBox="0 0 320 196" aria-hidden="true">{film[no].ciz(r)}</svg>
          <span>Temsili</span>
        </div>
        {film.map((s, i) => (
          <section key={s.yazi} className="detay-adim" data-acik={i === no || undefined}>
            <div>
            <p className="detay-no">{i === 0 ? "Bu yoksa" : i === son ? "Elinize geçen" : `Ne yapıyoruz · ${i}/${son - 1}`}</p>
            <h3>{s.yazi}</h3>
            {i === 0 ? <p>{h.eksik}</p> : i < son ? <p>{h.yapiyoruz[i - 1]}</p> : (
              <>
                <ul>{h.teslimler.map((t) => <li key={t}><Ikon ad="tamam" b={14} />{t}</li>)}</ul>
                {h.sure && <p className="detay-sure"><strong>{h.sureEtiketi ?? "Süre"}</strong> {h.sure}</p>}
                {h.not && <p className="detay-sure"><strong>{h.not.baslik}</strong> {h.not.metin}</p>}
                <div className="detay-son">
                  <a className="hud-cta" href={siteConfig.contact.whatsapp} target="_blank" rel="noopener noreferrer">Bunu konuşalım</a>
                  <Link href={`/hizmetler#${id}`}>Sayfasında aç</Link>
                </div>
              </>
            )}
            </div>
          </section>
        ))}
      </div>
      <div className="detay-alt">
        <button type="button" className="hud-kapat" aria-label={oynuyor ? "Durdur" : "Oynat"} onClick={() => (oynuyor ? dur() : void oynat(no === son ? 0 : no))}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
            {oynuyor ? <path d="M4 3h3.4v12H4zM10.6 3H14v12h-3.4z" /> : <path d="M4.5 2.6v12.8L15 9z" />}
          </svg>
        </button>
        <div className="detay-yer">
          {film.map((s, i) => <button key={s.yazi} type="button" aria-label={s.yazi} aria-current={i === no || undefined} data-dolu={i <= no || undefined} onClick={() => git(i)}><i /></button>)}
        </div>
        <button
          type="button"
          className="detay-ileri"
          onClick={() => { efekt("kart"); if (no === son) sonraki.git(); else git(no + 1); }}
        >
          {no === son ? sonraki.ad : "Devam"}
          <Ikon ad={no === son ? "ileri" : "asagi"} b={18} />
        </button>
      </div>
    </div>
  );
}
