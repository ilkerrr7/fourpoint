/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck: three sitenin bağımlılığı değil, yalnızca bu dosya paketlenirken kurulur (bkz. paketle.sh).
/**
 * Reklam Sağlık Testi'nin sahnesi: "dükkânınızda ne eksik?". Beş soru
 * dükkânın beş yeridir ve hepsi başta sisle örtülüdür. Maskot sorulan yere
 * gidip mercekle bakar, cevapla sis dağılır: "Evet" yerindedir, "Bilmiyorum"
 * gri kalır, "Hayır" yalnızca izi görünen bir boşluktur. Sokaktan geçen
 * müşteriler eksik olan yerde geri döner. Sonda eksikler tek tek kapatılınca
 * herkes içeri girer. İkinci katta (kat 2) aynı dükkânın büyüme yerleri aranır.
 */
import {
  CapsuleGeometry, ConeGeometry, CylinderGeometry, DirectionalLight, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshLambertMaterial,
  OrthographicCamera, PCFShadowMap, Scene, SphereGeometry, TorusGeometry, Vector3, WebGLRenderer,
} from "three";
import { RM as R, grup, kirp, parca, takim, yazi, yumusak, zar } from "./kil";
import { maskotKur } from "./maskot";

type Cevap = "evet" | "bilmiyorum" | "hayir";
type Kol = {
  /** Cevaplar sırayla, bakılan yer (-1: hepsine uzaktan), kapatılan eksikler */
  durum: (cevaplar: (Cevap | undefined)[], soru: number, kapanan: boolean[], hemen?: boolean) => void;
  /** Dokunulan yerin sırası, yoksa -1 */
  tikla: (x: number, y: number) => number;
  cevir: (a: number) => void;
  oynat: (acik: boolean) => void;
  kapat: () => void;
};
type K = InstanceType<ReturnType<typeof takim>["Kova"]>;
/** g: yerin kendisi (x, y, z), bak: maskotun durduğu yer, sis: örten bulutun ortası ve boyu, balon: işaretin yüksekliği */
type Yer = { g: [number, number, number]; bak: [number, number]; sis: [number, number, number, number]; balon: number; ciz: (q: K) => void };

const DX = -0.7, ON = -0.35; // dükkânın kapısı ve ön duvarı
const halka = (r: number, k: number, x: number, y: number, z: number) => new TorusGeometry(r, k, 10, 26).translate(x, y, z);

/** Temel: kapıdaki sayaç, skor tabelası, kasa ve anahtar, vitrin, yol işareti */
const TEMEL: Yer[] = [
  { g: [DX, 0, ON + 0.75], bak: [DX + 0.15, 2.3], sis: [0, 0.9, 0, 0.95], balon: 2.75, ciz(q) {
    for (const x of [-0.72, 0.72]) q.kutu(x, 0, 0, 0.26, 1.9, 0.34, R.mavi, 0.08).kutu(x, 0.3, 0.18, 0.1, 1.3, 0.04, "#fff", 0, "ampul");
    q.kutu(0, 1.85, 0, 1.8, 0.5, 0.4, R.lacivert, 0.1);
    for (const x of [-0.45, -0.15, 0.15, 0.45]) q.kutu(x, 1.95, 0.2, 0.23, 0.3, 0.04, R.gok, 0.02);
  } },
  { g: [DX, 2.75, ON - 0.5], bak: [1.5, 2.1], sis: [0, 0.95, 0, 1.15], balon: 2.5, ciz(q) {
    for (const x of [-1.1, 1.1]) q.kutu(x, 0, 0, 0.14, 0.5, 0.14, R.lacivert, 0);
    q.kutu(0, 0.35, 0, 3, 1.6, 0.24, R.lacivert, 0.1).kutu(0, 0.47, 0.11, 2.76, 1.36, 0.06, R.krem, 0.04);
    [0.35, 0.55, 0.5, 0.85, 1.1].forEach((h, i) => q.kutu(-1.04 + i * 0.52, 0.56, 0.17, 0.34, h, 0.08, i === 4 ? R.mavi : R.gok, 0.03));
  } },
  { g: [3.05, 0, -1.5], bak: [3.3, 0.5], sis: [0, 0.75, 0, 0.95], balon: 2.5, ciz(q) {
    q.kutu(0, 0.08, 0, 1.3, 1.25, 1.1, R.cinko, 0.1).kutu(0, 0.2, 0.53, 1.06, 1, 0.08, R.cinkoAcik, 0.06).ekle(halka(0.22, 0.05, 0.12, 0.72, 0.62), R.krem);
    for (const [x, z] of [[-0.45, -0.35], [0.45, -0.35], [-0.45, 0.35], [0.45, 0.35]]) q.kutu(x, 0, z, 0.2, 0.1, 0.2, R.lacivert, 0);
    q.ekle(halka(0.24, 0.085, -0.3, 1.66, 0), R.hardal).kutu(0.25, 1.59, 0, 0.72, 0.15, 0.14, R.hardal, 0.03).kutu(0.36, 1.42, 0, 0.1, 0.2, 0.12, R.hardal, 0).kutu(0.54, 1.38, 0, 0.1, 0.24, 0.12, R.hardal, 0);
  } },
  { g: [DX - 2.05, 0, ON], bak: [DX - 1.9, 2], sis: [0, 1.1, 0.35, 0.95], balon: 2.7, ciz(q) {
    q.kutu(0, 0.4, 0, 1.75, 1.5, 0.14, R.krem, 0.05).kutu(0, 0.5, 0.06, 1.55, 1.3, 0.06, "#fff", 0, "ampul").kutu(0, 0.28, 0.25, 1.9, 0.16, 0.6, R.ahsap, 0.04);
    q.silindir(-0.5, 0.44, 0.3, 0.2, 0.14, 0.34, R.tugla).top(-0.5, 0.92, 0.3, 0.25, R.yaprak).kutu(0.1, 0.44, 0.3, 0.42, 0.66, 0.1, R.mavi, 0.03).ekle(new ConeGeometry(0.11, 0.2, 3).rotateZ(-Math.PI / 2).translate(0.11, 0.78, 0.37), "#fff");
    q.kutu(0.6, 0.44, 0.3, 0.32, 0.36, 0.32, R.hardal, 0.05).kutu(0.6, 0.44, 0.3, 0.08, 0.38, 0.34, R.krem, 0);
  } },
  { g: [4.35, 0, 2.3], bak: [3.2, 3.1], sis: [0, 1.1, 0, 0.95], balon: 2.95, ciz(q) {
    q.silindir(0, 0, 0, 0.6, 0.66, 0.12, R.krem, 30).ekle(new ConeGeometry(0.55, 1.2, 28).rotateX(Math.PI).translate(0, 0.72, 0), R.tugla).ekle(new SphereGeometry(0.66, 28, 20).translate(0, 1.58, 0), R.tugla);
    q.ekle(new SphereGeometry(0.3, 20, 14).translate(0.36, 1.72, 0.36), R.krem);
  } },
];
/** İkinci kat: gece zili, tanıdık yüzler, arayan müşteri, iki afiş yarışı, açılan kapı */
const BUYUME: Yer[] = [
  { g: [DX - 2.1, 0, ON + 0.75], bak: [DX - 1.9, 2.4], sis: [0, 1, 0, 1], balon: 2.75, ciz(q) {
    q.kutu(0, 0, 0, 1.15, 2, 0.24, R.lacivert, 0.12).kutu(0, 0.14, 0.1, 0.99, 1.7, 0.06, R.krem, 0.04).kutu(-0.12, 1.25, 0.16, 0.6, 0.32, 0.06, R.gok, 0.08).kutu(0.12, 0.8, 0.16, 0.6, 0.32, 0.06, R.mavi, 0.08).kutu(-0.12, 0.35, 0.16, 0.6, 0.32, 0.06, R.gok, 0.08);
  } },
  { g: [3.05, 0, -1.3], bak: [3.3, 0.7], sis: [0, 1, 0, 1], balon: 2.6, ciz(q) {
    for (const x of [-0.7, 0.7]) q.kutu(x, 0, 0, 0.12, 2, 0.12, R.ahsapKoyu, 0);
    q.kutu(0, 0.55, 0, 1.75, 1.35, 0.14, R.ahsap, 0.05);
    [[-0.5, 1.45, R.gok], [0, 1.45, R.hardal], [0.5, 1.45, R.yaprak], [-0.5, 0.9, R.tugla], [0, 0.9, R.mavi], [0.5, 0.9, R.gok]].forEach(([x, y, c]) => q.kutu(x, y - 0.22, 0.08, 0.42, 0.46, 0.05, R.krem, 0.03).top(x, y + 0.06, 0.13, 0.1, c, "kil", 1).kutu(x, y - 0.17, 0.11, 0.26, 0.13, 0.06, c, 0.05));
  } },
  { g: [4.35, 0, 2.3], bak: [3.2, 3.1], sis: [0, 1.1, 0, 0.95], balon: 2.9, ciz(q) {
    q.silindir(0, 0, 0, 0.5, 0.56, 0.12, R.krem, 26).silindir(0, 0.1, 0, 0.07, 0.07, 1.1, R.lacivert, 10).kutu(0, 1.1, 0, 1.7, 0.56, 0.2, "#fff", 0.1).ekle(halka(0.12, 0.035, -0.58, 1.42, 0.12), R.mavi).ekle(new CapsuleGeometry(0.03, 0.1, 3, 6).rotateZ(0.8).translate(-0.46, 1.27, 0.12), R.mavi).kutu(0.16, 1.34, 0.09, 0.9, 0.1, 0.04, R.cizgi, 0.02).kutu(0, 1.72, 0, 1.1, 0.22, 0.16, R.hardal, 0.06);
  } },
  { g: [DX, 4.75, ON - 0.6], bak: [1.5, 2.1], sis: [0, 0.8, 0, 1.05], balon: 2.2, ciz(q) {
    [[-0.75, 0.95, R.cinkoAcik], [0.75, 1.4, R.mavi]].forEach(([x, h, c]) => q.kutu(x, 0, 0, 1.1, 0.16, 0.5, R.lacivert, 0).kutu(x, 0.14, 0, 1, h, 0.16, c, 0.05).ekle(new ConeGeometry(0.2, 0.32, 3).rotateZ(-Math.PI / 2).translate(x + 0.02, 0.14 + h / 2, 0.1), "#fff"));
    q.silindir(0, 0, 0.1, 0.1, 0.16, 0.2, R.hardalKoyu).ekle(new SphereGeometry(0.2, 16, 12).scale(1, 1.1, 1).translate(0, 0.42, 0.1), R.hardal);
  } },
  { g: [DX, 0, ON + 0.1], bak: [DX + 0.15, 2], sis: [0, 0.95, 0.25, 0.95], balon: 2.6, ciz(q) {
    q.kutu(0, 0, 0, 1.5, 1.95, 0.14, R.hardal, 0.04).kutu(0, 0.06, 0.05, 1.26, 1.78, 0.1, "#fff", 0, "ampul").kutu(0, 0, 0.75, 1.5, 0.05, 1.1, R.mavi, 0.02);
    q.ekle(new ConeGeometry(0.22, 0.55, 3).translate(0.1, 2.35, 0.05), R.hardal).ekle(new ConeGeometry(0.22, 0.55, 3).rotateZ(Math.PI).translate(-0.06, 2.02, 0.05), R.hardal);
  } },
];

export function testSahnesi(tuval: HTMLCanvasElement, kat: 1 | 2): Kol {
  const cizer = new WebGLRenderer({ canvas: tuval, antialias: true, alpha: true, powerPreference: "high-performance" });
  cizer.shadowMap.enabled = true;
  cizer.shadowMap.type = PCFShadowMap;
  const ana = new Scene(), sahne = grup(ana), T = takim(23), { Kova, ampul, cam } = T, r = zar(9), YERLER = kat === 1 ? TEMEL : BUYUME;
  const kamera = new OrthographicCamera(-1, 1, 1, -1, 1, 80), YON = new Vector3(1, 0.84, 1).normalize();
  const ayri = (f: (q: K) => void, ust: Group = sahne) => {
    const g = grup(ust), q = new Kova();
    f(q);
    q.bitir(g);
    return g;
  };
  cam.color.set("#F3C987"); cam.emissive.set("#C98A3C"); cam.emissiveIntensity = 0.5;

  /* ---- sokak ve dükkân ---- */
  ayri((k) => {
    k.kutu(0, -0.6, 0.5, 11.4, 0.6, 9.4, R.buz, 0.3).kutu(0, -1.1, 0.5, 11, 0.6, 9, R.gok, 0.3).kutu(0, -1.5, 0.5, 10.2, 0.5, 8.2, R.mavi, 0.25);
    k.kutu(0, -0.03, 0.5, 10.9, 0.05, 8.9, R.parke, 0.02).kutu(0, 0, 4, 10.9, 0.04, 1.6, R.yol, 0.02);
    for (let i = 0; i < 7; i++) k.kutu(-4.6 + i * 1.53, 0.03, 4, 0.7, 0.03, 0.1, R.krem, 0);
    for (let i = 0; i < 26; i++) k.kutu(-5 + Math.round(r() * 19) * 0.52, -0.01, 0.9 + Math.round(r() * 7) * 0.27, 0.46, 0.035, 0.22, i % 2 ? R.parkeKoyu : "#F0E4D2", 0);
    // dükkân
    const W = 6.1, D = 2.9, Z = ON - D / 2, H = 2.45;
    const katCiz = (y: number, renk: string, ust: string) => {
      k.kutu(DX, y, Z, W, H, D, renk, 0.1).kutu(DX, y + H - 0.02, Z, W + 0.3, 0.26, D + 0.3, ust, 0.07);
      k.kutu(DX + W / 2, y + 0.75, Z + 0.2, 0.06, 1, 1.3, "#fff", 0, "cam");
    };
    katCiz(0, R.krem, R.mavi);
    if (kat === 2) {
      katCiz(H + 0.2, "#F3E3CB", R.tugla);
      for (const x of [-2, -0.7, 0.7, 2]) k.kutu(DX + x, H + 0.85, ON + 0.01, 0.85, 1.05, 0.08, "#fff", 0, "cam").kutu(DX + x, H + 0.85, ON + 0.06, 0.05, 1.05, 0.04, R.lacivert, 0);
      k.kutu(DX - 2.05, 0.5, ON + 0.01, 1.5, 1.2, 0.08, "#fff", 0, "cam");
    }
    k.kutu(DX, 0, ON + 0.01, 1.3, 1.8, 0.1, R.lacivert, 0.04).kutu(DX + 2.05, 0.5, ON + 0.01, 1.5, 1.2, 0.08, "#fff", 0, "cam").kutu(DX + 2.05, 0.5, ON + 0.06, 0.06, 1.2, 0.05, R.lacivert, 0);
    for (let i = 0; i < 12; i++) k.ekle(new CylinderGeometry(0.1, 0.1, 0.55, 6).rotateX(1.15).scale(2.5, 1, 1).translate(DX - 2.85 + i * 0.518, 2.12, ON + 0.26), i % 2 ? R.krem : R.tugla);
    k.saksi(DX + 3.3, 0, 0.1, 0.95).saksi(-4.9, 0, 1, 1).agac(-4.75, 0, -2.9, 0.95).agac(4.6, 0, -2.9, 0.85);
  });

  /* ---- beş yer ---- */
  const gri = new MeshLambertMaterial({ color: "#AEB4BC" }), iz = new MeshLambertMaterial({ color: "#C4674A", transparent: true, opacity: 0.24, depthWrite: false });
  const sisM = new MeshLambertMaterial({ color: "#FFFFFF", emissive: "#9FB6CC", emissiveIntensity: 0.35 });
  const balonCiz = (metin: string, renk: string, yaziRengi = "#FFFFFF") => {
    const g = grup(sahne), d = new Mesh(new CylinderGeometry(0.42, 0.42, 0.12, 30).rotateX(Math.PI / 2), new MeshLambertMaterial({ color: renk, emissive: renk, emissiveIntensity: 0.35 }));
    g.add(d, new Mesh(new ConeGeometry(0.15, 0.28, 16).rotateZ(Math.PI).translate(0, -0.48, 0), d.material));
    const y = yazi(metin, 0.5, yaziRengi);
    y.position.z = 0.075;
    g.add(y);
    // işaret bulutun ya da maskotun arkasında kalmasın
    g.children.forEach((m, i) => { m.renderOrder = 10 + i; m.material.depthTest = false; m.material.transparent = true; });
    return g;
  };
  const yerler = YERLER.map((y, i) => {
    const g = ayri(y.ciz), sis = grup(sahne);
    g.position.set(...y.g);
    const [sx, sy, sz, b] = y.sis;
    sis.position.set(y.g[0] + sx, y.g[1] + sy, y.g[2] + sz);
    for (const [u, v, w, q] of [[0, 0, 0, 0.9], [-0.7, -0.2, 0.15, 0.62], [0.7, -0.15, 0.1, 0.66], [0.25, 0.5, 0, 0.6], [-0.35, 0.42, 0.1, 0.56], [0.1, -0.35, 0.5, 0.6]]) {
      const o = new Mesh(new SphereGeometry(q * b, 20, 14).translate(u * b, v * b, w * b), sisM);
      o.castShadow = true;
      sis.add(o);
    }
    const asil = g.children.map((m) => [m, m.material] as const);
    const tik = grup(sahne);
    parca(new CylinderGeometry(0.34, 0.34, 0.12, 28).rotateX(Math.PI / 2), R.mavi, tik);
    parca(new CapsuleGeometry(0.045, 0.14, 3, 8).rotateZ(0.8).translate(-0.1, -0.05, 0.08), "#FFFFFF", tik);
    parca(new CapsuleGeometry(0.045, 0.28, 3, 8).rotateZ(-0.7).translate(0.06, 0.01, 0.08), "#FFFFFF", tik);
    const balon = { bos: balonCiz(String(i + 1), R.lacivert), bilmiyorum: balonCiz("?", R.hardal, R.lacivert), hayir: balonCiz("!", R.tugla), tamam: tik };
    return { y, g, sis, asil, balon, hal: "bos", t: 9 };
  });
  const halVer = (o: (typeof yerler)[number], hal: string) => {
    o.hal = hal;
    for (const [m, as] of o.asil) { m.material = hal === "bilmiyorum" ? gri : hal === "hayir" ? iz : as; m.castShadow = hal !== "hayir"; }
  };

  /* ---- müşteriler ---- */
  const KISI = ["#E07A5F", "#3D8BD9", "#F2B84B", "#5FAE8B", "#9B7BC8", "#E58FB0"];
  const kisiler = KISI.map((renk, i) => {
    const g = grup(sahne);
    parca(new CapsuleGeometry(0.2, 0.34, 4, 14).translate(0, 0.42, 0), renk, g);
    parca(new SphereGeometry(0.21, 18, 14).translate(0, 1, 0), ["#F3CBA5", "#C98F62", "#8D5B3C"][i % 3], g);
    parca(new SphereGeometry(0.22, 18, 10, 0, Math.PI * 2, 0, 1.5).translate(0, 1.03, -0.02), [R.lacivert, "#6B4630", "#D9A65A"][(i * 2) % 3], g);
    const soru = balonCiz("?", "#FFFFFF", R.tugla), kalp = grup(sahne);
    soru.scale.setScalar(0.62);
    parca(new SphereGeometry(0.17, 16, 12), R.hardal, kalp);
    return { g, soru, kalp, faz: i / KISI.length, tur: 0 };
  });
  const YOL = { bas: [5.3, 3.05], kose: [3.1, 2.75], on: [DX + 0.3, 1.5], kapi: [DX, ON + 0.2], son: [-5.3, 3.05] };
  const git = (o: Group, a: number[], b: number[], f: number) => {
    o.position.x = a[0] + (b[0] - a[0]) * f; o.position.z = a[1] + (b[1] - a[1]) * f;
    o.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]);
  };

  /* ---- konfeti ---- */
  const konfeti = Array.from({ length: 60 }, (_, i) => {
    const o = new Mesh(i % 2 ? new SphereGeometry(0.08, 8, 6) : new ConeGeometry(0.1, 0.16, 4), new MeshBasicMaterial({ color: [R.gok, R.hardal, R.tugla, R.mavi, "#FFFFFF"][i % 5] }));
    o.visible = false;
    sahne.add(o);
    return { o, a: r() * 6.28, v: 2 + r() * 3.2, h: 6 + r() * 5, d: r() * 0.5 };
  });

  const maskot = maskotKur(sahne), { nokta } = maskot;
  const gunes = new DirectionalLight("#FFF1D8", 2.3);
  gunes.position.set(7, 15, 10);
  gunes.castShadow = true;
  gunes.shadow.mapSize.set(1024, 1024);
  Object.assign(gunes.shadow.camera, { left: -10, right: 10, top: 11, bottom: -9, near: 1, far: 44 });
  gunes.shadow.bias = -0.001;
  gunes.shadow.normalBias = 0.04;
  ana.add(new HemisphereLight("#FFFFFF", "#E8C9A4", 2.1), gunes);

  /* ---- durum ---- */
  const ORTA = kat === 2 ? [0.2, 2, 0.5] : [0.2, 1.05, 0.5];
  let soru = 0, cevapli = false, kutla = 9, herSey = false, kare = 0, acik = false, son = 0, sapma = 0, hedefSapma = 0, zoom = 1;
  let nx = YERLER[0].bak[0], nz = YERLER[0].bak[1], faz = 0, hiz = 0, yon = Math.PI / 4, en = 0, boy = 0;
  const odak = new Vector3(...ORTA), hedef = new Vector3();
  const sekme = (t: number) => (t > 0.7 ? 1 : 1 + Math.sin(t * 14) * 0.22 * (1 - t / 0.7));
  const ciz = (ms: number) => {
    const w = tuval.clientWidth, h = tuval.clientHeight;
    if (!w || !h) return;
    if (w !== en || h !== boy) { en = w; boy = h; cizer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); cizer.setSize(w, h, false); }
    const dt = Math.min(0.1, (ms - son) / 1000), t = ms / 1000;
    son = ms;
    kutla += dt;
    yerler.forEach((o, i) => {
      o.t += dt;
      const [x, y, z] = o.y.g, bos = o.hal === "bos", dagil = bos ? 0 : yumusak(o.t, 0, 0.55);
      // sis: bakılan yerde titrer, cevapla büyüyüp dağılır
      const nefes = 1 + Math.sin(t * (i === soru ? 5 : 1.6) + i) * (i === soru ? 0.045 : 0.025);
      o.sis.visible = dagil < 1;
      o.sis.scale.setScalar(Math.max(0.01, (bos ? nefes : 1 + Math.min(dagil, 0.35)) * (1 - yumusak(dagil, 0.3, 1))));
      o.g.visible = !bos;
      o.g.scale.setScalar(Math.max(0.01, yumusak(o.t, 0.1, 0.35)) * sekme(Math.max(0, o.t - 0.3)));
      const goster = bos ? "bos" : o.hal;
      for (const [ad, b] of Object.entries(o.balon)) {
        b.visible = ad === goster;
        if (!b.visible) continue;
        const secili = i === soru && ad !== "tamam";
        b.position.set(x, y + o.y.balon + (secili ? Math.abs(Math.sin(t * 3.4)) * 0.28 : 0), z + (o.y.sis[2] ?? 0));
        b.scale.setScalar((secili ? 1.25 : 1) * (bos ? 1 : Math.max(0.01, yumusak(o.t, 0.4, 0.7))));
        b.quaternion.copy(kamera.quaternion);
      }
    });

    // müşteriler: 11 saniyelik tur, her turda sıradaki yere takılır
    kisiler.forEach((o) => {
      const top = t / 11 + o.faz, tur = Math.floor(top), f = top - tur, takilan = (tur + Math.round(o.faz * 6)) % 5, y = yerler[takilan];
      const kayip = y.hal === "bilmiyorum" || y.hal === "hayir", sokakta = kayip && ((kat === 1 && takilan === 4) || (kat === 2 && takilan === 2));
      o.soru.visible = o.kalp.visible = false;
      o.g.visible = true;
      let yuruyor = true;
      if (f < 0.16) git(o.g, YOL.bas, YOL.kose, f / 0.16);
      else if (sokakta) { git(o.g, YOL.kose, YOL.son, kirp((f - 0.16) / 0.6)); o.soru.visible = f < 0.6; o.g.visible = f < 0.76; }
      else if (f < 0.42) git(o.g, YOL.kose, YOL.on, (f - 0.16) / 0.26);
      else if (kayip) {
        if (f < 0.56) { git(o.g, YOL.on, YOL.kapi, 0.02); o.g.rotation.y = Math.PI + Math.sin(t * 5) * 0.5; o.soru.visible = true; yuruyor = false; }
        else { git(o.g, YOL.on, YOL.son, kirp((f - 0.56) / 0.36)); o.soru.visible = f < 0.72; o.g.visible = f < 0.92; }
      } else {
        git(o.g, YOL.on, YOL.kapi, kirp((f - 0.42) / 0.12));
        o.g.visible = f < 0.54;
        const k = (f - 0.54) / 0.12;
        if (k > 0 && k < 1 && y.hal !== "bos") { o.kalp.visible = true; o.kalp.position.set(DX + 0.2, 2.2 + k * 1.6, ON + 0.9); o.kalp.scale.setScalar(Math.sin(k * Math.PI)); }
      }
      o.g.position.y = yuruyor ? Math.abs(Math.sin(t * 8 + o.faz * 9)) * 0.09 : 0;
      // kenarda belirip kaybolur
      o.g.scale.setScalar(Math.max(0.01, yumusak(f, 0, 0.03)));
      o.soru.position.set(o.g.position.x, 1.75, o.g.position.z);
      o.soru.quaternion.copy(kamera.quaternion);
    });
    konfeti.forEach((k) => {
      const s = kutla - 0.5 - k.d;
      k.o.visible = s > 0 && s < 2.6;
      if (!k.o.visible) return;
      k.o.position.set(DX + Math.cos(k.a) * k.v * s, Math.max(0.1, 3 + k.h * s - 5 * s * s), ON + Math.sin(k.a) * k.v * s);
      k.o.rotation.set(s * 5, s * 7, 0);
    });

    // maskot
    const yer = soru >= 0 ? YERLER[soru] : null, [hx, hz] = yer ? yer.bak : [DX + 1.9, 2.2];
    const mx = hx - nx, mz = hz - nz, uz = Math.hypot(mx, mz), adim = Math.min(uz, dt * 4.6);
    if (uz > 0.02) { nx += (mx / uz) * adim; nz += (mz / uz) * adim; }
    const yurur = uz > 0.08;
    hiz += ((yurur ? 1 : 0) - hiz) * (1 - Math.exp(-dt * 12));
    faz += adim * 3.1;
    const eksik = yer && ["bilmiyorum", "hayir"].includes(yerler[soru].hal), sevin = herSey && !yurur;
    // bakarken yere, cevaptan sonra ziyaretçiye döner
    const hy = yurur ? Math.atan2(mx, mz) : yer && !cevapli ? Math.atan2(yer.g[0] - nx, yer.g[2] - nz) * 0.45 + (Math.PI / 4) * 0.55 : Math.PI / 4;
    yon += Math.atan2(Math.sin(hy - yon), Math.cos(hy - yon)) * (1 - Math.exp(-dt * 9));
    nokta.position.set(nx, sevin ? Math.abs(Math.sin(t * 5)) * 0.45 : 0, nz);
    nokta.rotation.y = yon;
    maskot.mercek(!!yer && !cevapli);
    maskot.ifade(yurur ? "" : sevin || (yer && cevapli && !eksik) ? "mutlu" : eksik ? "saskin" : yer ? "merak" : "");
    maskot.poz(faz, hiz, sevin || (yer && cevapli && !eksik) ? 1 : 0, t);

    // kamera: bakılan yere yaklaşır, uzaktan bakınca bütün dükkân
    sapma += (hedefSapma - sapma) * (1 - Math.exp(-dt * 5));
    hedef.set(...ORTA);
    if (yer) hedef.lerp(new Vector3((yer.g[0] + nx) / 2, yer.g[1] * 1.15 + 1, (yer.g[2] + nz) / 2), 0.42);
    const y1 = 1 - Math.exp(-dt * 2.6);
    odak.lerp(hedef, y1);
    zoom += ((yer ? 0.8 : 1) - zoom) * y1;
    const oran = w / h, yarim = Math.max(kat === 2 ? 6.2 : 5.4, 7.6 / oran) * zoom;
    kamera.left = -yarim * oran; kamera.right = yarim * oran; kamera.top = yarim; kamera.bottom = -yarim;
    kamera.position.copy(YON).applyAxisAngle(new Vector3(0, 1, 0), sapma).multiplyScalar(35).add(odak);
    kamera.lookAt(odak);
    kamera.updateProjectionMatrix();
    cizer.render(ana, kamera);
  };
  const dongu = (ms: number) => { kare = acik ? requestAnimationFrame(dongu) : 0; ciz(ms); };
  const v = new Vector3();
  return {
    durum(c, s, kapanan, hemen = false) {
      soru = s;
      cevapli = s >= 0 && !!c[s];
      yerler.forEach((o, i) => {
        const hal = !c[i] ? "bos" : c[i] === "evet" || kapanan[i] ? "tamam" : c[i]!;
        if (hal === o.hal) return;
        // sisten sonra değişen cevapta sis geri gelmez
        o.t = hemen ? 9 : o.hal === "bos" || hal === "bos" ? 0 : 0.56;
        halVer(o, hal);
      });
      const tam = yerler.every((o) => o.hal === "tamam");
      if (tam && !herSey) kutla = hemen ? 9 : 0;
      herSey = tam;
      if (hemen) { const [x, z] = s >= 0 ? YERLER[s].bak : [DX + 1.9, 2.2]; nx = x; nz = z; }
    },
    tikla(x, y) {
      const k = tuval.getBoundingClientRect();
      let en = -1, yakin = Math.max(44, k.width * 0.1);
      yerler.forEach((o, i) => {
        for (const h of [o.y.sis[1], o.y.balon]) {
          v.set(o.y.g[0], o.y.g[1] + h, o.y.g[2]).project(kamera);
          const d = Math.hypot(k.left + ((v.x + 1) / 2) * k.width - x, k.top + ((1 - v.y) / 2) * k.height - y);
          if (d < yakin) { yakin = d; en = i; }
        }
      });
      return en;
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
      maskot.birak();
      ana.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
      cizer.dispose();
      ampul.dispose();
    },
  };
}
