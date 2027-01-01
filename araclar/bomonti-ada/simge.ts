/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck: three sitenin bağımlılığı değil, yalnızca paketlenirken kurulur (bkz. paketle.sh).
/** Oyundaki duraklarda yüzen nesneler. Hepsi yerden 0..1,5 boyunda, +z'ye bakar. */
import { ConeGeometry, CylinderGeometry, ExtrudeGeometry, Group, Shape, SphereGeometry, TorusGeometry } from "three";
import { R, grup, takim } from "./kil";

type K = InstanceType<ReturnType<typeof takim>["Kova"]>;
const ucgen = (b: number) => {
  const s = new Shape();
  s.moveTo(-0.5 * b, -0.6 * b); s.lineTo(0.65 * b, 0); s.lineTo(-0.5 * b, 0.6 * b); s.closePath();
  return new ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false });
};
const SIMGE: Record<string, (q: K) => void> = {
  telefon: (q) => q.kutu(0, 0, 0, 0.92, 1.6, 0.18, R.lacivert, 0.08).kutu(0, 0.1, 0.07, 0.78, 1.4, 0.06, R.krem, 0.03).kutu(0, 0.55, 0.11, 0.64, 0.66, 0.05, R.hardal, 0.03)
    .ekle(new TorusGeometry(0.17, 0.045, 8, 20).translate(0, 0.88, 0.16), R.krem).kutu(0, 0.24, 0.12, 0.6, 0.18, 0.05, R.mavi, 0.03).top(-0.24, 1.34, 0.12, 0.07, R.tugla, "kil", 1),
  igne: (q) => q.ekle(new ConeGeometry(0.42, 0.95, 24).rotateX(Math.PI).translate(0, 0.48, 0), R.tugla).top(0, 1.1, 0, 0.5, R.tugla, "kil", 3).ekle(new SphereGeometry(0.22, 16, 12).scale(1, 1, 0.5).translate(0, 1.12, 0.4), R.krem),
  pencere: (q) => q.kutu(0, 0, 0, 1.7, 1.25, 0.16, R.krem, 0.06).kutu(0, 1.03, 0.04, 1.7, 0.24, 0.16, R.lacivert, 0.05).kutu(-0.02, 0.14, 0.06, 1.42, 0.78, 0.08, R.mavi, 0.03)
    .ekle(ucgen(0.4).translate(0, 0.52, 0.12), "#FFFFFF").top(-0.68, 1.15, 0.13, 0.05, R.tugla, "kil", 1).top(-0.52, 1.15, 0.13, 0.05, R.hardal, "kil", 1),
  nokta: (q) => q.top(0, 0.75, 0, 0.52, R.gok, "kil", 4),
  pano: (q) => {
    q.kutu(0, 0, 0, 1.15, 1.5, 0.12, R.ahsap, 0.05).kutu(0, 0.1, 0.05, 0.95, 1.22, 0.08, R.krem, 0.02).kutu(0, 1.38, 0.05, 0.4, 0.18, 0.14, R.lacivert, 0.04);
    [1, 0.68, 0.36].forEach((y, i) => q.top(-0.3, y + 0.03, 0.12, 0.08, [R.gok, R.hardal, R.mavi][i], "kil", 1).kutu(0.1, y, 0.1, 0.5, 0.07, 0.04, R.tas, 0));
  },
  disli: (q) => {
    q.ekle(new TorusGeometry(0.42, 0.15, 10, 28).translate(0, 0.78, 0), R.hardal);
    for (let i = 0; i < 8; i++) q.ekle(new CylinderGeometry(0.11, 0.14, 0.24, 8).translate(0, 0.64, 0).rotateZ((i * Math.PI) / 4).translate(0, 0.78, 0), R.hardal);
    q.top(0, 0.78, 0, 0.16, R.lacivert);
  },
  ev: (q) => q.kutu(0, 0, 0, 1.1, 0.85, 0.8, R.krem, 0.05).besik(0, 0.85, 0, 1.1, 0.55, 0.8, "x", R.kiremit, R.tugla, R.krem).kutu(0, 0, 0.4, 0.28, 0.5, 0.06, R.lacivert, 0.02).kutu(0.34, 0.38, 0.4, 0.22, 0.22, 0.05, R.gok, 0).kutu(-0.34, 0.38, 0.4, 0.22, 0.22, 0.05, R.gok, 0),
  balon: (q) => q.kutu(0, 0.35, 0, 1.5, 1, 0.24, R.mavi, 0.1).ekle(new ConeGeometry(0.17, 0.4, 4).rotateX(Math.PI).translate(-0.4, 0.22, 0), R.mavi).top(-0.38, 0.86, 0.14, 0.1, "#FFFFFF").top(0, 0.86, 0.14, 0.1, "#FFFFFF").top(0.38, 0.86, 0.14, 0.1, "#FFFFFF"),
};
export const simge = (ust: Group, T: ReturnType<typeof takim>, ad: string) => {
  const g = grup(ust), q = new T.Kova();
  SIMGE[ad](q);
  q.bitir(g);
  return g;
};
