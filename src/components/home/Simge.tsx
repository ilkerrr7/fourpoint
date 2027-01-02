import { HIZMET_RENGI, SIMGELER, ustRenk, type SimgeAdi } from "../../../araclar/bomonti-ada/platform";

/** Arayüzdeki simgelerin ortak zemini; seçili olan mavidir */
export const BUZ = "#DDF1FC";
const ust = (zemin: string) => (zemin === BUZ ? "#0B1424" : ustRenk(zemin));

/** Aracın logosu: düz renk daire içinde tek renk çizim. Renk verilirse zemini o olur. SVG içinde de (x, y ile) dışında da durur. */
export function Simge({ ad, b = 28, x, y, renk }: { ad: SimgeAdi; b?: number; x?: number; y?: number; renk?: string }) {
  const s = SIMGELER[ad];
  const zemin = renk ?? s.zemin[0];
  const olcek = 54 / s.kutu;
  return (
    <svg x={x} y={y} width={b} height={b} viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="50" fill={zemin} />
      {s.yol.map(([d, , dx = 0, dy = 0], i) => (
        <path key={i} d={d} fill={ust(zemin)} transform={`translate(${23 + dx * olcek} ${23 + dy * olcek}) scale(${olcek})`} />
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
