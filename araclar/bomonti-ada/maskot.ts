/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck: three sitenin bağımlılığı değil, yalnızca paketlenirken kurulur (bkz. paketle.sh).
/**
 * Fourpoint maskotları. Baş maskot Bomonti kedisi: mavi tulum, kuyruğunda
 * logonun üç yayı yerine üç halka, ucunda mavi nokta. Beş arkadaşı (köpek,
 * martı, tilki, tavşan, panda) aynı gövdeyi kullanır; mavi nokta hepsinin
 * kuyruğundadır. Ziyaretçi birini seçer (src/lib/maskot.ts): seçim
 * localStorage'da durur, "fp-maskot" olayı açık bütün sahneleri değiştirir.
 */
import {
  BoxGeometry, BufferAttribute, BufferGeometry, CapsuleGeometry, CatmullRomCurve3, Color, ConeGeometry, CylinderGeometry, Group, LatheGeometry, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, Quaternion, Scene, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { R, grup } from "./kil";

const KREM = "#FBF3E6", TURUNCU = "#F0A04A", PEMBE = "#F2A793", AGIZ = "#E0705A";

export type Tur = "kedi" | "kopek" | "marti" | "tilki" | "tavsan" | "panda";
type Nokta3 = [number, number, number];
const UZUN: Nokta3[] = [[0, 0, 0], [0.42, -0.1, -0.3], [0.84, 0.2, -0.28], [0.9, 0.74, -0.14], [0.76, 1.16, -0.08]];
/** agiz: ağzın baş yüzeyindeki açısı ve uzaklığı; burunlu hayvanlarda önde durur */
const TURLER: Record<Tur, { ten: string; tulum: string; ayakkabi: string; cep: string; el: string; agiz: [number, number]; kuyruk: Nokta3[] | null; kalin: number; halka?: string }> = {
  kedi: { ten: KREM, tulum: R.mavi, ayakkabi: R.hardal, cep: R.gok, el: KREM, agiz: [-0.27, 0.71], kuyruk: UZUN, kalin: 0.105, halka: TURUNCU },
  kopek: { ten: "#DDAA6E", tulum: "#3E8E72", ayakkabi: "#FFFFFF", cep: R.hardal, el: "#F6E7CF", agiz: [-0.37, 0.865], kuyruk: [[0, 0, 0], [0.2, 0.1, -0.3], [0.42, 0.42, -0.34], [0.5, 0.76, -0.2]], kalin: 0.11 },
  marti: { ten: "#FFFFFF", tulum: R.lacivert, ayakkabi: R.hardal, cep: R.hardal, el: "#A9B6C6", agiz: [-0.2, 0.7], kuyruk: null, kalin: 0 },
  tilki: { ten: "#EC7F3C", tulum: "#2B3F63", ayakkabi: R.gok, cep: R.hardal, el: R.lacivert, agiz: [-0.37, 0.9], kuyruk: [[0, 0, 0], [0.45, -0.12, -0.34], [0.9, 0.16, -0.34], [0.98, 0.62, -0.2], [0.84, 0.98, -0.12]], kalin: 0.2, halka: "#FBF3E6" },
  tavsan: { ten: "#C6CBDA", tulum: R.tugla, ayakkabi: R.lacivert, cep: R.krem, el: "#FFFFFF", agiz: [-0.35, 0.8], kuyruk: null, kalin: 0 },
  panda: { ten: "#FFFFFF", tulum: R.hardal, ayakkabi: R.mavi, cep: R.mavi, el: R.lacivert, agiz: [-0.37, 0.81], kuyruk: null, kalin: 0 },
};
export const OLAY = "fp-maskot";
const secili = (): Tur => {
  try {
    const t = localStorage.getItem(OLAY) as Tur;
    return t in TURLER ? t : "kedi";
  } catch {
    return "kedi";
  }
};

/** Aynı grupta duran parçaları renkleriyle tek ağda toplar. */
function toplar(malzeme: MeshStandardMaterial) {
  const p: BufferGeometry[] = [];
  const o = {
    ekle(g0: BufferGeometry, renk: string) {
      const g = g0.index ? g0.toNonIndexed() : g0, k = new Color(renk), n = g.attributes.position.count, d = new Float32Array(n * 3);
      g.deleteAttribute("uv");
      for (let i = 0; i < n; i++) k.toArray(d, i * 3);
      g.setAttribute("color", new BufferAttribute(d, 3));
      p.push(g);
      return o;
    },
    bitir(ust: Group) {
      const m = new Mesh(mergeGeometries(p)!, malzeme);
      m.castShadow = m.receiveShadow = true;
      ust.add(m);
      return m;
    },
  };
  return o;
}
const top = (r: number, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, n = 24) => new SphereGeometry(r, n, Math.round(n * 0.7)).scale(sx, sy, sz).translate(x, y, z);

function govdeKur(ust: Group, tur: Tur) {
  const T = TURLER[tur], ic = grup(ust);
  ic.scale.setScalar(0.96);
  const M = new MeshStandardMaterial({ vertexColors: true, roughness: 0.46 });
  /** Baş yüzeyinde (yan, yuk) açısına yapışan parça */
  const yuzde = (g: BufferGeometry, yan: number, yuk: number, r = 0.72) => g.translate(0, 0, r).rotateX(-yuk).rotateY(yan);

  /* bacaklar */
  const bacak = [-0.22, 0.22].map((x) => {
    const g = grup(ic);
    g.position.set(x, 0.46, 0);
    toplar(M).ekle(new CapsuleGeometry(0.15, 0.16, 4, 14).translate(0, -0.14, 0), T.tulum).ekle(top(0.2, 0, -0.3, 0.1, 1, 0.68, 1.4), T.ayakkabi)
      .ekle(new CylinderGeometry(0.19, 0.19, 0.05, 20).scale(1, 1, 1.38).translate(0, -0.435, 0.1), T.ayakkabi === "#FFFFFF" ? R.lacivert : "#FFFFFF").bitir(g);
    return g;
  });
  /* gövde ve tulum */
  const govde = grup(ic);
  const gv = toplar(M);
  const torna = (n: number[][], y: number) => new LatheGeometry(n.map((q) => new Vector2(q[0], q[1])), 32).translate(0, y, 0);
  gv.ekle(torna([[0, 0], [0.34, 0.02], [0.45, 0.18], [0.44, 0.46], [0.33, 0.8], [0, 0.94]], 0.34), T.ten);
  gv.ekle(torna([[0, 0], [0.25, 0.005], [0.41, 0.06], [0.485, 0.2], [0.49, 0.36], [0.47, 0.46], [0.42, 0.46]], 0.32), T.tulum);
  gv.ekle(top(0.29, 0, 0.84, 0.23, 1, 0.9, 0.72), T.tulum).ekle(top(0.09, 0, 0.82, 0.43, 1, 1, 0.3), T.cep);
  for (const x of [-0.19, 0.19]) gv.ekle(new TorusGeometry(0.365, 0.045, 8, 24, 3.4).rotateZ(-0.13).rotateY(Math.PI / 2).translate(x, 0.84, 0), T.tulum).ekle(top(0.05, x, 0.98, 0.4, 1, 1, 0.5), T.tulum === R.hardal ? R.lacivert : R.hardal);
  gv.bitir(govde);
  const kol = [-0.38, 0.38].map((x) => {
    const g = grup(govde);
    g.position.set(x, 1.04, 0.02);
    const q = toplar(M), yan = Math.sign(x);
    if (tur === "marti") q.ekle(top(0.3, 0, -0.26, -0.02, 0.36, 1.2, 0.8), T.el).ekle(top(0.17, yan * 0.02, -0.55, -0.04, 0.5, 1.1, 0.85), R.lacivert);
    else q.ekle(new CapsuleGeometry(0.1, 0.34, 4, 14).translate(0, -0.2, 0), tur === "panda" ? R.lacivert : T.ten).ekle(top(0.13, 0, -0.42, 0.01), T.el);
    q.bitir(g);
    return g;
  });
  /* kuyruk: kökünden sallanır */
  const kuyruk = grup(govde);
  kuyruk.position.set(0, 0.5, -0.38);
  const kq = toplar(M);
  if (T.kuyruk) {
    const egri = new CatmullRomCurve3(T.kuyruk.map((q) => new Vector3(...q))), uc = egri.getPoint(1);
    kq.ekle(new TubeGeometry(egri, 36, T.kalin, 12), T.ten);
    if (T.halka) for (const t of [0.42, 0.6, 0.78])
      kq.ekle(new CylinderGeometry(T.kalin * 1.1, T.kalin * 1.1, 0.12, 18).applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), egri.getTangent(t))).translate(...egri.getPoint(t).toArray()), T.halka);
    kq.ekle(top(Math.max(0.18, T.kalin * 1.3), uc.x, uc.y + 0.06, uc.z), R.gok);
  } else {
    if (tur === "marti") for (const a of [-0.3, 0, 0.3]) kq.ekle(top(0.2, 0, 0, -0.2, 0.5, 0.25, 1.4).rotateY(a), "#A9B6C6");
    kq.ekle(top(0.2, 0, 0.04, tur === "marti" ? -0.4 : -0.12), R.gok);
  }
  kq.bitir(kuyruk);

  /* baş */
  const BY = 1.74, bas = grup(govde);
  bas.position.y = BY;
  const ol = (g: BufferGeometry) => g.scale(1.1, 0.86, 0.92);
  const leke = (aci: number, yan: number, yuk: number) => ol(new SphereGeometry(0.749, 32, 16, 0, Math.PI * 2, 0, aci).rotateX(Math.PI / 2 - yuk).rotateY(yan));
  const bq = toplar(M).ekle(ol(new SphereGeometry(0.74, 44, 30)), T.ten);
  const yanak = (g: BufferGeometry, x: number, y: number, e = 0) => (s: number) => g.clone().rotateZ(-s * e).translate(s * x, y, 0);
  for (const s of [-1, 1]) bq.ekle(yuzde(top(0.09, 0, 0, 0, 1.2, 0.7, 0.3, 14), s * 0.78, -0.24, 0.73), PEMBE);
  /** Burun çıkıntısı ve ucu */
  const burun = (renk: string, en: number, ileri: number, uc: string) => bq.ekle(top(0.3, 0, -0.24, 0.56, en, 0.72, ileri), renk).ekle(top(0.085, 0, -0.12, 0.56 + 0.285 * ileri, 1.3, 0.85, 0.8, 14), uc);
  if (tur === "kedi") {
    bq.ekle(leke(0.62, 0.62, 0.55), TURUNCU).ekle(leke(0.5, 3.6, 0.6), TURUNCU).ekle(yuzde(top(0.07, 0, 0, 0, 1.3, 0.8, 0.8, 14), 0, -0.14, 0.71), AGIZ);
    for (const s of [-1, 1]) {
      bq.ekle(yanak(top(0.3, 0, 0.05, 0, 0.95, 1.35, 0.62), 0.5, 0.42, 0.34)(s), s > 0 ? TURUNCU : KREM).ekle(yanak(top(0.19, 0, 0.07, 0.12, 0.95, 1.35, 0.5, 18), 0.5, 0.42, 0.34)(s), PEMBE);
      for (const y of [-0.16, -0.3]) bq.ekle(new CapsuleGeometry(0.016, 0.24, 3, 6).rotateZ(Math.PI / 2 + s * y * 0.5).translate(s * 0.85, y, 0.3), R.lacivert);
    }
  } else if (tur === "kopek") {
    bq.ekle(leke(0.55, -0.55, 0.3), "#8A5A36");
    burun("#F6E7CF", 1.05, 1, R.lacivert);
    for (const s of [-1, 1]) bq.ekle(top(0.34, 0, -0.3, 0, 0.5, 1.25, 0.8).rotateZ(s * 0.28).translate(s * 0.72, 0.34, 0.02), "#8A5A36");
  } else if (tur === "tilki") {
    for (const s of [-1, 1]) {
      bq.ekle(leke(0.5, s * 0.72, -0.42), KREM).ekle(yanak(new ConeGeometry(0.3, 0.72, 24).scale(1, 1, 0.6).translate(0, 0.24, 0), 0.47, 0.42, 0.3)(s), T.ten)
        .ekle(yanak(new ConeGeometry(0.17, 0.42, 20).scale(1, 1, 0.5).translate(0, 0.14, 0.11), 0.47, 0.42, 0.3)(s), KREM).ekle(yanak(new ConeGeometry(0.125, 0.29, 20).scale(1, 1, 0.66).translate(0, 0.462, 0), 0.47, 0.42, 0.3)(s), R.lacivert);
    }
    burun(KREM, 0.85, 1.15, R.lacivert);
  } else if (tur === "tavsan") {
    for (const s of [-1, 1]) {
      const egik = s > 0 ? 0.5 : 0.1;
      bq.ekle(yanak(top(0.21, 0, 0.5, 0, 0.9, 2.9, 0.55), 0.27, 0.42, egik)(s), T.ten).ekle(yanak(top(0.12, 0, 0.52, 0.07, 0.9, 3.5, 0.5, 18), 0.27, 0.42, egik)(s), PEMBE);
      bq.ekle(top(0.17, s * 0.13, -0.25, 0.62, 1, 0.8, 0.8, 18), "#FFFFFF");
    }
    bq.ekle(top(0.07, 0, -0.13, 0.74, 1.3, 0.85, 0.8, 14), AGIZ).ekle(new BoxGeometry(0.13, 0.13, 0.04).translate(0, -0.41, 0.7), "#FFFFFF");
  } else if (tur === "panda") {
    for (const s of [-1, 1]) bq.ekle(top(0.25, s * 0.58, 0.5, -0.04, 1, 1, 0.65), R.lacivert).ekle(leke(0.4, s * 0.47, 0.02), R.lacivert);
    burun("#F1ECE4", 0.95, 0.85, R.lacivert);
  } else {
    // martı: vapur kaptanı şapkası
    bq.ekle(new CylinderGeometry(0.44, 0.38, 0.2, 30).translate(0, 0.66, -0.02), "#FFFFFF").ekle(new CylinderGeometry(0.385, 0.4, 0.13, 30).translate(0, 0.55, -0.02), R.lacivert);
    bq.ekle(top(0.3, 0, 0.5, 0.33, 1, 0.14, 0.75), R.lacivert).ekle(top(0.07, 0, 0.58, 0.38, 1, 1, 0.5, 14), R.hardal);
  }
  bq.bitir(bas);

  /* yüz ifadeleri: yalnızca biri görünür */
  const acikGoz = [-1, 1].map((s) => {
    const g = grup(bas), h = grup(g);
    g.rotation.set(-0.06, s * 0.42, 0, "YXZ");
    h.position.z = 0.7;
    toplar(M).ekle(top(0.21, 0, 0, 0, 0.86, 1.08, 0.42), "#FFFFFF").bitir(h);
    const bebek = grup(h);
    toplar(M).ekle(top(0.13, 0, 0, 0.05, 0.9, 1.1, 0.42, 18), R.lacivert).ekle(top(0.042, 0.042, 0.06, 0.102, 1, 1, 1, 10), "#FFFFFF").bitir(bebek);
    return { g, h, bebek };
  });
  const yuz = (f: (q: ReturnType<typeof toplar>) => void) => {
    const g = grup(bas), q = toplar(M);
    f(q);
    q.bitir(g);
    return g;
  };
  const kapaliGoz = yuz((q) => { for (const s of [-1, 1]) q.ekle(yuzde(new TorusGeometry(0.13, 0.034, 8, 20, Math.PI).translate(0, -0.04, 0), s * 0.42, 0.06, 0.74), tur === "panda" ? "#FFFFFF" : R.lacivert); });
  const [AY, AR] = T.agiz, gaga = (acik: number) => yuz((q) => {
    const u = (alt: boolean) => new ConeGeometry(0.17, 0.5, 20).rotateX(Math.PI / 2).scale(1, alt ? 0.42 : 0.72, 1).translate(0, 0, 0.2).rotateX(alt ? acik : -acik * 0.35).translate(0, alt ? -0.27 : -0.19, 0.66);
    q.ekle(u(false), R.hardal).ekle(u(true), R.hardalKoyu);
    if (acik) q.ekle(top(0.09, 0, -0.24, 0.7, 1, 0.6, 1, 12), AGIZ);
  });
  const agizlar = tur === "marti" ? { gulus: gaga(0), acik: gaga(0.5), saskin: gaga(0.3) } : {
    gulus: yuz((q) => { for (const s of [-1, 1]) q.ekle(yuzde(new TorusGeometry(0.075, 0.021, 8, 16, Math.PI).rotateZ(Math.PI).translate(s * 0.075, 0, 0), 0, AY, AR), R.lacivert); }),
    acik: yuz((q) => q.ekle(yuzde(new SphereGeometry(0.13, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(1, 1.1, 0.3), 0, AY, AR - 0.005), R.lacivert).ekle(yuzde(top(0.065, 0, -0.085, 0.02, 1, 0.55, 0.35, 12), 0, AY, AR), AGIZ)),
    saskin: yuz((q) => q.ekle(yuzde(top(0.07, 0, 0, 0, 0.85, 1.1, 0.35, 14), 0, AY - 0.06, AR - 0.02), R.lacivert)),
  };
  const kas = [-1, 1].map((s) => {
    const g = grup(bas), h = grup(g);
    g.rotation.set(-0.48, s * 0.42, 0, "YXZ");
    h.position.z = 0.715;
    toplar(M).ekle(new CapsuleGeometry(0.03, 0.15, 3, 8).rotateZ(Math.PI / 2), R.lacivert).bitir(h);
    return { g, h };
  });

  /* mercek: sağ elde, istenince */
  const mercek = grup(kol[1]);
  mercek.position.set(0, -0.44, 0.06);
  mercek.rotation.x = -0.95;
  const mq = toplar(M).ekle(new CapsuleGeometry(0.055, 0.26, 4, 10), R.hardal), TAM = (Math.PI * 2) / 3;
  [R.mavi, R.gok, R.lacivert].forEach((c, i) => mq.ekle(new TorusGeometry(0.27, 0.052, 10, 24, TAM - 0.3).rotateZ(i * TAM + 0.15).translate(0, -0.48, 0), c));
  mq.bitir(mercek);
  const cam = new Mesh(new CylinderGeometry(0.25, 0.25, 0.02, 28).rotateX(Math.PI / 2).translate(0, -0.48, 0), new MeshBasicMaterial({ color: "#DDF1FC", transparent: true, opacity: 0.5 }));
  mercek.add(cam);
  mercek.visible = false;

  let hal = "";
  const ifade = (ad: "" | "merak" | "mutlu" | "saskin") => {
    hal = ad;
    kapaliGoz.visible = ad === "mutlu";
    acikGoz.forEach((o) => { o.g.visible = ad !== "mutlu"; });
    agizlar.gulus.visible = ad === "" || ad === "merak"; agizlar.acik.visible = ad === "mutlu"; agizlar.saskin.visible = ad === "saskin";
    kas.forEach((o, i) => {
      o.g.visible = ad === "merak" || ad === "saskin";
      o.h.position.y = ad === "merak" ? (i ? 0.09 : -0.02) : 0.06;
      o.h.rotation.z = ad === "merak" ? (i ? 0.16 : 0.1) : i ? -0.28 : 0.28;
    });
  };
  ifade("");

  return {
    ic, ifade,
    mercek(acik: boolean) { mercek.visible = acik; },
    /** faz: yürünen yol; hiz 0..1; salla 0..1 el sallama; t saniye */
    poz(faz: number, hiz: number, salla: number, t: number) {
      const s = Math.sin(faz) * hiz, nefes = Math.sin(t * 2.4);
      bacak[0].rotation.x = s * 0.9; bacak[1].rotation.x = -s * 0.9;
      kol[0].rotation.set(-s * 0.8, 0, -0.3);
      if (mercek.visible) kol[1].rotation.set(-2.15 + nefes * 0.05 + s * 0.1, 0, 0.35);
      else kol[1].rotation.set(s * 0.8 - salla * 0.55, 0, 0.3 + salla * (1.75 + Math.sin(t * 8) * 0.3));
      govde.rotation.x = hiz * 0.08;
      govde.rotation.z = Math.sin(faz) * 0.05 * hiz;
      govde.scale.y = 1 + nefes * 0.012;
      bas.position.y = BY + nefes * 0.02;
      bas.rotation.x = 0;
      bas.rotation.z = hal === "merak" ? 0.14 : Math.sin(t * 1.3) * 0.05 * (1 - hiz);
      bas.rotation.y = Math.sin(t * 0.7) * 0.16 * (1 - hiz);
      kuyruk.rotation.set(0, 0, Math.sin(t * 2.1) * 0.09 + Math.sin(faz) * 0.08 * hiz);
      kuyruk.rotation.y = Math.sin(t * 1.4) * 0.16;
      // göz kırpma ve etrafa bakış
      const k = (t + 1.3) % 3.7, kirp = k < 0.13 ? 0.12 : 1;
      for (const o of acikGoz) { o.h.scale.y = kirp; o.bebek.position.x = Math.sin(t * 0.7 + 0.5) * 0.035; }
    },
    /** poz'dan sonra: bacaklar öne, sur ise kollar gidonda */
    otur(sur: boolean) {
      for (const b of bacak) b.rotation.x = sur ? -1.05 : -1.5;
      if (sur) kol.forEach((k, i) => k.rotation.set(-1.25, 0, i ? 0.1 : -0.1));
    },
    /** poz'dan sonra: sağ el bardakla ağza kalkar, 0..1 */
    ic1(b: number) {
      kol[1].rotation.set(-0.9 - b * 1.15, 0, 0.1 - b * 0.35);
      bas.rotation.x = -b * 0.16;
    },
  };
}

/** Seçili maskot. `nokta` dış gruptur: sahne onu taşır, içi seçim değişince yenilenir. */
export function maskotKur(ust: Group | Scene, sabit?: Tur) {
  type Hal = "" | "merak" | "mutlu" | "saskin";
  const nokta = grup(ust);
  let o = govdeKur(nokta, sabit ?? secili()), hal: Hal = "", gosterilen: Hal = "", camli = false;
  const goster = (ad: Hal) => { if (ad !== gosterilen) o.ifade((gosterilen = ad)); };
  const degis = () => {
    o.ic.traverse((m) => { m.geometry?.dispose(); m.material?.dispose(); });
    nokta.remove(o.ic);
    o = govdeKur(nokta, secili());
    o.ifade(gosterilen);
    o.mercek(camli);
  };
  if (!sabit) addEventListener(OLAY, degis);
  return {
    nokta,
    ifade: (ad: Hal) => goster((hal = ad)),
    mercek: (acik: boolean) => { if (acik !== camli) o.mercek((camli = acik)); },
    poz(faz: number, hiz: number, salla: number, t: number) {
      // el sallarken güler
      goster(hal || (salla > 0.6 ? "mutlu" : ""));
      o.poz(faz, hiz, salla, t);
    },
    otur: (sur: boolean) => o.otur(sur),
    yudum: (b: number) => o.ic1(b),
    birak: () => removeEventListener(OLAY, degis),
  };
}
