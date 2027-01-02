"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { efekt } from "@/lib/ada-ses";
import { EVENTS, clock } from "@/lib/engine-akis";
import { HIZLI_ISLER, ISTASYONLAR, SERVICES, type StationId } from "@/lib/fpServices";
import { HIZMET_RENGI, ustRenk } from "../../../araclar/bomonti-ada/platform";
import { Ikon, type IkonAdi } from "./Ikon";
import { Simge } from "./Simge";
import "./hud.css";

type Oge = {
  id: string;
  label: string;
  icon?: IkonAdi;
  renk: string;
  badges: { metin: string; icon?: IkonAdi }[];
  cta?: { metin: string; href: string; dis?: boolean };
};

const ogeleri = (ist: StationId): Oge[] =>
  ist === "quick_action"
    ? HIZLI_ISLER
    : SERVICES.filter((s) => s.station === ist).map((s) => ({
        id: s.id, label: s.label, icon: s.icon, renk: HIZMET_RENGI[s.id].renk,
        badges: s.badges.map((metin) => ({ metin })),
        cta: { metin: "Detay", href: `/hizmetler#${s.id}` },
      }));

/** Şeridin bir turu, saniye */
const TUR = 26;

/**
 * Ofisteki istasyonun paneli: ikonlar kendi kendine akar; üstüne gelince,
 * dokununca, odaklanınca ya da biri seçilince yumuşakça durur. Seçilen hizmet
 * kürsüde belirir, altında üç rozet ve tek düğme çıkar. Cümle yoktur.
 * Ok tuşları ikon ikon gezdirir, Enter açar (BomontiAda.tsx), Esc kapatır.
 * Yazı: lib/fpServices.ts.
 */
export function ServiceFlowHUD({ istasyon, gorulen, gor, bak, kapat }: {
  istasyon: StationId;
  /** Açılmış hizmetler: simgelerinde onay durur */
  gorulen: string[];
  gor: (id: string) => void;
  /** Kamerayı istasyona ya da kürsüdeki hizmete çevirir; boş ad bırakır */
  bak: (id: string) => void;
  kapat: () => void;
}) {
  const ist = ISTASYONLAR.find((i) => i.id === istasyon)!;
  const ogeler = ogeleri(istasyon);
  const [secili, setSecili] = useState("");
  const serit = useRef<HTMLDivElement>(null);
  const seciliRef = useRef("");
  const sec = useRef<(id: string) => void>(() => {});
  /** Seçilen simgenin ortaya geleceği kaydırma yeri */
  const ortala = useRef<number | null>(null);
  const oge = ogeler.find((o) => o.id === secili);
  const sirada = ogeler.find((o) => !gorulen.includes(o.id) && o.id !== secili);
  // şerit ekrandan kısa kalmasın: yarısı en az sekiz ikon
  const kat = Math.ceil(8 / ogeler.length);

  useEffect(() => {
    bak(istasyon);
    return () => bak("");
  }, [istasyon, bak]);

  useEffect(() => {
    seciliRef.current = secili;
    sec.current = (id) => {
      setSecili(id);
      const k = serit.current, d = k?.querySelector<HTMLElement>(`[data-oge="${id}"]`);
      if (k && d) {
        // kopyalardan şu an en yakın olanı ortaya gelir
        const orta = d.offsetLeft + d.offsetWidth / 2 - k.clientWidth / 2, tur = d.offsetWidth * ogeler.length;
        const son = k.scrollWidth - k.clientWidth;
        const yerler = Array.from({ length: kat * 2 + 1 }, (_, n) => orta + n * tur).filter((y) => y >= 0 && y <= son);
        const y = yerler.sort((a, b) => Math.abs(a - k.scrollLeft) - Math.abs(b - k.scrollLeft))[0] ?? Math.min(son, Math.max(0, orta));
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) k.scrollLeft = y;
        else ortala.current = y;
      }
      gor(id);
      bak(istasyon === "quick_action" ? istasyon : id);
      efekt("kart");
    };
  });

  // akış: kaydırma çubuğunun kendisi ilerler, böylece parmakla sürüklemek de çalışır
  useEffect(() => {
    const k = serit.current;
    if (!k) return;
    const sakin = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let yer = 0, hiz = 0, son = 0, kare = 0, bekle = 0, ustunde = false, basili = false;
    const don = (ms: number) => {
      kare = requestAnimationFrame(don);
      const dt = Math.min(0.05, (ms - son) / 1000);
      son = ms;
      const yari = k.scrollWidth / 2;
      if (!yari) return;
      // ziyaretçi sürüklediyse oradan devam
      if (Math.abs(k.scrollLeft - yer) > 2) { yer = k.scrollLeft; bekle = ms + 1200; }
      if (basili) ortala.current = null;
      if (ortala.current !== null) {
        yer += (ortala.current - yer) * (1 - Math.exp(-dt * 9));
        if (Math.abs(ortala.current - yer) < 0.5) { yer = ortala.current; ortala.current = null; }
        k.scrollLeft = yer;
        hiz = 0;
        return;
      }
      const s = seciliRef.current;
      const dursun = ustunde || basili || !!s || ms < bekle || k.contains(document.activeElement);
      hiz += ((dursun ? 0 : yari / TUR) - hiz) * (1 - Math.exp(-dt * 6));
      if (Math.abs(hiz) < 0.5 && dursun) { hiz = 0; return; }
      yer += hiz * dt;
      if (yer >= yari) yer -= yari;
      k.scrollLeft = yer;
    };
    const gir = (e: PointerEvent) => { if (e.pointerType === "mouse") ustunde = true; };
    const cik = () => { ustunde = basili = false; };
    const bas = () => { basili = true; };
    const birak = () => { basili = false; bekle = son + 1500; };
    k.addEventListener("pointerenter", gir);
    k.addEventListener("pointerleave", cik);
    k.addEventListener("pointerdown", bas);
    window.addEventListener("pointerup", birak);
    window.addEventListener("pointercancel", birak);
    if (!sakin) kare = requestAnimationFrame(don);
    return () => {
      cancelAnimationFrame(kare);
      k.removeEventListener("pointerenter", gir);
      k.removeEventListener("pointerleave", cik);
      k.removeEventListener("pointerdown", bas);
      window.removeEventListener("pointerup", birak);
      window.removeEventListener("pointercancel", birak);
    };
  }, [istasyon]);

  // ok tuşları: önceki, sonraki
  useEffect(() => {
    const tus = (e: KeyboardEvent) => {
      const yon = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!yon) return;
      e.preventDefault();
      const l = ogeleri(istasyon), i = l.findIndex((o) => o.id === seciliRef.current);
      const y = l[i < 0 ? (yon > 0 ? 0 : l.length - 1) : (i + yon + l.length) % l.length];
      sec.current(y.id);
    };
    // kürsüye yeniden basmak sıradakini açar
    const sonraki = () => tus(new KeyboardEvent("keydown", { key: "ArrowRight" }));
    window.addEventListener("keydown", tus);
    window.addEventListener("hud-sonraki", sonraki);
    return () => {
      window.removeEventListener("keydown", tus);
      window.removeEventListener("hud-sonraki", sonraki);
    };
  }, [istasyon]);

  const baslik = `hud-${istasyon}`;
  return (
    <>
      {istasyon === "studio_ai" && <EngineSeridi />}
      <div className="hud" role="dialog" aria-labelledby={baslik} style={{ "--hizmet": ist.renk, "--ust": ustRenk(ist.renk) } as CSSProperties}>
        <div className="hud-bas">
          <h2 id={baslik}>{ist.title}</h2>
          <span className="hud-ilerleme" role="img" aria-label={`${ogeler.length} simgenin ${ogeler.filter((o) => gorulen.includes(o.id)).length} tanesi açıldı`}>
            {ogeler.map((o) => <i key={o.id} data-dolu={gorulen.includes(o.id) || undefined} />)}
          </span>
          <button type="button" className="hud-kapat" aria-label="Kapat" onClick={kapat}>
            <Ikon ad="kapat" b={20} />
          </button>
        </div>
        <div ref={serit} className="hud-serit">
          {Array.from({ length: kat * 2 }, (_, t) =>
            ogeler.map((o) => (
              <button
                key={`${t}-${o.id}`}
                type="button"
                className="hud-oge"
                // kopyalar yalnız göz içindir
                aria-hidden={t > 0 || undefined}
                tabIndex={t > 0 ? -1 : undefined}
                data-kopya={t > 0 || undefined}
                data-oge={t ? undefined : o.id}
                data-sirada={(!t && o.id === sirada?.id) || undefined}
                aria-pressed={o.id === secili}
                onClick={() => sec.current(o.id)}
              >
                <span className="hud-ikon" style={{ "--renk": o.renk, "--ust": ustRenk(o.renk) } as CSSProperties}>
                  {o.icon ? <Ikon ad={o.icon} b={30} /> : <Simge ad={HIZMET_RENGI[o.id].simge[0]} b={60} />}
                  {gorulen.includes(o.id) && <em><Ikon ad="tamam" b={12} /></em>}
                </span>
                <b className="tombul">{o.label}</b>
              </button>
            )),
          )}
        </div>
        {oge && (
          <div key={oge.id} className="hud-detay" aria-live="polite">
            <ul>
              {oge.badges.map((b, i) => (
                <li key={b.metin} style={{ animationDelay: `${i * 70}ms` }}>
                  {b.icon && <Ikon ad={b.icon} b={16} />}
                  {b.metin}
                </li>
              ))}
            </ul>
            {oge.cta && (oge.cta.dis
              ? <a className="hud-cta" href={oge.cta.href} target="_blank" rel="noopener noreferrer">{oge.cta.metin}</a>
              : <Link className="hud-cta" href={oge.cta.href}>{oge.cta.metin}</Link>)}
          </div>
        )}
      </div>
    </>
  );
}

/** FP·Engine'in temsili akışı, tek satır */
function EngineSeridi() {
  const [no, setNo] = useState(0);
  useEffect(() => {
    const z = window.setInterval(() => setNo((n) => (n + 1) % 6), 2800);
    return () => clearInterval(z);
  }, []);
  return (
    <div className="hud-engine" aria-hidden="true">
      <b>FP·Engine</b>
      <span key={no}>{clock(no)} {EVENTS[no].tag}</span>
      <em>Temsili</em>
    </div>
  );
}
