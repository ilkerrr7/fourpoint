import { useId } from "react";
import { HIZMET_RENGI, SIMGELER, type SimgeAdi } from "../../../araclar/bomonti-ada/platform";

/** Platform simgesi, kendi renginde yuvarlak köşeli kare. SVG içinde de (x, y ile) dışında da durur. */
export function Simge({ ad, b = 28, x, y }: { ad: SimgeAdi; b?: number; x?: number; y?: number }) {
  const gecis = `s${useId().replace(/[^\w-]/g, "")}`;
  const s = SIMGELER[ad];
  const olcek = 70 / s.kutu;
  return (
    <svg x={x} y={y} width={b} height={b} viewBox="0 0 100 100" aria-hidden="true">
      {s.zemin.length > 1 && (
        <linearGradient id={gecis} x1="0.15" y1="1" x2="0.85" y2="0">
          {s.zemin.map((r, i) => (
            <stop key={r} offset={i / (s.zemin.length - 1)} stopColor={r} />
          ))}
        </linearGradient>
      )}
      <rect x="1" y="1" width="98" height="98" rx="24" fill={s.zemin.length > 1 ? `url(#${gecis})` : s.zemin[0]} stroke={s.zemin[0] === "#FFFFFF" ? "#DCD6CA" : "none"} strokeWidth="2" />
      {s.yol.map(([d, renk, dx = 0, dy = 0], i) => (
        <path key={i} d={d} fill={renk} transform={`translate(${15 + dx * olcek} ${15 + dy * olcek}) scale(${olcek})`} />
      ))}
    </svg>
  );
}

/** Bir hizmetin platformları, yan yana */
export function HizmetSimgeleri({ id, b }: { id: string; b?: number }) {
  return (
    <span className="hizmet-simge">
      {HIZMET_RENGI[id]?.simge.map((ad) => <Simge key={ad} ad={ad} b={b} />)}
    </span>
  );
}
