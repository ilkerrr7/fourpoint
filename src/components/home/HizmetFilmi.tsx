"use client";

import type { CSSProperties, ReactNode } from "react";
import type { SimgeAdi } from "../../../araclar/bomonti-ada/platform";
import { Simge } from "./Simge";
import "./hizmet-filmi.css";

/**
 * Hizmet anlatımının sahneleri (HizmetDetayi.tsx). Her hizmette sıra aynıdır:
 * önce "bu yoksa", sonra lib/hizmetler.ts'deki `yapiyoruz` maddelerinin her
 * birine bir sahne, en sonda teslim. Madde eklenince buraya sahnesi de eklenir.
 * `yazi` hem başlıktır hem seslendirilir. Zamanı kaydırma ilerletir; hareketler
 * hizmet-filmi.css'tedir: f-gel belirir, f-pat zıplayarak açılır, f-bas parmak
 * dokunur, f-dol çubuk büyür, f-yol yoldan akar. Ekrandaki kişi ve mesajlar
 * temsilidir, rakam yazılmaz.
 */

const LACIVERT = "#0B1424";
const GRI = "#DCD6CA";
const SOLUK = "#EDE9E0";

export type Renk = { renk: string; acik: string };
export type Sahne = { yazi: string; ciz: (r: Renk) => ReactNode };

const ge = (s: number, ek?: CSSProperties): CSSProperties => ({ animationDelay: `${s}s`, ...ek });
/** Kendi ortasından büyüyen parça */
const orta = (x: number, y: number, s: number): CSSProperties => ge(s, { transformOrigin: `${x}px ${y}px` });

/* ---- ortak parçalar (sahne 320 x 196) ---- */
function Yazi({ x, y, b = 12, renk = LACIVERT, orta: o, kalin = 600, children }: { x: number; y: number; b?: number; renk?: string; orta?: boolean; kalin?: number; children: ReactNode }) {
  return (
    <text x={x} y={y} fontSize={b} fill={renk} fontWeight={kalin} textAnchor={o ? "middle" : undefined}>
      {children}
    </text>
  );
}
const Kart = ({ x, y, w, h, r = 12, renk = "#fff" }: { x: number; y: number; w: number; h: number; r?: number; renk?: string }) => (
  <>
    <rect x={x} y={y + 3} width={w} height={h} rx={r} fill={LACIVERT} opacity="0.1" />
    <rect x={x} y={y} width={w} height={h} rx={r} fill={renk} />
  </>
);
const Cizgi = ({ x, y, w, h = 6, renk = GRI }: { x: number; y: number; w: number; h?: number; renk?: string }) => <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={renk} />;
const Kisi = ({ x, y, b = 1, renk }: { x: number; y: number; b?: number; renk: string }) => (
  <g transform={`translate(${x} ${y}) scale(${b})`}>
    <path d="M-11 26c0-9 4-14 11-14s11 5 11 14z" fill={renk} />
    <circle cy="4" r="7.5" fill="#9CCBE6" />
    <path d="M-7.6 3.5a7.6 7.6 0 0 1 15.200 0c-4-3-11-3-15.200 0z" fill={LACIVERT} />
  </g>
);
const Tik = ({ x, y, s, renk }: { x: number; y: number; s: number; renk: string }) => (
  <g className="f-pat" style={orta(x, y, s)}>
    <circle cx={x} cy={y} r="9" fill={renk} />
    <path d={`M${x - 4} ${y}l3 3 5-6`} fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
const Parmak = ({ x, y, s }: { x: number; y: number; s: number }) => (
  <g className="f-bas" style={orta(x, y, s)}>
    <circle cx={x} cy={y} r="13" fill={LACIVERT} opacity="0.16" />
    <circle cx={x} cy={y} r="7" fill={LACIVERT} opacity="0.8" />
  </g>
);
const Telefon = ({ x, y, w = 92, h = 172, children }: { x: number; y: number; w?: number; h?: number; children?: ReactNode }) => (
  <>
    <rect x={x} y={y} width={w} height={h} rx="15" fill={LACIVERT} />
    <rect x={x + 5} y={y + 5} width={w - 10} height={h - 10} rx="11" fill="#fff" />
    {children}
  </>
);
const Resim = ({ x, y, w, h, renk, acik, oynat }: { x: number; y: number; w: number; h: number; oynat?: boolean } & Renk) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx="6" fill={acik} />
    {oynat ? (
      <>
        <circle cx={x + w / 2} cy={y + h / 2} r="12" fill={renk} />
        <path d={`M${x + w / 2 - 4} ${y + h / 2 - 6}l10 6-10 6z`} fill="#fff" />
      </>
    ) : (
      <>
        <circle cx={x + w * 0.72} cy={y + h * 0.28} r={h * 0.11} fill="#1FA8E8" />
        <path d={`M${x + 4} ${y + h - 4}l${w * 0.28} -${h * 0.5} ${w * 0.2} ${h * 0.26} ${w * 0.14} -${h * 0.16} ${w * 0.3 - 4} ${h * 0.4}z`} fill={renk} />
      </>
    )}
  </g>
);

/* ---- sahneler ---- */
/** Kime: süzgeçler gelir, kalabalıktan uyan kişiler renklenir */
const kitle = (yazi: string, suzgec: string[]): Sahne => ({
  yazi,
  ciz: ({ renk }) => {
    const secili = [2, 5, 9, 12, 15, 18, 20];
    const en = suzgec.map((s) => s.length * 6.9 + 24);
    const bas = (320 - en.reduce((a, b) => a + b, 0) - 8 * (en.length - 1)) / 2;
    return (
      <>
        {suzgec.map((s, i) => {
          const x = bas + en.slice(0, i).reduce((a, b) => a + b + 8, 0);
          return (
            <g key={s} className="f-gel" style={ge(0.2 + i * 0.35)}>
              <rect x={x} y="16" width={en[i]} height="28" rx="14" fill={renk} />
              <Yazi x={x + en[i] / 2} y={34.5} orta renk="#fff">{s}</Yazi>
            </g>
          );
        })}
        {Array.from({ length: 21 }, (_, i) => {
          const x = 46 + (i % 7) * 38, y = 60 + Math.floor(i / 7) * 42;
          return (
            <g key={i}>
              <Kisi x={x} y={y} renk="#BDB7AA" />
              {secili.includes(i) && (
                <g className="f-pat" style={orta(x, y + 14, 1.4 + (i % 4) * 0.18)}>
                  <circle cx={x} cy={y + 12} r="20" fill={renk} opacity="0.18" />
                  <Kisi x={x} y={y} b={1.15} renk={renk} />
                </g>
              )}
            </g>
          );
        })}
      </>
    );
  },
});
/** Reklam telefonda görünür, düğmeye dokunulur, karşılığı gelir */
const gonderi = (yazi: string, pl: SimgeAdi, dugme: string, cevap: string, oynat = false): Sahne => ({
  yazi,
  ciz: (r) => (
    <>
      <Telefon x={56} y={12} w={104}>
        <Simge ad={pl} b={18} x={66} y={23} />
        <Yazi x={89} y={31} b={9}>isletmeniz</Yazi>
        <Yazi x={89} y={41} b={8} kalin={500} renk="#45505F">Sponsorlu</Yazi>
        <g className="f-gel" style={ge(0.3)}>
          <Resim x={66} y={48} w={84} h={78} {...r} oynat={oynat} />
        </g>
        <g className="f-nab" style={orta(108, 145, 1.4)}>
          <rect x="66" y="133" width="84" height="24" rx="8" fill={r.renk} />
          <Yazi x={108} y={149} b={10.5} renk="#fff" orta>{dugme}</Yazi>
        </g>
      </Telefon>
      <Parmak x={128} y={150} s={1.5} />
      <path className="f-ciz" style={ge(2)} d="M166 145C190 145 184 98 208 98" fill="none" stroke={r.renk} strokeWidth="3" strokeLinecap="round" pathLength="1" />
      <g className="f-pat" style={orta(250, 98, 2.5)}>
        <Kart x={190} y={70} w={118} h={54} />
        <Simge ad={pl} b={22} x={199} y={79} />
        <Yazi x={227} y={94} b={11}>{cevap}</Yazi>
        <Yazi x={200} y={115} b={9} kalin={500} renk="#45505F">isletmeniz · şimdi</Yazi>
      </g>
      <Tik x={304} y={72} s={3} renk="#1F63E6" />
    </>
  ),
});
/** Yazışma: 0 işletme, 1 müşteri */
const sohbet = (yazi: string, pl: SimgeAdi, satir: [0 | 1, string][], saat?: string): Sahne => ({
  yazi,
  ciz: ({ renk }) => (
    <>
      {saat && <rect width="320" height="196" fill="#1B2A44" />}
      {saat && <path d="M286 18a15 15 0 1 0 14 22 13 13 0 0 1-14-22z" fill="#F7F4EE" />}
      <Kart x={36} y={14} w={236} h={170} r={16} renk="#F7F4EE" />
      <path d="M36 30a16 16 0 0 1 16-16h204a16 16 0 0 1 16 16v14H36z" fill={renk} />
      <Simge ad={pl} b={20} x={46} y={19} />
      <Yazi x={74} y={33} renk="#fff">{saat ? `Saat ${saat}` : "İşletmeniz"}</Yazi>
      {satir.map(([kim, t], i) => {
        const w = Math.min(200, t.length * 6 + 22), x = kim ? 48 : 260 - w, y = 56 + i * 40;
        return (
          <g key={t} className="f-pat" style={orta(kim ? x : x + w, y + 30, 0.4 + i * 0.95)}>
            <rect x={x} y={y} width={w} height="31" rx="12" fill={kim ? "#fff" : renk} />
            <Yazi x={x + 11} y={y + 20} b={11} kalin={500} renk={kim ? LACIVERT : "#fff"}>{t}</Yazi>
          </g>
        );
      })}
    </>
  ),
});
/** Arama: yazı yazılır, sonuçlar gelir; `siz` ise en üste işletmeniz çıkar */
const arama = (yazi: string, pl: SimgeAdi, soru: string, siz: boolean): Sahne => ({
  yazi,
  ciz: ({ renk, acik }) => (
    <>
      <Kart x={40} y={14} w={240} h={34} r={17} />
      <Simge ad={pl} b={20} x={50} y={21} />
      <svg x="78" y="14" width="190" height="34">
        <g className="f-yaz" style={ge(0.2)}>
          <Yazi x={0} y={21.5}>{soru}</Yazi>
        </g>
      </svg>
      {[0, 1, 2].map((i) => {
        const biz = siz && i === 0;
        return (
          <g key={i} className={biz ? "f-pat" : "f-gel"} style={biz ? orta(160, 76, 2.1) : ge(1.3 + i * 0.2)}>
            <Kart x={40} y={58 + i * 44} w={240} h={37} r={10} renk={biz ? renk : "#fff"} />
            <circle cx="60" cy={76.5 + i * 44} r="10" fill={biz ? "#fff" : acik} />
            {biz && <path d="M55 76.5l3.5 3.5 6.5-7" fill="none" stroke={renk} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />}
            {biz || (!siz && i === 0) ? (
              <Yazi x={80} y={80.5 + i * 44} renk={biz ? "#fff" : LACIVERT}>{biz ? "Sizin işletmeniz" : "Rakibiniz"}</Yazi>
            ) : (
              <>
                <Yazi x={80} y={75 + i * 44} b={10.5}>{i === 1 ? "Semtinizdeki kuaförler" : "Saç bakımı rehberi"}</Yazi>
                <Yazi x={80} y={88 + i * 44} b={9} kalin={500} renk="#45505F">{i === 1 ? "rehber · liste" : "blog · yazı"}</Yazi>
              </>
            )}
          </g>
        );
      })}
      {siz && <Parmak x={232} y={80} s={2.9} />}
    </>
  ),
});
/** Kelimeler: tutulanlar kalır, boşa harcatanlar elenir */
const kelime = (yazi: string, tut: string[], ele: string[]): Sahne => ({
  yazi,
  ciz: ({ renk, acik }) => (
    <>
      <Kart x={20} y={16} w={134} h={164} />
      <Kart x={166} y={16} w={134} h={164} />
      <Yazi x={87} y={38} orta renk={renk}>Kalsın</Yazi>
      <Yazi x={233} y={38} orta renk="#45505F">Elensin</Yazi>
      {tut.map((t, i) => (
        <g key={t} className="f-gel" style={ge(0.4 + i * 0.35)}>
          <rect x="32" y={50 + i * 41} width="110" height="31" rx="10" fill={acik} />
          <Yazi x={42} y={70 + i * 41} b={11}>{t}</Yazi>
          <Tik x={130} y={65.5 + i * 41} s={0.8 + i * 0.35} renk={renk} />
        </g>
      ))}
      {ele.map((t, i) => (
        <g key={t} className="f-ele" style={ge(1.8 + i * 0.35)}>
          <rect x="178" y={50 + i * 41} width="110" height="31" rx="10" fill={SOLUK} />
          <Yazi x={188} y={70 + i * 41} b={11}>{t}</Yazi>
          <path className="f-ciz" style={ge(1.9 + i * 0.35)} pathLength="1" d={`M184 ${66 + i * 41}h98`} stroke="#8A8E98" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      ))}
    </>
  ),
});
/** Harita: iğneler düşer; `siz` ise yol işletmenize çizilir */
const harita = (yazi: string, siz: boolean): Sahne => ({
  yazi,
  ciz: ({ renk }) => {
    const igne = (x: number, y: number, c: string, b: number, s: number) => (
      <g key={x} className="f-dus" style={orta(x, y, s)}>
        <path transform={`translate(${x} ${y}) scale(${b})`} d="M0 0C-5-9-12-14-12-22a12 12 0 0 1 24 0C12-14 5-9 0 0z" fill={c} />
        <circle cx={x} cy={y - 22 * b} r={4.5 * b} fill="#fff" />
      </g>
    );
    return (
      <>
        <rect width="320" height="196" fill="#DDF1FC" />
        <path d="M0 128h320M104 0v196M222 0v196M0 52h320" stroke="#fff" strokeWidth="13" />
        <path d="M262 196c-4-28 20-44 58-44v44z" fill="#9CCBE6" />
        <rect x="124" y="70" width="78" height="42" rx="8" fill="#C3DDF2" />
        {[[20, 72], [56, 72], [20, 12], [126, 14], [170, 14], [244, 72], [20, 148], [126, 150]].map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="30" height="26" rx="5" fill="#F7F4EE" />
        ))}
        {siz && <path className="f-ciz" style={ge(1.7)} pathLength="1" d="M52 128H222V62" fill="none" stroke="#1F63E6" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />}
        <circle cx="52" cy="128" r="17" fill="#1F63E6" opacity="0.22" className="f-nab" style={orta(52, 128, 0)} />
        <circle cx="52" cy="128" r="8" fill="#1F63E6" stroke="#fff" strokeWidth="3" />
        {igne(140, 54, "#8A8E98", 0.9, 0.4)}
        {igne(276, 130, "#8A8E98", 0.9, 0.6)}
        {siz && igne(222, 54, "#0B1424", 1.5, 0.9)}
        {siz && (
          <g className="f-pat" style={orta(170, 160, 2.7)}>
            <Kart x={112} y={142} w={176} h={42} />
            <Yazi x={124} y={160} b={11}>Sizin işletmeniz</Yazi>
            <Yazi x={124} y={175} b={10} renk={renk}>Ara · Yol tarifi al</Yazi>
          </g>
        )}
      </>
    );
  },
});
/** İki reklam yarışır: iyi olan büyür, öteki söner */
const yaris = (yazi: string, adlar: [string, string] = ["Reklam A", "Reklam B"]): Sahne => ({
  yazi,
  ciz: (r) => (
    <>
      <g className="f-son" style={orta(92, 100, 1.8)}>
        <Kart x={40} y={28} w={104} h={136} />
        <Resim x={50} y={38} w={84} h={76} renk="#8A8E98" acik={SOLUK} />
        <Yazi x={92} y={134} orta>{adlar[0]}</Yazi>
        <Cizgi x={56} y={146} w={72} renk={SOLUK} />
        <rect className="f-dol" style={ge(0.5, { transformOrigin: "56px 149px" })} x="56" y="146" width="22" height="6" rx="3" fill="#8A8E98" />
      </g>
      <g className="f-buyu" style={orta(228, 100, 1.8)}>
        <Kart x={176} y={28} w={104} h={136} />
        <Resim x={186} y={38} w={84} h={76} {...r} />
        <Yazi x={228} y={134} orta>{adlar[1]}</Yazi>
        <Cizgi x={192} y={146} w={72} renk={SOLUK} />
        <rect className="f-dol" style={ge(0.5, { transformOrigin: "192px 149px" })} x="192" y="146" width="66" height="6" rx="3" fill={r.renk} />
      </g>
      <Tik x={286} y={26} s={2.3} renk="#1F63E6" />
    </>
  ),
});
/** Karşılaştırma çubukları; boylar temsilidir */
const grafik = (yazi: string, adlar: string[]): Sahne => ({
  yazi,
  ciz: ({ renk }) => {
    const ara = 232 / adlar.length, boy = [62, 98, 46, 78];
    return (
      <>
        <Kart x={28} y={14} w={264} h={168} />
        {[46, 76, 106, 136].map((y) => <path key={y} d={`M44 ${y}h232`} stroke={SOLUK} strokeWidth="1.5" />)}
        {adlar.map((a, i) => {
          const h = boy[i % 4], w = Math.min(44, ara - 22), x = 44 + ara * (i + 0.5);
          return (
            <g key={a}>
              <rect className="f-dol2" style={ge(0.3 + i * 0.3, { transformOrigin: `${x}px 142px` })} x={x - w / 2} y={142 - h} width={w} height={h} rx="7" fill={h > 90 ? renk : "#B9C3D3"} />
              <Yazi x={x} y={163} b={adlar.length > 3 ? 10 : 11} orta>{a}</Yazi>
              {h > 90 && <Tik x={x} y={142 - h - 13} s={1.6} renk="#1F63E6" />}
            </g>
          );
        })}
      </>
    );
  },
});
/** Liste: satırlar gelir, tek tek işaretlenir */
const liste = (yazi: string, baslik: string, satir: string[], pl?: SimgeAdi): Sahne => ({
  yazi,
  ciz: ({ renk, acik }) => {
    const ar = satir.length > 3 ? 33 : 42;
    return (
      <>
        <Kart x={48} y={12} w={224} h={172} r={16} />
        {pl && <Simge ad={pl} b={22} x={62} y={21} />}
        <Yazi x={pl ? 92 : 64} y={37} b={13}>{baslik}</Yazi>
        {satir.map((t, i) => (
          <g key={t} className="f-gel" style={ge(0.3 + i * 0.3)}>
            <rect x="60" y={50 + i * ar} width="200" height={ar - 7} rx="9" fill={acik} />
            <Yazi x={90} y={50 + i * ar + (ar - 7) / 2 + 4} b={11.5}>{t}</Yazi>
            <circle cx="75" cy={50 + i * ar + (ar - 7) / 2} r="8" fill="#fff" />
            <Tik x={75} y={50 + i * ar + (ar - 7) / 2} s={1.1 + i * 0.45} renk={renk} />
          </g>
        ))}
      </>
    );
  },
});
/** Ortadaki işten kanallara yayılır */
const kanallar = (yazi: string, merkez: SimgeAdi, pl: SimgeAdi[], adlar?: string[]): Sahne => ({
  yazi,
  ciz: ({ renk }) => {
    const n = pl.length;
    return (
      <>
        {pl.map((ad, i) => {
          const y = n === 1 ? 84 : 14 + (i * (168 - 40)) / (n - 1);
          return (
            <g key={ad}>
              <path className="f-ciz" style={ge(0.5 + i * 0.3)} pathLength="1" d={`M116 98C160 98 150 ${y + 20} 192 ${y + 20}`} fill="none" stroke={renk} strokeWidth="3" strokeLinecap="round" />
              <circle className="f-yol" r="5" fill={renk} style={ge(1.4 + i * 0.3, { offsetPath: `path("M116 98C160 98 150 ${y + 20} 192 ${y + 20}")` })} />
              <g className="f-pat" style={orta(212, y + 20, 0.9 + i * 0.3)}>
                <Simge ad={ad} b={40} x={194} y={y} />
                {adlar && <Yazi x={242} y={y + 24.5} b={11.5}>{adlar[i]}</Yazi>}
              </g>
            </g>
          );
        })}
        <circle cx="80" cy="98" r="46" fill={renk} opacity="0.14" className="f-nab" style={orta(80, 98, 0)} />
        <g className="f-pat" style={orta(80, 98, 0.1)}>
          <Simge ad={merkez} b={66} x={47} y={65} />
        </g>
      </>
    );
  },
});
/** Sitedeki olaylar tek tek ölçüme akar; `ikiYol` ise iki koldan gidip bir kez sayılır */
const olay = (yazi: string, pl: SimgeAdi, olaylar: string[], ikiYol = false): Sahne => ({
  yazi,
  ciz: ({ renk, acik }) => {
    const ar = 132 / olaylar.length;
    return (
      <>
        <Kart x={18} y={20} w={116} h={156} />
        <path d="M18 32a12 12 0 0 1 12-12h92a12 12 0 0 1 12 12v4H18z" fill={LACIVERT} />
        {["#1F63E6", "#1FA8E8", "#DDF1FC"].map((c, i) => <circle key={c} cx={30 + i * 9} cy="28" r="2.8" fill={c} />)}
        {olaylar.map((t, i) => {
          const y = 42 + i * ar, oy = y + (ar - 7) / 2;
          return (
            <g key={t}>
              <rect className="f-nab" style={orta(76, oy, 0.4 + i * 0.55)} x="28" y={y} width="96" height={ar - 7} rx="8" fill={acik} />
              <Yazi x={76} y={oy + 4} b={11} orta>{t}</Yazi>
              {!ikiYol && <circle className="f-yol" r="5.5" fill={renk} style={ge(0.6 + i * 0.55, { offsetPath: `path("M134 ${oy}C180 ${oy} 170 98 216 98")` })} />}
            </g>
          );
        })}
        {ikiYol ? (
          ["M134 72C170 40 190 40 222 82", "M134 124C170 156 190 156 222 114"].map((d, i) => (
            <g key={d}>
              <path d={d} fill="none" stroke={GRI} strokeWidth="3" strokeDasharray="2 7" strokeLinecap="round" />
              <circle className="f-yol f-surekli" r="6" fill={renk} style={ge(0.5, { offsetPath: `path("${d}")` })} />
              <Yazi x={178} y={i ? 172 : 32} b={10.5} orta>{i ? "Dönüşüm API'si" : "Meta Pikseli"}</Yazi>
            </g>
          ))
        ) : (
          <path d="M140 98h70" stroke={GRI} strokeWidth="3" strokeDasharray="2 7" strokeLinecap="round" />
        )}
        <Simge ad={pl} b={64} x={222} y={66} />
        <Tik x={286} y={68} s={ikiYol ? 2.2 : 1 + olaylar.length * 0.5} renk="#1F63E6" />
        {ikiYol && <g className="f-gel" style={ge(2.4)}><Yazi x={254} y={148} b={11} orta>Bir kez sayıldı</Yazi></g>}
      </>
    );
  },
});
/** Sayfa telefonda parça parça kurulur */
const site = (yazi: string): Sahne => ({
  yazi,
  ciz: (r) => (
    <>
      <Kart x={22} y={22} w={188} h={146} />
      <path d="M22 34a12 12 0 0 1 12-12h164a12 12 0 0 1 12 12v8H22z" fill={LACIVERT} />
      {["#1F63E6", "#1FA8E8", "#DDF1FC"].map((c, i) => <circle key={c} cx={36 + i * 10} cy="32" r="3" fill={c} />)}
      <g className="f-pat" style={orta(116, 78, 0.4)}><Resim x={32} y={52} w={168} h={54} {...r} /></g>
      <g className="f-pat" style={orta(70, 128, 0.9)}><Yazi x={32} y={126}>Cilt bakımı</Yazi><Yazi x={32} y={139} b={9} kalin={500} renk="#45505F">Bugün randevu var</Yazi></g>
      <g className="f-pat" style={orta(166, 128, 1.3)}><rect x="134" y="114" width="66" height="24" rx="8" fill={r.renk} /><Yazi x={167} y={130} b={10.5} orta renk="#fff">Yazın</Yazi></g>
      <g className="f-pat" style={orta(112, 152, 1.7)}>{[0, 1, 2].map((i) => <rect key={i} x={32 + i * 58} y="146" width="52" height="14" rx="5" fill={r.acik} />)}</g>
      <g className="f-kay" style={ge(2.2)}>
        <Telefon x={226} y={26} w={74} h={140}>
          <Resim x={235} y={38} w={56} h={42} {...r} />
          <Yazi x={235} y={94} b={9}>Cilt bakımı</Yazi><Yazi x={235} y={105} b={7.5} kalin={500} renk="#45505F">Bugün randevu</Yazi>
          <rect x="235" y="113" width="56" height="18" rx="6" fill={r.renk} />
          <rect x="235" y="136" width="56" height="18" rx="6" fill="#1F63E6" />
        </Telefon>
      </g>
      <Tik x={300} y={28} s={3} renk="#1F63E6" />
    </>
  ),
});
/** Kurgu: parçalar şeride dizilir, yazı ve ses eklenir */
const kurgu = (yazi: string): Sahne => ({
  yazi,
  ciz: (r) => (
    <>
      <Telefon x={124} y={8} w={72} h={108}>
        <Resim x={133} y={17} w={54} h={90} {...r} oynat />
        <g className="f-pat" style={orta(160, 92, 2)}><rect x="137" y="84" width="46" height="15" rx="5" fill={LACIVERT} /><Yazi x={160} y={95} b={9} orta renk="#fff">Yazı</Yazi></g>
      </Telefon>
      <Kart x={22} y={124} w={276} h={62} />
      {[[30, 70], [104, 48], [156, 86], [246, 44]].map(([x, w], i) => (
        <rect key={x} className="f-gel" style={ge(0.2 + i * 0.3)} x={x} y="132" width={w} height="22" rx="6" fill={i % 2 ? "#0B1424" : r.renk} />
      ))}
      <g className="f-gel" style={ge(1.6)}>
        {Array.from({ length: 43 }, (_, i) => { const h = 4 + Math.abs(Math.sin(i * 1.3) * Math.cos(i * 0.4)) * 14; return <rect key={i} x={30 + i * 6.1} y={170 - h / 2} width="3" height={h.toFixed(1)} rx="1.5" fill="#1FA8E8" />; })}
      </g>
      <g className="f-tara" style={ge(0.3)}><path d="M30 126v58" stroke={LACIVERT} strokeWidth="2.5" strokeLinecap="round" /><circle cx="30" cy="127" r="5" fill={LACIVERT} /></g>
    </>
  ),
});
/** Tek videodan boylar */
const boylar = (yazi: string, hedef: [string, number, number][]): Sahne => ({
  yazi,
  ciz: (r) => {
    const top = hedef.reduce((a, [, w]) => a + w + 16, -16);
    return (
      <>
        <g className="f-pat" style={orta(66, 92, 0.1)}>
          <Kart x={16} y={56} w={100} h={72} /><Resim x={22} y={62} w={88} h={60} {...r} oynat />
        </g>
        {hedef.map(([ad, w, h], i) => {
          const x = 142 + (162 - top) / 2 + hedef.slice(0, i).reduce((a, [, g]) => a + g + 16, 0);
          return (
            <g key={ad} className="f-pat" style={orta(66, 92, 0.9 + i * 0.5)}>
              <Kart x={x} y={88 - h / 2} w={w} h={h} r={9} /><Resim x={x + 4} y={92 - h / 2} w={w - 8} h={h - 8} {...r} />
              <Yazi x={x + w / 2} y={88 + h / 2 + 19} b={10.5} orta>{ad}</Yazi>
            </g>
          );
        })}
      </>
    );
  },
});
/** Aylık takvim dolar, onay gelir */
const takvim = (yazi: string, pl: SimgeAdi[]): Sahne => ({
  yazi,
  ciz: ({ renk, acik }) => (
    <>
      <Kart x={44} y={14} w={232} h={168} r={14} />
      <path d="M44 28a14 14 0 0 1 14-14h204a14 14 0 0 1 14 14v12H44z" fill={renk} />
      <Yazi x={160} y={32} orta renk="#fff">Bu ay</Yazi>
      {Array.from({ length: 28 }, (_, i) => <rect key={i} x={54 + (i % 7) * 30.5} y={48 + Math.floor(i / 7) * 32.5} width="27" height="28" rx="6" fill={acik} />)}
      {[1, 4, 7, 10, 12, 15, 18, 20, 23, 26].map((g, i) => {
        const x = 54 + (g % 7) * 30.5 + 2.5, y = 48 + Math.floor(g / 7) * 32.5 + 3;
        return <g key={g} className="f-pat" style={orta(x + 11, y + 11, 0.3 + i * 0.2)}><Simge ad={pl[i % pl.length]} b={22} x={x} y={y} /></g>;
      })}
      <Tik x={272} y={20} s={2.7} renk="#1F63E6" />
    </>
  ),
});
/** Mağaza: ürün sepete, sepetten kargoya */
const magaza = (yazi: string): Sahne => ({
  yazi,
  ciz: (r) => (
    <>
      <Kart x={16} y={22} w={124} h={148} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i} className="f-gel" style={ge(0.2 + i * 0.2)}>
          <Resim x={26 + (i % 2) * 55} y={32 + Math.floor(i / 2) * 66} w={49} h={40} {...r} />
          <Yazi x={26 + (i % 2) * 55} y={84 + Math.floor(i / 2) * 66} b={8.5} kalin={500}>{["Gömlek", "Çanta", "Kazak", "Şapka"][i]}</Yazi>
        </g>
      ))}
      <Parmak x={106} y={54} s={1} />
      <path className="f-ciz" style={ge(1.4)} pathLength="1" d="M142 70C160 50 170 60 180 74" fill="none" stroke={r.renk} strokeWidth="3" strokeLinecap="round" />
      <g className="f-pat" style={orta(200, 98, 1.5)}><Simge ad="sepet" b={52} x={174} y={72} /></g>
      <path className="f-ciz" style={ge(2.3)} pathLength="1" d="M230 98h20" stroke={r.renk} strokeWidth="3" strokeLinecap="round" />
      <g className="f-pat" style={orta(278, 98, 2.5)}>
        <rect x="256" y="76" width="46" height="44" rx="6" fill="#1FA8E8" /><path d="M273 76h12v44h-12z" fill="#DDF1FC" />
      </g>
      <Tik x={302} y={74} s={3} renk="#1F63E6" />
    </>
  ),
});
/** Kişi siteye bakar, almadan uzaklaşır */
const uzak = (yazi: string): Sahne => ({
  yazi,
  ciz: (r) => (
    <>
      <path d="M0 158h320v38H0z" fill={r.renk} opacity="0.14" />
      <Kart x={30} y={28} w={128} h={130} />
      <path d="M30 40a12 12 0 0 1 12-12h104a12 12 0 0 1 12 12v6H30z" fill={LACIVERT} />
      <Resim x={42} y={56} w={104} h={58} {...r} />
      <Yazi x={42} y={128} b={10.5}>Keten gömlek</Yazi><rect x="42" y="134" width="66" height="17" rx="6" fill={r.renk} /><Yazi x={75} y={146} b={9} orta renk="#fff">Sepete ekle</Yazi>
      <g className="f-git" style={ge(0.9)}>
        <Kisi x={190} y={104} b={2} renk="#1FA8E8" />
        <g className="f-gel" style={ge(0.3)}><Kart x={186} y={62} w={92} h={28} r={14} /><Yazi x={232} y={80} b={11} orta>Sonra bakarım</Yazi></g>
      </g>
    </>
  ),
});

/** Kalp yağar, takvim boş kalır */
const begeni = (yazi: string, pl: SimgeAdi): Sahne => ({
  yazi,
  ciz: (r) => (
    <>
      <Telefon x={40} y={12} w={104}>
        <Simge ad={pl} b={18} x={50} y={23} />
        <Yazi x={73} y={36} b={9}>isletmeniz</Yazi>
        <Yazi x={50} y={156} b={8.5} kalin={500} renk="#45505F">Beğeni · Yorum · Kaydet</Yazi>
        <Resim x={50} y={48} w={84} h={92} {...r} />
      </Telefon>
      {[[66, 120], [96, 96], [122, 124], [82, 70], [118, 64]].map(([x, y], i) => (
        <path key={x} className="f-pat" style={orta(x, y, 0.3 + i * 0.3)} d={`M${x} ${y + 9}c-15-9-13-22-4-21 2 0 4 2 4 4 0-2 2-4 4-4 9-1 11 12-4 21z`} fill="#fff" stroke={r.renk} strokeWidth="2.5" />
      ))}
      <g className="f-gel" style={ge(1.9)}>
        <Kart x={178} y={34} w={120} h={124} />
        <path d="M178 46a12 12 0 0 1 12-12h96a12 12 0 0 1 12 12v12H178z" fill="#8A8E98" />
        {Array.from({ length: 9 }, (_, i) => <rect key={i} x={188 + (i % 3) * 35} y={66 + Math.floor(i / 3) * 22} width="30" height="17" rx="5" fill={SOLUK} />)}
      </g>
      <g className="f-pat" style={orta(238, 145, 2.6)}><Yazi x={238} y={149} orta renk="#45505F">Randevu yok</Yazi></g>
    </>
  ),
});
/** Ölçüm yok: hareketler soru işaretine gider */
const bilinmez = (yazi: string, olaylar: string[]): Sahne => ({
  yazi,
  ciz: ({ acik }) => {
    const ar = 132 / olaylar.length;
    return (
      <>
        <Kart x={18} y={20} w={116} h={156} />
        <path d="M18 32a12 12 0 0 1 12-12h92a12 12 0 0 1 12 12v4H18z" fill="#8A8E98" />
        {olaylar.map((t, i) => {
          const y = 42 + i * ar, oy = y + (ar - 7) / 2;
          return (
            <g key={t}>
              <rect x="28" y={y} width="96" height={ar - 7} rx="8" fill={acik} />
              <Yazi x={76} y={oy + 4} b={11} orta>{t}</Yazi>
              <circle className="f-yol" r="5.5" fill="#8A8E98" style={ge(0.3 + i * 0.5, { offsetPath: `path("M134 ${oy}C180 ${oy} 170 98 216 98")` })} />
            </g>
          );
        })}
        <circle cx="254" cy="98" r="40" fill="#fff" stroke="#8A8E98" strokeWidth="4" strokeDasharray="7 8" />
        <g className="f-pat" style={orta(254, 98, 1.9)}><Yazi x={254} y={115} b={48} orta renk="#45505F">?</Yazi></g>
      </>
    );
  },
});
/** Yorulan reklam kalkar, yenisi gelir */
const degis = (yazi: string, eski: string, yeniAd: string): Sahne => ({
  yazi,
  ciz: (r) => (
    <>
      <g className="f-son" style={orta(100, 100, 1.1)}>
        <Kart x={46} y={28} w={108} h={140} />
        <Resim x={56} y={38} w={88} h={84} renk="#8A8E98" acik={SOLUK} />
        <Yazi x={100} y={146} orta renk="#45505F">{eski}</Yazi>
      </g>
      <path className="f-ciz" style={ge(1.5)} pathLength="1" d="M146 40C168 14 190 14 206 32" fill="none" stroke={r.renk} strokeWidth="4" strokeLinecap="round" />
      <g className="f-pat" style={orta(226, 100, 2)}>
        <Kart x={172} y={28} w={108} h={140} />
        <Resim x={182} y={38} w={88} h={84} {...r} oynat />
        <Yazi x={226} y={146} orta>{yeniAd}</Yazi>
      </g>
      <Tik x={280} y={30} s={2.8} renk="#1F63E6" />
    </>
  ),
});
/** Listenizdeki kişilerden benzerleri bulunur */
const benzer = (yazi: string): Sahne => ({
  yazi,
  ciz: ({ renk }) => (
    <>
      <Kart x={16} y={24} w={92} h={150} />
      <Yazi x={62} y={44} b={11} orta>Listeniz</Yazi>
      {[0, 1, 2].map((i) => <g key={i} className="f-gel" style={ge(0.2 + i * 0.25)}><Kisi x={38} y={54 + i * 38} renk={renk} /><Yazi x={54} y={74 + i * 38} b={9.5} kalin={500}>{["Ayşe", "Mehmet", "Elif"][i]}</Yazi></g>)}
      <path className="f-ciz" style={ge(1.1)} pathLength="1" d="M114 98h34M140 89l9 9-9 9" fill="none" stroke={renk} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      {Array.from({ length: 12 }, (_, i) => {
        const x = 180 + (i % 4) * 37, y = 30 + Math.floor(i / 3.99) * 50;
        return <g key={i} className="f-pat" style={orta(x, y + 14, 1.6 + i * 0.14)}><Kisi x={x} y={y} b={1.15} renk={renk} /></g>;
      })}
    </>
  ),
});
/** Mesai saatinde bütçe açık, gece kısık */
const saatler = (yazi: string): Sahne => ({
  yazi,
  ciz: ({ renk }) => (
    <>
      <Kart x={20} y={16} w={280} h={164} />
      {Array.from({ length: 12 }, (_, i) => {
        const gun = i > 2 && i < 9, h = gun ? 62 + (i % 3) * 12 : 16, x = 32 + i * 21.6;
        return <rect key={i} className="f-dol2" style={ge(0.3 + i * 0.14, { transformOrigin: `${x}px 146px` })} x={x} y={146 - h} width="15" height={h} rx="5" fill={gun ? renk : "#C9CED8"} />;
      })}
      <g className="f-pat" style={orta(160, 42, 1.9)}><circle cx="160" cy="40" r="11" fill="#1FA8E8" /></g>
      <g className="f-pat" style={orta(54, 106, 2.3)}><path d="M58 96a11 11 0 1 0 9 16 9.500 9.500 0 0 1-9-16z" fill={LACIVERT} /></g>
      <Yazi x={54} y={166} b={11} orta>Gece</Yazi><Yazi x={160} y={166} b={11} orta>Mesai</Yazi><Yazi x={266} y={166} b={11} orta>Gece</Yazi>
    </>
  ),
});
/** Profil vitrini: dolu iken düzenli, değilken aylar önce bırakılmış */
const vitrin = (yazi: string, pl: SimgeAdi, dolu: boolean): Sahne => ({
  yazi,
  ciz: (r) => (
    <>
      <Kart x={56} y={10} w={208} h={176} r={16} />
      <Simge ad={pl} b={34} x={68} y={19} renk={dolu ? undefined : "#8A8E98"} />
      <Yazi x={112} y={34}>isletmeniz</Yazi><Yazi x={112} y={49} b={9.5} kalin={500} renk="#45505F">{dolu ? "Randevu için yazın · Şişli" : "Biyografi yok"}</Yazi>
      {[0, 1, 2, 3].map((i) => <circle key={i} className={dolu ? "f-pat" : undefined} style={orta(84 + i * 32, 73, 0.3 + i * 0.2)} cx={84 + i * 32} cy="73" r="11" fill={dolu ? r.acik : SOLUK} stroke={dolu ? r.renk : GRI} strokeWidth="2.5" />)}
      {Array.from({ length: 6 }, (_, i) => {
        const x = 68 + (i % 3) * 62, y = 92 + Math.floor(i / 3) * 46;
        return <g key={i} className={dolu ? "f-pat" : "f-ele"} style={orta(x + 29, y + 20, 1 + i * 0.25)}><Resim x={x} y={y} w={58} h={42} renk={dolu ? r.renk : "#8A8E98"} acik={dolu ? r.acik : SOLUK} oynat={i === 1} /></g>;
      })}
      {dolu ? <Tik x={262} y={16} s={2.8} renk="#1F63E6" /> : (
        <g className="f-pat" style={orta(160, 120, 2)}><rect x="84" y="102" width="152" height="34" rx="12" fill={LACIVERT} /><Yazi x={160} y={123} b={11.5} orta renk="#fff">Son paylaşım aylar önce</Yazi></g>
      )}
    </>
  ),
});
/** QR okutulur, yorum gelir, yanıt yazılır */
const yorum = (yazi: string): Sahne => ({
  yazi,
  ciz: ({ renk }) => (
    <>
      <Kart x={20} y={40} w={92} h={112} />
      {Array.from({ length: 25 }, (_, i) => (i * 7 + Math.floor(i / 5) * 3) % 4 === 0 || [0, 4, 20].includes(i) ? <rect key={i} x={32 + (i % 5) * 14} y={52 + Math.floor(i / 5) * 14} width="12" height="12" rx="2" fill={LACIVERT} /> : null)}
      <Yazi x={66} y={141} b={10.5} orta>Bizi yorumla</Yazi>
      <path className="f-ciz" style={ge(0.7)} pathLength="1" d="M116 96h20" stroke={renk} strokeWidth="4" strokeLinecap="round" />
      <g className="f-gel" style={ge(1)}>
        <Kart x={144} y={28} w={158} h={80} />
        <Kisi x={164} y={38} renk={renk} /><Yazi x={184} y={56} b={11}>Müşteriniz</Yazi>
        <Yazi x={156} y={98} b={10} kalin={500}>İlgili ve temizdi.</Yazi>
      </g>
      {[0, 1, 2, 3, 4].map((i) => <path key={i} className="f-pat" style={orta(164 + i * 23, 74, 1.4 + i * 0.22)} transform={`translate(${153 + i * 23} 63)`} d="M11 0l3.300 7.200 7.700.9-5.700 5.300 1.500 7.700L11 17.300l-6.800 3.800 1.500-7.700L0 8.100l7.700-.9z" fill="#1FA8E8" />)}
      <g className="f-pat" style={orta(290, 130, 3)}><rect x="172" y="120" width="130" height="34" rx="12" fill={renk} /><Yazi x={237} y={141} b={11} orta renk="#fff">Teşekkür ederiz!</Yazi></g>
    </>
  ),
});
/** Sayfa açılmaz, kişi gider */
const yavas = (yazi: string): Sahne => ({
  yazi,
  ciz: () => (
    <>
      <path d="M0 166h320v30H0z" fill={LACIVERT} opacity="0.08" />
      <Telefon x={54} y={12} w={96} h={156}>
        <rect x="66" y="28" width="72" height="44" rx="6" fill={SOLUK} /><Cizgi x={66} y={82} w={60} renk={SOLUK} /><Cizgi x={66} y={94} w={44} renk={SOLUK} />
        <Yazi x={102} y={120} b={10.5} orta renk="#45505F">Açılıyor…</Yazi>
        <rect x="68" y="130" width="68" height="7" rx="3.5" fill={SOLUK} />
        <rect className="f-dol" style={ge(0.2, { transformOrigin: "68px 133px", animationDuration: "2.4s" })} x="68" y="130" width="22" height="7" rx="3.5" fill="#8A8E98" />
      </Telefon>
      <g className="f-git" style={ge(1)}>
        <Kisi x={192} y={110} b={2.1} renk="#1FA8E8" />
        <g className="f-pat" style={orta(226, 84, 0.6)}><Kart x={184} y={64} w={82} h={30} r={14} /><Yazi x={225} y={83} b={11.5} orta>Vazgeçtim</Yazi></g>
      </g>
    </>
  ),
});
/** Siz bir yerdesiniz, müşteri başka yerde */
const bosta = (yazi: string, siz: SimgeAdi, orada: SimgeAdi): Sahne => ({
  yazi,
  ciz: ({ renk }) => (
    <>
      <g className="f-gel" style={ge(0.1)}>
        <Kart x={16} y={34} w={100} h={128} />
        <Simge ad={siz} b={46} x={43} y={50} />
        <Yazi x={66} y={122} orta>Reklamınız</Yazi><Yazi x={66} y={138} b={9.5} kalin={500} renk="#45505F" orta>sadece burada</Yazi>
      </g>
      <path className="f-ciz" style={ge(0.7)} pathLength="1" d="M122 98h46" stroke="#0B1424" strokeWidth="4" strokeLinecap="round" />
      <g className="f-pat" style={orta(150, 98, 1.3)}><circle cx="150" cy="98" r="15" fill="#0B1424" /><path d="M144 92l12 12M156 92l-12 12" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" /></g>
      <circle cx="244" cy="98" r="70" fill={renk} opacity="0.12" />
      <g className="f-pat" style={orta(244, 56, 1.7)}><Simge ad={orada} b={46} x={221} y={33} /></g>
      {Array.from({ length: 6 }, (_, i) => <g key={i} className="f-pat" style={orta(208 + (i % 3) * 36, 104, 2 + i * 0.2)}><Kisi x={208 + (i % 3) * 36} y={88 + Math.floor(i / 3) * 36} b={1.1} renk="#1FA8E8" /></g>)}
    </>
  ),
});
/** Video açılır, parmak geçip gider */
const gecilir = (yazi: string): Sahne => ({
  yazi,
  ciz: (r) => (
    <>
      <svg x="106" y="10" width="108" height="176" viewBox="0 0 108 176">
        <rect width="108" height="176" rx="17" fill={LACIVERT} /><rect x="6" y="6" width="96" height="164" rx="12" fill="#fff" />
        <g className="f-cik" style={ge(1.3)}>
          <Resim x={10} y={10} w={88} h={156} renk="#8A8E98" acik={SOLUK} oynat />
          <Yazi x={54} y={150} b={11} orta>Videonuz</Yazi>
          <g transform="translate(0 164)"><Resim x={10} y={10} w={88} h={156} {...r} oynat /><Yazi x={54} y={150} b={11} orta>Başka video</Yazi></g>
        </g>
      </svg>
      <Parmak x={196} y={120} s={0.9} />
      <g className="f-gel" style={ge(0.3)}><Kart x={22} y={70} w={70} h={34} /><Yazi x={57} y={91} b={12} orta>1. saniye</Yazi></g>
      <g className="f-pat" style={orta(262, 87, 2.3)}><Kart x={228} y={70} w={70} h={34} renk="#0B1424" /><Yazi x={263} y={91} b={12} orta renk="#fff">Geçti</Yazi></g>
    </>
  ),
});
/** Video kapağı kurulur */
const kapak = (yazi: string, baslik: string): Sahne => ({
  yazi,
  ciz: (r) => (
    <>
      <Kart x={52} y={12} w={216} h={172} r={14} />
      <g className="f-pat" style={orta(160, 72, 0.2)}><Resim x={62} y={22} w={196} h={104} {...r} /></g>
      <g className="f-kay" style={ge(0.9)}><rect x="72" y="84" width="120" height="30" rx="8" fill={LACIVERT} /><Yazi x={132} y={104} b={13} orta renk="#fff">{baslik}</Yazi></g>
      <g className="f-pat" style={orta(226, 60, 1.5)}><circle cx="226" cy="60" r="17" fill="#fff" /><path d="M221 51l14 9-14 9z" fill={r.renk} /></g>
      <g className="f-gel" style={ge(2)}><Yazi x={64} y={148}>Lazer acıtır mı? Uzmanı anlatıyor</Yazi></g>
      <g className="f-gel" style={ge(2.3)}><Yazi x={64} y={166} b={10} kalin={500} renk="#45505F">isletmeniz · Bölümler · Randevu bağlantısı</Yazi></g>
      <Tik x={264} y={18} s={2.9} renk="#1F63E6" />
    </>
  ),
});

/** Sıra: bu yoksa, `yapiyoruz` maddeleri, teslim */
export const FILM: Record<string, Sahne[]> = {
  "instagram-reklam": [
    begeni("Beğeni gelir, randevu gelmez.", "instagram"),
    kanallar("Önce istediğiniz sonucu seçeriz.", "instagram", ["whatsapp", "form", "site", "sepet"], ["Mesaj", "Randevu", "Ziyaret", "Satış"]),
    kitle("Reklamı kimin göreceğini seçeriz.", ["Konum", "Yaş", "İlgi alanı"]),
    boylar("Her alana kendi ölçüsünde hazırlarız.", [["9:16", 46, 82], ["4:5", 50, 62], ["1:1", 46, 46]]),
    yaris("Reklamları yarıştırır, kazananı büyütürüz."),
    degis("Yorulan reklamı yenisiyle değiştiririz.", "Yoruldu", "Yeni"),
    liste("Onayınız olmadan yayına girmez.", "Size teslim ettiğimiz", ["Kampanya planı", "Yeni kreatifler", "Haftalık özet", "Aylık rapor"], "instagram"),
  ],
  "facebook-reklam": [
    bosta("Facebook'taki müşterinin sizden haberi olmaz.", "instagram", "facebook"),
    gonderi("Siteye gitmeden formu doldurur.", "facebook", "Form doldur", "Yeni form"),
    kitle("Yaşa, konuma ve ilgi alanına göre seçeriz.", ["Yaş", "Konum", "İlgi alanı"]),
    benzer("Müşterilerinize benzeyenleri buluruz."),
    kanallar("Ürün kataloğunuz reklama dönüşür.", "sepet", ["facebook", "instagram"], ["Facebook", "Instagram"]),
    kanallar("Bütçe, daha ucuza sonuç veren yere gider.", "meta", ["facebook", "instagram"], ["Facebook", "Instagram"]),
    grafik("İki platformu ayrı ayrı görürsünüz.", ["Instagram", "Facebook"]),
  ],
  retargeting: [
    uzak("Müşteri bakar, almadan çıkar."),
    kitle("Bakıp çıkanları ayrı kitlelere ayırırız.", ["Siteye giren", "Videoyu izleyen"]),
    magaza("Yarım kalan sepeti hatırlatırız."),
    gonderi("Baktığı ürün yeniden karşısına çıkar.", "instagram", "Ürüne dön", "Geri geldi"),
    degis("Çok gösterilen reklamı değiştiririz.", "Çok görüldü", "Yeni"),
    grafik("Sizi tanıyanlarla yeni gelenleri ayrı görürsünüz.", ["Yeni", "Sizi tanıyan"]),
  ],
  "olcum-altyapisi": [
    bilinmez("Hangi reklam müşteri getirdi, bilemezsiniz.", ["Form", "WhatsApp", "Satış"]),
    olay("Piksel ve Dönüşüm API'si birlikte çalışır.", "meta", ["Form", "WhatsApp", "Satış"], true),
    kelime("Aynı olay iki kez sayılmaz.", ["Form", "WhatsApp", "Satış"], ["Form, ikinci", "Tekrar", "Çift satış"]),
    olay("Sizin için önemli olanı ölçeriz.", "meta", ["Form", "WhatsApp", "Arama", "Randevu", "Satış"]),
    liste("Tek tek dener, hepsinin çalıştığından emin oluruz.", "Kurulum denemesi", ["Form ulaştı", "WhatsApp ulaştı", "Satış ulaştı"], "meta"),
    kanallar("Siteniz yoksa mesajlardan ölçeriz.", "meta", ["instagram", "form"], ["Mesaj", "Form"]),
    liste("Neyin ölçüldüğünü yazılı alırsınız.", "Kurulum özeti", ["Ölçülen olaylar", "Nerede ölçülüyor", "Deneme sonucu"], "meta"),
  ],
  raporlama: [
    bilinmez("Rakam yoksa göz kararı iş yaparsınız.", ["Ne harcandı", "Ne geldi", "Kaça mal oldu"]),
    liste("Hepsini tek sayfada toplarız.", "Rapor", ["Harcama", "Gelen sonuç", "Sonuç başı maliyet"]),
    yaris("En iyi ve en zayıf reklamı sebebiyle gösteririz.", ["En zayıf", "En iyi"]),
    grafik("Her ayı öncekiyle karşılaştırırız.", ["Geçen ay", "Bu ay"]),
    liste("Gelecek ayın planını yazarız.", "Gelecek ay", ["Ne sürecek", "Ne değişecek", "Ne denenecek"]),
    sohbet("Haftalık özet WhatsApp grubunuza gelir.", "whatsapp", [[0, "Haftanın özeti hazır."], [0, "Harcama ve sonuçlar içinde."], [1, "Gördüm, sağ olun."]]),
  ],
  "google-arama": [
    arama("Müşteri arıyor, rakibinizi buluyor.", "google", "en yakın kuaför", false),
    arama("Almak isteyenin yazdığı kelimeleri seçeriz.", "google", "en yakın kuaför", true),
    kelime("Boşa para harcatan kelimeleri çıkarırız.", ["fiyatı", "randevu", "en yakın"], ["ücretsiz", "iş ilanı", "nasıl yapılır"]),
    yaris("Başlıkları dener, iyi olanla devam ederiz.", ["Başlık A", "Başlık B"]),
    saatler("Mesai dışında bütçeyi kısarız."),
    grafik("Hangi kelime ne getirdi, görürsünüz.", ["fiyatı", "randevu", "en yakın"]),
  ],
  "google-haritalar": [
    harita("Müşteri yakınınızda, ama sizi bulamıyor.", false),
    liste("Profilinizi kurar, doğrulatırız.", "İşletme Profili", ["Kurulum", "Sahiplik", "Doğrulama"], "haritalar"),
    liste("Bilgileri eksiksiz doldururuz.", "İşletme Profili", ["Kategori", "Hizmetler", "Çalışma saatleri", "Açıklama"], "haritalar"),
    vitrin("Gerçek fotoğraf ve video yükleriz.", "haritalar", true),
    yorum("Yorum istemenizi kolaylaştırır, gelenleri yanıtlarız."),
    harita("Kaç kişi aradı, kaçı yol tarifi aldı, görürsünüz.", true),
  ],
  "performance-max": [
    bosta("Google'da aramayanın sizden haberi olmaz.", "google", "youtube"),
    kanallar("Tek kampanya, bütün Google kanalları.", "ads", ["google", "youtube", "haritalar", "gmail"], ["Arama", "YouTube", "Haritalar", "Gmail"]),
    liste("Görselleri, videoları ve metinleri hazırlarız.", "Öğe grubu", ["Görseller", "Videolar", "Başlıklar", "Açıklamalar"], "ads"),
    benzer("Google'a nasıl müşteri aradığınızı anlatırız."),
    kelime("İstemediğiniz yerlerde reklamı kapatırız.", ["Yeni müşteri", "Uygun video", "Yakın bölge"], ["Marka adınız", "Alakasız video", "İstenmeyen yer"]),
    grafik("Hangi kanal işe yaradı, görürsünüz.", ["Arama", "YouTube", "Harita", "Gmail"]),
  ],
  "donusum-takibi": [
    bilinmez("Tıklayan çok, müşteri olan belli değil.", ["Aradı", "Yazdı", "Form doldurdu"]),
    liste("Google Etiketi'ni ve GA4'ü kurarız.", "Kurulum", ["Google Etiketi", "GA4", "Deneme"], "analytics"),
    olay("Arayanı, yazanı, form dolduranı ayrı sayarız.", "analytics", ["Form", "Telefon", "WhatsApp", "Randevu"]),
    liste("Çerez onayına uygun ölçeriz.", "Çerez tercihi", ["Gerekli çerezler", "Ölçüm izni", "Reklam izni"], "analytics"),
    grafik("Her kelimenin kaça mal olduğunu çıkarırız.", ["fiyatı", "randevu", "en yakın"]),
    kelime("Tıklamayı değil, müşteriyi görürsünüz.", ["Aradı", "Yazdı", "Form geldi"], ["Yanlış tıklama", "Hemen çıktı", "Baktı geçti"]),
  ],
  "web-sitesi": [
    yavas("Sayfa geç açılırsa müşteri beklemez, çıkar."),
    site("Telefonda hızlı açılan sayfa kurarız."),
    kanallar("Ziyaretçi tek dokunuşla ulaşır.", "site", ["whatsapp", "telefon", "haritalar", "form"], ["WhatsApp", "Arama", "Konum", "Form"]),
    liste("KVKK ve çerez onayı hazır gelir.", "Form", ["KVKK onay kutusu", "Çerez tercihi", "Gönder"], "form"),
    olay("Ölçümü kurulu teslim ederiz.", "analytics", ["Form", "WhatsApp", "Arama"]),
    liste("Alan adını ve SSL'i biz hallederiz.", "Kurulum", ["Alan adı", "Barındırma", "SSL"], "site"),
    liste("Yayında ve denenmiş bir site alırsınız.", "Teslim", ["Yayında", "Ölçümü kurulu", "Telefonda denendi"], "site"),
  ],
  "icerik-reels": [
    gecilir("İlk saniyede ilgi çekmeyen videoyu kimse izlemez."),
    liste("Ne çekeceğinizi yazarız.", "Çekim listesi", ["Ne çekilecek", "Nereden çekilecek", "Kaç saniye sürecek"], "video"),
    degis("Eski videolarınızı yeniden kurgularız.", "Eski video", "Yeni kurgu"),
    yaris("Farklı açılışları deneriz.", ["Açılış A", "Açılış B"]),
    boylar("Aynı videoyu her ölçüde hazırlarız.", [["Reels", 50, 90], ["Akış", 50, 62], ["Kare", 46, 46]]),
    kurgu("Kurguyu ve sesi yapay zekâyla hızlandırırız."),
    takvim("Videolarınız paylaşıma hazır gelir.", ["instagram", "tiktok", "youtube"]),
  ],
  "sosyal-medya": [
    vitrin("Profil boşsa reklamdan gelen güvenmez.", "instagram", false),
    takvim("Aylık takvimi onayınıza sunarız.", ["instagram", "facebook", "tiktok"]),
    vitrin("Profilinizin vitrinini kurarız.", "instagram", true),
    kanallar("Paylaşımları düzenli yayınlarız.", "video", ["instagram", "facebook", "tiktok"], ["Instagram", "Facebook", "TikTok"]),
    sohbet("Yorumları ve mesajları takip ederiz.", "instagram", [[1, "Cumartesi açık mısınız?"], [0, "Açığız, bekleriz."], [1, "Teşekkürler!"]]),
    grafik("Ay sonunda özetini görürsünüz.", ["Takipçi", "Erişim", "Etkileşim"]),
  ],
  tiktok: [
    vitrin("Hesabınız yoksa TikTok'taki müşteri sizi görmez.", "tiktok", false),
    liste("İşletme hesabınızı kurarız.", "TikTok hesabı", ["İşletme hesabı", "Profil", "Bağlantılar"], "tiktok"),
    kurgu("Görüntünüzü TikTok temposuna göre kurgularız."),
    takvim("Takvimi hazırlar, onayınızla paylaşırız.", ["tiktok"]),
    gonderi("İsterseniz reklamını da yönetiriz.", "tiktok", "Profili gör", "Yeni ziyaret", true),
    grafik("İzlenmeyi ve etkileşimi görürsünüz.", ["İzlenme", "Beğeni", "Yorum"]),
  ],
  youtube: [
    vitrin("Kapağına özenilmeyen videoya kimse tıklamaz.", "youtube", false),
    liste("Kanalı düzene sokarız.", "Kanal", ["Kapak", "Açıklama", "Oynatma listeleri"], "youtube"),
    liste("Konuları ve çekim notlarını yazarız.", "Çekim notu", ["Konu", "Anlatılacaklar", "Açılış cümlesi"], "youtube"),
    boylar("Uzun videodan Shorts çıkarırız.", [["Shorts", 42, 78], ["Shorts ", 42, 78]]),
    kapak("Başlığı ve kapağı hazırlarız.", "Nasıl yapılır?"),
    grafik("Her ay kanalın özetini alırsınız.", ["İzlenme", "Abone", "Yorum"]),
  ],
  "e-ticaret": [
    yavas("Müşteri sepeti doldurur, almadan çıkar."),
    magaza("Ürün, ödeme ve kargoyu bağlarız."),
    kanallar("Kataloğu Meta ve Google'a bağlarız.", "sepet", ["meta", "google"], ["Meta", "Google"]),
    gonderi("Sepeti yarım bırakana hatırlatırız.", "instagram", "Sepete dön", "Yeni sipariş"),
    olay("Her adımı ayrı ayrı ölçeriz.", "analytics", ["Ürüne baktı", "Sepete ekledi", "Satın aldı"]),
    liste("Satış başına maliyeti görürsünüz.", "Aylık rapor", ["Satış sayısı", "Reklam harcaması", "Satış başı maliyet"]),
  ],
  "yapay-zeka-asistani": [
    sohbet("Gece yazan müşteri cevap bekler.", "whatsapp", [[1, "Fiyat ne kadar?"], [1, "Orada mısınız?"]], "23.00"),
    sohbet("Asistan sık soruları hemen yanıtlar.", "whatsapp", [[1, "Fiyat ne kadar?"], [0, "Hemen yazıyorum, hangi hizmet?"], [1, "Cilt bakımı."]], "23.00"),
    sohbet("Randevuyu alır, hatırlatır.", "whatsapp", [[1, "Yarın 15.00 olur mu?"], [0, "Oldu, kaydettim."], [0, "Yarın sizi bekliyoruz."]]),
    liste("Yazan herkesi listenize kaydeder.", "Müşteri listesi", ["Kim yazdı", "Ne sordu", "Randevusu var mı"], "whatsapp"),
    sohbet("İsterseniz randevu için kapora alırız.", "whatsapp", [[0, "Kapora için bağlantınız."], [1, "Ödedim."], [0, "Randevunuz kesinleşti."]]),
    kanallar("İşletmenize göre bir asistan alırsınız.", "robot", ["whatsapp", "instagram", "form"], ["WhatsApp", "Instagram", "Liste"]),
  ],
};
