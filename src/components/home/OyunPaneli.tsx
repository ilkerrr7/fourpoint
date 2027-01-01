"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Button } from "@/components/ui";
import ContactForm from "@/components/forms/ContactForm";
import { HizmetAdasi } from "@/components/hizmetler/HizmetAdasi";
import { ARGE_PROJELERI } from "@/lib/ar-ge";
import { DESTEK_GRUBU, HIZMET_SAYISI, REKLAM_GRUPLARI, type Hizmet } from "@/lib/hizmetler";
import { formatPhone, officeAddressLine, officeMapsUrl, siteConfig } from "@/lib/site-config";
import { SOZ } from "@/lib/sozler";
import { ADIMLAR } from "@/lib/surec";
import { efekt } from "@/lib/ada-ses";
import { HIZMET_RENGI } from "../../../araclar/bomonti-ada/platform";
import { HizmetFilmi } from "./HizmetFilmi";
import { HizmetSimgeleri } from "./Simge";

/** Ofisteki duraklar: hizmetin kendi id'si ya da sitenin bir sayfası */
export type Sayfa = "hizmetler" | "surec" | "arge" | "hakkimizda" | "iletisim";
export type PanelAdi = Sayfa | (string & {});

const GRUPLAR = [...REKLAM_GRUPLARI, DESTEK_GRUBU];

type Kol = {
  /** Henüz açılmamış ilk hizmet; hepsi açıldıysa iletişim */
  siradaki: { id: string; ad: string };
  kapat: () => void;
  yuru: (ad: PanelAdi) => void;
  gec: (ad: PanelAdi) => void;
  /** Kamerayı hizmetin sergisine yaklaştırır; boş ad bırakır */
  bak: (id: string) => void;
  hoplat: () => void;
};

/** Oyunda bir durağın önünde Enter'a ya da düğmeye basınca açılan sayfa. Metinler sitenin kendi kaynaklarından gelir. */
export function OyunPaneli({ ad, siradaki, kapat, yuru, gec, bak, hoplat }: Kol & { ad: PanelAdi }) {
  const kutu = useRef<HTMLDivElement>(null);
  const [secilen, setHizmet] = useState<Hizmet | null>(null);
  const [adim, setAdim] = useState(0);
  const baslik = `oyun-${ad}`;

  useEffect(() => {
    kutu.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    kutu.current?.scrollTo({ top: 0 });
  }, [secilen, adim]);

  const no = GRUPLAR.findIndex((g) => g.hizmetler.some((h) => h.id === ad));
  const hizmet = secilen ?? GRUPLAR[no]?.hizmetler.find((h) => h.id === ad);
  const acik = hizmet?.id ?? "";
  const adimSec = (i: number) => {
    setAdim(i);
    hoplat();
    efekt("kart", 1 + i * 0.122);
  };
  const sec = (h: Hizmet | null) => {
    setAdim(0);
    setHizmet(h);
  };

  // açık hizmet sahnede öne gelir, panel kapanınca yerine döner
  useEffect(() => {
    bak(acik);
    return () => bak("");
  }, [acik, bak]);

  const renk = HIZMET_RENGI[acik];
  return (
    <div
      ref={kutu}
      className="oyun-panel"
      data-hizmet={acik ? "" : undefined}
      style={renk && ({ "--hizmet": renk.renk, "--hizmet-acik": renk.acik } as CSSProperties)}
      role="dialog"
      aria-labelledby={baslik}
      tabIndex={-1}
    >
      {hizmet ? (
        <HizmetDetayi hizmet={hizmet} id={baslik} ust={secilen ? undefined : GRUPLAR[no].menuBaslik} don={secilen ? () => sec(null) : undefined} adim={adim} adimSec={adimSec} hoplat={hoplat} />
      ) : ad === "hizmetler" ? (
        <>
          <p className="oyun-ust">Hizmetler</p>
          <h2 id={baslik}>{HIZMET_SAYISI} hizmet, tek ekip</h2>
          {GRUPLAR.map((g) => (
            <section key={g.id}>
              <h3 className="oyun-ara">{g.menuBaslik}</h3>
              <Kartlar hizmetler={g.hizmetler} sec={sec} />
            </section>
          ))}
        </>
      ) : ad === "surec" ? (
        <>
          <p className="oyun-ust">Nasıl çalışıyoruz</p>
          <h2 id={baslik}>İlk görüşmeden aylık rapora</h2>
          <ol className="oyun-adimlar">
            {ADIMLAR.map((a) => (
              <li key={a.baslik}>
                <span>{a.zaman}</span>
                <h3>{a.baslik}</h3>
                <p>{a.metin}</p>
              </li>
            ))}
          </ol>
        </>
      ) : ad === "arge" ? (
        <>
          <p className="oyun-ust">AR-GE</p>
          <h2 id={baslik}>Sistemi biz yazıyoruz</h2>
          <p className="oyun-metin">Reklamlarınızı yöneten altyapıyı kendi yazılım ekibimizle geliştiriyoruz.</p>
          <ul className="oyun-liste">
            {ARGE_PROJELERI.map((p) => (
              <li key={p.title}>
                <h3>
                  {p.title} <em>{p.status}</em>
                </h3>
                <p>{p.desc}</p>
              </li>
            ))}
          </ul>
        </>
      ) : ad === "hakkimizda" ? (
        <>
          <p className="oyun-ust">Hakkımızda</p>
          <h2 id={baslik}>Dijital ajans, aynı zamanda teknoloji şirketi</h2>
          <p className="oyun-metin">
            Ajans tarafında Instagram, Facebook ve Google reklamlarını yönetiyor, içerik ve Reels üretiyor, sosyal medya hesaplarını
            yürütüyoruz. Teknoloji tarafında web sitesi kuruyor, mesajlara cevap veren yapay zekâ asistanını devreye alıyoruz.
          </p>
          <p className="oyun-metin">
            Ofisimiz Bomontiada&apos;daki Plaza Cubes&apos;ta. İstanbul&apos;daki işletmelerle yüz yüze, diğer şehirlerdekilerle uzaktan
            çalışıyoruz.
          </p>
          <ul className="oyun-liste">
            <li>
              <h3>Şeffaflık</h3>
              <p>Gizli kalem, sürpriz fatura, anlaşılmayan rapor olmaz.</p>
            </li>
            <li>
              <h3>Dürüstlük</h3>
              <p>Yapamayacağımız şeyi vaat etmeyiz. Durum ne olursa olsun gerçeği söyleriz.</p>
            </li>
            <li>
              <h3>Veri</h3>
              <p>Kararlarımızı hislere değil, ölçülen sonuca dayandırırız.</p>
            </li>
          </ul>
        </>
      ) : (
        <>
          <p className="oyun-ust">İletişim</p>
          <h2 id={baslik}>İşletmenizi anlatın</h2>
          <p className="oyun-metin">
            Görüşme ücretsizdir ve {SOZ.kesifGorusmesi} sürer. Ofiste, işletmenizde ya da görüntülü yaparız.
          </p>
          <div className="oyun-iletisim">
            <a href={siteConfig.contact.whatsapp} target="_blank" rel="noopener noreferrer">
              WhatsApp&apos;tan yazın
            </a>
            <a href={`tel:${siteConfig.contact.phone}`}>{formatPhone(siteConfig.contact.phone)}</a>
            <a href={officeMapsUrl} target="_blank" rel="noopener noreferrer">
              Haritada açın
            </a>
          </div>
          <ContactForm />
          <p className="oyun-not">{officeAddressLine}</p>
        </>
      )}

      <div className="oyun-alt">
        {hizmet && adim < ADIMLARI.length - 1 && (
          <Button variant="primary" size="md" onClick={() => adimSec(adim + 1)}>
            {ADIMLARI[adim + 1]}
          </Button>
        )}
        {hizmet && adim === ADIMLARI.length - 1 && !secilen && (
          <Button variant="primary" size="md" onClick={() => yuru(siradaki.id)}>
            Sıradaki: {siradaki.ad}
          </Button>
        )}
        {ad !== "iletisim" && (!hizmet || adim === ADIMLARI.length - 1) && (
          <Button variant={hizmet && !secilen ? "secondary" : "primary"} size="md" onClick={() => gec("iletisim")}>
            {hizmet ? "Bunu konuşalım" : "İletişime geç"}
          </Button>
        )}
        <Button variant="secondary" size="md" onClick={kapat}>
          Ofise dön
        </Button>
      </div>
    </div>
  );
}

function Kartlar({ hizmetler, sec }: { hizmetler: Hizmet[]; sec: (h: Hizmet) => void }) {
  return (
    <ul className="oyun-kartlar">
      {hizmetler.map((h) => (
        <li key={h.id} className="hizmet-kart" data-kart="">
          <button type="button" onClick={() => sec(h)}>
            <HizmetAdasi oyunda id={h.id} sizes="220px" className="rounded-[18px]" />
            <strong>
              <HizmetSimgeleri id={h.id} b={22} />
              {h.kisaAd ?? h.title}
            </strong>
            <span>{h.kanca}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Hizmetin dört adımı; düğme, Enter ya da üstteki sekmeler ilerletir */
const ADIMLARI = ["Nasıl işliyor?", "Yoksa ne olur?", "Ne yapıyoruz?", "Elinize ne geçer?"];

function HizmetDetayi({ hizmet: h, id, ust, don, adim, adimSec, hoplat }: {
  hizmet: Hizmet;
  id: string;
  ust?: string;
  don?: () => void;
  adim: number;
  adimSec: (i: number) => void;
  hoplat: () => void;
}) {
  return (
    <>
      {don && (
        <button type="button" className="oyun-don" onClick={don}>
          Tüm kartlar
        </button>
      )}
      <div className="hizmet-bas">
        <HizmetSimgeleri id={h.id} b={46} />
        <div>
          {ust && <p className="oyun-ust">{ust}</p>}
          <h2 id={id}>{h.title}</h2>
        </div>
      </div>
      <div className="oyun-sekme">
        {ADIMLARI.map((a, i) => (
          <button key={a} type="button" aria-pressed={adim === i} onClick={() => adimSec(i)}>
            {a}
          </button>
        ))}
      </div>
      {adim === 0 ? (
        <HizmetFilmi id={h.id} sahnede={hoplat} />
      ) : (
        <div key={adim} className="oyun-adim" aria-live="polite">
          {adim === 1 && <p className="hizmet-eksik">{h.eksik}</p>}
          {adim > 1 && (
            <ol className="hizmet-is" data-onay={adim === 3 || undefined}>
              {(adim === 2 ? h.yapiyoruz : h.teslimler).map((m, i) => (
                <li key={m} style={{ animationDelay: `${i * 110}ms` }}>
                  <span aria-hidden="true">{adim === 2 ? i + 1 : <Onay />}</span>
                  {m}
                </li>
              ))}
            </ol>
          )}
          {adim === 3 && h.sure && (
            <p className="oyun-sure">
              <strong>{h.sureEtiketi ?? "Süre"}</strong> {h.sure}
            </p>
          )}
          {adim === 3 && h.not && (
            <p className="oyun-sure">
              <strong>{h.not.baslik}</strong> {h.not.metin}
            </p>
          )}
          {adim === 3 && (
            <Link href={`/hizmetler#${h.id}`} className="oyun-bag">
              Sayfasında açın
            </Link>
          )}
        </div>
      )}
    </>
  );
}

const Onay = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2.5 7.5l3 3 6-7" />
  </svg>
);
