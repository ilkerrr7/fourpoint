"use client";

import { Ikon, type IkonAdi } from "./Ikon";

/** Sitenin devamı: sahneden çıkıp sayfadaki bölüme götürür */
export type Bolum = "hizmetler" | "surec" | "gorusme";

const SITE: { id: Bolum; ad: string; ikon: IkonAdi }[] = [
  { id: "hizmetler", ad: "Hizmetler", ikon: "sayfa" },
  { id: "surec", ad: "Nasıl çalışıyoruz", ikon: "sure" },
  { id: "gorusme", ad: "Görüşme", ikon: "mesaj" },
];

/** Sağ üstteki menü: istasyon olmayan her şey. Önce oyun, sonra sitenin bölümleri. */
export function OyunMenu({ iceride, avlu, bolum, cik }: { iceride: boolean; avlu: () => void; bolum: (ad: Bolum) => void; cik: () => void }) {
  const satir = (ad: string, ikon: IkonAdi, git: () => void) => (
    <li key={ad}><button type="button" onClick={git}><Ikon ad={ikon} b={22} />{ad}</button></li>
  );
  return (
    <div className="oyun-menu" id="oyun-menu">
      <ul aria-label="Oyun">
        {iceride && satir("Avluya dön", "kapi", avlu)}
        {satir("Oyundan çık", "cik", cik)}
      </ul>
      <ul aria-label="Sitenin bölümleri">{SITE.map((s) => satir(s.ad, s.ikon, () => bolum(s.id)))}</ul>
    </div>
  );
}
