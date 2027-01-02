"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ARGE_PROJELERI } from "@/lib/ar-ge";
import { HIZMET_SAYISI, MENU_GRUPLARI } from "@/lib/hizmetler";
import { formatPhone, officeAddressLine, officeMapsUrl, siteConfig } from "@/lib/site-config";
import { SOZ } from "@/lib/sozler";
import { ADIMLAR } from "@/lib/surec";
import { HIZMET_RENGI, type SimgeAdi } from "../../../araclar/bomonti-ada/platform";
import { Ikon } from "./Ikon";
import { BUZ, Simge } from "./Simge";

const Bolum = ({ simge, ad, children }: { simge: SimgeAdi; ad: string; children: React.ReactNode }) => (
  <details className="kars-bolum">
    <summary><Simge ad={simge} b={42} renk={BUZ} /><strong>{ad}</strong><Ikon ad="asagi" b={18} /></summary>
    {children}
  </details>
);

/** Ofise ilk girişte açılan karşılama: bütün hizmetler madde madde, altında nasıl çalıştığımız, AR-GE, hakkımızda ve iletişim */
export function Karsilama({ gorulen, ac, kapat }: { gorulen: string[]; ac: (hizmet: string) => void; kapat: () => void }) {
  const kutu = useRef<HTMLDivElement>(null);
  useEffect(() => kutu.current?.focus({ preventScroll: true }), []);
  return (
    <div className="detay" role="dialog" aria-labelledby="karsilama">
      <div className="detay-bas">
        <Simge ad="avlu" b={40} renk="#1F63E6" />
        <h2 id="karsilama">Ofise hoş geldiniz</h2>
        <button type="button" className="hud-kapat" aria-label="Kapat" onClick={kapat}><Ikon ad="kapat" b={20} /></button>
      </div>
      <div ref={kutu} className="detay-govde kars" tabIndex={-1}>
        <p className="kars-giris">{HIZMET_SAYISI} hizmet, tek ekip. Birini seçin, yerinde anlatalım; ya da kapatıp ofisi gezin.</p>
        {MENU_GRUPLARI.map((g) => (
          <section key={g.id}>
            <h3>{g.menuBaslik}</h3>
            <ul>
              {g.hizmetler.map((h) => {
                const r = HIZMET_RENGI[h.id];
                return (
                  <li key={h.id}>
                    <button type="button" className="kars-hizmet" onClick={() => ac(h.id)}>
                      <Simge ad={r.simge[0]} b={42} renk={BUZ} />
                      <span><strong>{h.kisaAd ?? h.title}</strong>{h.kanca}</span>
                      <Ikon ad={gorulen.includes(h.id) ? "tamam" : "ileri"} b={18} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        <h3>Biz</h3>
        <Bolum simge="saat" ad="Nasıl çalışıyoruz">
          <ol>{ADIMLAR.map((a) => <li key={a.baslik}><em>{a.zaman}</em><strong>{a.baslik}</strong><p>{a.metin}</p></li>)}</ol>
        </Bolum>
        <Bolum simge="robot" ad="AR-GE">
          <ul>{ARGE_PROJELERI.map((p) => <li key={p.title}><em>{p.status}</em><strong>{p.title}</strong><p>{p.desc}</p></li>)}</ul>
        </Bolum>
        <Bolum simge="izgara" ad="Hakkımızda">
          <ul>
            <li><strong>Dijital ajans, aynı zamanda teknoloji şirketi</strong><p>Reklamları yönetir, içerik ve Reels üretir, sosyal medya hesaplarını yürütürüz; web sitesi kurar, yapay zekâ asistanını devreye alırız.</p></li>
            <li><strong>Şeffaflık</strong><p>Gizli kalem, sürpriz fatura, anlaşılmayan rapor olmaz.</p></li>
            <li><strong>Dürüstlük</strong><p>Yapamayacağımız şeyi vaat etmeyiz. Durum ne olursa olsun gerçeği söyleriz.</p></li>
            <li><strong>Veri</strong><p>Göz kararı iş yapmayız, rakama bakıp karar veririz.</p></li>
          </ul>
        </Bolum>
        <Bolum simge="sohbet" ad="İletişim">
          <ul>
            <li><strong>Ücretsiz görüşme</strong><p>{SOZ.kesifGorusmesi} sürer. Ofiste, işletmenizde ya da görüntülü yaparız.</p></li>
            <li className="kars-ilet">
              <a href={siteConfig.contact.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a>
              <a href={`tel:${siteConfig.contact.phone}`}>{formatPhone(siteConfig.contact.phone)}</a>
              <a href={officeMapsUrl} target="_blank" rel="noopener noreferrer">Yol tarifi</a>
              <Link href="/iletisim">Form</Link>
            </li>
            <li><p>{officeAddressLine}</p></li>
          </ul>
        </Bolum>
      </div>
      <div className="detay-alt"><button type="button" className="detay-ileri" onClick={kapat}>Ofisi gez<Ikon ad="ayak" b={18} /></button></div>
    </div>
  );
}
