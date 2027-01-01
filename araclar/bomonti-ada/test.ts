/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck: three sitenin bağımlılığı değil, yalnızca bu dosya paketlenirken kurulur (bkz. paketle.sh).
/**
 * Reklam Sağlık Testi'nin oyunu: beş soru, beş temel taşı. Karakter üç
 * plakadan birine zıplar, vinç taşı bırakır: "Evet" sağlam taş, "Bilmiyorum"
 * çatlak ve kısa taş, "Hayır" boş çukur. Son cevapla dükkân temele oturur;
 * temel eksikse yana yatar. İkinci katta (kat 2) aynı düzen dükkânın üstünde
 * kurulur ve en son çatı iner.
 */
import {
  ConeGeometry, CylinderGeometry, DirectionalLight, Group, HemisphereLight, Mesh, MeshBasicMaterial, OrthographicCamera,
  PCFShadowMap, Plane, Raycaster, Scene, SphereGeometry, TorusGeometry, Vector2, Vector3, WebGLRenderer,
} from "three";
import { R, grup, kirp, noktaKur, takim, yay, yazi, yumusak, zar } from "./kil";

type Cevap = "evet" | "bilmiyorum" | "hayir";
type Kol = {
  /** Bütün durum: cevaplar sırayla, sıradaki soru, hareketsiz mi yerleşsin */
  durum: (cevaplar: (Cevap | undefined)[], soru: number, hemen?: boolean) => void;
  tikla: (x: number, y: number) => void;
  cevir: (a: number) => void;
  oynat: (acik: boolean) => void;
  kapat: () => void;
};
const SEC: Cevap[] = ["evet", "bilmiyorum", "hayir"];
const YER = [-3.2, -1.6, 0, 1.6, 3.2], ARKA = -1.7, PLAKA = [-2.7, 0, 2.7], ON = 3;
const BOY: Record<Cevap, number> = { evet: 1.25, bilmiyorum: 0.8, hayir: 0 };

type K = InstanceType<ReturnType<typeof takim>["Kova"]>;
/** Taşın önündeki küçük işaretler; soru sırasıyla, önce temel sonra ikinci kat */
const ISARET: ((q: K) => void)[][] = [
  [
    (q) => q.ekle(yay(0, Math.PI, 0.3, 0.07, 0.1), R.hardal).ekle(new ConeGeometry(0.05, 0.36, 8).rotateZ(-0.6).translate(0.08, 0.13, 0.08), R.krem),
    (q) => [0.18, 0.32, 0.5].forEach((h, i) => q.kutu(-0.24 + i * 0.24, 0, 0.04, 0.17, h, 0.12, [R.gok, R.hardal, R.tugla][i], 0.02)),
    (q) => q.ekle(new TorusGeometry(0.15, 0.06, 8, 20).translate(-0.18, 0.24, 0.05), R.hardal).kutu(0.14, 0.19, 0.05, 0.42, 0.1, 0.1, R.hardal, 0.02).kutu(0.28, 0.07, 0.05, 0.08, 0.16, 0.1, R.hardal, 0),
    (q) => q.kutu(0, 0, 0.04, 0.66, 0.48, 0.1, R.krem, 0.03).ekle(new ConeGeometry(0.17, 0.24, 3).translate(-0.06, 0.18, 0.1), R.yaprak).top(0.2, 0.34, 0.1, 0.07, R.hardal, "kil", 1),
    (q) => q.ekle(new ConeGeometry(0.17, 0.36, 18).rotateX(Math.PI).translate(0, 0.18, 0.06), R.tugla).top(0, 0.4, 0.06, 0.19, R.tugla).top(0, 0.41, 0.22, 0.07, R.krem, "kil", 1),
  ],
  [
    (q) => q.kutu(0, 0.1, 0.04, 0.64, 0.4, 0.12, R.mavi, 0.06).top(-0.17, 0.3, 0.12, 0.05, "#fff", "kil", 1).top(0, 0.3, 0.12, 0.05, "#fff", "kil", 1).top(0.17, 0.3, 0.12, 0.05, "#fff", "kil", 1),
    (q) => q.ekle(new TorusGeometry(0.2, 0.08, 8, 18, Math.PI).translate(0, 0.28, 0.05), R.tugla).kutu(-0.2, 0.06, 0.05, 0.16, 0.22, 0.14, R.krem, 0.02).kutu(0.2, 0.06, 0.05, 0.16, 0.22, 0.14, R.krem, 0.02),
    (q) => q.ekle(new TorusGeometry(0.19, 0.05, 8, 22).translate(-0.05, 0.34, 0.06), R.hardal).ekle(new CylinderGeometry(0.045, 0.045, 0.3, 8).rotateZ(0.8).translate(0.18, 0.09, 0.06), R.hardal),
    (q) => q.kutu(-0.17, 0, 0.04, 0.28, 0.5, 0.1, R.gok, 0.03).kutu(0.17, 0, 0.04, 0.28, 0.5, 0.1, R.hardal, 0.03),
    (q) => q.kutu(0, 0, 0.04, 0.68, 0.5, 0.1, R.krem, 0.03).kutu(0, 0.38, 0.06, 0.68, 0.12, 0.11, R.lacivert, 0.02).kutu(0, 0.1, 0.1, 0.44, 0.14, 0.05, R.mavi, 0.02),
  ],
];

export function testSahnesi(tuval: HTMLCanvasElement, kat: 1 | 2, sec: (c: Cevap) => void): Kol {
  const cizer = new WebGLRenderer({ canvas: tuval, antialias: true, alpha: true, powerPreference: "high-performance" });
  cizer.shadowMap.enabled = true;
  cizer.shadowMap.type = PCFShadowMap;
  const ana = new Scene(), sahne = grup(ana), T = takim(23), { Kova, ampul, cam } = T, r = zar(9);
  const kamera = new OrthographicCamera(-1, 1, 1, -1, 1, 80), YON = new Vector3(1, 0.84, 1).normalize();
  const ayri = (f: (q: K) => void, ust: Group = sahne) => {
    const g = grup(ust), q = new Kova();
    f(q);
    q.bitir(g);
    return g;
  };
  cam.color.set("#F3C987"); cam.emissive.set("#C98A3C");

  /* ---- zemin ---- */
  const TABAN = kat === 2 ? 3.05 : 0;
  ayri((k) => {
    k.kutu(0, -0.6, 0.6, 11.4, 0.6, 9.6, R.parke, 0.3).kutu(0, -1.1, 0.6, 11, 0.6, 9.2, R.hardal, 0.3).kutu(0, -1.5, 0.6, 10.2, 0.5, 8.4, R.tugla, 0.25);
    for (let i = 0; i < 46; i++) k.kutu(-5.2 + Math.round(r() * 20) * 0.52, -0.01, -3.4 + Math.round(r() * 30) * 0.27, 0.46, 0.03, 0.22, i % 3 ? R.parkeKoyu : "#F0E4D2", 0);
    if (kat === 1) {
      // temel çukuru
      k.kutu(0, -0.02, ARKA, 8.3, 0.05, 2.5, R.govde, 0);
      for (const v of [-1.3, 1.3]) k.kutu(0, 0, ARKA + v, 8.6, 0.16, 0.16, R.ahsap, 0.02);
      for (const x of [-4.25, 4.25]) k.kutu(x, 0, ARKA, 0.16, 0.16, 2.7, R.ahsap, 0.02);
    } else {
      k.kutu(0, 0, ARKA, 8.2, 0.5, 2.5, R.tas, 0.06);
      dukkan(k, 0.5);
    }
    k.saksi(-5, 0, 4.4, 1).saksi(5, 0, 1.2, 1.1);
    // vinç kulesi
    k.kutu(-5, 0, -3.4, 0.9, 0.3, 0.9, R.lacivert, 0.05);
    for (const [a, b] of [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]]) k.kutu(-5 + a, 0.3, -3.4 + b, 0.08, 6.2 + TABAN, 0.08, R.hardal, 0);
    for (let y = 0.6; y < 6.3 + TABAN; y += 0.62) k.kutu(-5, y, -3.18, 0.5, 0.07, 0.06, R.hardalKoyu, 0).kutu(-4.78, y, -3.4, 0.06, 0.07, 0.5, R.hardalKoyu, 0);
    k.kutu(-5, 6.5 + TABAN, -3.4, 0.8, 0.6, 0.8, R.lacivert, 0.1);
  });
  /** Dükkân: taban y'de, ortası (0, ARKA) */
  function dukkan(k: K, y: number) {
    k.kutu(0, y, ARKA, 8, 2.35, 2.3, R.krem, 0.1).kutu(0, y + 2.3, ARKA, 8.3, 0.26, 2.6, R.mavi, 0.07);
    for (const x of [-2.9, 2.9]) k.kutu(x, y + 0.45, ARKA + 1.14, 1.7, 1.15, 0.08, "#fff", 0, "cam").kutu(x, y + 0.45, ARKA + 1.19, 0.07, 1.15, 0.05, R.lacivert, 0);
    k.kutu(0, y, ARKA + 1.13, 1, 1.7, 0.1, R.lacivert, 0.04).kutu(0, y + 0.95, ARKA + 1.19, 0.7, 0.55, 0.04, "#fff", 0, "cam").kutu(4.02, y + 0.6, ARKA, 0.06, 1, 1.2, "#fff", 0, "cam");
    for (let i = 0; i < 16; i++) k.ekle(new CylinderGeometry(0.1, 0.1, 0.5, 6).rotateX(1.15).scale(2.4, 1, 1).translate(-3.75 + i * 0.5, y + 1.95, ARKA + 1.38), i % 2 ? R.krem : R.tugla);
  }

  /* ---- üç plaka ---- */
  const PR: Record<Cevap, string> = { evet: R.mavi, bilmiyorum: R.hardal, hayir: R.tugla }, AD = ["Evet", "Bilmiyorum", "Hayır"];
  const plaka = SEC.map((c, i) => {
    const g = ayri((q) => q.silindir(0, 0, 0, 1.12, 1.18, 0.3, PR[c], 40).silindir(0, 0.28, 0, 0.94, 0.94, 0.05, R.krem, 40));
    ayri((q) => q.silindir(0, 0, 0, 1.28, 1.34, 0.12, R.gece, 40)).position.set(PLAKA[i], 0, ON);
    g.position.set(PLAKA[i], 0.08, ON);
    const y = yazi(AD[i], 0.42, c === "hayir" ? "#A34F37" : R.lacivert);
    y.rotation.x = -Math.PI / 2;
    y.position.set(PLAKA[i], 0.02, ON + 1.65);
    sahne.add(y);
    return g;
  });

  /* ---- vinç kolu ve kancadaki taş ---- */
  const KOLY = 6.9 + TABAN;
  const kol = ayri((q) => q.kutu(4.3, 0, 0, 10.2, 0.14, 0.14, R.hardal, 0).kutu(4.3, 0.46, 0, 9.6, 0.1, 0.1, R.hardal, 0).kutu(-1.3, -0.1, 0, 1.1, 0.7, 0.6, R.tas, 0.06));
  kol.position.set(-5, KOLY, ARKA);
  const ip = ayri((q) => q.ekle(new CylinderGeometry(0.03, 0.03, 1, 6).translate(0, -0.5, 0), R.lacivert)), kanca = ayri((q) => q.kutu(0, 0, 0, 0.4, 0.22, 0.3, R.lacivert, 0.05));
  const tasCiz = (q: K, c: Cevap, i: number) => {
    const h = BOY[c], W = 1.5;
    if (c === "hayir") {
      // çukur: kenarında dubalar ve şerit
      for (const x of [-0.5, 0.5]) q.ekle(new ConeGeometry(0.17, 0.5, 14).translate(x, 0.28, 0.75), R.tugla).kutu(x, 0, 0.75, 0.42, 0.06, 0.42, R.tuglaKoyu, 0.02).ekle(new CylinderGeometry(0.1, 0.125, 0.1, 14).translate(x, 0.32, 0.75), "#fff");
      q.kutu(0, 0.42, 0.75, 0.8, 0.08, 0.04, R.krem, 0);
      return;
    }
    if (kat === 1) {
      q.kutu(0, 0, 0, W, h, 2.1, c === "evet" ? R.tas : "#C9A98A", 0.1);
      if (c === "evet") for (let j = 0; j < 5; j++) q.kutu(-0.45 + (j % 3) * 0.45, 0.16 + Math.floor(j / 3) * 0.86, 1.03, 0.34, 0.14, 0.08, j % 2 ? R.tasKoyu : "#BEC1C7", 0.03);
      else for (const [x, y, a, l] of [[0.3, 0.52, 0.7, 0.5], [0.46, 0.3, -0.5, 0.36], [0.36, 0.14, 0.9, 0.24]]) q.ekle(new CylinderGeometry(0.03, 0.03, l, 5).rotateZ(a).translate(x, y, 1.06), R.govde);
    } else {
      q.kutu(0, 0, 0, W, 0.16, 2.1, R.tas, 0.03).kutu(0, 0.14, 0, W, h - 0.14, 2, c === "evet" ? R.krem : "#CDBBA4", 0.06);
      q.kutu(0, 0.34, 1, 1, h * 0.5, 0.06, c === "evet" ? "#fff" : R.cinko, 0, c === "evet" ? "ampul" : "kil").kutu(0, 0.34, 1.04, 0.06, h * 0.5, 0.04, R.lacivert, 0);
    }
    const g = new Kova();
    ISARET[kat - 1][i](g);
    for (const t of ["kil", "cam", "ampul"] as const) for (const a of g.p[t]) { a.translate(kat === 1 ? 0 : 0, kat === 1 ? h * 0.3 : h + 0.02, kat === 1 ? 1.06 : 0.6); q.p[t].push(a); }
  };
  const taslar = YER.map((x, i) => {
    const g = grup(sahne), bicim = Object.fromEntries(SEC.map((c) => [c, ayri((q) => tasCiz(q, c, i), g)])) as Record<Cevap, Group>;
    g.position.set(x, TABAN, ARKA);
    return { g, bicim, c: undefined as Cevap | undefined, t: 9 };
  });
  const asili = taslar.map((_, i) => ayri((q) => tasCiz(q, "evet", i)));
  /** Yerleşecek taşın üstünde dönen ok */
  const ok = ayri((q) => q.ekle(new ConeGeometry(0.28, 0.5, 4).rotateX(Math.PI), R.gok));

  /* ---- en son inen: dükkân ya da çatı ---- */
  const ust = grup(sahne), ic = grup(ust);
  ic.position.z = -ARKA;
  ust.position.z = ARKA;
  ayri((q) => {
    if (kat === 1) dukkan(q, 0);
    else {
      q.besik(0, 0, ARKA, 8.3, 1.2, 2.5, "x", R.kiremit, R.tugla, R.krem).kutu(2.4, 0.3, ARKA - 0.3, 0.5, 1.5, 0.5, R.tugla, 0.04);
      q.silindir(-3.2, 1, ARKA, 0.04, 0.04, 1.4, R.lacivert, 8).kutu(-2.75, 1.9, ARKA, 0.9, 0.5, 0.04, R.mavi, 0);
    }
  }, ic);

  /* ---- konfeti ---- */
  const konfeti = Array.from({ length: 70 }, (_, i) => {
    const o = new Mesh(i % 2 ? new SphereGeometry(0.08, 8, 6) : new ConeGeometry(0.1, 0.16, 4), new MeshBasicMaterial({ color: [R.gok, R.hardal, R.tugla, R.mavi, R.krem][i % 5] }));
    o.visible = false;
    sahne.add(o);
    return { o, a: r() * 6.28, v: 2 + r() * 3.4, h: 6 + r() * 5, d: r() * 0.5 };
  });

  const { nokta, poz } = noktaKur(sahne);
  nokta.scale.setScalar(0.82);
  const gok = new HemisphereLight("#FFFFFF", "#E8C9A4", 2.1), gunes = new DirectionalLight("#FFF1D8", 2.3);
  gunes.position.set(7, 15, 10);
  gunes.castShadow = true;
  gunes.shadow.mapSize.set(1024, 1024);
  Object.assign(gunes.shadow.camera, { left: -11, right: 11, top: 12, bottom: -9, near: 1, far: 44 });
  gunes.shadow.bias = -0.001;
  gunes.shadow.normalBias = 0.04;
  ana.add(gok, gunes);

  /* ---- durum ---- */
  let cevaplar: (Cevap | undefined)[] = [], soru = 0, bitis = -1, sonT = 0, ustT = 9, kare = 0, acik = false, son = 0, sapma = 0, hedefSapma = 0, vincX = YER[0];
  let nx = 0, nz = 0.75, hx = 0, hz = 0.75, ziplaT = 9, x0 = 0, z0 = 0.75, basili = -1, odak = TABAN ? 1 : 0;
  const zipla = (x: number, v: number) => { if (x === hx && v === hz) return; x0 = nx; z0 = nz; hx = x; hz = v; ziplaT = 0; };
  const dus = (t: number) => {
    // 0..0,45 düşer, sonra iki kez seker
    if (t < 0.45) return 1 - (t / 0.45) ** 2;
    if (t < 0.75) return 0.07 * Math.sin(((t - 0.45) / 0.3) * Math.PI);
    return 0;
  };
  /** Üstteki yapının oturuşu: taşlara en iyi uyan eğim */
  const oturus = () => {
    const h = cevaplar.map((c) => BOY[c ?? "hayir"]), o = h.reduce((a, b) => a + b, 0) / 5;
    const e = YER.reduce((a, x, i) => a + x * (h[i] - o), 0) / YER.reduce((a, x) => a + x * x, 0);
    const a = Math.atan(e);
    return { a, y: Math.max(...YER.map((x, i) => h[i] - Math.tan(a) * x)) };
  };
  let en = 0, boy = 0;
  const ciz = (ms: number) => {
    const w = tuval.clientWidth, h = tuval.clientHeight;
    if (!w || !h) return;
    if (w !== en || h !== boy) { en = w; boy = h; cizer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); cizer.setSize(w, h, false); }
    const dt = Math.min(0.1, (ms - son) / 1000), t = ms / 1000;
    son = ms; sonT = t;
    taslar.forEach((o) => {
      o.t += dt;
      const y = o.c && o.c !== "hayir" ? dus(o.t) * (KOLY - TABAN - 2.6) : 0;
      o.g.position.y = TABAN + y;
      const s = o.c === "hayir" ? yumusak(o.t, 0, 0.3) : 1;
      o.g.scale.set(1, Math.max(0.01, s), 1);
    });
    // vinç sıradaki çukurun üstüne gider
    const son5 = cevaplar.length === 5 && cevaplar.every(Boolean), hedefX = YER[Math.min(soru, 4)];
    vincX += ((son5 ? 4.3 : hedefX) - vincX) * (1 - Math.exp(-dt * 3.5));
    const asiliY = KOLY - 2.6, sal = Math.sin(t * 1.7) * 0.06;
    asili.forEach((g, i) => {
      g.visible = !son5 && i === soru && !cevaplar[i];
      g.position.set(vincX + sal, asiliY - 0.02, ARKA);
      g.rotation.z = sal * 0.4;
    });
    const tasVar = !son5 && !cevaplar[soru];
    const ipB = tasVar ? KOLY - asiliY - 1.25 : 1;
    ip.position.set(vincX, KOLY, ARKA); ip.scale.y = ipB; kanca.position.set(vincX + sal * 0.6, KOLY - ipB - 0.1, ARKA);
    ok.visible = tasVar;
    ok.position.set(hedefX, TABAN + 1.5 + Math.sin(t * 4) * 0.14, ARKA); ok.rotation.y = t * 1.5;

    // üst yapı
    ust.visible = bitis >= 0;
    if (bitis >= 0) {
      ustT += dt;
      const o = oturus(), y = dus(ustT * 0.85), otu = yumusak(ustT, 0.55, 1.1), puan = cevaplar.reduce((a, c) => a + (c === "evet" ? 20 : c === "bilmiyorum" ? 5 : 0), 0);
      const duz = Math.max(...cevaplar.map((c) => BOY[c ?? "hayir"]));
      ust.position.y = TABAN + (duz + (o.y - duz) * otu) + y * 7;
      ust.rotation.z = o.a * otu + (puan < 80 ? Math.sin(t * 1.9) * 0.012 * otu : 0);
      const par = puan / 100;
      cam.emissiveIntensity = 0.1 + par * 0.75;
      konfeti.forEach((k) => {
        const s = ustT - 0.7 - k.d;
        k.o.visible = puan === 100 && s > 0 && s < 2.6;
        if (!k.o.visible) return;
        k.o.position.set(Math.cos(k.a) * k.v * s, Math.max(0.1, TABAN + 3.5 + k.h * s - 5 * s * s), ARKA + Math.sin(k.a) * k.v * s);
        k.o.rotation.set(s * 5, s * 7, 0);
      });
    } else { cam.emissiveIntensity = 0.5; konfeti.forEach((k) => (k.o.visible = false)); }

    // karakter
    ziplaT += dt;
    const f = kirp(ziplaT / 0.42), z1 = f < 1 ? Math.sin(f * Math.PI) * 1.3 : 0;
    nx = x0 + (hx - x0) * f; nz = z0 + (hz - z0) * f;
    const pl = hz === ON ? PLAKA.indexOf(hx) : -1;
    if (f >= 1 && pl >= 0) basili = pl; else if (pl < 0) basili = -1;
    plaka.forEach((g, i) => { g.position.y += ((i === basili ? -0.08 : 0.08) - g.position.y) * (1 - Math.exp(-dt * 18)); });
    const yY = f >= 1 && pl >= 0 ? plaka[pl].position.y + 0.33 : (pl >= 0 ? 0.41 * f : 0);
    const sevin = bitis >= 0 && cevaplar.every((c) => c === "evet") && ustT > 0.8 ? Math.abs(Math.sin(t * 5)) * 0.5 : 0;
    nokta.position.set(nx, yY + z1 + sevin, nz);
    const bak = f < 1 ? Math.atan2(hx - x0, hz - z0) : cevaplar[soru] && !son5 ? Math.PI : Math.PI / 4;
    nokta.rotation.y += Math.atan2(Math.sin(bak - nokta.rotation.y), Math.cos(bak - nokta.rotation.y)) * (1 - Math.exp(-dt * 10));
    poz(0, 0, sevin ? 1 : bitis >= 0 ? 0 : 0.35 + 0.35 * Math.sin(t * 1.3), t);

    // kamera
    sapma += (hedefSapma - sapma) * (1 - Math.exp(-dt * 5));
    odak += ((bitis >= 0 ? 1 : 0) - odak) * (1 - Math.exp(-dt * 2));
    const oran = w / h, yarim = Math.max(5.6 + TABAN * 0.48, 7.7 / oran), by = 2 + TABAN * 0.38;
    kamera.left = -yarim * oran; kamera.right = yarim * oran; kamera.top = yarim; kamera.bottom = -yarim;
    const yk = YON.clone().applyAxisAngle(new Vector3(0, 1, 0), sapma);
    kamera.position.copy(yk).multiplyScalar(35).add(new Vector3(0, by, 0.5));
    kamera.lookAt(0, by, 0.5);
    kamera.updateProjectionMatrix();
    cizer.render(ana, kamera);
  };
  const dongu = (ms: number) => { kare = acik ? requestAnimationFrame(dongu) : 0; ciz(ms); };
  const isin = new Raycaster(), duzlem = new Plane(new Vector3(0, 1, 0), -0.35), iz = new Vector3();
  return {
    durum(c, s, hemen = false) {
      const oncekiBitti = bitis >= 0;
      cevaplar = Array.from({ length: 5 }, (_, i) => c[i]);
      soru = s;
      taslar.forEach((o, i) => {
        if (o.c !== cevaplar[i]) { o.c = cevaplar[i]; o.t = hemen ? 9 : 0; }
        SEC.forEach((k) => { o.bicim[k].visible = o.c === k; });
      });
      const bitti = cevaplar.every(Boolean);
      if (bitti && !oncekiBitti) { bitis = sonT; ustT = hemen ? 9 : -0.75; }
      else if (!bitti) bitis = -1;
      const k = cevaplar[s];
      if (k && !hemen) zipla(PLAKA[SEC.indexOf(k)], ON);
      else if (!k) zipla(0, 0.75);
    },
    tikla(x, y) {
      const k = tuval.getBoundingClientRect();
      isin.setFromCamera(new Vector2(((x - k.left) / k.width) * 2 - 1, 1 - ((y - k.top) / k.height) * 2), kamera);
      if (!isin.ray.intersectPlane(duzlem, iz)) return;
      const i = PLAKA.findIndex((p) => Math.hypot(p - iz.x, (ON + 0.4 - iz.z) * 0.8) < 1.35);
      if (i >= 0) sec(SEC[i]);
    },
    cevir(a) { hedefSapma = kirp(a, -0.4, 0.4); },
    oynat(x) {
      if (x === acik) return;
      acik = x;
      if (acik && !kare) { son = performance.now(); kare = requestAnimationFrame(dongu); }
      else if (!acik) { cancelAnimationFrame(kare); kare = 0; }
    },
    kapat() {
      acik = false;
      cancelAnimationFrame(kare);
      ana.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
      cizer.dispose();
      ampul.dispose();
    },
  };
}
