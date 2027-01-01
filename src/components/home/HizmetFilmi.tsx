"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { HIZMET_RENGI, type SimgeAdi } from "../../../araclar/bomonti-ada/platform";
import { Simge } from "./Simge";
import "./hizmet-filmi.css";

/**
 * "Nasıl işliyor?": hizmeti dört kısa sahnede gösteren çizgi film. Sahneler
 * kendi ilerler, dokununca sıradakine geçer. Cümleler src/lib/hizmetler.ts'deki
 * işin özetidir; ekrandaki kişi ve mesajlar temsilidir, rakam yazılmaz.
 * Hareketler hizmet-filmi.css'te: f-gel belirir, f-pat zıplayarak açılır,
 * f-bas parmak dokunur, f-dol çubuk büyür, f-yol yoldan akar.
 */

const SURE = 4600;
const LACIVERT = "#0B1424";
const GRI = "#DCD6CA";
const SOLUK = "#EDE9E0";

type Renk = { renk: string; acik: string };
type Sahne = { yazi: string; ciz: (r: Renk) => ReactNode };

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
    <circle cy="4" r="7.5" fill="#F3D3B5" />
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
        <circle cx={x + w * 0.72} cy={y + h * 0.28} r={h * 0.11} fill="#E3AE4B" />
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
        <Cizgi x={89} y={25} w={42} />
        <Yazi x={89} y={41} b={8} kalin={500} renk="#45505F">Reklam</Yazi>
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
        <Cizgi x={200} y={109} w={84} />
      </g>
      <Tik x={304} y={72} s={3} renk="#1E8040" />
    </>
  ),
});
/** Yazışma: 0 işletme, 1 müşteri */
const sohbet = (yazi: string, pl: SimgeAdi, satir: [0 | 1, string][], saat?: string): Sahne => ({
  yazi,
  ciz: ({ renk }) => (
    <>
      {saat && <rect width="320" height="196" fill="#1B2A44" />}
      {saat && <path d="M286 18a15 15 0 1 0 14 22 13 13 0 0 1-14-22z" fill="#FFE2A8" />}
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
                <Cizgi x={80} y={68 + i * 44} w={110} h={7} />
                <Cizgi x={80} y={81 + i * 44} w={160} h={5} renk={SOLUK} />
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
      <Yazi x={233} y={38} orta renk="#A34F37">Elensin</Yazi>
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
          <path className="f-ciz" style={ge(1.9 + i * 0.35)} pathLength="1" d={`M184 ${66 + i * 41}h98`} stroke="#C4674A" strokeWidth="2.5" strokeLinecap="round" />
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
        <rect width="320" height="196" fill="#E4F0E2" />
        <path d="M0 128h320M104 0v196M222 0v196M0 52h320" stroke="#fff" strokeWidth="13" />
        <path d="M262 196c-4-28 20-44 58-44v44z" fill="#BFE1F5" />
        <rect x="124" y="70" width="78" height="42" rx="8" fill="#C4E3C5" />
        {[[20, 72], [56, 72], [20, 12], [126, 14], [170, 14], [244, 72], [20, 148], [126, 150]].map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="30" height="26" rx="5" fill="#F7F4EE" />
        ))}
        {siz && <path className="f-ciz" style={ge(1.7)} pathLength="1" d="M52 128H222V62" fill="none" stroke="#1A73E8" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />}
        <circle cx="52" cy="128" r="17" fill="#1A73E8" opacity="0.22" className="f-nab" style={orta(52, 128, 0)} />
        <circle cx="52" cy="128" r="8" fill="#1A73E8" stroke="#fff" strokeWidth="3" />
        {igne(140, 54, "#8A8E98", 0.9, 0.4)}
        {igne(276, 130, "#8A8E98", 0.9, 0.6)}
        {siz && igne(222, 54, "#EA4335", 1.5, 0.9)}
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
      <Tik x={286} y={26} s={2.3} renk="#1E8040" />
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
              {h > 90 && <Tik x={x} y={142 - h - 13} s={1.6} renk="#1E8040" />}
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
        {["#C4674A", "#E3AE4B", "#5FAE8B"].map((c, i) => <circle key={c} cx={30 + i * 9} cy="28" r="2.8" fill={c} />)}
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
        <Tik x={286} y={68} s={ikiYol ? 2.2 : 1 + olaylar.length * 0.5} renk="#1E8040" />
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
      {["#C4674A", "#E3AE4B", "#5FAE8B"].map((c, i) => <circle key={c} cx={36 + i * 10} cy="32" r="3" fill={c} />)}
      <g className="f-pat" style={orta(116, 78, 0.4)}><Resim x={32} y={52} w={168} h={54} {...r} /></g>
      <g className="f-pat" style={orta(70, 128, 0.9)}><Cizgi x={32} y={116} w={92} h={9} /><Cizgi x={32} y={132} w={70} /></g>
      <g className="f-pat" style={orta(166, 128, 1.3)}><rect x="134" y="114" width="66" height="24" rx="8" fill={r.renk} /><Yazi x={167} y={130} b={10.5} orta renk="#fff">Yazın</Yazi></g>
      <g className="f-pat" style={orta(112, 152, 1.7)}>{[0, 1, 2].map((i) => <rect key={i} x={32 + i * 58} y="146" width="52" height="14" rx="5" fill={r.acik} />)}</g>
      <g className="f-kay" style={ge(2.2)}>
        <Telefon x={226} y={26} w={74} h={140}>
          <Resim x={235} y={38} w={56} h={42} {...r} />
          <Cizgi x={235} y={88} w={50} /><Cizgi x={235} y={99} w={36} />
          <rect x="235" y="113" width="56" height="18" rx="6" fill={r.renk} />
          <rect x="235" y="136" width="56" height="18" rx="6" fill="#25D366" />
        </Telefon>
      </g>
      <Tik x={300} y={28} s={3} renk="#1E8040" />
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
        <rect key={x} className="f-gel" style={ge(0.2 + i * 0.3)} x={x} y="132" width={w} height="22" rx="6" fill={i % 2 ? "#E3AE4B" : r.renk} />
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
      <Tik x={272} y={20} s={2.7} renk="#1E8040" />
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
          <Cizgi x={26 + (i % 2) * 55} y={78 + Math.floor(i / 2) * 66} w={38} />
        </g>
      ))}
      <Parmak x={106} y={54} s={1} />
      <path className="f-ciz" style={ge(1.4)} pathLength="1" d="M142 70C160 50 170 60 180 74" fill="none" stroke={r.renk} strokeWidth="3" strokeLinecap="round" />
      <g className="f-pat" style={orta(200, 98, 1.5)}><Simge ad="sepet" b={52} x={174} y={72} /></g>
      <path className="f-ciz" style={ge(2.3)} pathLength="1" d="M230 98h20" stroke={r.renk} strokeWidth="3" strokeLinecap="round" />
      <g className="f-pat" style={orta(278, 98, 2.5)}>
        <rect x="256" y="76" width="46" height="44" rx="6" fill="#D19F66" /><path d="M273 76h12v44h-12z" fill="#E6D5BE" />
      </g>
      <Tik x={302} y={74} s={3} renk="#1E8040" />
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
      <Cizgi x={42} y={122} w={70} /><rect x="42" y="134" width="54" height="15" rx="6" fill={r.renk} />
      <g className="f-git" style={ge(0.9)}>
        <Kisi x={190} y={104} b={2} renk="#E3AE4B" />
        <g className="f-gel" style={ge(0.3)}><Kart x={186} y={62} w={92} h={28} r={14} /><Yazi x={232} y={80} b={11} orta>Sonra bakarım</Yazi></g>
      </g>
    </>
  ),
});

const TABLO = ["Ad ve telefon", "Ad ve telefon ", "Ad ve telefon  "];
const FILM: Record<string, Sahne[]> = {
  "instagram-reklam": [
    kitle("Önce reklamı kimin göreceğini seçeriz.", ["Konum", "Yaş", "İlgi alanı"]),
    yaris("İki reklamı yarıştırır, iyi gideni büyütürüz."),
    gonderi("Doğru kişi reklamı görür, size yazar.", "instagram", "Mesaj gönder", "Yeni mesaj"),
    sohbet("Amaç beğeni değil, randevu.", "instagram", [[1, "Yarın için yer var mı?"], [0, "Var, 14.00 uygun mu?"], [1, "Uygun, geliyorum."]]),
  ],
  "facebook-reklam": [
    kitle("Instagram'da olmayan müşteriyi Facebook'ta ararız.", ["Yaş", "Konum", "İlgi alanı"]),
    gonderi("Reklama dokunan, siteye gitmeden formu doldurur.", "facebook", "Form doldur", "Yeni form"),
    liste("Adı ve telefonu, ortak tablonuza düşer.", "Gelen formlar", TABLO, "facebook"),
    grafik("Facebook ve Instagram'ın sonucunu ayrı ayrı görürsünüz.", ["Instagram", "Facebook"]),
  ],
  retargeting: [
    uzak("Müşteri sitenize bakar, almadan çıkar."),
    kitle("Bakıp çıkanları ayrı bir kitlede toplarız.", ["Siteye giren", "Profile bakan"]),
    gonderi("Baktığı ürün, telefonunda yeniden karşısına çıkar.", "instagram", "Tekrar bak", "Geri geldi"),
    magaza("Yarım bıraktığı sepete kolayca döner."),
  ],
  "olcum-altyapisi": [
    olay("Sizin için önemli her hareketi işaretleriz.", "meta", ["Form", "WhatsApp", "Arama", "Satış"]),
    olay("Aynı olay iki yoldan gider, bir kez sayılır.", "meta", ["Form", "WhatsApp", "Satış"], true),
    liste("Deneme yapar, hepsinin ulaştığını doğrularız.", "Kurulum denemesi", ["Form ulaştı", "WhatsApp ulaştı", "Satış ulaştı"], "meta"),
    grafik("Hangi reklamın müşteri getirdiğini görürsünüz.", ["Reklam A", "Reklam B", "Reklam C"]),
  ],
  raporlama: [
    liste("Her şeyi tek sayfada toplarız.", "Rapor", ["Ne harcandı", "Ne geldi", "Biri kaça geldi"]),
    yaris("En iyi ve en zayıf reklamı, nedeniyle gösteririz."),
    grafik("Her ayı bir önceki ayla karşılaştırırız.", ["Geçen ay", "Bu ay"]),
    sohbet("Kısa özet, WhatsApp grubunuza gelir.", "whatsapp", [[0, "Haftanın özeti hazır."], [0, "Harcama ve sonuçlar içinde."], [1, "Gördüm, sağ olun."]]),
  ],
  "google-arama": [
    arama("Müşteri sizi arıyor, karşısına rakibiniz çıkıyor.", "google", "en yakın kuaför", false),
    kelime("Alacak kişinin kelimelerini tutar, boşa harcatanı eleriz.", ["fiyatı", "randevu", "en yakın"], ["ücretsiz", "iş ilanı", "nasıl yapılır"]),
    arama("Aynı aramada bu kez reklamınızla siz varsınız.", "google", "en yakın kuaför", true),
    grafik("Hangi kelimenin ne getirdiğini görürsünüz.", ["fiyatı", "randevu", "en yakın"]),
  ],
  "google-haritalar": [
    harita("Yakınınızdaki kişi haritada arar, sizi bulamaz.", false),
    liste("Profilinizi eksiksiz doldurur, doğrulatırız.", "İşletme Profili", ["Kategori ve hizmetler", "Çalışma saatleri", "Fotoğraf ve video", "Doğrulama"], "haritalar"),
    sohbet("Müşteriden yorum istemeyi kolaylaştırırız.", "whatsapp", [[0, "Bizi Google'da yorumlar mısınız?"], [1, "Tabii, yazdım bile."], [0, "Çok teşekkür ederiz."]]),
    harita("Sizi gören, arar ya da yol tarifi alır.", true),
  ],
  "performance-max": [
    liste("Kampanyanın malzemesini hazırlarız.", "Hazırlık", ["Görseller", "Videolar", "Başlıklar", "Açıklamalar"]),
    kanallar("Tek kampanya, Google'ın kanallarında birden yayına girer.", "google", ["youtube", "haritalar", "gmail"], ["YouTube", "Haritalar", "Gmail"]),
    gonderi("Arama yapmayan, video izleyen kişi de sizi görür.", "youtube", "Siteye git", "Yeni ziyaret", true),
    grafik("Hangi kanalın çalıştığını görürsünüz.", ["Arama", "YouTube", "Harita", "Gmail"]),
  ],
  "donusum-takibi": [
    olay("Arayanı, yazanı ve form dolduranı ayrı ayrı sayarız.", "analytics", ["Form", "Telefon", "WhatsApp", "Randevu"]),
    liste("Kurulumu biz yapar, deneriz.", "Kurulum", ["Google Etiketi", "GA4", "Çerez onayı", "Deneme"], "analytics"),
    kelime("Tıklama ile müşteriyi birbirinden ayırırız.", ["Aradı", "Yazdı", "Form geldi"], ["Yanlış tıklama", "Hemen çıktı", "Baktı geçti"]),
    grafik("Hangi kelime kaç müşteri getirdi, raporda yazar.", ["fiyatı", "randevu", "en yakın"]),
  ],
  "web-sitesi": [
    site("Telefonda hızlı açılan sayfayı parça parça kurarız."),
    kanallar("Ziyaretçi size tek dokunuşla ulaşır.", "site", ["whatsapp", "telefon", "haritalar", "form"], ["WhatsApp", "Arama", "Konum", "Form"]),
    olay("Ölçümü kurulu gelir, reklamın sonucu görünür.", "analytics", ["Form", "WhatsApp", "Arama"]),
    liste("Gerisini de biz hallederiz.", "Teslim", ["Alan adı ve SSL", "KVKK onayı", "Telefonda deneme", "Yayında"], "site"),
  ],
  "icerik-reels": [
    liste("Ne çekeceğinizi yazarız, telefonunuzla çekersiniz.", "Çekim listesi", ["Ne çekilecek", "Nereden çekilecek", "Kaç saniye sürecek"], "video"),
    kurgu("Keser, sıralar, yazı ve ses ekleriz."),
    boylar("Aynı video her yere kendi ölçüsünde gider.", [["Reels", 50, 90], ["Akış", 50, 62], ["Kare", 46, 46]]),
    kanallar("Onayınızdan sonra paylaşıma hazır.", "video", ["instagram", "tiktok", "youtube", "facebook"], ["Instagram", "TikTok", "YouTube", "Facebook"]),
  ],
  "sosyal-medya": [
    liste("Önce profilinizin vitrinini kurarız.", "Profil", ["Biyografi", "Öne çıkan hikâyeler", "En üstteki üç gönderi"], "instagram"),
    takvim("Aylık takvimi hazırlar, onayınıza sunarız.", ["instagram", "facebook", "tiktok"]),
    sohbet("Yorum ve mesajları takip ederiz.", "instagram", [[1, "Cumartesi açık mısınız?"], [0, "Açığız, bekleriz."], [1, "Teşekkürler!"]]),
    grafik("Ay sonunda özetini görürsünüz.", ["Takipçi", "Erişim", "Etkileşim"]),
  ],
  tiktok: [
    liste("Hesabı işletme hesabı olarak düzenleriz.", "TikTok hesabı", ["İşletme hesabı", "Profil", "Bağlantılar"], "tiktok"),
    kurgu("Görüntünüzü TikTok'un temposuna göre kurgularız."),
    takvim("Yayın takvimini hazırlar, onayınızla paylaşırız.", ["tiktok"]),
    gonderi("İsterseniz reklamını da yönetiriz.", "tiktok", "Profili gör", "Yeni ziyaret", true),
  ],
  youtube: [
    liste("Önce kanalı düzene sokarız.", "Kanal", ["Kapak", "Açıklama", "Oynatma listeleri"], "youtube"),
    boylar("Uzun videonuzu kurgular, içinden Shorts çıkarırız.", [["Shorts", 42, 78], ["Shorts ", 42, 78]]),
    arama("Başlığı ve kapağı, aranınca bulunsun diye yazarız.", "youtube", "nasıl yapılır", true),
    grafik("Her ay kanalın özetini alırsınız.", ["İzlenme", "Abone", "Yorum"]),
  ],
  "e-ticaret": [
    magaza("Ürün sayfası, ödeme ve kargoyu birbirine bağlarız."),
    kanallar("Ürünleriniz Instagram, Facebook ve Google'da reklam olur.", "sepet", ["instagram", "facebook", "google"], ["Instagram", "Facebook", "Google"]),
    gonderi("Sepeti yarım bırakana hatırlatırız.", "instagram", "Sepete dön", "Yeni sipariş"),
    olay("Nerede vazgeçildiğini görürsünüz.", "analytics", ["Ürüne baktı", "Sepete ekledi", "Satın aldı"]),
  ],
  "yapay-zeka-asistani": [
    sohbet("Gece yazan müşteri, sabahı beklemez.", "whatsapp", [[1, "Fiyat ne kadar?"], [0, "Hemen yazıyorum, hangi hizmet?"], [1, "Cilt bakımı."]], "23.00"),
    kanallar("Asistan, WhatsApp'a ve Instagram mesajlarına bakar.", "robot", ["whatsapp", "instagram"], ["WhatsApp", "Instagram"]),
    sohbet("Randevuyu alır, hatırlatmasını gönderir.", "whatsapp", [[1, "Yarın 15.00 olur mu?"], [0, "Oldu, kaydettim."], [0, "Yarın sizi bekliyoruz."]]),
    liste("Yazan herkes müşteri listenizde durur.", "Müşteri listesi", ["Kim yazdı", "Ne sordu", "Randevusu var mı"], "whatsapp"),
  ],
};

export function HizmetFilmi({ id, sahnede }: { id: string; sahnede?: () => void }) {
  const film = FILM[id] ?? [];
  const r = HIZMET_RENGI[id];
  const [no, setNo] = useState(0);
  const [dur, setDur] = useState(false);

  useEffect(() => {
    if (dur) return;
    const z = setTimeout(() => {
      setNo((n) => (n + 1) % film.length);
      sahnede?.();
    }, SURE);
    return () => clearTimeout(z);
  }, [no, dur, film.length, sahnede]);

  if (!film.length || !r) return null;
  const gec = (n: number) => {
    setNo(n);
    sahnede?.();
  };
  return (
    <div className="film" data-dur={dur || undefined}>
      <p key={no} className="film-yazi" aria-live="polite">
        {film[no].yazi}
      </p>
      <button type="button" className="film-sahne" style={{ background: r.acik }} onClick={() => gec((no + 1) % film.length)} aria-label="Sıradaki sahne">
        <svg key={no} viewBox="0 0 320 196" aria-hidden="true">
          {film[no].ciz(r)}
        </svg>
      </button>
      <div className="film-alt">
        <div className="film-yer">
          {film.map((s, i) => (
            <button key={s.yazi} type="button" aria-label={`${i + 1}. sahne`} aria-current={i === no || undefined} onClick={() => gec(i)}>
              <i>
                <b key={i === no ? `a${no}` : "b"} data-hal={i < no ? "dolu" : i === no ? "akan" : undefined} style={{ animationDuration: `${SURE}ms` }} />
              </i>
            </button>
          ))}
        </div>
        <button type="button" className="film-dur" aria-label={dur ? "Oynat" : "Durdur"} onClick={() => setDur(!dur)}>
          <svg width="14" height="14" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
            {dur ? <path d="M4.5 2.6v12.8L15 9z" /> : <path d="M4 3h3.4v12H4zM10.6 3H14v12h-3.4z" />}
          </svg>
        </button>
      </div>
      <p className="film-not">Ekranlar temsilidir.</p>
    </div>
  );
}
