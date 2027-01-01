/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck: three sitenin bağımlılığı değil, yalnızca paketlenirken kurulur (bkz. paketle.sh).
/**
 * 12 numaralı ofis: adanın içine girilince görülen ayrı sahne. Plaza Cubes
 * fotoğraflarından: taş zeminli tuğla kemerli koridor, sola çıkan merdiven,
 * kemerli pencereler ve altlarında gizli ışık, alçak koltuklar, hardal duvar
 * resmi, uzun ahşap masa, cam oda. Ölçüsü bilerek büyütüldü: bütün hizmetler
 * (hizmet.ts sahneleri) burada sergilenir.
 *
 * Eksenler adadakiyle aynı; ofis katı HY yüksekte, koridor önde ve aşağıda.
 */
import { BufferGeometry, CylinderGeometry, ExtrudeGeometry, Group, MeshLambertMaterial, Scene, Shape, TorusGeometry, Vector3 } from "three";
import { R, grup, takim, yay, yazi, type Oturak } from "./kil";
import { sergi } from "./hizmet";

export const HY = 2.6;
const X0 = -17, X1 = 17, Z0 = -13, Z1 = 7, Z2 = 11, MER = [-7, -13] as const;

/** Hizmetlerin yeri: [id, x, z]. Sıra src/lib/hizmetler.ts ile aynı; karakter önünde (z + 1,95) durur. */
export const SERGI: [string, number, number][] = [
  ["instagram-reklam", -14.9, -7.6], ["facebook-reklam", -11.5, -7.6], ["retargeting", -8.1, -7.6], ["olcum-altyapisi", -13.2, -3.1], ["raporlama", -9.8, -3.1],
  ["google-arama", -3.2, -7.6], ["google-haritalar", 0.2, -7.6], ["performance-max", -3.2, -3.1], ["donusum-takibi", 0.2, -3.1],
  ["web-sitesi", 5, -7.6], ["icerik-reels", 8.4, -7.6], ["sosyal-medya", 11.8, -7.6], ["tiktok", 15.1, -7.6], ["youtube", 6.7, -3.1], ["e-ticaret", 10.1, -3.1], ["yapay-zeka-asistani", 13.5, -3.1],
];
/** Ofisteki öteki duraklar: sitenin sayfaları */
export const SAYFA: [string, number, number][] = [["surec", -6.6, 4.1], ["arge", 11.2, 4.2], ["hakkimizda", -5.3, -10.9], ["iletisim", 5.6, 3.2]];
/** Kaydırınca yürünen yol; kapıdan uzun masaya */
export const IC_YOL: [number, number][] = [[4, 10.3], [3, 9.2], [-4.5, 8.8], [-7, 8.65], [-13, 8.65], [-14.9, 8.4], [-14.9, 6], [-14.6, 1.2], [-12.9, -0.5], [-11.5, -0.7], [-6, -0.6], [-1.5, -0.7], [4, -0.6], [10, -0.7], [8.4, 0.6], [6.9, 2.4], [6.2, 4.8], [1, 5.3]];

const DUVAR: [number, number, number, number][] = [
  ...SERGI.map(([, x, v]) => [x - 1.3, v - 1.3, x + 1.3, v + 1.3] as [number, number, number, number]),
  [-2, 2.55, 4, 3.85], [-8, 2.1, -5.2, 2.6], [-13.4, 2.6, -10.2, 4.4], [8.9, 1.7, 17, 1.9], [8.9, 1.7, 9.1, 3], [8.9, 5.2, 9.1, 7], [12.3, 3.2, 15.3, 5.2],
  ...[-14, -9, -1, 4, 9, 14].map((x) => [x - 1.5, -13, x + 1.5, -11.9] as [number, number, number, number]),
];
export const icZemin = (x: number, v: number) => (v < Z1 + 0.3 || x < MER[1] ? HY : x < MER[0] ? (HY * (MER[0] - x)) / (MER[0] - MER[1]) : 0) + 0.04;
export const icGecer = (x: number, v: number) => {
  if (v < 6.6) return x > -16.5 && x < 16.5 && v > -12.5 && !DUVAR.some(([a, b, c, e]) => x > a - 0.3 && x < c + 0.3 && v > b - 0.3 && v < e + 0.3);
  if (v < 7.5) return x > -16.1 && x < -13.7;
  return (x > -16.5 && x < -12.9 && v < 10) || (x >= -13.2 && x < -6.8 && v > 7.75 && v < 9.6) || (x >= -7 && x < 15.5 && v < 10.7);
};
/** Koridorun dışarı açılan kapısı */
export const cikista = (x: number, v: number) => v > 10.35 && x > 3 && x < 5;

const HALI = "#77717C", DUV = "#6A5F66", ALT = "#584E55", KOLTUK = "#B98D66", PUF = "#7A5A48";

export function ofisKur(sahne: Scene) {
  const T = takim(12), { Kova } = T, g = grup(sahne), k = new Kova();
  const oturak: Oturak[] = [];
  T.cam.color.set("#F3C987"); T.cam.emissive.set("#C98A3C"); T.cam.emissiveIntensity = 0.5;
  T.ampul.color.set("#FFDFA0");

  /* ---- koridor: taş zemin, tuğla kemerler, kırmızı ışık, afişler ---- */
  k.kutu((X0 + X1) / 2, -0.9, (Z1 + Z2) / 2, X1 - X0, 0.92, Z2 - Z1, "#6B6E78", 0.08);
  const r = T.r;
  for (let i = 0; i < 90; i++) k.kutu(-6.5 + Math.round(r() * 30) * 0.77, 0, 7.5 + Math.round(r() * 12) * 0.28, 0.72, 0.035, 0.24, ["#7A7D88", "#5F626C", "#70737D"][i % 3], 0);
  k.kutu((X0 + X1) / 2, -0.9, (Z0 + Z1) / 2, X1 - X0, HY + 0.9, Z1 - Z0, "#8A8E98", 0.06);
  for (const x of [-4.4, 0.4, 9.4, 13.4]) {
    k.kutu(x, 0.02, Z1, 1.5, 1.25, 0.1, x === 0.4 ? "#3A1420" : R.gece, 0).ekle(new CylinderGeometry(0.75, 0.75, 0.1, 24, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).scale(1, 0.8, 1).translate(x, 1.26, Z1), x === 0.4 ? "#3A1420" : R.gece);
    k.ekle(yay(0, Math.PI, 0.88, 0.15, 0.16).scale(1, 0.82, 1).translate(x, 1.26, Z1), R.tugla);
    for (const d of [-0.88, 0.88]) k.kutu(x + d, 0, Z1 + 0.08, 0.3, 1.3, 0.16, R.tugla, 0.03);
  }
  k.kutu(0.4, 2.22, Z1 + 0.14, 1.5, 0.13, 0.13, "#FF6A5A", 0.05);
  [[5.2, R.krem], [6.4, R.gok], [7.5, R.hardal], [-2.6, R.krem], [-1.8, R.hardal]].forEach(([x, c], i) => k.kutu(x as number, 0.85 + (i % 2) * 0.15, Z1 + 0.05, 0.75, 1.05, 0.06, c as string, 0));
  k.saksi(2.2, 0, 7.5, 1.5).saksi(11.4, 0, 7.5, 1.3);
  // avluya açılan kemerli kapının çerçevesi
  for (const d of [-1.15, 1.15]) k.kutu(4 + d, 0, Z2 - 0.15, 0.3, 1.5, 0.3, R.tugla, 0.04);
  k.ekle(yay(0, Math.PI, 1.15, 0.15, 0.3).translate(4, 1.5, Z2 - 0.3), R.tugla).kutu(4, 0.02, Z2 - 0.5, 1.9, 0.05, 0.8, R.lacivert, 0);

  /* ---- merdiven ve sahanlık ---- */
  const N = 14, G = (MER[0] - MER[1]) / N;
  for (let i = 0; i < N; i++) {
    const h = ((i + 1) * HY) / N, x = MER[0] - (i + 0.5) * G;
    k.kutu(x, 0, 8.65, G + 0.01, h, 2.3, i % 2 ? "#3A3540" : "#48424D", 0).kutu(x + G / 2, h - 0.05, 8.65, 0.05, 0.05, 2.2, "#fff", 0, "ampul");
  }
  k.kutu((X0 + MER[1]) / 2, 0, 8.7, MER[1] - X0, HY, 3.2, "#48424D", 0.04);
  k.korkuluk([MER[0], 0, 9.85], [MER[1], HY, 9.85], 0.95).korkuluk([MER[1], HY, 10.2], [X0 + 0.1, HY, 10.2], 0.95);
  // kapı: 12
  for (const x of [-16.5, -13.3]) k.kutu(x, HY, Z1 - 0.05, 0.22, 2.9, 0.3, R.lacivert, 0.03);
  k.kutu(-14.9, HY + 2.8, Z1 - 0.05, 3.42, 0.5, 0.3, R.lacivert, 0.03);

  /* ---- ofis katı ---- */
  k.kutu(0, HY - 0.02, (Z0 + Z1) / 2, X1 - X0, 0.07, Z1 - Z0, HALI, 0);
  k.kutu(0, HY, Z0 + 0.12, X1 - X0, 5.7, 0.24, DUV, 0.03).kutu(X0 + 0.12, HY, (Z0 + Z1) / 2, 0.24, 5.7, Z1 - Z0, DUV, 0.03);
  k.kutu(0, HY, Z0 + 0.3, X1 - X0 - 0.4, 1.35, 0.16, ALT, 0.02).kutu(0, HY + 1.36, Z0 + 0.36, X1 - X0 - 0.4, 0.07, 0.12, "#fff", 0, "ampul");
  for (const x of [-15.2, -13.4, -9.8, -8, -4.4, -2.6, 1, 2.8, 6.4, 8.2, 11.8, 13.6]) k.kemer("z", x, HY + 1.75, Z0 + 0.24, 0.95, 2.6, "#8B7B7C", 2);
  // açıkta boru ve kirişler
  for (const [h, v, q, c] of [[5.42, 0.45, 0.15, R.tas], [5.12, 0.62, 0.08, R.kiremit], [5.42, 0.85, 0.07, R.cinko]] as [number, number, number, string][]) k.ekle(new CylinderGeometry(q, q, X1 - X0 - 0.5, 12).rotateZ(Math.PI / 2).translate(0, HY + h, Z0 + v), c);
  for (let x = -15; x < 17; x += 5) k.kutu(x, HY + 5.25, Z0 + 0.6, 0.14, 0.5, 0.9, R.gece, 0);
  // soldaki hardal duvar resmi
  k.kutu(X0 + 0.27, HY + 0.1, -4.6, 0.06, 4.8, 11, R.hardal, 0);
  const duvara = (q: BufferGeometry, d: number, y: number, v: number) => q.rotateY(Math.PI / 2).translate(X0 + d, HY + y, v);
  const govde = (w: number, h: number) => {
    const s = new Shape();
    s.moveTo(-1, 0); s.lineTo(1, 0); s.absarc(0, 0, 1, 0, Math.PI, false);
    return new ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false, curveSegments: 20 }).scale(w, h, 1);
  };
  k.ekle(duvara(new CylinderGeometry(1.7, 1.7, 0.05, 44).rotateX(Math.PI / 2), 0.33, 2.3, -7.4), R.krem, "kil", 0).ekle(duvara(govde(1.35, 2.9), 0.34, 0.12, -5), R.lacivert, "kil", 0)
    .ekle(duvara(new CylinderGeometry(0.58, 0.58, 0.05, 30).rotateX(Math.PI / 2), 0.37, 3.7, -5.3), R.lacivert, "kil", 0).ekle(duvara(govde(1.5, 1.7), 0.35, 0.12, -1.6), "#C98F2F", "kil", 0).ekle(duvara(new CylinderGeometry(0.9, 0.9, 0.05, 36).rotateX(Math.PI / 2), 0.38, 1.9, -1.2), "#E9D2B4", "kil", 0);
  // pencere önü: koltuklar, sehpalar, puflar
  for (const x of [-14, -9, -1, 4, 9, 14]) {
    k.kutu(x, HY + 0.05, -12.35, 2.9, 0.46, 1.05, KOLTUK, 0.18);
    for (const d of [-0.72, 0.72]) { k.kutu(x + d, HY + 0.34, -12.72, 1.4, 0.72, 0.36, KOLTUK, 0.16); oturak.push({ x: x + d, y: HY + 0.5, z: -12.2, yon: 0 }); }
  }
  for (const x of [-11.5, 1.5, 11.5]) k.silindir(x, HY, -12.3, 0.28, 0.28, 0.55, R.gece, 16).saksi(x, HY + 0.55, -12.3, 0.75);
  for (const [x, v] of [[-6.6, -11.7], [-4, -12], [6.5, -11.7], [16, -11.4], [-16, 0.6], [16, -0.4]]) {
    k.silindir(x, HY, v, 0.42, 0.46, 0.5, PUF, 22).silindir(x, HY + 0.49, v, 0.38, 0.42, 0.06, KOLTUK, 22);
    oturak.push({ x, y: HY + 0.52, z: v, yon: Math.PI / 4 });
  }

  const sandalye = (x: number, v: number, a: number, renk: string = R.gece) => {
    k.silindir(x, HY + 0.02, v, 0.05, 0.32, 0.44, R.gece, 10).kutu(x, HY + 0.46, v, 0.6, 0.1, 0.6, renk, 0.04).kutu(x - Math.sin(a) * 0.29, HY + 0.58, v - Math.cos(a) * 0.29, 0.1 + Math.abs(Math.cos(a)) * 0.48, 0.66, 0.1 + Math.abs(Math.sin(a)) * 0.48, renk, 0.04);
    oturak.push({ x, y: HY + 0.5, z: v, yon: a });
  };
  const ekran = (x: number, y: number, v: number) => k.kutu(x, y, v + 0.14, 0.62, 0.03, 0.42, R.cizgi, 0).kutu(x, y + 0.02, v - 0.08, 0.62, 0.4, 0.03, R.cizgi, 0).kutu(x, y + 0.05, v - 0.06, 0.54, 0.33, 0.02, R.gok, 0);
  /* uzun ahşap masa ve sarkan lambalar */
  k.kutu(1, HY + 0.8, 3.2, 6.2, 0.16, 1.4, R.ahsap, 0.04).kutu(1, HY + 0.97, 3.2, 3.4, 0.02, 0.14, R.gece, 0);
  for (const x of [-1.5, 3.5]) k.kutu(x, HY + 0.02, 3.2, 0.2, 0.8, 1.1, R.ahsapKoyu, 0.02);
  for (const x of [-1, 0.6, 2.2]) { sandalye(x, 2, 0); ekran(x, HY + 0.96, 2.95); }
  for (const x of [-0.9, 3]) sandalye(x, 4.45, Math.PI);
  for (const x of [-0.6, 1, 2.6]) k.silindir(x, HY + 3, 3.2, 0.24, 0.62, 0.36, KOLTUK, 24).silindir(x, HY + 2.94, 3.2, 0.54, 0.54, 0.07, "#fff", 24, "ampul").silindir(x, HY + 3.34, 3.2, 0.018, 0.018, 1.4, R.gece, 6);
  /* çalışma masaları */
  k.kutu(-11.8, HY + 0.76, 3.5, 3.4, 0.1, 1.7, R.krem, 0.03).kutu(-11.8, HY + 0.86, 3.5, 3.3, 0.45, 0.06, "#D9B98C", 0.02);
  for (const x of [-13.3, -10.3]) k.kutu(x, HY + 0.02, 3.5, 0.1, 0.75, 1.5, R.ahsapKoyu, 0);
  for (const x of [-12.6, -11]) { ekran(x, HY + 0.87, 3); ekran(x, HY + 0.87, 3.95); sandalye(x, 1.95, 0, R.mavi); sandalye(x, 5.1, Math.PI, R.mavi); }
  /* süreç panosu */
  k.kutu(-6.6, HY + 0.75, 2.3, 2.8, 1.9, 0.14, R.ahsap, 0.05).kutu(-6.6, HY + 0.87, 2.38, 2.55, 1.66, 0.06, R.krem, 0.02);
  for (const x of [-7.7, -5.5]) k.kutu(x, HY, 2.3, 0.12, 0.8, 0.5, R.ahsapKoyu, 0.02);
  for (let i = 0; i < 6; i++) k.kutu(-7.45 + (i % 3) * 0.85, HY + 1.05 + Math.floor(i / 3) * 0.72, 2.43, 0.62, 0.52, 0.03, [R.gok, R.hardal, R.buz, R.tugla, R.buz, R.mavi][i], 0);
  /* cam oda: AR-GE */
  const CZ = 1.8, CX = 9;
  k.kutu(13, HY + 0.03, 4.4, 7.9, 0.03, 5.1, "#4F5566", 0);
  for (const x of [9, 11, 13, 15, 16.9]) k.kutu(x, HY, CZ, 0.09, 2.9, 0.09, R.lacivert, 0);
  k.kutu(13, HY + 2.9, CZ, 8, 0.1, 0.1, R.lacivert, 0).kutu(13, HY, CZ, 8, 0.12, 0.1, R.lacivert, 0);
  for (const v of [3, 5.2, 6.9]) k.kutu(CX, HY, v, 0.09, 2.9, 0.09, R.lacivert, 0);
  k.kutu(CX, HY + 2.9, 4.4, 0.1, 0.1, 5.2, R.lacivert, 0);
  k.kutu(13.8, HY + 0.76, 4.2, 2.8, 0.1, 1.8, R.krem, 0.03).kutu(13.8, HY + 0.02, 4.2, 1.6, 0.75, 0.9, R.gece, 0.04);
  ekran(13.1, HY + 0.86, 4.2); ekran(14.5, HY + 0.86, 4.2);
  sandalye(13.1, 2.75, 0, R.hardal); sandalye(14.5, 2.75, 0, R.hardal);
  for (const d of [0, 1]) k.ekle(new TorusGeometry(0.34 - d * 0.1, 0.1, 8, 24).translate(15.4 + d * 0.62, HY + 2.2 - d * 0.42, CZ + 0.14), d ? R.gok : R.hardal);
  k.saksi(16.2, HY, 6, 1.3).saksi(-16.2, HY, -11.7, 1.4).saksi(7.6, HY, 6, 1.2).saksi(-16, HY, 5.4, 1.2);
  /* bölüm halıları */
  for (const [x, w, c] of [[-11.5, 10.4, "#35507F"], [-1.5, 7.4, "#8A6A3A"], [10, 13, "#85503F"]] as [number, number, string][]) k.kutu(x, HY + 0.045, -4, w, 0.03, 9.9, c, 0);
  /* camlı korkuluk: koridora bakan kenar */
  for (let x = -13.1; x < 17.2; x += 2.5) k.kutu(x, HY, Z1 - 0.06, 0.07, 1.25, 0.07, R.lacivert, 0);
  k.kutu(1.9, HY + 1.22, Z1 - 0.06, 30.1, 0.07, 0.1, R.lacivert, 0);
  k.bitir(g);
  {
    const s = new Kova(), c = grup(g), m = new MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.16, depthWrite: false });
    s.kutu(1.9, HY + 0.1, Z1 - 0.06, 30, 1.1, 0.03, R.buz, 0).kutu(13, HY + 0.12, CZ, 7.9, 2.75, 0.03, R.buz, 0).kutu(CX, HY + 0.12, 2.4, 0.03, 2.75, 1.1, R.buz, 0).kutu(CX, HY + 0.12, 6.05, 0.03, 2.75, 1.6, R.buz, 0);
    s.bitir(c, m);
    c.children.forEach((o) => (o.castShadow = o.receiveShadow = false));
  }

  /* ---- yazılar ---- */
  const yere = (t: string, x: number, v: number, h: number) => { const o = yazi(t, h, "#FFFFFF"); o.rotation.x = -Math.PI / 2; o.position.set(x, HY + 0.09, v); g.add(o); };
  yere("Instagram ve Facebook", -11.5, 0.3, 0.95); yere("Google", -1.5, 0.3, 0.95); yere("İçerik, site ve otomasyon", 10, 0.3, 0.95);
  const no = yazi("OFİS 12", 0.4, "#FFE2A8"); no.position.set(-14.9, HY + 3.06, Z1 + 0.12); g.add(no);
  const pc = yazi("PLAZA CUBES", 0.34, "#FFE2A8"); pc.position.set(11.4, 2, Z1 + 0.03); g.add(pc);

  /* ---- hizmetler: her biri kaidesinde, sırayla kurulur ---- */
  const kareler: { id: string; s: Group; x: number; z: number; f: (t: number, h: number) => void }[] = [];
  let kurulan = 0;
  const kur = (): boolean => {
    if (kurulan >= SERGI.length) return false;
    const [id, x, v] = SERGI[kurulan++], s = new Group(), f = sergi(s, id);
    s.scale.setScalar(0.37);
    s.position.set(x, HY + 0.56, v);
    s.traverse((o) => { o.castShadow = false; });
    g.add(s);
    f(1 + kurulan, 0);
    kareler.push({ id, s, x, z: v, f });
    return true;
  };
  return {
    g, oturak, kur,
    /** Yalnızca karakterin yakınındakiler kıpırdar; açılan hizmet (secili) öne çıkar, parmakla döner, dokununca zıplar */
    kare(t: number, q: Vector3, uzak: number, secili: { id: string; f: number; don: number; hop: number }) {
      for (const o of kareler) {
        const sec = o.id === secili.id, f = sec ? secili.f : 0;
        if (sec || Math.hypot(o.x - q.x, o.z - q.z) < uzak) o.f(t + o.x, f);
        o.s.rotation.y = sec ? secili.don : 0;
        o.s.position.y = HY + 0.56 + (sec ? Math.abs(Math.sin(secili.hop * Math.PI * 2)) * secili.hop * 0.5 : 0);
      }
    },
  };
}
