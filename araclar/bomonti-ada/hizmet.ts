/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck: three sitenin bağımlılığı değil, yalnızca bu dosya paketlenirken kurulur.
// Değişince, bu klasörde: sh paketle.sh
/**
 * Hizmet adaları: her hizmet (src/lib/hizmetler.ts id'si) için hareketli küçük
 * bir izometrik sahne. Sayfada onlarca kart olabilir ama tek WebGL bağlamı
 * vardır: sahneler sırayla burada çizilir, sonuç kartın 2B tuvaline kopyalanır.
 * Sahnede platform logosu yoktur, nesne işi anlatır; simgeler ofiste masanın üstünde durur (ofis.ts).
 */
import {
  CatmullRomCurve3, ConeGeometry, CylinderGeometry, DirectionalLight, ExtrudeGeometry, Group, HemisphereLight,
  OrthographicCamera, PCFShadowMap, Scene, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector3, WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RM as R, grup, takim, yay, yumusak } from "./kil";
import { maskotKur, type Tur } from "./maskot";

/** Her kartta ekipten başka bir maskot çalışır; ziyaretçinin seçtiği yalnızca oyuncudur. */
const EKIP: Tur[] = ["kedi", "kopek", "tilki", "panda", "marti", "tavsan"];
let sira = 0;

type Kare = (t: number, h: number) => void;
type Kur = (o: Ortam) => Kare;
const TAU = Math.PI * 2, { sin, cos, abs, max, min, PI } = Math;
/** 0..1 testere dişi; faz kaydırmalı döngüler için */
const don = (x: number) => x - Math.floor(x);
const tepe = (x: number) => sin(don(x) * PI);

function ortam(zemin: string, kenar: string, sahne: Scene | Group = new Scene()) {
  const { Kova, kil, cam, ampul, r } = takim(41), k = new Kova();
  const yon = grup(sahne);
  k.kutu(0, -0.5, 0, 6.6, 0.5, 6.6, zemin, 0.24).kutu(0, -0.95, 0, 6.3, 0.55, 6.3, kenar, 0.24).kutu(0, -1.3, 0, 5.6, 0.45, 5.6, R.gece, 0.2);
  /** Kendi başına hareket eden parça */
  const ayri = (x: number, y: number, z: number, f: (q: InstanceType<typeof Kova>) => void, ust: Group = yon) => {
    const g = grup(ust), q = new Kova();
    f(q);
    q.bitir(g);
    g.position.set(x, y, z);
    return g;
  };
  const kisi = (x: number, y: number, z: number, bak = PI / 4, olcek = 0.62) => {
    const { nokta, poz } = maskotKur(yon, EKIP[sira++ % EKIP.length]);
    nokta.position.set(x, y, z);
    nokta.rotation.y = bak;
    nokta.scale.setScalar(olcek);
    return { nokta, poz };
  };
  cam.color.set("#BFE4F8");
  cam.emissive.set("#2A6F98");
  cam.emissiveIntensity = 0.35;
  return { sahne, yon, k, Kova, ayri, kisi, r, kil, cam, ampul };
}
type Ortam = ReturnType<typeof ortam>;
type K = InstanceType<Ortam["Kova"]>;

/* ---- tekrar eden nesneler ---- */
const telefon = (q: K, w = 2, h = 3.6, ekran: string = R.krem) =>
  q.kutu(0, 0, 0, w, h, 0.3, R.lacivert, 0.14).kutu(0, 0.14, 0.13, w - 0.22, h - 0.28, 0.08, ekran, 0.04).kutu(0, h - 0.3, 0.17, 0.5, 0.1, 0.05, R.lacivert, 0.03);
const kalp = (b: number) => {
  const s = new Shape();
  s.moveTo(0, -0.9 * b); s.bezierCurveTo(-1.3 * b, 0, -0.9 * b, 1 * b, 0, 0.35 * b); s.bezierCurveTo(0.9 * b, 1 * b, 1.3 * b, 0, 0, -0.9 * b);
  return new ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2, curveSegments: 8 });
};
const ucgen = (b: number, kalin = 0.14) => {
  const s = new Shape();
  s.moveTo(-0.5 * b, -0.62 * b); s.lineTo(0.68 * b, 0); s.lineTo(-0.5 * b, 0.62 * b); s.closePath();
  return new ExtrudeGeometry(s, { depth: kalin, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.04, bevelSegments: 2 });
};
const ev = (q: K, x: number, z: number, renk: string, b = 1, cati: string = R.kiremit) =>
  q.kutu(x, 0, z, 1.1 * b, 0.9 * b, 1 * b, renk, 0.07).besik(x, 0.9 * b, z, 1.1 * b, 0.5 * b, 1 * b, "x", cati, R.tugla, renk)
    .kutu(x, 0, z + 0.5 * b, 0.28 * b, 0.5 * b, 0.06, R.lacivert, 0.03).kutu(x + 0.56 * b, 0.35 * b, z, 0.05, 0.32 * b, 0.36 * b, "#fff", 0, "cam");
const balon = (q: K, w: number, h: number, renk: string, satir: string) => {
  q.kutu(0, 0, 0, w, h, 0.22, renk, 0.1).ekle(new ConeGeometry(0.16, 0.34, 4).rotateX(PI).translate(-w * 0.28, -0.1, 0), renk);
  q.kutu(0, h * 0.6, 0.12, w * 0.72, 0.1, 0.05, satir, 0.03).kutu(-w * 0.12, h * 0.28, 0.12, w * 0.48, 0.1, 0.05, satir, 0.03);
};
const pin = (q: K, renk: string) =>
  q.ekle(new ConeGeometry(0.62, 1.35, 28).rotateX(PI).translate(0, 0.72, 0), renk).top(0, 1.62, 0, 0.72, renk, "kil", 3)
    .ekle(new SphereGeometry(0.3, 20, 14).scale(1, 1, 0.5).translate(0, 1.66, 0.58), R.krem);
/** Karakteri bir daire üstünde yürütür */
const tur = (o: { nokta: Group; poz: (f: number, h: number, s: number, t: number) => void }, a: number, q: number, cx = 0, cz = 0) => {
  o.nokta.position.x = cx + cos(a) * q;
  o.nokta.position.z = cz - sin(a) * q;
  o.nokta.rotation.y = a;
  o.nokta.rotation.y = Math.atan2(-sin(a), -cos(a));
  o.poz(a * q * 4, 1, 0, 0);
};

/* ---- sahneler ---- */
const SAHNE: Record<string, [string, string, Kur]> = {
  /** Dev telefon; dokunuştan kalpler değil, randevu onayı çıkar */
  "instagram-reklam": [R.buz, R.gok, ({ k, ayri, kisi }) => {
    const tel = ayri(-0.7, 0, -0.7, (q) => {
      telefon(q, 2.3, 4);
      q.kutu(0, 1.45, 0.2, 1.8, 1.75, 0.06, R.hardal, 0.04);
      q.ekle(new TorusGeometry(0.46, 0.1, 10, 30).translate(0, 2.35, 0.28), R.krem).top(0.58, 2.95, 0.26, 0.1, R.krem);
      q.top(-0.72, 3.45, 0.2, 0.17, R.tugla).kutu(0.15, 3.4, 0.2, 1.1, 0.1, 0.05, R.cizgi, 0.03).kutu(-0.2, 1.05, 0.2, 1.3, 0.12, 0.05, R.cizgi, 0.03);
    });
    tel.rotation.y = PI / 4;
    tel.scale.setScalar(1.3);
    const dugme = ayri(0, 0.38, 0.22, (q) => q.kutu(0, 0, 0, 1.7, 0.42, 0.14, R.mavi, 0.1), tel);
    const kalpler = [0, 1, 2].map((i) => ayri(0, 0, 0, (q) => q.ekle(kalp(0.3), [R.tugla, R.gok, R.hardal][i])));
    k.saksi(-2.4, 0, 2, 1.2).saksi(2.5, 0, -2.3, 1.3);
    const n = kisi(1.5, 0, 1.5);
    return (t) => {
      const b = tepe(t * 0.5) ** 8;
      dugme.scale.setScalar(1 - b * 0.12);
      n.nokta.position.y = b * 0.5;
      n.poz(0, 0, 0.5 + 0.5 * sin(t * 1.6), t);
      kalpler.forEach((g, i) => {
        const f = don(t * 0.33 + i / 3);
        g.position.set(-0.2 + sin(i * 2.4 + f * 4) * 0.5 + 0.9, 1.6 + f * 3, 0.9 - i * 0.5);
        g.rotation.y = PI / 4;
        g.scale.setScalar(max(0.001, sin(f * PI) * 1.2));
      });
    };
  }],

  /** Megafon konuşur, mahalle toplanır */
  "facebook-reklam": [R.krem, R.mavi, ({ k, ayri, kisi }) => {
    k.silindir(-1.6, 0, -1.6, 1.15, 1.3, 0.7, R.mavi, 30).silindir(-1.6, 0.68, -1.6, 0.9, 0.9, 0.08, R.krem, 30);
    const meg = ayri(-1.7, 2.6, -1.4, (q) => {
      q.ekle(new CylinderGeometry(0.95, 0.32, 1.5, 30, 1).rotateX(PI / 2).translate(0, 0, 0.55), R.gok).ekle(new TorusGeometry(0.95, 0.1, 10, 34).translate(0, 0, 1.3), R.krem);
      q.ekle(new CylinderGeometry(0.34, 0.34, 0.6, 20).rotateX(PI / 2).translate(0, 0, -0.4), R.lacivert).ekle(new CylinderGeometry(0.78, 0.2, 0.3, 30).rotateX(PI / 2).translate(0, 0, 1.18), R.lacivert);
      q.kutu(0, -0.9, -0.3, 0.22, 0.7, 0.3, R.lacivert, 0.08);
    });
    meg.rotation.set(0, 1.32, 0);
    const halka = [0, 1, 2].map(() => parcaHalka(ayri));
    const YER = [[0.9, 0.2], [1.7, -0.4], [2.5, 0.3], [0.2, 1.1], [1.2, 1.1], [2.1, 1.3], [-0.6, 2], [0.5, 2.1], [1.5, 2.2], [2.5, 2.3], [-1.5, 1.6], [2.6, -1.2]];
    const kalabalik = YER.map(([x, z], i) => ({ x, z, g: ayri(0, 0, 0, (v) => v.ekle(new CylinderGeometry(0.24, 0.32, 0.66, 14).translate(0, 0.33, 0), [R.hardal, R.tugla, R.yaprak, R.gok][i % 4]).top(0, 0.92, 0, 0.27, "#F3D3B5")) }));
    const n = kisi(-2.3, 0, 0.6, PI / 4);
    return (t) => {
      const s = 1.25 + tepe(t * 1.1) ** 3 * 0.08;
      meg.scale.setScalar(s);
      halka.forEach((g, i) => {
        const f = don(t * 0.55 + i / 3);
        g.position.set(0.1 + f * 2.2, 2.6, -1 + f * 0.55);
        g.rotation.y = 1.32;
        g.scale.setScalar(max(0.001, (0.6 + f * 1.1) * yumusak(f, 0, 0.1) * (1 - yumusak(f, 0.75, 1))));
      });
      kalabalik.forEach(({ x, z, g }, i) => {
        const gel = yumusak(sin(t * 0.55 - i * 0.12), -0.5, 0.5);
        g.position.set(x + (1 - gel) * 0.25, abs(sin(t * 4 + i)) * 0.22 * gel, z + (1 - gel) * 0.25);
        g.rotation.y = -1.8;
        g.scale.setScalar(0.35 + gel * 0.65);
      });
      n.poz(0, 0, 0.6, t);
    };
  }],

  /** Dükkândan uzaklaşan, kavisli okla geri döner */
  retargeting: [R.krem, R.hardal, ({ k, kisi, ayri }) => {
    k.ekle(new TorusGeometry(2.3, 0.34, 4, 60).rotateX(PI / 2).scale(1, 0.12, 1).translate(0, 0.02, 0), R.gok);
    ev(k, 0, -0.1, R.hardal, 1.7);
    k.saksi(1.6, 0, -0.9, 0.9);
    const ok = [0, 1, 2].map(() => ayri(0, 0.09, 0, (q) => q.ekle(new ConeGeometry(0.3, 0.5, 3).rotateX(PI / 2).scale(1, 0.25, 1), R.krem)));
    const mik = ayri(0, 3.4, 0, (q) => {
      q.ekle(new TorusGeometry(0.55, 0.2, 12, 24, PI).translate(0, 0, 0), R.tugla);
      for (const x of [-0.55, 0.55]) q.ekle(new CylinderGeometry(0.2, 0.2, 0.5, 18).translate(x, -0.25, 0), R.tugla).ekle(new CylinderGeometry(0.205, 0.205, 0.2, 18).translate(x, -0.55, 0), R.krem);
    });
    const n = kisi(2.3, 0.06, 0, 0, 0.66);
    return (t) => {
      tur(n, t * 0.75, 2.3);
      ok.forEach((g, i) => { const a = t * 0.75 + 1.3 + i * 1.35; g.position.set(cos(a) * 2.3, 0.09, -sin(a) * 2.3); g.rotation.y = Math.atan2(-sin(a), -cos(a)); });
      mik.position.y = 3.45 + sin(t * 2) * 0.14;
      mik.rotation.y = PI / 4 + sin(t) * 0.25;
    };
  }],

  /** Anten: her adım ölçülür */
  "olcum-altyapisi": [R.buz, R.mavi, ({ k, kisi, ayri, r }) => {
    const kare = [];
    for (let x = 0; x < 5; x++) for (let z = 0; z < 5; z++) {
      const g = ayri(-2.4 + x * 1.2, 0, -2.4 + z * 1.2, (q) => q.kutu(0, 0, 0, 1.06, 0.14, 1.06, (x + z) % 2 ? R.krem : "#C6E6F8", 0.05));
      const y = ayri(-2.4 + x * 1.2, 0.02, -2.4 + z * 1.2, (q) => q.kutu(0, 0, 0, 1.07, 0.16, 1.07, R.gok, 0.05));
      kare.push({ g, y });
    }
    const gos = ayri(-1.25, 0.1, -1.25, (q) => {
      q.kutu(0, 0, 0, 3, 0.3, 0.9, R.lacivert, 0.12);
      q.ekle(new CylinderGeometry(1.9, 1.9, 0.22, 48, 1, false, -PI / 2, PI).rotateX(PI / 2).translate(0, 0.55, 0).rotateY(0), "#fff");
      q.kutu(0, 0.25, 0, 3.8, 0.34, 0.24, "#fff", 0.06);
      [R.tugla, R.hardal, R.yaprak, R.gok].forEach((c, i) => q.ekle(yay(PI - ((i + 1) * PI) / 4 + 0.05, PI - (i * PI) / 4 - 0.05, 1.45, 0.24, 0.14).translate(0, 0.55, 0.1), c));
      q.ekle(new CylinderGeometry(0.24, 0.24, 0.3, 22).rotateX(PI / 2).translate(0, 0.55, 0.2), R.lacivert);
    });
    gos.rotation.y = PI / 4;
    gos.scale.setScalar(1.15);
    const igne = ayri(0, 0.55, 0.3, (q) => q.ekle(new ConeGeometry(0.12, 1.3, 10).translate(0, 0.6, 0), R.lacivert), gos);
    const n = kisi(0.6, 0.14, 0.6, 0, 0.66);
    return (t) => {
      tur(n, t * 0.8, 1.55, 0.75, 0.75);
      n.nokta.position.y = 0.16;
      kare.forEach(({ y }) => {
        const d = Math.hypot(y.position.x - n.nokta.position.x, y.position.z - n.nokta.position.z);
        y.scale.y = max(0.01, 1 - yumusak(d, 0.5, 1)); y.visible = d < 1;
      });
      igne.rotation.z = 0.9 - yumusak(sin(t * 0.7), -0.9, 0.9) * 2 + sin(t * 7) * 0.03;
    };
  }],

  /** Çubuklar yükselir, karakter en üsttekinden bakar */
  raporlama: [R.krem, R.gok, ({ k, kisi, ayri }) => {
    const renk = [R.lacivert, R.gok, R.hardal, R.mavi];
    const cubuk = renk.map((c, i) => ayri(-2.1 + i * 1.3, 0, 1.2 - i * 0.55, (q) => q.kutu(0, 0, 0, 1.02, 1, 1.02, c, 0.1)));
    const pano = ayri(-0.6, 0, -2.1, (q) => {
      q.kutu(0, 0.9, 0, 4.2, 2.9, 0.2, "#fff", 0.1).kutu(-1.6, 0, 0, 0.16, 1, 0.16, R.lacivert, 0.04).kutu(1.6, 0, 0, 0.16, 1, 0.16, R.lacivert, 0.04);
      for (let i = 0; i < 4; i++) q.kutu(0, 1.3 + i * 0.6, 0.11, 3.7, 0.03, 0.03, R.cizgi, 0);
      const p = [[-1.7, 1.5], [-0.9, 2], [-0.1, 1.9], [0.8, 2.7], [1.7, 3.3]].map(([x, y]) => new Vector3(x, y, 0.17));
      q.ekle(new TubeGeometry(new CatmullRomCurve3(p), 40, 0.07, 8), R.gok);
      p.forEach((v) => q.top(v.x, v.y, v.z, 0.14, R.mavi, "kil", 1));
    });
    pano.position.y = 0;
    const n = kisi(1.8, 0, -0.45, PI / 4, 0.62);
    return (t) => {
      cubuk.forEach((g, i) => { g.scale.y = 0.55 + i * 0.5 + sin(t * 1.1 - i * 0.7) * (0.16 + i * 0.07); });
      n.nokta.position.y = cubuk[3].scale.y + 0.02;
      n.poz(0, 0, 0.5 + 0.5 * sin(t * 0.9), t);
    };
  }],

  /** Büyüteç mahallede gezer, aranan ev yanar */
  "google-arama": [R.buz, R.hardal, ({ k, ayri, kisi }) => {
    const E: [number, number, string][] = [[-1.9, -1.9, R.krem], [0.2, -2, R.hardal], [2.1, -1.6, R.krem], [-2, 0.3, R.tugla], [0.1, 0.2, R.krem], [-1.7, 2.2, R.hardal]];
    E.forEach(([x, z, c]) => ev(k, x, z, c, 1.05));
    const isaret = E.map(([x, z]) => ayri(x, 1.9, z, (q) => q.top(0, 0, 0, 0.24, R.mavi)));
    const b = ayri(0, 0, 0, (q) => {
      q.ekle(new TorusGeometry(1.05, 0.15, 12, 40), R.lacivert).ekle(new CylinderGeometry(0.15, 0.2, 1.5, 16).translate(0, -1.9, 0), R.mavi);
      q.ekle(new TorusGeometry(0.92, 0.05, 8, 40), R.gok);
    });
    const n = kisi(1.9, 0, 1.9, PI / 4, 0.66);
    return (t) => {
      const i = Math.floor(t / 1.8) % E.length, j = (i + 1) % E.length, f = yumusak(don(t / 1.8), 0.45, 1);
      const x = E[i][0] + (E[j][0] - E[i][0]) * f, z = E[i][1] + (E[j][1] - E[i][1]) * f;
      b.position.set(x + 1.1, 2.1 + sin(f * PI) * 0.4, z + 1.1);
      b.rotation.set(0, PI / 4, -0.6);
      isaret.forEach((g, m) => { const a = m === i ? 1 - f : m === j ? yumusak(f, 0.8, 1) : 0; g.scale.setScalar(max(0.001, a)); g.position.y = 1.95 + sin(t * 4) * 0.1; });
      n.poz(0, 0, 0.3, t);
      n.nokta.rotation.y = PI / 4 + sin(t * 0.8) * 0.5;
    };
  }],

  /** Katlanmış harita, dev iğne */
  "google-haritalar": ["#CFE3F7", R.yaprakKoyu, ({ k, ayri, kisi }) => {
    k.kutu(0, 0, 0, 6.2, 0.06, 1, R.krem, 0).kutu(-0.9, 0, 0, 1, 0.07, 6.2, R.krem, 0);
    for (let i = 0; i < 6; i++) k.kutu(-2.6 + i * 1.04, 0.05, 0, 0.5, 0.03, 0.08, R.hardal, 0).kutu(-0.9, 0.05, -2.6 + i * 1.04, 0.08, 0.03, 0.5, R.hardal, 0);
    k.ekle(new CylinderGeometry(1.1, 1.1, 0.08, 30).scale(1.2, 1, 0.8).translate(2, 0.01, -2), R.gok);
    ev(k, -2.4, -1.6, R.hardal, 0.95); ev(k, -2.4, 1.9, R.krem, 0.95);
    k.agac(0.5, 0, -2.2, 0.75).agac(-0.1, 0, 2.7, 0.55);
    k.silindir(1.35, 0.01, 1.6, 0.85, 0.85, 0.08, R.krem, 30);
    const p = ayri(1.35, 0, 1.6, (q) => pin(q, R.tugla)), h = parcaHalka(ayri, R.mavi);
    h.rotation.x = PI / 2;
    const n = kisi(0, 0.07, 0, PI / 2, 0.58);
    return (t) => {
      const f = don(t * 0.7), z = f < 0.6 ? sin((f / 0.6) * PI) : 0;
      p.position.y = 0.08 + z * 0.9;
      p.scale.set(1.5 * (1 + (f > 0.6 ? tepe((f - 0.6) / 0.4) * 0.1 : 0)), 1.5 * (1 - (f > 0.6 ? tepe((f - 0.6) / 0.4) * 0.14 : 0)), 1.5);
      p.rotation.y = PI / 4;
      const g = don(f - 0.6); h.position.set(1.35, 0.14, 1.6); h.scale.setScalar(max(0.001, g < 0.5 ? 0.5 + g * 1.6 : 0.001));
      const s = don(t * 0.11) * 2, ileri = s < 1 ? s : 2 - s;
      n.nokta.position.x = -2.9 + ileri * 5.6; n.nokta.position.z = 0;
      n.nokta.rotation.y = s < 1 ? PI / 2 : -PI / 2;
      n.poz(ileri * 24, 1, 0, t);
    };
  }],

  /** Roket: tek kampanya, bütün ağ */
  "performance-max": [R.gece, R.mavi, ({ k, ayri, kisi }) => {
    k.silindir(0, 0, 0, 1.3, 1.5, 0.3, R.krem, 34).silindir(0, 0.28, 0, 0.9, 0.9, 0.08, R.hardal, 30);
    for (const [x, z] of [[-2.5, 2.3], [2.5, -2.4], [-2.4, -2.5]]) k.top(x, 0.2, z, 0.3, R.mavi);
    const rok = ayri(0, 0, 0, (q) => {
      q.ekle(new CylinderGeometry(0.55, 0.62, 1.7, 28).translate(0, 1.5, 0), R.krem).ekle(new SphereGeometry(0.55, 28, 14, 0, TAU, 0, PI / 2).scale(1, 1.7, 1).translate(0, 2.34, 0), R.tugla);
      q.ekle(new CylinderGeometry(0.58, 0.6, 0.2, 28).translate(0, 1, 0), R.mavi).ekle(new CylinderGeometry(0.34, 0.46, 0.3, 20).translate(0, 0.55, 0), R.lacivert);
      for (let i = 0; i < 4; i++) q.ekle(new RoundedBoxGeometry(0.16, 0.8, 0.6, 2, 0.07).translate(0, 0.95, 0.78).rotateY((i * PI) / 2), R.tugla);
      q.ekle(new TorusGeometry(0.26, 0.07, 10, 24).rotateY(PI / 4).translate(0.4, 1.85, 0.4), R.lacivert);
      q.ekle(new SphereGeometry(0.24, 18, 12).scale(1, 1, 0.5).rotateY(PI / 4).translate(0.37, 1.85, 0.37), R.gok);
    });
    const alev = ayri(0, 0.5, 0, (q) => q.ekle(new ConeGeometry(0.34, 1, 16).rotateX(PI).translate(0, -0.4, 0), "#fff", "ampul"), rok);
    const gez = [R.gok, R.hardal, R.tugla, R.yaprakAcik].map((c) => ayri(0, 0, 0, (q) => q.top(0, 0, 0, 0.32, c)));
    const n = kisi(2.1, 0, 2.1, PI / 4, 0.62);
    return (t) => {
      const y = 1.1 + sin(t * 1.3) * 0.35;
      rok.position.y = y; rok.scale.setScalar(1.25); rok.rotation.y = sin(t * 0.7) * 0.2; rok.rotation.z = sin(t * 1.1) * 0.05;
      alev.scale.set(1, 0.9 + sin(t * 23) * 0.18, 1);
      gez.forEach((g, i) => { const a = t * 0.9 + (i * TAU) / 4; g.position.set(cos(a) * 2.35, 2.3 + sin(a * 2) * 0.35, sin(a) * 2.35); });
      n.poz(0, 0, 1, t);
    };
  }],

  /** Huni: tıklama girer, müşteri çıkar */
  "donusum-takibi": [R.krem, R.yaprak, ({ k, ayri, kisi }) => {
    const ayak = (x: number, z: number) => k.silindir(x, 0, z, 0.07, 0.09, 2.3, R.lacivert, 8);
    ayak(-1.3, -1.3); ayak(0.7, -1.3); ayak(-1.3, 0.7); ayak(0.7, 0.7);
    k.ekle(new CylinderGeometry(1.65, 0.45, 1.5, 36, 1, true).translate(-0.3, 2.9, -0.3), R.gok).ekle(new TorusGeometry(1.65, 0.12, 10, 40).rotateX(PI / 2).translate(-0.3, 3.65, -0.3), R.mavi);
    k.ekle(new CylinderGeometry(1.5, 1.5, 0.05, 36).translate(-0.3, 3.45, -0.3), R.lacivert).silindir(-0.3, 1.7, -0.3, 0.42, 0.42, 0.5, R.mavi, 24);
    k.kutu(-0.3, 0, 0.95, 1.1, 0.5, 3.4, R.lacivert, 0.1).kutu(-0.3, 0.48, 0.95, 0.9, 0.06, 3.3, R.gece, 0);
    const gir = Array.from({ length: 7 }, (_, i) => ayri(0, 0, 0, (q) => q.top(0, 0, 0, 0.2, [R.hardal, R.tugla, R.krem][i % 3])));
    const cik = [0, 1, 2].map(() => ayri(0, 0, 0, (q) => q.ekle(new CylinderGeometry(0.36, 0.36, 0.14, 26).rotateX(PI / 2), R.hardal).ekle(new TorusGeometry(0.24, 0.035, 8, 22).translate(0, 0, 0.08), R.hardalKoyu)));
    const n = kisi(1.8, 0, 1.6, PI / 4, 0.64);
    return (t) => {
      gir.forEach((g, i) => { const f = don(t * 0.4 + i / 7), a = i * 2.4; g.position.set(-0.3 + cos(a) * 1.1 * (1 - f * 0.5), 5.1 - f * 1.7, -0.3 + sin(a) * 1.1 * (1 - f * 0.5)); g.scale.setScalar(max(0.001, yumusak(f, 0, 0.15))); });
      cik.forEach((g, i) => { const f = don(t * 0.28 + i / 3), dus = yumusak(f, 0, 0.18); g.position.set(-0.3, 1.7 - dus * 0.78, -0.3 + yumusak(f, 0.15, 1) * 2.7); g.rotation.y = PI / 4; g.scale.setScalar(max(0.001, 1 - yumusak(f, 0.9, 1))); });
      n.poz(0, 0, 0.5 + 0.5 * sin(t * 1.2), t);
    };
  }],

  /** Sayfa şantiyesi: bloklar yerine oturur */
  "web-sitesi": [R.buz, R.lacivert, ({ ayri, kisi, k }) => {
    const s = ayri(-0.5, 0, -0.5, (q) => q.kutu(0, 0.15, 0, 4.4, 3.5, 0.3, R.krem, 0.12).kutu(0, 3.1, 0.06, 4.4, 0.55, 0.3, R.lacivert, 0.1).top(-1.85, 3.37, 0.22, 0.09, R.tugla).top(-1.58, 3.37, 0.22, 0.09, R.hardal).top(-1.31, 3.37, 0.22, 0.09, R.yaprak));
    s.rotation.y = PI / 4;
    const B: [number, number, number, number, string][] = [[-0.95, 1.75, 2.1, 1.15, R.mavi], [1.2, 2.3, 1.6, 0.6, R.hardal], [1.2, 1.75, 1.6, 0.35, R.cizgi], [-1.3, 0.5, 1.25, 1, R.gok], [0.1, 0.5, 1.25, 1, R.tugla], [1.5, 0.5, 1.1, 1, R.yaprak]];
    const blok = B.map(([x, y, w, h, c]) => ayri(x, y, 0.22, (q) => q.kutu(0, 0, 0, w, h, 0.24, c, 0.07), s));
    k.kutu(2.5, 0, -2.4, 0.4, 4.6, 0.4, R.hardal, 0.05).kutu(1.2, 4.4, -2.4, 3.6, 0.32, 0.32, R.hardal, 0.05);
    for (let i = 0; i < 6; i++) k.kutu(2.5, 0.4 + i * 0.7, -2.18, 0.42, 0.1, 0.05, R.lacivert, 0);
    const kanca = ayri(0.2, 4.4, -2.4, (q) => q.ekle(new CylinderGeometry(0.03, 0.03, 1, 6).translate(0, -0.5, 0), R.lacivert).kutu(0, -1.35, 0, 0.6, 0.4, 0.5, R.gok, 0.07));
    const n = kisi(1.7, 0, 1.7, -2.3, 0.66);
    return (t) => {
      const d = don(t / 7) * 7;
      blok.forEach((g, i) => { const f = yumusak(d, i * 0.55, i * 0.55 + 0.6) * (1 - yumusak(d, 6.4, 6.9)); g.position.z = 0.22 + (1 - f) * 2.2; g.position.y = B[i][1] + (1 - f) * 1.4; g.scale.setScalar(max(0.001, f)); });
      kanca.position.x = 0.4 + sin(t * 0.9) * 0.9; kanca.rotation.z = -cos(t * 0.9) * 0.08;
      n.poz(0, 0, d < 4 ? 0.85 : 0, t);
      n.nokta.position.y = d > 4.2 && d < 6.2 ? abs(sin(t * 5)) * 0.35 : 0;
      n.nokta.rotation.y = d > 4.2 && d < 6.4 ? PI / 4 : -2.3;
    };
  }],

  /** Kurgu masası: dikey video, akan zaman çizgisi */
  "icerik-reels": [R.hardal, R.tugla, ({ ayri, kisi, k }) => {
    const e = ayri(-0.9, 0, -0.9, (q) => { telefon(q, 2.2, 3.9, R.lacivert); q.kutu(0, 0.5, 0.17, 1.8, 3, 0.05, R.mavi, 0.04); });
    e.rotation.y = PI / 4;
    e.scale.setScalar(1.25);
    const oyna = ayri(0, 2.1, 0.24, (q) => q.ekle(new CylinderGeometry(0.58, 0.58, 0.14, 32).rotateX(PI / 2), R.krem).ekle(ucgen(0.5), R.tugla), e);
    k.kutu(0.7, 0, 1.9, 4.6, 0.34, 1.5, R.lacivert, 0.1);
    const serit = Array.from({ length: 8 }, (_, i) => ayri(0, 0.34, i % 2 ? 2.28 : 1.66, (q) => q.kutu(0, 0, 0, 0.62 + (i % 3) * 0.22, 0.24, 0.5, [R.gok, R.krem, R.tugla, R.yaprakAcik][i % 4], 0.07)));
    k.kutu(0.7, 0.3, 1.95, 0.09, 0.75, 1.5, R.tugla, 0.03).top(0.7, 1.08, 2.68, 0.14, R.tugla);
    const makas = ayri(2.3, 0, -1.6, (q) => q.kutu(0, 0, 0, 1.3, 1, 0.2, R.krem, 0.07).kutu(0, 1, 0, 1.3, 0.24, 0.22, R.lacivert, 0.05));
    makas.rotation.y = PI / 4;
    const kol = ayri(-0.62, 1.28, 0, (q) => { q.kutu(0.62, 0, 0, 1.3, 0.22, 0.2, R.lacivert, 0.05); for (let i = 0; i < 3; i++) q.kutu(0.25 + i * 0.42, 0.01, 0.06, 0.2, 0.2, 0.12, R.krem, 0.02); }, makas);
    const n = kisi(-2.3, 0, 1.6, PI / 4, 0.62);
    return (t) => {
      oyna.scale.setScalar(1 + sin(t * 3) * 0.06);
      serit.forEach((g, i) => { const f = don(t * 0.12 + Math.floor(i / 2) / 4 + (i % 2) * 0.1); g.position.x = 2.75 - f * 4.1; g.scale.setScalar(max(0.001, min(1, sin(f * PI) * 5))); });
      kol.rotation.z = max(0, sin(t * 1.5)) * 0.5;
      n.poz(0, 0, 0.4 + 0.4 * sin(t), t);
    };
  }],

  /** Aylık takvim: kareler tek tek dolar */
  "sosyal-medya": [R.krem, R.tugla, ({ ayri, kisi, k }) => {
    const p = ayri(-0.6, 0, -0.6, (q) => {
      q.kutu(0, 0.3, 0, 4.3, 3.7, 0.28, "#fff", 0.12).kutu(0, 3.3, 0.04, 4.3, 0.72, 0.3, R.tugla, 0.1);
      for (const x of [-1.3, 0, 1.3]) q.ekle(new TorusGeometry(0.17, 0.05, 8, 18).rotateY(PI / 2).translate(x, 4.02, 0.02), R.lacivert);
      for (let i = 0; i < 20; i++) q.kutu(-1.64 + (i % 5) * 0.82, 0.52 + Math.floor(i / 5) * 0.68, 0.13, 0.68, 0.55, 0.06, R.buz, 0.04);
    });
    p.rotation.y = PI / 4;
    p.scale.setScalar(1.12);
    const dolu = [15, 17, 18, 11, 13, 5, 7, 9, 1, 3].map((i, s) => ayri(-1.64 + (i % 5) * 0.82, 0.8 + Math.floor(i / 5) * 0.68, 0.2, (q) => q.kutu(0, -0.28, 0, 0.7, 0.57, 0.16, [R.gok, R.hardal, R.mavi, R.yaprak][s % 4], 0.06), p));
    k.saksi(-2.5, 0, 2.3, 1.3);
    const b = ayri(2.3, 2, -1.4, (q) => balon(q, 1.5, 0.9, R.mavi, R.krem));
    b.rotation.y = PI / 4;
    const n = kisi(1.8, 0, 1.8, PI / 4, 0.66);
    return (t) => {
      const d = don(t / 8) * 8;
      dolu.forEach((g, i) => { const f = yumusak(d, i * 0.5, i * 0.5 + 0.35) * (1 - yumusak(d, 7.3, 7.8)); g.scale.setScalar(max(0.001, f)); g.rotation.y = (1 - f) * 2; });
      b.position.y = 1.9 + sin(t * 1.7) * 0.15; b.scale.setScalar(0.85 + tepe(t * 0.4) * 0.2);
      n.poz(0, 0, 0.5 + 0.5 * sin(t * 1.3), t);
    };
  }],

  /** Sahne: ses çubukları ve zıplayan nota */
  tiktok: [R.gece, R.tugla, ({ ayri, kisi, k }) => {
    k.silindir(0.4, 0, 0.4, 1.7, 1.85, 0.34, R.krem, 40).silindir(0.4, 0.33, 0.4, 1.45, 1.45, 0.05, R.hardal, 36);
    const c = Array.from({ length: 9 }, (_, i) => ayri(-2.6 + i * 0.65, 0, -2.6, (q) => q.kutu(0, 0, 0, 0.48, 1, 0.48, [R.gok, R.tugla, R.krem][i % 3], 0.07)));
    const c2 = Array.from({ length: 7 }, (_, i) => ayri(-2.6, 0, -1.9 + i * 0.65, (q) => q.kutu(0, 0, 0, 0.48, 1, 0.48, [R.tugla, R.gok, R.krem][i % 3], 0.07)));
    const nota = ayri(-1.2, 2.5, -1.2, (q) => q.ekle(new SphereGeometry(0.42, 20, 14).scale(1.15, 0.85, 0.6), R.gok).kutu(0.38, 0, 0, 0.17, 1.75, 0.2, R.gok, 0.06).ekle(new TorusGeometry(0.5, 0.1, 10, 18, PI / 2).rotateZ(PI).translate(0.9, 1.72, 0), R.tugla));
    const n = kisi(0.4, 0.38, 0.4, PI / 4, 0.85);
    return (t) => {
      const v = (g: Group, i: number) => { g.scale.y = 0.5 + abs(sin(t * 2.6 + i * 0.9) * cos(t * 1.1 + i * 0.4)) * 2; };
      c.forEach(v); c2.forEach((g, i) => v(g, i + 4));
      nota.position.y = 2.7 + abs(sin(t * 2.6)) * 0.6; nota.rotation.set(0, PI / 4, sin(t * 2.6) * 0.2);
      const z = abs(sin(t * 5.2));
      n.nokta.position.y = 0.38 + z * 0.32; n.nokta.rotation.y = PI / 4 + sin(t * 2.6) * 0.6;
      n.poz(t * 5.2, 0.75, 0.5 + 0.5 * sin(t * 2.6), t);
    };
  }],

  /** Sinema: büyük perde, koltuklar, ilerleyen çubuk */
  youtube: [R.krem, R.tuglaKoyu, ({ ayri, kisi, k }) => {
    const s = ayri(-0.9, 0, -0.9, (q) => q.kutu(0, 0.7, 0, 4.6, 2.9, 0.3, R.lacivert, 0.16).kutu(0, 0.88, 0.14, 4.25, 2.54, 0.06, R.gece, 0.04).kutu(-1.5, 0, 0, 0.2, 0.8, 0.2, R.lacivert, 0.04).kutu(1.5, 0, 0, 0.2, 0.8, 0.2, R.lacivert, 0.04).kutu(0, 1.05, 0.19, 3.8, 0.1, 0.05, R.tas, 0.03));
    s.rotation.y = PI / 4;
    const o = ayri(0, 2.3, 0.2, (q) => q.kutu(0, -0.5, 0, 1.5, 1, 0.2, R.tugla, 0.1).ekle(ucgen(0.5).translate(0, 0, 0.08), "#fff"), s);
    const c = ayri(-1.9, 1.05, 0.22, (q) => q.kutu(0.5, 0, 0, 1, 0.1, 0.06, R.tugla, 0), s), b = ayri(0, 1.1, 0.24, (q) => q.top(0, 0, 0, 0.13, R.tugla), s);
    for (const [x, z] of [[2.5, 0.2], [0.2, 2.5]]) k.kutu(x, 0, z, 0.85, 0.4, 0.85, R.tugla, 0.12).kutu(x + 0.25, 0.1, z + 0.25, 0.9, 1, 0.34, R.tuglaKoyu, 0.12);
    k.silindir(2.4, 0, 2.3, 0.36, 0.26, 0.75, R.krem, 16);
    for (let i = 0; i < 9; i++) k.top(2.4 + cos(i * 2.4) * 0.2, 0.82 + (i % 3) * 0.08, 2.3 + sin(i * 2.4) * 0.2, 0.13, "#DDF1FC", "kil", 1);
    const n = kisi(1.35, 0, 1.35, PI / 4, 0.66);
    return (t) => {
      const f = don(t * 0.12);
      c.scale.x = max(0.01, f * 3.8); b.position.x = -1.9 + f * 3.8;
      o.scale.setScalar(1 + tepe(t * 0.6) ** 4 * 0.14);
      n.poz(0, 0, 0.5 + 0.5 * sin(t * 1.1), t);
      n.nokta.position.y = tepe(t * 0.6) ** 6 * 0.4;
    };
  }],

  /** Mağaza: tenteli vitrin, bandda akan koliler */
  "e-ticaret": [R.buz, R.hardalKoyu, ({ ayri, kisi, k }) => {
    k.kutu(-1, 0, -1.4, 3.7, 2.7, 2.6, R.krem, 0.12).kutu(-1, 2.65, -1.4, 3.95, 0.3, 2.85, R.mavi, 0.08).kutu(-1.5, 0.5, -0.1, 1.9, 1.2, 0.08, "#fff", 0, "cam").kutu(0.25, 0, -0.1, 0.75, 1.65, 0.1, R.lacivert, 0.04);
    for (let i = 0; i < 7; i++) k.ekle(new RoundedBoxGeometry(0.54, 0.12, 1.1, 1, 0.05).rotateX(0.45).translate(-2.58 + i * 0.54, 2.15, 0.35), i % 2 ? R.krem : R.tugla);
    k.kutu(0.9, 0.9, -1.4, 0.08, 0.9, 1.2, "#fff", 0, "cam");
    k.kutu(0, 0, 2.2, 6, 0.55, 1.1, R.lacivert, 0.12).kutu(0, 0.53, 2.2, 5.9, 0.06, 0.9, R.gece, 0);
    const koli = Array.from({ length: 4 }, (_, i) => ayri(0, 0.58, 2.2, (q) => q.kutu(0, 0, 0, 0.8, 0.62 + (i % 2) * 0.2, 0.72, R.ahsap, 0.05).kutu(0, 0.01, 0, 0.17, 0.63 + (i % 2) * 0.2, 0.74, i % 2 ? R.gok : R.hardal, 0)));
    const et = ayri(2.1, 2.3, -1.2, (q) => q.ekle(new TorusGeometry(0.3, 0.06, 8, 20, PI).translate(0, 0.95, 0), R.lacivert).kutu(0, 0, 0, 1.1, 0.95, 0.5, R.hardal, 0.1).ekle(new TorusGeometry(0.2, 0.04, 8, 16, PI).rotateZ(PI).translate(0, 0.55, 0.27), R.lacivert));
    const n = kisi(1.9, 0, 0.5, PI / 4, 0.62);
    return (t) => {
      koli.forEach((g, i) => { const f = don(t * 0.13 + i / 4); g.position.x = -2.9 + f * 5.8; g.scale.setScalar(max(0.001, yumusak(f, 0, 0.07) * (1 - yumusak(f, 0.93, 1)))); });
      et.position.y = 2.2 + sin(t * 1.8) * 0.18; et.rotation.y = PI / 4 + sin(t * 0.9) * 0.5;
      n.poz(0, 0, 0.5 + 0.5 * sin(t * 1.4), t);
    };
  }],

  /** Gece nöbeti: robot cevap yazar, karakter uyur gibi bekler */
  "yapay-zeka-asistani": [R.gece, R.gok, ({ ayri, kisi, k, ampul }) => {
    k.kutu(0.2, 0, 0.6, 3.2, 1, 1.2, R.krem, 0.12).kutu(0.2, 0.98, 0.6, 3.4, 0.14, 1.4, R.hardal, 0.05);
    const rb = ayri(-0.3, 0, -0.75, (q) => q.kutu(0, 0.6, 0, 1.3, 1.25, 0.9, R.gok, 0.28).kutu(0, 1.35, 0.44, 0.5, 0.2, 0.08, R.krem, 0.05));
    rb.rotation.y = 0.5;
    rb.scale.setScalar(1.25);
    const bas = ayri(0, 2, 0, (q) => q.kutu(0, 0, 0, 1.75, 1.25, 1.2, R.krem, 0.34).kutu(0, 0.24, 0.56, 1.35, 0.76, 0.12, R.lacivert, 0.1).silindir(0, 1.22, 0, 0.05, 0.05, 0.4, R.lacivert, 8).top(0, 1.72, 0, 0.16, "#fff", "ampul").silindir(-0.92, 0.45, 0, 0.1, 0.1, 0.36, R.gok, 12).silindir(0.92, 0.45, 0, 0.1, 0.1, 0.36, R.gok, 12), rb);
    const goz = [-0.32, 0.32].map((x) => ayri(x, 0.64, 0.63, (q) => q.ekle(new SphereGeometry(0.13, 14, 10).scale(1, 1.3, 0.4), "#fff", "ampul"), bas));
    const B = [ayri(0, 0, 0, (q) => balon(q, 1.5, 0.8, R.krem, R.tas)), ayri(0, 0, 0, (q) => balon(q, 1.7, 0.85, R.mavi, R.krem)), ayri(0, 0, 0, (q) => balon(q, 1.3, 0.7, R.hardal, R.krem))];
    k.ekle(new SphereGeometry(0.5, 22, 16).translate(-2.4, 4.3, -2.4), "#fff", "ampul");
    ampul.color.set("#FFE9B8");
    const n = kisi(2.1, 0, 2.1, PI / 4, 0.62);
    return (t) => {
      bas.rotation.y = sin(t * 0.9) * 0.3; bas.position.y = 2 + sin(t * 2) * 0.05;
      const g = don(t * 0.3) > 0.94 ? 0.12 : 1;
      goz.forEach((o) => (o.scale.y = g));
      B.forEach((o, i) => { const f = don(t * 0.2 + i / 3); o.position.set(1.5 - i * 0.15, 1.9 + f * 2.2, -0.9 + i * 0.2); o.rotation.y = PI / 4; o.scale.setScalar(max(0.001, yumusak(f, 0, 0.12) * (1 - yumusak(f, 0.8, 1)))); });
      n.poz(0, 0, 0.3 + 0.3 * sin(t), t);
    };
  }],
};
function parcaHalka(ayri: Ortam["ayri"], renk: string = R.krem) {
  return ayri(0, 0, 0, (q) => q.ekle(new TorusGeometry(0.8, 0.06, 8, 40), renk));
}

/* ---- tek çizer, çok kart ---- */
type Kart = { id: string; tuval: HTMLCanvasElement; c: CanvasRenderingContext2D; ortam?: Ortam; kare?: Kare; acik: boolean; vurgu: number; hedef: number; t: number; son: number; ilk: boolean };
type KartKolu = { goster: (acik: boolean) => void; vurgula: (v: number) => void; cevir: (a: number) => void; kapat: () => void };

const kartlar = new Set<Kart & { sapma: number; sapmaHedef: number }>();
let cizer: WebGLRenderer | null = null, kamera: OrthographicCamera, kare = 0, kapat = 0;
const YON = new Vector3(1, 0.84, 1).normalize();

const hazirla = () => {
  if (cizer) return;
  cizer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  cizer.shadowMap.enabled = true;
  cizer.shadowMap.type = PCFShadowMap;
  kamera = new OrthographicCamera(-1, 1, 1, -1, 1, 60);
  kamera.position.copy(YON).multiplyScalar(30).add(new Vector3(0, 1.35, 0));
  kamera.lookAt(0, 1.35, 0);
};
const kur = (k: Kart) => {
  const [zemin, kenar, f] = SAHNE[k.id] ?? SAHNE.raporlama;
  const o = ortam(zemin, kenar);
  sira = Object.keys(SAHNE).indexOf(k.id);
  k.kare = f(o);
  o.k.bitir(o.yon);
  const g = new DirectionalLight("#FFF1D8", 2.3);
  g.position.set(5, 11, 7);
  g.castShadow = true;
  g.shadow.mapSize.set(512, 512);
  Object.assign(g.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 });
  g.shadow.bias = -0.002;
  g.shadow.normalBias = 0.04;
  o.sahne.add(new HemisphereLight("#FFFFFF", "#E8C9A4", 2.1), g);
  k.ortam = o;
};
/** Hizmetin sahnesini başka bir dünyaya kurar (ofis.ts); dönen işlev her karede çağrılır. */
export function sergi(ust: Group, id: string, masa?: string): Kare {
  const [zemin, kenar, f] = SAHNE[id], o = ortam(zemin, masa ?? kenar, ust);
  sira = Object.keys(SAHNE).indexOf(id);
  const k = f(o);
  o.k.bitir(o.yon);
  return k;
}
const ciz = (k: Kart & { sapma: number; sapmaHedef: number }, ms: number) => {
  const w0 = k.tuval.clientWidth, h0 = k.tuval.clientHeight;
  if (!w0 || !h0) return;
  if (!k.ortam) kur(k);
  const dpr = min(devicePixelRatio || 1, 2), w = Math.round(w0 * dpr), h = Math.round(h0 * dpr);
  if (k.tuval.width !== w || k.tuval.height !== h) { k.tuval.width = w; k.tuval.height = h; }
  const b = cizer!.domElement;
  if (b.width !== w || b.height !== h) cizer!.setSize(w, h, false);
  const dt = min(0.1, (ms - k.son) / 1000);
  k.son = ms;
  k.vurgu += (k.hedef - k.vurgu) * (1 - Math.exp(-dt * 6));
  k.sapma += (k.sapmaHedef - k.sapma) * (1 - Math.exp(-dt * 6));
  k.t += dt * (1 + k.vurgu * 0.7);
  k.kare!(k.t, k.vurgu);
  const o = k.ortam!;
  o.yon.rotation.y = k.sapma;
  const yarim = max(5.05, 5.15 / (w / h)) * (1 - k.vurgu * 0.07);
  kamera.left = -yarim * (w / h); kamera.right = -kamera.left; kamera.top = yarim; kamera.bottom = -yarim;
  kamera.updateProjectionMatrix();
  cizer!.render(o.sahne, kamera);
  k.c.clearRect(0, 0, w, h);
  k.c.drawImage(b, 0, 0);
  if (k.ilk) { k.ilk = false; k.tuval.dataset.hazir = ""; }
};
const dongu = (ms: number) => {
  kare = 0;
  const acik = [...kartlar].filter((k) => k.acik);
  if (!acik.length || document.hidden) return;
  kare = requestAnimationFrame(dongu);
  // en uzun bekleyenler önce; üstünde durulan kart her karede
  const kac = matchMedia("(pointer: fine)").matches ? 5 : 2;
  acik.sort((a, b) => b.hedef - a.hedef || a.son - b.son).slice(0, kac).forEach((k) => ciz(k, ms));
};
const uyan = () => {
  if (!kare) kare = requestAnimationFrame(dongu);
};
document.addEventListener("visibilitychange", uyan);

export function hizmetKarti(tuval: HTMLCanvasElement, id: string): KartKolu {
  clearTimeout(kapat);
  hazirla();
  const k = { id, tuval, c: tuval.getContext("2d")!, acik: false, vurgu: 0, hedef: 0, t: 1.2 + id.length * 0.37, son: 0, ilk: true, sapma: 0, sapmaHedef: 0 };
  kartlar.add(k);
  return {
    goster(x) { k.acik = x; k.son = performance.now() - 1000; if (x) uyan(); },
    vurgula(x) { k.hedef = x; },
    cevir(x) { k.sapmaHedef = x; },
    kapat() {
      kartlar.delete(k);
      k.ortam?.sahne.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
      if (!kartlar.size) kapat = window.setTimeout(() => { if (!kartlar.size) { cizer?.dispose(); cizer?.forceContextLoss(); cizer = null; } }, 4000);
    },
  };
}
export const HIZMETLER = Object.keys(SAHNE);
