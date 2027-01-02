/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck: three sitenin bağımlılığı değil, yalnızca paketlenirken kurulur (bkz. paketle.sh).
/**
 * Bilgi testinin yarışma sahnesi. Sunucu takım elbiseli Bomonti kedisi, yarışmacılar sitedeki maskotların
 * (araclar/bomonti-ada/maskot.ts) 21 ayrı kılığı. Sıra, takma adların sırasıdır ve değişmez: sonuçlar sıra numarasıyla saklanır.
 */
import {
  AdditiveBlending, AmbientLight, BoxGeometry, CapsuleGeometry, CircleGeometry, Color, ConeGeometry, CylinderGeometry, DirectionalLight, DoubleSide, ExtrudeGeometry, Fog, Group,
  HemisphereLight, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, RingGeometry, Scene, Shape, SphereGeometry, SpotLight, TorusGeometry,
  Vector2, Vector3, WebGLRenderer,
} from "three";
import { maskotKur, type Tur } from "../bomonti-ada/maskot";
import { R } from "../bomonti-ada/kil";

const SIYAH = "#1a1f2b", BEYAZ = "#ffffff", SARI = R.hardal;
/** Maskot dosyasındaki asıl renkler; kılık değiştirirken köşe renklerinde aranır. */
const ASIL: Record<Tur, { ten: string; tulum: string }> = {
  kedi: { ten: "#FBF3E6", tulum: R.mavi }, kopek: { ten: "#DDAA6E", tulum: "#3E8E72" }, marti: { ten: "#FFFFFF", tulum: R.lacivert },
  tilki: { ten: "#EC7F3C", tulum: "#2B3F63" }, tavsan: { ten: "#C6CBDA", tulum: R.tugla }, panda: { ten: "#FFFFFF", tulum: R.hardal },
};
type Yer = { bas: Group; govde: Group; sag: Group; burun: number };
const par = (ust: Group, g, renk: string, x = 0, y = 0, z = 0, r: [number, number, number] = [0, 0, 0], ek = {}) => {
  const m = new Mesh(g, new MeshStandardMaterial({ color: renk, roughness: 0.5, ...ek }));
  m.position.set(x, y, z); m.rotation.set(...r); ust.add(m);
  return m;
};
const top = (r: number, sx = 1, sy = 1, sz = 1) => new SphereGeometry(r, 24, 16).scale(sx, sy, sz);
const kalp = (b: number, d = 0.1) => {
  const s = new Shape(); s.moveTo(0, -b); s.bezierCurveTo(-b * 1.9, b * 0.2, -b * 0.9, b * 1.3, 0, b * 0.45); s.bezierCurveTo(b * 0.9, b * 1.3, b * 1.9, b * 0.2, 0, -b);
  return new ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
};

/* ---- aksesuarlar: bas başın merkezinden, govde gövde tabanından, sag sağ elden ölçülür ---- */
const biyik = (renk = SIYAH, b = 1) => (y: Yer) => { for (const s of [-1, 1]) par(y.bas, new CapsuleGeometry(0.062 * b, 0.2 * b, 4, 12), renk, s * 0.14 * b, -0.215, y.burun + 0.03, [0, 0, s * 1.12]); };
const gozluk = (cam = SIYAH, cerceve = SIYAH, koyu = true) => (y: Yer) => {
  for (const s of [-1, 1]) {
    const g = new Group(); g.rotation.set(-0.06, s * 0.36, 0, "YXZ"); y.bas.add(g);
    par(g, new TorusGeometry(0.23, 0.032, 10, 28), cerceve, 0, 0, 0.88);
    if (koyu) par(g, new CylinderGeometry(0.225, 0.225, 0.03, 28).rotateX(Math.PI / 2), cam, 0, 0, 0.88, [0, 0, 0], { roughness: 0.15 });
  }
  par(y.bas, new CapsuleGeometry(0.03, 0.14, 4, 8).rotateZ(Math.PI / 2), cerceve, 0, 0.08, 0.88);
};
const kulaklik = (renk: string) => (y: Yer) => {
  par(y.bas, new TorusGeometry(0.86, 0.06, 10, 36, Math.PI), SIYAH, 0, 0, 0);
  for (const s of [-1, 1]) { par(y.bas, new CylinderGeometry(0.28, 0.28, 0.2, 26).rotateZ(Math.PI / 2), renk, s * 0.87, -0.02, 0); par(y.bas, new CylinderGeometry(0.18, 0.18, 0.22, 26).rotateZ(Math.PI / 2), SIYAH, s * 0.89, -0.02, 0); }
};
const sapka = (renk: string, serit: string, boy = 0.34, kenar = 0.8, r = 0.46) => (y: Yer) => {
  par(y.bas, new CylinderGeometry(kenar, kenar, 0.06, 36), renk, 0, 0.5, 0); par(y.bas, new CylinderGeometry(r * 0.94, r, boy, 32), renk, 0, 0.5 + boy / 2, 0); par(y.bas, new CylinderGeometry(r * 1.02, r * 1.03, 0.1, 32), serit, 0, 0.58, 0);
};
const papyon = (renk: string) => (y: Yer) => { for (const s of [-1, 1]) par(y.govde, new ConeGeometry(0.13, 0.22, 4).rotateZ(s * Math.PI / 2), renk, s * 0.12, 1.12, 0.5); par(y.govde, top(0.06), renk, 0, 1.12, 0.53); };
const kravat = (renk: string) => (y: Yer) => { par(y.govde, top(0.07, 1, 0.9, 0.7), renk, 0, 1.14, 0.47); par(y.govde, new ConeGeometry(0.1, 0.5, 4).rotateX(Math.PI).scale(1, 1, 0.4), renk, 0, 0.86, 0.5, [-0.12, 0, 0]); };
const perma = (renkler: string[]) => (y: Yer) => { for (let i = 0; i < 7; i++) { const a = -0.75 + i * 0.28; par(y.bas, new ConeGeometry(0.12, 0.46, 12), renkler[i % renkler.length], 0, Math.cos(a) * 0.76, -Math.sin(a) * 0.76, [-a, 0, 0]); } };
const gitar = (y: Yer) => {
  const g = new Group(); g.position.set(0.05, 0.62, 0.66); g.rotation.z = -0.9; y.govde.add(g);
  par(g, top(0.3, 1, 1, 0.3), R.tugla, 0, -0.22, 0); par(g, top(0.23, 1, 1, 0.3), R.tugla, 0, 0.1, 0); par(g, new CylinderGeometry(0.09, 0.09, 0.03, 20).rotateX(Math.PI / 2), SIYAH, 0, -0.06, 0.09);
  par(g, new BoxGeometry(0.08, 0.8, 0.06), "#6b4630", 0, 0.62, 0.03); par(g, new BoxGeometry(0.15, 0.2, 0.06), SIYAH, 0, 1.08, 0.03);
};
const mikrofon = (y: Yer) => { par(y.sag, new CylinderGeometry(0.05, 0.035, 0.4, 14), SIYAH, 0, -0.42, 0.16, [1.2, 0, 0]); par(y.sag, top(0.1), "#c9ced8", 0, -0.36, 0.38, [0, 0, 0], { metalness: 0.5 }); };
const disko = (y: Yer) => {
  par(y.sag, new SphereGeometry(0.27, 12, 9), "#dfe9f7", 0, -0.72, 0.1, [0, 0, 0], { metalness: 0.75, roughness: 0.18, flatShading: true });
};
const gunes = (y: Yer) => { const g = new Group(); g.position.set(0, 0.62, -0.1); y.bas.add(g); par(g, new CylinderGeometry(0.36, 0.36, 0.1, 32, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), SARI); for (let i = 0; i < 7; i++) { const a = (i * Math.PI) / 6; par(g, new ConeGeometry(0.06, 0.2, 10), "#F0A04A", Math.cos(a) * 0.52, Math.sin(a) * 0.52, 0, [0, 0, a - Math.PI / 2]); } };
const bugday = (y: Yer) => { const g = new Group(); g.position.set(0.16, -0.32, y.burun); g.rotation.set(0.5, 0, -0.9); y.bas.add(g); par(g, new CylinderGeometry(0.016, 0.016, 0.5, 6), SARI, 0, 0.25, 0); for (let i = 0; i < 6; i++) par(g, top(0.05, 0.8, 1.5, 0.8), SARI, i % 2 ? 0.045 : -0.045, 0.46 + i * 0.045, 0); };
const hoparlor = (y: Yer) => { par(y.govde, new CylinderGeometry(0.22, 0.22, 0.08, 28).rotateX(Math.PI / 2), SIYAH, 0, 0.72, 0.5); par(y.govde, new CylinderGeometry(0.13, 0.15, 0.1, 28).rotateX(Math.PI / 2), R.gok, 0, 0.72, 0.52); };
const bina = (y: Yer) => { const g = new Group(); g.position.y = 0.58; y.bas.add(g); par(g, new BoxGeometry(0.86, 0.08, 0.42), "#EFE9DC"); for (const x of [-0.32, 0, 0.32]) par(g, new CylinderGeometry(0.065, 0.075, 0.34, 14), BEYAZ, x, 0.2, 0.1); par(g, new BoxGeometry(0.86, 0.07, 0.42), "#EFE9DC", 0, 0.4, 0); par(g, new CylinderGeometry(0.5, 0.5, 0.4, 3).rotateX(-Math.PI / 2).scale(1, 0.5, 1), R.tugla, 0, 0.56, 0); };
const hale = (y: Yer) => par(y.bas, new TorusGeometry(0.42, 0.05, 10, 36).rotateX(Math.PI / 2), "#FFE9A8", 0, 1.02, -0.35, [0.2, 0, 0], { emissive: "#E3AE4B", emissiveIntensity: 0.9 });
const damla = (y: Yer) => par(y.bas, new LatheGeometry([[0, -0.24], [0.16, -0.18], [0.23, -0.04], [0.17, 0.12], [0.06, 0.32], [0, 0.44]].map((q) => new Vector2(q[0], q[1])), 24), R.gok, 0, 1.06, 0, [0, 0, 0], { roughness: 0.12 });
const terazi = (y: Yer) => { const g = new Group(); g.position.set(0, -0.5, 0.12); g.rotation.x = -0.1; y.sag.add(g); par(g, new CylinderGeometry(0.03, 0.03, 0.62, 10), SARI, 0, 0.1, 0.1); par(g, new BoxGeometry(0.72, 0.05, 0.05), SARI, 0, 0.42, 0.1); for (const s of [-1, 1]) { par(g, new CylinderGeometry(0.008, 0.008, 0.24, 6), SARI, s * 0.33, 0.3, 0.1); par(g, new CylinderGeometry(0.15, 0.08, 0.06, 20), SARI, s * 0.33, 0.17, 0.1); } };
const yaka = (renk: string) => (y: Yer) => { par(y.govde, new TorusGeometry(0.3, 0.09, 10, 28).rotateX(Math.PI / 2), renk, 0, 1.16, 0.02); };
const tomar = (y: Yer) => { const g = new Group(); g.position.set(0, -0.56, 0.16); g.rotation.z = 0.25; y.sag.add(g); par(g, new BoxGeometry(0.34, 0.46, 0.02), "#F3E6C8"); for (const s of [-1, 1]) par(g, new CylinderGeometry(0.05, 0.05, 0.44, 14).rotateZ(Math.PI / 2), SARI, 0, s * 0.25, 0); for (const k of [0.1, 0, -0.1]) par(g, new BoxGeometry(0.22, 0.02, 0.03), R.lacivert, 0, k, 0.004); };
const mezar = (y: Yer) => { const g = new Group(); g.position.set(0, -0.56, 0.2); y.sag.add(g); par(g, new BoxGeometry(0.38, 0.4, 0.1), "#8b93a3"); par(g, new CylinderGeometry(0.19, 0.19, 0.1, 24).rotateX(Math.PI / 2), "#8b93a3", 0, 0.2, 0); for (const k of [0.16, 0.06, -0.04]) par(g, new BoxGeometry(0.2, 0.025, 0.02), SIYAH, 0, k, 0.055); };
const kavuk = (y: Yer) => { par(y.bas, top(0.62, 1, 0.62, 1), BEYAZ, 0, 0.62, -0.03); for (const a of [-0.3, 0, 0.3]) par(y.bas, new TorusGeometry(0.57, 0.06, 10, 36).rotateX(Math.PI / 2), "#EDE6D6", 0, 0.58 - Math.abs(a) * 0.2, -0.03, [a * 0.8, 0, a]); par(y.bas, new ConeGeometry(0.28, 0.36, 24), R.tugla, 0, 1.05, -0.03); };
const sakal = (renk: string) => (y: Yer) => { par(y.bas, top(0.36, 1.05, 1, 0.55), renk, 0, -0.56, y.burun - 0.28); biyik(renk, 1.05)(y); };
const kirikKalp = (y: Yer) => { const g = new Group(); g.position.set(0, 0.78, 0.5); y.govde.add(g); par(g, kalp(0.2), "#E0483C"); for (const [a, b, r] of [[0, 0.09, 0.7], [0.015, -0.02, -0.7], [0, -0.13, 0.7]]) par(g, new BoxGeometry(0.035, 0.15, 0.03), BEYAZ, a, b, 0.11, [0, 0, r]); };
const takke = (y: Yer) => { par(y.bas, new ConeGeometry(0.56, 0.95, 28), R.mavi, 0.12, 0.84, -0.05, [0, 0, -0.3]); par(y.bas, new TorusGeometry(0.55, 0.09, 10, 32).rotateX(Math.PI / 2), BEYAZ, 0, 0.44, -0.03, [0, 0, -0.1]); par(y.bas, top(0.13), BEYAZ, 0.3, 1.33, -0.05); };
const bere = (renk: string) => (y: Yer) => { par(y.bas, top(0.66, 1, 0.36, 1), renk, 0.08, 0.6, -0.04, [0, 0, -0.12]); par(y.bas, new ConeGeometry(0.05, 0.6, 12).scale(1, 1, 2), R.hardal, -0.5, 0.86, -0.1, [0, 0, 0.5]); };
const tac = (y: Yer) => { par(y.bas, new CylinderGeometry(0.34, 0.31, 0.16, 28, 1, true), SARI, 0, 0.68, 0, [0, 0, 0], { side: DoubleSide, metalness: 0.4 }); for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; par(y.bas, new ConeGeometry(0.09, 0.2, 8), SARI, Math.sin(a) * 0.33, 0.84, Math.cos(a) * 0.33, [0, 0, 0], { metalness: 0.4 }); } };
const bandana = (renk: string) => (y: Yer) => par(y.bas, new TorusGeometry(0.69, 0.075, 10, 40).rotateX(Math.PI / 2).scale(1.1, 1, 0.94), renk, 0, 0.3, 0, [-0.12, 0, 0]);
/** Takım elbise: gömlek, yakalar, kravat */
const takim = (kr: string) => (y: Yer) => {
  par(y.govde, new ConeGeometry(0.25, 0.56, 3).rotateX(Math.PI).scale(1, 1, 0.24), BEYAZ, 0, 0.95, 0.44, [-0.14, 0, 0]);
  for (const s of [-1, 1]) par(y.govde, new BoxGeometry(0.15, 0.56, 0.05), "#101a30", s * 0.17, 0.93, 0.5, [-0.14, s * 0.3, s * 0.42]);
  kravat(kr)(y); for (const k of [0.62, 0.48]) par(y.govde, top(0.03), SARI, 0, k, 0.51);
};

type Kilik = { tur: Tur; tulum: string; ten?: string; takim?: boolean; ek: ((y: Yer) => void)[] };
const SUNUCU: Kilik = { tur: "kedi", tulum: "#22304d", takim: true, ek: [takim(R.gok)] };
const YARISMACI: Kilik[] = [
  { tur: "kopek", tulum: R.tugla, ek: [gunes, biyik()] },
  { tur: "tavsan", tulum: SIYAH, ek: [gozluk(), disko] },
  { tur: "panda", tulum: "#F3C94B", ek: [tac, biyik(), mikrofon] },
  { tur: "tilki", tulum: R.tuglaKoyu, ek: [bere(SIYAH), yaka("#F3E6C8")] },
  { tur: "kedi", ten: "#4a5162", tulum: SIYAH, ek: [sapka(SIYAH, R.tugla, 0.62, 0.72, 0.42), papyon(R.tugla)] },
  { tur: "kopek", tulum: "#6d8b4e", ek: [sapka("#E8C874", R.tugla, 0.3, 0.98), bugday] },
  { tur: "panda", tulum: "#274a8f", ek: [biyik(SIYAH, 1.55), kravat(R.tugla)] },
  { tur: "kopek", ten: "#B98A5C", tulum: "#5b3f9e", ek: [kulaklik("#8a63e0"), hoparlor] },
  { tur: "tavsan", tulum: "#2c3b57", ek: [bandana("#D9483B"), gitar] },
  { tur: "panda", tulum: "#5F7188", ek: [bina, kravat(R.hardal)] },
  { tur: "tavsan", ten: "#F4F7FD", tulum: "#DDE8F7", ek: [hale] },
  { tur: "marti", tulum: R.mavi, ek: [damla] },
  { tur: "kopek", ten: "#E9CDA2", tulum: SIYAH, ek: [yaka("#C4362B"), terazi] },
  { tur: "tilki", tulum: R.gok, ek: [kulaklik(R.hardal)] },
  { tur: "kedi", ten: "#AEB6C6", tulum: SIYAH, ek: [perma(["#C4362B", "#E3AE4B"]), papyon("#C4362B")] },
  { tur: "tilki", tulum: "#3E8E72", ek: [gozluk(SIYAH, SARI, false), tomar] },
  { tur: "marti", tulum: "#6c7485", ek: [mezar] },
  { tur: "kopek", ten: "#F0DDBE", tulum: "#8A6248", ek: [kavuk, sakal(BEYAZ)] },
  { tur: "panda", tulum: "#C98AA0", ek: [kirikKalp] },
  { tur: "tilki", ten: "#8d5d43", tulum: "#333a49", ek: [sapka("#454e61", SIYAH, 0.36, 0.84), gozluk()] },
  { tur: "tavsan", tulum: "#8fb7e6", ek: [takke] },
];

function kisiKur(ust: Group | Scene, k: Kilik) {
  const m = maskotKur(ust, k.tur), ic = m.nokta.children[0], govde = ic.children[2] as Group;
  // Ağda sıra: [ağ, sol kol, sağ kol, kuyruk, baş] (maskot.ts, govdeKur)
  const boya = (eski: string, yeni: string, nerede: Group[] = [ic]) => {
    const a = new Color(eski), b = new Color(yeni);
    nerede.forEach((q) => q.traverse((o) => {
      const c = (o as Mesh).geometry?.attributes?.color; if (!c) return;
      for (let i = 0; i < c.count; i++) if (Math.abs(c.getX(i) - a.r) + Math.abs(c.getY(i) - a.g) + Math.abs(c.getZ(i) - a.b) < 0.002) c.setXYZ(i, b.r, b.g, b.b);
    }));
  };
  const S = ASIL[k.tur];
  // Tulum rengi gözlerde de geçebilir (martı), o yüzden baş dışarıda kalır.
  const beden = [ic.children[0], ic.children[1], ...govde.children.slice(0, 3)] as Group[];
  if (k.ten) boya(S.ten, k.ten);
  boya(S.tulum, k.tulum, beden);
  if (k.takim) { boya(S.ten, k.tulum, [govde.children[0], ...govde.children.slice(1, 3)] as Group[]); boya(R.hardal, SIYAH, beden); boya(R.gok, k.tulum, [govde.children[0]] as Group[]); for (const e of [1, 2]) par(govde.children[e] as Group, top(0.15), BEYAZ, 0, -0.45, 0.02); }
  const y: Yer = { govde, bas: govde.children[4] as Group, sag: govde.children[2] as Group, burun: { kedi: 0.72, kopek: 0.84, marti: 0.9, tilki: 0.88, tavsan: 0.76, panda: 0.8 }[k.tur] };
  k.ek.forEach((f) => f(y));
  return m;
}
const birak = (o) => o.traverse((m) => { m.geometry?.dispose(); m.material?.dispose?.(); });
const isik = (s: Scene, g = 1) => { s.add(new HemisphereLight("#dfeaff", "#22314f", 1.5 * g)); const d = new DirectionalLight("#fff3df", 2.2 * g); d.position.set(2, 5, 6); s.add(d); return d; };

/** Tek karakterin portresi: listedeki resimler bununla üretilir (i = -1 sunucu). */
export function portre(tuval: HTMLCanvasElement, i: number) {
  const r = new WebGLRenderer({ canvas: tuval, antialias: true, alpha: true, preserveDrawingBuffer: true }), s = new Scene(), c = new PerspectiveCamera(26, 1, 0.1, 50);
  r.setSize(tuval.width, tuval.height, false); isik(s);
  const m = kisiKur(s, i < 0 ? SUNUCU : YARISMACI[i]);
  m.poz(0, 0, 0, 0.4); m.nokta.rotation.y = 0.22; c.position.set(0, 1.9, 6.4); c.lookAt(0, 1.82, 0); r.render(s, c);
}

export type Hal = "salon" | "soru" | "secti" | "karar" | "dogru" | "yanlis" | "kazandi";
export function kur(tuval: HTMLCanvasElement, sakin: boolean) {
  const r = new WebGLRenderer({ canvas: tuval, antialias: true }), s = new Scene(), c = new PerspectiveCamera(30, 1, 0.1, 80);
  s.background = new Color("#070D1B"); s.fog = new Fog("#070D1B", 12, 24);
  const dolgu = new HemisphereLight("#bcd4ff", "#16223c", 1); s.add(dolgu, new AmbientLight("#ffffff", 0.25));
  const spot = [[-1.75, "#fff1d8"], [1.75, "#fff1d8"]].map(([x, renk]) => { const l = new SpotLight(renk as string, 120, 20, 0.36, 0.55); l.position.set((x as number) * 1.5, 7.5, 5.5); l.target.position.set(x as number, 1.4, 0); s.add(l, l.target); return l; });

  /* sahne: parlak daire, halkalar, marka yaylarından fon */
  const mat = (renk: string, e = 0) => new MeshStandardMaterial({ color: renk, roughness: 0.42, metalness: 0.1, emissive: renk, emissiveIntensity: e });
  const ekle = (g, m, x = 0, y = 0, z = 0) => { const o = new Mesh(g, m); o.position.set(x, y, z); s.add(o); return o; };
  ekle(new CircleGeometry(30, 48).rotateX(-Math.PI / 2), new MeshStandardMaterial({ color: "#0A1326", roughness: 0.9 }), 0, -0.36, 0);
  ekle(new CylinderGeometry(4.1, 4.35, 0.34, 72), mat("#142444"), 0, -0.18, 0);
  const halkaM = new MeshBasicMaterial({ color: R.mavi, side: DoubleSide });
  for (const [a, b] of [[3.86, 3.96], [2.7, 2.75]]) ekle(new RingGeometry(a, b, 72).rotateX(-Math.PI / 2), halkaM, 0, 0.005, 0);
  const fon = new Group(); fon.position.set(0, 2.5, -4.2); s.add(fon);
  const fonM = [R.mavi, R.gok, "#DDF1FC"].map((k) => new MeshBasicMaterial({ color: k })), TAM = (Math.PI * 2) / 3;
  fonM.forEach((m, i) => { const o = new Mesh(new TorusGeometry(2.9, 0.16, 14, 60, TAM - 0.34), m); o.rotation.z = i * TAM + 0.2; fon.add(o); });
  /* seyirciler: iki sıra, kulaklı baş */
  const N = 46, sb = new InstancedMesh(new SphereGeometry(0.34, 14, 10), new MeshStandardMaterial({ color: "#24365c", roughness: 0.9 }), N), sk = new InstancedMesh(new ConeGeometry(0.13, 0.3, 8), sb.material, N * 2), M = new Matrix4();
  for (let i = 0; i < N; i++) { const sira = i % 2, a = ((i / (N - 1)) * 2 - 1) * 1.25, q = 7.2 + sira * 1.1, x = Math.sin(a) * q, z = -Math.cos(a) * q + 1, h = 0.5 + sira * 0.7; sb.setMatrixAt(i, M.makeTranslation(x, h, z)); for (const k of [0, 1]) sk.setMatrixAt(i * 2 + k, M.makeTranslation(x + (k ? 0.19 : -0.19), h + 0.36, z)); }
  const seyirci = new Group(); seyirci.add(sb, sk); s.add(seyirci);
  /* huzmeler */
  const hz = new MeshBasicMaterial({ color: "#7fb2ff", transparent: true, opacity: 0.07, blending: AdditiveBlending, depthWrite: false, side: DoubleSide, fog: false });
  const huzme = [-4.6, -2.2, 2.2, 4.6].map((x, i) => { const g = new Group(); g.position.set(x, 8.2, -2.6); const o = new Mesh(new ConeGeometry(1.15, 10, 28, 1, true).translate(0, -5, 0), hz); g.add(o); s.add(g); return { g, i }; });
  /* koltuklar ve masa */
  const krom = new MeshStandardMaterial({ color: "#8fa6c9", roughness: 0.25, metalness: 0.7 });
  for (const x of [-1.75, 1.75]) { ekle(new CylinderGeometry(0.5, 0.44, 0.16, 32), mat(R.mavi, 0.25), x, 0.86, 0); ekle(new CylinderGeometry(0.07, 0.07, 0.8, 14), krom, x, 0.4, 0); ekle(new CylinderGeometry(0.42, 0.48, 0.06, 32), krom, x, 0.03, 0); }
  ekle(new CylinderGeometry(0.16, 0.34, 1.25, 28), mat("#1c2f57"), 0, 0.62, -0.1); ekle(new CylinderGeometry(0.66, 0.6, 0.1, 40), mat(R.buz, 0.1), 0, 1.28, -0.1); ekle(new TorusGeometry(0.64, 0.03, 8, 44).rotateX(Math.PI / 2), halkaM, 0, 1.28, -0.1);
  for (const q of [-1, 1]) { const o = ekle(new BoxGeometry(0.06, 0.36, 0.52), mat("#101a30"), q * 0.3, 1.5, -0.1); o.rotation.z = q * -0.25; }

  const sun = new Group(), yar = new Group(); s.add(sun, yar);
  sun.position.set(-1.75, 0.5, 0); sun.rotation.y = 0.62; yar.position.set(1.75, 0.5, 0); yar.rotation.y = -0.62;
  const S = kisiKur(sun, SUNUCU); let Y: ReturnType<typeof kisiKur> | null = null, no = -1;
  /* konfeti */
  const K = 90, kf = new InstancedMesh(new BoxGeometry(0.09, 0.14, 0.01), new MeshBasicMaterial(), K), kv = Array.from({ length: K }, (_, i) => ({ x: (Math.random() - 0.5) * 6.5, y: 4 + Math.random() * 5, z: (Math.random() - 0.5) * 3 + 0.6, h: 1.2 + Math.random() * 1.2, a: Math.random() * 6 }));
  kv.forEach((_, i) => kf.setColorAt(i, new Color([R.gok, R.hardal, R.mavi, BEYAZ, R.tugla][i % 5]))); kf.visible = false; kf.frustumCulled = false; s.add(kf);

  let hal: Hal = "salon", t0 = 0, son = 0, isk = 1, dur = false; const goz = new Vector3(0, 2.5, 10), bak = new Vector3(0, 1.75, 0), hg = new Vector3(), hb = new Vector3();
  const KAMERA: Record<Hal, [number, number, number, number, number]> = { salon: [0, 2.6, 9.6, 0, 1.75], soru: [0.5, 2.35, 8.8, 0.1, 1.75], secti: [-0.5, 2.3, 8.2, -0.2, 1.8], karar: [1.3, 2.15, 6.4, 1, 1.9], dogru: [0.7, 2.3, 7.8, 0.45, 1.85], yanlis: [0.7, 2.5, 8, 0.4, 1.75], kazandi: [0.3, 2.3, 8.2, 0.2, 1.95] };
  const RENK: Record<Hal, string> = { salon: R.mavi, soru: R.mavi, secti: R.hardal, karar: R.hardal, dogru: "#38C878", yanlis: "#E2574B", kazandi: "#F3C94B" };
  const hr = new Color(R.mavi), hedef = new Color(R.mavi);
  const boyut = () => { const w = tuval.clientWidth, h = tuval.clientHeight; if (!w || !h) return; r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); r.setSize(w, h, false); c.aspect = w / h; c.updateProjectionMatrix(); };
  const RO = new ResizeObserver(boyut); RO.observe(tuval); boyut();
  function kare(ms: number) {
    if (dur) return; requestAnimationFrame(kare);
    if (document.hidden || !tuval.clientWidth || ms - son < 15) return;
    const dt = Math.min(0.05, (ms - son) / 1000), t = ms / 1000, h = t - t0; son = ms;
    // Dar ekranda iki karakter de sığsın diye kamera geri çekilir.
    const uz = Math.max(1, 1.45 / c.aspect), k = KAMERA[hal], yum = sakin ? 1 : 1 - Math.exp(-dt * 2.6);
    goz.lerp(hg.set(k[0] + (sakin ? 0 : Math.sin(t * 0.25) * 0.25), k[1], k[2] * uz), yum); bak.lerp(hb.set(k[3], k[4], 0), yum); c.position.copy(goz); c.lookAt(bak);
    const ist = hal === "karar" ? 0.3 : 1; isk += (ist - isk) * (sakin ? 1 : Math.min(1, dt * 4)); dolgu.intensity = 0.35 + 0.9 * isk; hz.opacity = 0.03 + 0.05 * isk;
    hr.lerp(hedef.set(RENK[hal]), sakin ? 1 : Math.min(1, dt * 6)); halkaM.color.copy(hr); fonM[0].color.copy(hr); if (hal === "karar" && !sakin) halkaM.color.multiplyScalar(0.55 + 0.45 * Math.abs(Math.sin(h * 3.4)));
    spot[0].intensity = 60 + 90 * isk; spot[1].intensity = 150;
    if (!sakin) { huzme.forEach(({ g, i }) => { const in1 = hal === "soru" ? Math.max(0, 1 - h / 1.8) : hal === "karar" ? 0.8 : 0; g.rotation.z = Math.sin(t * (hal === "kazandi" ? 2 : 0.5) + i * 1.7) * 0.3 * (1 - in1) + (i - 1.5) * -0.34 * in1; g.rotation.x = 0.1 + Math.sin(t * 0.37 + i) * 0.12; }); fon.rotation.z = Math.sin(t * 0.12) * 0.25; }
    seyirci.position.y = !sakin && (hal === "kazandi" || (hal === "dogru" && h < 2.4)) ? Math.abs(Math.sin(t * 9)) * 0.16 : 0;
    const tt = sakin ? 0.4 : t;
    S.ifade(hal === "dogru" || hal === "kazandi" ? "mutlu" : hal === "secti" || hal === "karar" ? "merak" : ""); S.poz(0, 0, hal === "salon" ? Math.max(0, 1 - h / 2.5) : 0, tt); S.otur(false);
    if (Y) { const z = hal === "kazandi" || (hal === "dogru" && h < 1.6); Y.ifade(hal === "dogru" || hal === "kazandi" ? "mutlu" : hal === "yanlis" ? "saskin" : hal === "secti" || hal === "karar" ? "merak" : ""); Y.poz(0, 0, z ? 1 : 0, tt + 2); Y.otur(false); yar.position.y = 0.5 + (z && !sakin ? Math.abs(Math.sin(t * 7)) * 0.14 : 0); }
    kf.visible = hal === "kazandi" && !sakin;
    if (kf.visible) { kv.forEach((q, i) => { q.y -= q.h * dt; if (q.y < 0) q.y = 6; M.makeRotationY(t * 3 + q.a).setPosition(q.x + Math.sin(t + q.a) * 0.2, q.y, q.z); kf.setMatrixAt(i, M); }); kf.instanceMatrix.needsUpdate = true; }
    r.render(s, c);
  }
  requestAnimationFrame(kare);
  return {
    hal(h: Hal) { hal = h; t0 = performance.now() / 1000; },
    yarismaci(i: number | null) { if (i === no) return; if (Y) { birak(Y.nokta); yar.remove(Y.nokta); Y = null; } no = i ?? -1; if (i != null && YARISMACI[i]) Y = kisiKur(yar, YARISMACI[i]); },
    birak() { dur = true; RO.disconnect(); birak(s); r.dispose(); },
  };
}
