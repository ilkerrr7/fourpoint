/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck: three sitenin bağımlılığı değil, yalnızca bu dosya paketlenirken kurulur.
// Değişince, bu klasörde: sh paketle.sh
/**
 * Bomonti adası: ana sayfadaki ofis bölümünün izometrik oyunu.
 *
 * Kaydırma çubuğu (0..1) tek karakteri sokaktan ofise yürütür, kamera onu
 * izler, gün akşama döner. Her şey burada elle kurulur; dışarıdan model inmez.
 * Yerleşim tarihi bira fabrikasından gelir: kapılı idare binası, arpa silosu
 * ve malt kulesi, kemerli mayalama binası, kiremitli tuğla bina, çelik cam
 * bina. Ölçüler oyuncak ölçeğidir. Mekânların tabelaları bilerek konmadı.
 *
 * Eksenler: +x ekranda sağ aşağı, +z sol aşağı. Kameraya +x ve +z yüzleri görünür.
 */
import {
  BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CapsuleGeometry, CatmullRomCurve3, Color, ConeGeometry,
  CylinderGeometry, DirectionalLight, ExtrudeGeometry, HemisphereLight, 
  Mesh, MeshBasicMaterial, MeshLambertMaterial, OrthographicCamera, PCFShadowMap, PlaneGeometry, PointLight, Points, PointsMaterial, Scene,
  Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector3, WebGLRenderer, AdditiveBlending,
} from "three";
import { R, YAYLAR, grup, kirp, noktaKur, parca, takim, yay, yumusak, zar } from "./kil";

type Durum = { nokta: number; aksam: number; oyun: boolean };
type Ada = {
  ilerle: (p: number) => void;
  /** Serbest gezinti: sayfa kaydırması yerine yön tuşu ya da parmak yürütür. */
  oyna: (acik: boolean) => void;
  /** Ekrandaki yön, -1..1: x sağ, y yukarı */
  yonver: (x: number, y: number) => void;
  /** Sahnenin dönüşü, radyan (en çok yarım) */
  cevir: (a: number) => void;
  zipla: () => void;
  /** Resim çekerken: yazıya yer açmadan, tam ortadan */
  ortala: () => void;
  /** Denemede karakterin yeri */
  yer: () => [number, number, boolean];
  oynat: (acik: boolean) => void; kapat: () => void };

export function adaSahnesi(tuval: HTMLCanvasElement, hareketsiz: boolean, bildir: (d: Durum) => void): Ada {
  const cizer = new WebGLRenderer({ canvas: tuval, antialias: true, alpha: true, powerPreference: "high-performance" });
  cizer.shadowMap.enabled = true;
  cizer.shadowMap.type = PCFShadowMap;
  cizer.shadowMap.autoUpdate = false;
  const sahne = new Scene();
  const kamera = new OrthographicCamera(-1, 1, 1, -1, 1, 220);
  const r = zar(77);

  const { Kova, kil, cam, ampul } = takim();
  /* ---- ada zemini ---- */
  const yuvarlak = (x0: number, z0: number, x1: number, z1: number, q: number) => {
    const s = new Shape();
    s.moveTo(x0 + q, -z0); s.lineTo(x1 - q, -z0); s.absarc(x1 - q, -z0 - q, q, Math.PI / 2, 0, true);
    s.lineTo(x1, -z1 + q); s.absarc(x1 - q, -z1 + q, q, 0, -Math.PI / 2, true);
    s.lineTo(x0 + q, -z1); s.absarc(x0 + q, -z1 + q, q, -Math.PI / 2, -Math.PI, true);
    s.lineTo(x0, -z0 - q); s.absarc(x0 + q, -z0 - q, q, Math.PI, Math.PI / 2, true);
    return s;
  };
  const tabla = (x0: number, z0: number, x1: number, z1: number, q: number, ust: number, kalin: number) =>
    new ExtrudeGeometry(yuvarlak(x0, z0, x1, z1, q), { depth: kalin - 0.24, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 2, curveSegments: 14 })
      .rotateX(-Math.PI / 2).translate(0, ust - kalin + 0.12, 0);
  const z = new Kova();
  z.ekle(tabla(-17, -16, 17, 17, 4.5, 0, 0.7), R.kaldirim, "kil", 0);
  z.ekle(tabla(-16.6, -15.6, 16.6, 16.6, 4.3, -0.7, 1.1), R.hardal, "kil", 0.05);
  z.ekle(tabla(-15.6, -14.6, 15.6, 15.6, 4, -1.8, 1), R.tugla, "kil", 0.05);
  z.ekle(tabla(-13.8, -12.8, 13.8, 13.8, 3.6, -2.8, 0.9), R.gece, "kil", 0.05);
  // avlu parkesi
  z.ekle(tabla(-15.6, -14.6, 15.8, 8.1, 1.6, 0.1, 0.3), R.parke, "kil", 0);
  for (let i = 0; i < 330; i++) {
    const x = -14 + r() * 29, v = -7 + r() * 14.6;
    z.ekle(new BoxGeometry(0.55, 0.04, 0.24).rotateY(r() > 0.5 ? 0 : Math.PI / 2).translate(Math.round(x * 2) / 2, 0.105, Math.round(v * 2) / 2), i % 3 ? R.parkeKoyu : "#F0E4D2", "kil", 0);
  }
  // avlunun ortasında marka yayları: zemine döşenmiş üç yay, bir nokta
  {
    // izometrik bakışta basık durmasın diye kameraya doğru uzatılır
    const o = 0.031, yere = (g: BufferGeometry) => g.scale(o, o * 1.6, 1).rotateX(-Math.PI / 2).rotateY(Math.PI / 4).translate(1.4, 0.1, 0.9);
    for (const [a, b, k] of YAYLAR) {
      z.ekle(yere(yay(a, b, 66, 15, 0.05)), k, "kil", 0);
      for (const q of [a, b]) z.ekle(yere(new CylinderGeometry(15, 15, 0.05, 20).rotateX(Math.PI / 2).translate(66 * Math.cos(q), 66 * Math.sin(q), 0.025)), k, "kil", 0);
    }
    z.ekle(yere(new CylinderGeometry(25.5, 25.5, 0.06, 32).rotateX(Math.PI / 2).translate(52.3, 52.3, 0.03)), R.gok, "kil", 0);
  }
  // sokak
  z.ekle(tabla(-16.7, 13.1, 16.7, 16.6, 1.6, 0.04, 0.2), R.yol, "kil", 0);
  for (let x = -13.5; x < 14; x += 2.4) z.kutu(x, 0.03, 15, 1.1, 0.04, 0.16, R.krem, 0);
  for (let i = 0; i < 6; i++) z.kutu(-1.25 + i * 0.7, 0.03, 14.8, 0.36, 0.045, 3, R.krem, 0);
  for (const x of [-12, -10, -8, -6, 7, 9, 11]) z.silindir(x, 0, 12.8, 0.1, 0.13, 0.6, R.lacivert, 10).top(x, 0.66, 12.8, 0.13, R.gok, "kil", 1);
  // çevre yeşili
  for (const [x, v, b] of [[-14.6, 10.6, 1.25], [-12.3, 9.6, 0.9], [14.7, 10.4, 1.2], [14.9, 4.4, 1.05], [12.6, 9.4, 0.85], [9, 3.2, 1.1]]) z.agac(x, 0.05, v, b);
  for (const [x, v] of [[-13.4, 11.4], [13.8, 11.5], [15.4, 8.6]]) z.top(x, 0.3, v, 0.55, R.yaprakKoyu).top(x + 0.5, 0.25, v + 0.2, 0.4, R.yaprakAcik);
  z.silindir(9, 0.08, 3.2, 1.05, 1.05, 0.34, R.krem, 28).silindir(9, 0.3, 3.2, 0.9, 0.9, 0.16, R.govde, 28);
  // alçak bahçe duvarı
  for (const [x0, x1] of [[-15, -10.2], [5.6, 15]]) {
    z.kutu((x0 + x1) / 2, 0, 8.6, x1 - x0, 0.85, 0.5, R.tugla, 0.08).kutu((x0 + x1) / 2, 0.82, 8.6, x1 - x0 + 0.16, 0.16, 0.66, R.krem, 0.06);
    z.serp("z", x0 + 0.5, x1 - 0.5, 0.2, 0.7, 8.86, 10, [R.tuglaKoyu, R.kiremit]);
  }
  // masalar
  for (const [x, v, s] of [[-4.6, 0.6, R.krem], [-5.3, -2.6, R.gok], [-2.4, -2.9, ""], [6.6, -2.4, R.krem], [9.4, 0.2, R.mavi], [12.4, 4.2, R.krem], [10.3, 6.2, ""], [-1.2, -3.9, ""]] as [number, number, string][]) z.masa(x, 0.1, v, s);
  // park etmiş scooter
  {
    const x = 9.6, v = 13.7;
    for (const d of [-0.62, 0.62]) z.ekle(new TorusGeometry(0.24, 0.1, 8, 18).translate(x + d, 0.36, v), R.lacivert);
    z.kutu(x - 0.38, 0.42, v, 0.85, 0.42, 0.42, R.gok, 0.18).kutu(x + 0.1, 0.34, v, 0.7, 0.12, 0.4, R.gok, 0.05).kutu(x - 0.35, 0.84, v, 0.72, 0.14, 0.36, R.ahsapKoyu, 0.07);
    z.ekle(new CylinderGeometry(0.06, 0.06, 1, 8).rotateZ(0.25).translate(x + 0.55, 0.85, v), R.krem).kutu(x + 0.42, 1.28, v, 0.1, 0.08, 0.62, R.lacivert, 0.04).top(x + 0.58, 1.14, v, 0.13, "#fff", "ampul", 1);
  }
  z.bitir(sahne);

  /* ---- arpa silosu ve malt kulesi: hardal, mazgallı, adanın en yükseği ---- */
  const k1 = new Kova();
  k1.kutu(-12, 0, -10.2, 6, 12.2, 7.4, R.hardal, 0.16).kutu(-12, 0, -10.2, 6.3, 0.9, 7.7, R.tugla, 0.1);
  for (const y of [3.9, 7.4, 10.6]) k1.kutu(-12, y, -10.2, 6.24, 0.24, 7.64, R.tugla, 0.06);
  k1.kutu(-12, 12.1, -10.2, 6.6, 0.45, 8, R.tugla, 0.1);
  for (let i = 0; i < 5; i++) k1.kutu(-14.7 + i * 1.35, 12.5, -6.45, 0.75, 0.75, 0.5, R.hardalKoyu, 0.08);
  for (let i = 0; i < 6; i++) k1.kutu(-8.95, 12.5, -13.7 + i * 1.3, 0.5, 0.75, 0.75, R.hardalKoyu, 0.08);
  k1.kutu(-13, 12.5, -11.4, 2.9, 2.5, 3.2, R.hardal, 0.12).besik(-13, 15, -11.4, 2.9, 1.1, 3.2, "z", R.cinko, R.cinkoAcik, R.hardalKoyu);
  k1.kemer("z", -13, 13, -9.79, 0.8, 1.5, R.tugla);
  for (const y of [7.95]) for (const x of [-13.8, -12, -10.2]) k1.kemer("z", x, y, -6.5, 0.8, 2, R.tugla);
  for (const y of [1.3, 4.5, 7.95]) for (const v of [-12.3, -10.2, -8.1]) k1.kemer("x", v, y, -9, 0.85, 2, R.tugla);
  k1.serp("z", -14.6, -9.4, 7.8, 12, -6.5, 12, [R.hardalKoyu, "#EFC36C"]).serp("x", -13.4, -7, 1, 12, -9, 20, [R.hardalKoyu, "#EFC36C"]);
  k1.bitir(sahne);

  /* ---- mayalama binası: gri taş, büyük kemerler, metal beşik çatı, önünde teras ---- */
  const k2 = new Kova();
  k2.kutu(1, 0, -11.4, 15.4, 6, 5.6, R.tas, 0.14).kutu(1, 0, -11.4, 15.7, 0.8, 5.9, R.tasKoyu, 0.08).kutu(1, 5.75, -11.4, 15.7, 0.32, 5.9, R.tugla, 0.08);
  k2.besik(1, 6, -11.4, 15.4, 2.5, 5.6, "x", R.cinko, R.cinkoAcik, R.tasKoyu);
  for (const x of [-4.6, -1, 2.6, 6.2]) k2.kemer("z", x, 1.25, -8.6, 2, 2.5, R.tugla, 3).kemer("z", x, 4.35, -8.6, 0.95, 1.05, R.tugla);
  for (const v of [-12.8, -10.2]) k2.kemer("x", v, 1.3, 8.7, 1.3, 2.4, R.tugla);
  k2.ekle(k2.yuz(new CylinderGeometry(0.55, 0.55, 0.2, 24).rotateX(Math.PI / 2), "x", -11.4, 6.95, 8.72), R.tugla).ekle(k2.yuz(new CylinderGeometry(0.4, 0.4, 0.24, 24).rotateX(Math.PI / 2), "x", -11.4, 6.95, 8.74), "#fff", "cam");
  k2.serp("z", -6.2, 8.2, 1, 5.6, -8.6, 26, [R.tasKoyu, "#BEC1C7"]).serp("x", -13.8, -8.9, 1, 5.5, 8.7, 10, [R.tasKoyu, "#BEC1C7"]);
  k2.kutu(1, 0, -7.1, 14.6, 0.85, 3, R.ahsap, 0.08);
  for (let x = -6; x < 8.4; x += 0.6) k2.kutu(x, 0.84, -7.1, 0.06, 0.03, 2.9, R.ahsapKoyu, 0);
  k2.korkuluk([-6.1, 0.85, -5.7], [-0.4, 0.85, -5.7]).korkuluk([2.4, 0.85, -5.7], [8.1, 0.85, -5.7]);
  for (let i = 0; i < 3; i++) k2.kutu(1, 0.1, -5.35 + i * 0.35, 2.6, 0.64 - i * 0.2, 0.36, R.ahsapKoyu, 0.04);
  for (const [x, s] of [[-4.6, R.krem], [-2, ""], [4, ""], [6.6, R.hardal]] as [number, string][]) k2.masa(x, 0.85, -7, s);
  k2.kutu(1, 0.95, -5.62, 14, 0.07, 0.07, "#fff", 0, "ampul").saksi(-0.6, 0.85, -6).saksi(2.6, 0.85, -6);
  k2.bitir(sahne);

  /* ---- kazan binası: tek katlı tuğla, kiremit çatı ---- */
  const k3 = new Kova();
  k3.kutu(13, 0, -7.6, 5, 3.7, 11, R.tugla, 0.14).kutu(13, 0, -7.6, 5.3, 0.6, 11.3, R.tuglaKoyu, 0.08).kutu(13, 3.5, -7.6, 5.4, 0.3, 11.4, R.krem, 0.08);
  k3.besik(13, 3.75, -7.6, 5, 1.7, 11, "z", R.kiremit, R.tugla, R.tugla);
  for (const v of [-11.4, -8.9, -6.4, -3.9]) k3.kemer("x", v, 0.95, 15.5, 1.25, 2.1, R.krem, 2);
  k3.kemer("z", 13, 0.1, -2.1, 1.7, 2.7, R.krem, 2).kemer("z", 11.3, 1.1, -2.1, 0.7, 1.5, R.krem).kemer("z", 14.7, 1.1, -2.1, 0.7, 1.5, R.krem);
  k3.serp("x", -12.6, -2.6, 0.7, 3.3, 15.5, 30, [R.tuglaKoyu, R.kiremit]).serp("z", 10.8, 15.2, 0.7, 3.3, -2.1, 12, [R.tuglaKoyu, R.kiremit]);
  k3.silindir(13, 5.2, -9.5, 0.55, 0.55, 0.9, R.cinko, 18).silindir(13, 6.05, -9.5, 0.1, 0.75, 0.45, R.cinkoAcik, 18).saksi(11, 0.1, -1.3, 1.2).saksi(15, 0.1, -1.3, 1.2);
  k3.bitir(sahne);

  /* ---- idare binası: iki parçalı fabrika kapısı, üst kat kapının üstünden geçer ---- */
  const kapi = grup(sahne), kapiUst = grup(kapi);
  const k4 = new Kova(), k5 = new Kova();
  for (const [x, w] of [[-2.9, 2.6], [3.6, 2.6]]) {
    k4.kutu(x, 0, 10.2, w, 3.1, 3.6, R.hardal, 0.12).kutu(x, 0, 10.2, w + 0.24, 0.6, 3.84, R.tugla, 0.08);
    k4.kemer("z", x, 0.95, 12, 1.05, 1.7, R.tugla).serp("z", x - 1, x + 1, 0.7, 2.9, 12, 5, [R.hardalKoyu, "#EFC36C"]);
  }
  k4.kemer("x", 10.2, 0.95, 4.9, 1.1, 1.7, R.tugla).serp("x", 8.8, 11.6, 0.7, 2.9, 4.9, 6, [R.hardalKoyu, "#EFC36C"]);
  k4.kutu(0.35, 0.02, 10.2, 3.9, 0.1, 3.6, R.parkeKoyu, 0);
  k4.bitir(kapi);
  {
    // kapı kemeri
    const s = new Shape();
    s.moveTo(-2, 0); s.lineTo(-2, 1.5); s.lineTo(2, 1.5); s.lineTo(2, 0); s.lineTo(1.75, 0); s.absarc(0, 0, 1.75, 0, Math.PI, false); s.lineTo(-2, 0);
    for (const v of [8.45, 11.62]) k5.ekle(new ExtrudeGeometry(s, { depth: 0.36, bevelEnabled: false, curveSegments: 16 }).scale(1, 0.72, 1).translate(0.35, 2, v), R.tugla);
    k5.kutu(0.35, 3.05, 10.2, 9.3, 0.3, 3.9, R.tugla, 0.08).kutu(0.35, 3.3, 10.2, 9.1, 2.5, 3.6, R.hardal, 0.12).kutu(0.35, 5.7, 10.2, 9.5, 0.3, 4, R.tugla, 0.08);
    k5.besik(0.35, 5.95, 10.2, 9.1, 1.25, 3.6, "x", R.kiremit, R.tugla, R.hardal);
    for (const x of [-3, -1.3, 0.35, 2, 3.7]) k5.kemer("z", x, 3.75, 12, 0.8, 1.55, R.tugla);
    for (const v of [9.4, 11]) k5.kemer("x", v, 3.75, 4.9, 0.8, 1.55, R.tugla);
    k5.serp("z", -4, 4.6, 3.6, 5.6, 12, 12, [R.hardalKoyu, "#EFC36C"]);
    k5.top(0.35, 2.75, 12.15, 0.17, "#fff", "ampul", 2);
  }
  k5.bitir(kapiUst);

  /* ---- çelik cam bina: altı dükkân, üst katı ofisimiz, damı teras ---- */
  const OX = -11.8, OZ = 0.5, KAT = 3.2;
  const k6 = new Kova();
  k6.kutu(OX, 0, OZ, 6.4, KAT - 0.2, 11, R.gece, 0.1).kutu(OX, KAT - 0.28, OZ, 6.7, 0.28, 11.3, R.krem, 0.08);
  for (let i = 0; i < 6; i++) {
    const v = -4.1 + i * 1.84;
    k6.kutu(-8.56, 0.35, v, 0.1, 2.2, 1.5, "#fff", 0, "cam").kutu(-8.5, 0.35, v, 0.08, 2.2, 0.06, R.lacivert, 0).kutu(-8.5, 1.7, v, 0.08, 0.06, 1.5, R.lacivert, 0);
  }
  for (let i = 0; i < 3; i++) k6.kutu(-13.8 + i * 2, 0.35, 6.04, 1.6, 2.2, 0.1, "#fff", 0, "cam").kutu(-13.8 + i * 2, 0.35, 6.1, 0.06, 2.2, 0.06, R.lacivert, 0);
  // merdiven ve sahanlık
  const BAS = 24;
  for (let i = 0; i < BAS; i++) k6.kutu(-7.75, 0.1 + (i * (KAT - 0.1)) / BAS, 7.6 - ((i + 0.5) * 6) / BAS, 1.3, (KAT - 0.1) / BAS, 0.34, i % 2 ? R.cinkoAcik : R.cinko, 0.03);
  for (const x of [-8.35, -7.13]) {
    const a = new Vector3(x, 0.02, 7.7), b = new Vector3(x, KAT - 0.12, 1.6);
    k6.ekle(new TubeGeometry(new CatmullRomCurve3([a, b]), 1, 0.1, 6), R.gece);
  }
  k6.korkuluk([-7.1, 0.15, 7.6], [-7.1, KAT, 1.6]);
  k6.kutu(-7.75, KAT - 0.2, 0.1, 1.35, 0.2, 3, R.cinko, 0.05).korkuluk([-7.1, KAT, 1.6], [-7.1, KAT, -1.4]).korkuluk([-7.1, KAT, -1.4], [-8.4, KAT, -1.4]);
  for (const v of [-1.1, 1.3]) k6.silindir(-7.2, 0.1, v, 0.07, 0.07, KAT - 0.3, R.gece, 8);
  k6.bitir(sahne);

  // ofisin içi
  const ic = new Kova(), Y = KAT;
  ic.kutu(OX, Y, OZ, 6.3, 0.06, 10.9, R.ahsap, 0);
  for (let i = 0; i < 14; i++) ic.kutu(OX - 2.9 + i * 0.45, Y + 0.05, OZ, 0.03, 0.02, 10.8, R.ahsapKoyu, 0);
  ic.kutu(-14.92, Y, OZ, 0.22, 3, 11, R.krem, 0.05).kutu(OX, Y, -4.92, 6.4, 3, 0.22, R.buz, 0.05);
  ic.kutu(-14.78, Y, OZ, 0.06, 0.2, 10.6, R.lacivert, 0);
  // duvardaki amblem: marka oranlarıyla
  {
    const o = 0.0125, koy = (g: BufferGeometry) => g.scale(o, o, 1).rotateY(Math.PI / 2).translate(-14.8, Y + 1.72, 1.2);
    for (const [a, b, k] of YAYLAR) {
      ic.ekle(koy(yay(a, b, 66, 15, 0.14)), k, "kil", 0);
      for (const q of [a, b]) ic.ekle(koy(new CylinderGeometry(15, 15, 0.14, 20).rotateX(Math.PI / 2).translate(66 * Math.cos(q), 66 * Math.sin(q), 0.07)), k, "kil", 0);
    }
    ic.ekle(koy(new CylinderGeometry(25.5, 25.5, 0.2, 28).rotateX(Math.PI / 2).translate(52.3, 52.3, 0.1)), R.gok, "kil", 0);
  }
  // iki çalışma masası, ekranlar
  for (const v of [-3.2, -0.9]) {
    ic.kutu(-13.9, Y + 0.72, v, 1.1, 0.09, 1.7, R.krem, 0.04);
    for (const d of [-0.75, 0.75]) ic.kutu(-13.9, Y, v + d, 0.9, 0.74, 0.08, R.ahsapKoyu, 0.03);
    ic.kutu(-14.1, Y + 0.95, v, 0.1, 0.72, 1.15, R.lacivert, 0.05).kutu(-14.1, Y + 0.8, v, 0.1, 0.2, 0.14, R.gece, 0);
    [0.18, 0.3, 0.46].forEach((h, i) => ic.kutu(-14.02, Y + 1.06, v + 0.3 - i * 0.3, 0.06, h, 0.18, [R.buz, R.gok, R.mavi][i], 0.03));
    ic.kutu(-13.65, Y + 0.8, v, 0.3, 0.04, 0.8, R.cizgi, 0.02);
    ic.silindir(-12.75, Y + 0.08, v, 0.08, 0.34, 0.42, R.gece, 10).kutu(-12.75, Y + 0.48, v, 0.62, 0.14, 0.62, R.mavi, 0.06).kutu(-12.45, Y + 0.6, v, 0.12, 0.7, 0.58, R.mavi, 0.06);
  }
  // toplantı masası: misafirin yeri
  ic.silindir(-11.9, Y + 0.05, 3.5, 1.75, 1.75, 0.03, R.buz, 36).silindir(-11.9, Y + 0.7, 3.5, 0.95, 0.95, 0.1, R.ahsap, 30).silindir(-11.9, Y, 3.5, 0.12, 0.45, 0.7, R.lacivert, 14);
  for (const a of [0.4, 2.1, 3.7, 5.2]) {
    const x = -11.9 + Math.cos(a) * 1.45, v = 3.5 + Math.sin(a) * 1.45;
    ic.silindir(x, Y, v, 0.3, 0.2, 0.48, a < 1 ? R.hardal : R.gok, 16);
  }
  for (const [x, v] of [[-12.2, 3.2], [-11.5, 3.8]]) ic.silindir(x, Y + 0.8, v, 0.1, 0.08, 0.16, "#fff", 12);
  ic.kutu(-11.9, Y + 0.8, 3.3, 0.5, 0.03, 0.36, R.lacivert, 0.01);
  // kahve tezgâhı ve raf
  ic.kutu(-10.4, Y, -4.35, 2.4, 0.95, 0.8, R.lacivert, 0.06).kutu(-10.4, Y + 0.93, -4.35, 2.5, 0.1, 0.9, R.ahsap, 0.04).kutu(-11, Y + 1.02, -4.4, 0.6, 0.6, 0.5, R.tas, 0.08).kutu(-11, Y + 1.1, -4.13, 0.3, 0.1, 0.1, R.tugla, 0);
  for (let i = 0; i < 3; i++) ic.silindir(-10.2 + i * 0.28, Y + 1.03, -4.3, 0.09, 0.07, 0.15, [R.gok, "#fff", R.hardal][i], 12);
  ic.kutu(-10.4, Y + 2, -4.72, 2.4, 0.08, 0.34, R.ahsap, 0.02);
  for (let i = 0; i < 9; i++) ic.kutu(-11.4 + i * 0.16, Y + 2.07, -4.72, 0.12, 0.34 + r() * 0.18, 0.24, [R.mavi, R.hardal, R.gok, R.tugla][i % 4], 0.02);
  ic.saksi(-14.2, Y, 4.9, 1.5).saksi(-9.3, Y, 5.2, 1.2).saksi(-9.4, Y + 2.05, -4.72, 0.5);
  ic.silindir(-11.9, Y + 2.1, 3.5, 0.08, 0.5, 0.34, R.hardal, 20).top(-11.9, Y + 2.08, 3.5, 0.2, "#fff", "ampul");
  ic.bitir(sahne);

  // açılan cephe (yere yatar) ve kalkan teras
  const cephe = grup(sahne), yanCephe = grup(sahne), dam = grup(sahne);
  const kc = new Kova(), ky = new Kova(), kd = new Kova();
  for (let i = 0; i < 6; i++) {
    const v = -4.1 + i * 1.84;
    if (i !== 2) kc.kutu(-8.62, 0.15, v, 0.08, 2.65, 1.6, "#fff", 0, "cam").kutu(-8.56, 1.9, v, 0.1, 0.06, 1.6, R.lacivert, 0).kutu(-8.56, 0.15, v, 0.1, 2.65, 0.06, R.lacivert, 0);
    kc.kutu(-8.6, 0, v - 0.92, 0.2, 3, 0.2, R.gece, 0.04);
  }
  kc.kutu(-8.6, 0, 6, 0.2, 3, 0.2, R.gece, 0.04).kutu(-8.6, 2.8, OZ, 0.24, 0.2, 11, R.gece, 0.04);
  for (let i = 0; i < 3; i++) ky.kutu(-13.8 + i * 2, 0.15, 5.9, 1.8, 2.65, 0.08, "#fff", 0, "cam").kutu(-13.8 + i * 2, 0.15, 5.96, 0.06, 2.65, 0.1, R.lacivert, 0).kutu(-14.8 + i * 2, 0, 5.92, 0.2, 3, 0.2, R.gece, 0.04);
  cephe.position.y = yanCephe.position.y = Y;
  kd.kutu(OX, 0, OZ, 6.8, 0.34, 11.4, R.gece, 0.1).kutu(OX, 0.32, OZ, 6.2, 0.06, 10.8, R.ahsap, 0);
  kd.korkuluk([-8.55, 0.34, -4.9], [-8.55, 0.34, 6]).korkuluk([-15, 0.34, 6], [-8.55, 0.34, 6]);
  kd.masa(-10.6, 0.36, -2.8, R.krem).masa(-10.8, 0.36, 0.8, R.hardal).masa(-12.6, 0.36, 3.9, R.krem).saksi(-9.3, 0.36, 5.2, 1.5).saksi(-14.2, 0.36, 5.1, 1.8).saksi(-9.3, 0.36, -1, 1.1);
  const damKil = kil.clone(), damY = Y + 3;
  kc.bitir(cephe); ky.bitir(yanCephe); kd.bitir(dam, damKil);

  /* ---- ampul dizileri ---- */
  const isikYer: number[] = [];
  const ka = new Kova();
  const dizi = (a: [number, number, number], b: [number, number, number], sark: number, n: number) => {
    const A = new Vector3(...a), B = new Vector3(...b), M = A.clone().lerp(B, 0.5);
    M.y -= sark * 2;
    const nokta = (t: number) => A.clone().multiplyScalar((1 - t) ** 2).addScaledVector(M, 2 * t * (1 - t)).addScaledVector(B, t * t);
    ka.ekle(new TubeGeometry(new CatmullRomCurve3([0, 0.2, 0.4, 0.6, 0.8, 1].map(nokta)), 24, 0.025, 4), R.gece);
    for (let i = 1; i < n; i++) {
      const q = nokta(i / n);
      ka.top(q.x, q.y - 0.14, q.z, 0.15, "#fff", "ampul", 1);
      isikYer.push(q.x, q.y - 0.14, q.z);
    }
  };
  for (const [x, v] of [[6.8, 7.2], [12.4, 1]]) ka.silindir(x, 0, v, 0.07, 0.1, 5, R.gece, 8);
  dizi([-9, 7.3, -6.9], [6.8, 4.9, 7.2], 0.9, 13);
  dizi([-4, 5.6, -8.5], [6.8, 4.9, 7.2], 0.8, 13);
  dizi([7.8, 5.6, -8.5], [6.8, 4.9, 7.2], 0.8, 12);
  dizi([12.4, 4.9, 1], [6.8, 4.9, 7.2], 0.5, 8);
  ka.bitir(sahne);
  const isilti = (() => {
    const t = document.createElement("canvas");
    t.width = t.height = 64;
    const c = t.getContext("2d")!, g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,205,120,.9)"); g.addColorStop(0.35, "rgba(255,180,80,.28)"); g.addColorStop(1, "rgba(255,170,70,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
    return new CanvasTexture(t);
  })();
  const pg = new BufferGeometry();
  pg.setAttribute("position", new BufferAttribute(new Float32Array(isikYer), 3));
  const pm = new PointsMaterial({ map: isilti, transparent: true, depthWrite: false, blending: AdditiveBlending, sizeAttenuation: false });
  sahne.add(new Points(pg, pm));

  /* ---- adanın altındaki yumuşak gölge ---- */
  {
    const t = document.createElement("canvas");
    t.width = t.height = 128;
    const c = t.getContext("2d")!, g = c.createRadialGradient(64, 64, 10, 64, 64, 64);
    g.addColorStop(0, "rgba(11,20,36,.34)"); g.addColorStop(0.55, "rgba(11,20,36,.2)"); g.addColorStop(1, "rgba(11,20,36,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
    const o = new Mesh(new PlaneGeometry(52, 52).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: new CanvasTexture(t), transparent: true, depthWrite: false }));
    o.position.set(1, -6, 1);
    sahne.add(o);
  }

  const { nokta, poz } = noktaKur(sahne);

  /* ---- avlunun kedisi ---- */
  const kedi = grup(sahne);
  {
    const q = new Kova();
    q.ekle(new CapsuleGeometry(0.17, 0.34, 4, 12).rotateX(Math.PI / 2).translate(0, 0.26, 0), R.krem).top(0, 0.5, 0.34, 0.19, R.krem).top(0.02, 0.36, -0.1, 0.17, R.hardal);
    for (const x of [-0.1, 0.1]) q.ekle(new ConeGeometry(0.07, 0.15, 4).translate(x, 0.7, 0.33), R.hardal).top(x * 0.7, 0.53, 0.51, 0.028, R.lacivert, "kil", 1);
    q.bitir(kedi);
    kedi.position.set(4.9, 0.13, 3.6);
    kedi.rotation.y = -1.9;
  }
  const kuyruk = grup(kedi);
  parca(new TubeGeometry(new CatmullRomCurve3([new Vector3(0, 0, 0), new Vector3(0, 0.1, -0.22), new Vector3(0, 0.36, -0.3)]), 10, 0.045, 6), R.hardal, kuyruk);
  kuyruk.position.set(0, 0.28, -0.3);

  /* ---- yol ---- */
  const yol = new CatmullRomCurve3(
    ([[11.5, 12.6], [7, 12.75], [2.2, 13], [0.5, 12.4], [0.35, 10.2], [0.3, 7.4], [-0.4, 4.6], [-2.2, 3.2], [-4.6, 4], [-6.2, 7], [-7.1, 8.4], [-7.75, 7.9], [-7.75, 5.6], [-7.75, 3.4], [-7.75, 1.4], [-8.1, 0], [-9.4, -0.1], [-10.6, 0.5], [-11, 1.35]] as [number, number][])
      .map(([x, v]) => new Vector3(x, 0, v)), false, "centripetal");
  yol.arcLengthDivisions = 600;
  const UZUN = yol.getLength();
  const yukseklik = (v: Vector3) => {
    if (v.x < -6.95) return 0.1 + kirp((7.6 - v.z) / 6) * (KAT - 0.05) + (v.z < 1.6 ? 0.05 : 0);
    return v.z > 12.3 ? 0.02 : 0.12;
  };
  const enYakin = (x: number, v: number) => {
    let e = 0, m = 1e9;
    for (let i = 0; i <= 400; i++) {
      const q = yol.getPointAt(i / 400), d = (q.x - x) ** 2 + (q.z - v) ** 2;
      if (d < m) { m = d; e = i / 400; }
    }
    return e;
  };
  /* Dört nokta: yürüdükçe toplanır, sayısı ekrandaki göstergeye gider. */
  const DURAK = [enYakin(2.2, 13), enYakin(-0.4, 4.6), enYakin(-7.1, 8.4), 0.965];
  /* Serbest gezintide noktalar adaya dağılır. */
  const SACIK: [number, number, number][] = [[4.9, 2.2, 0.12], [13, 0.2, 0.12], [1, -5.2, 0.5], [-11, 1.35, KAT + 0.1]];
  const halkaM = new MeshBasicMaterial({ color: R.gok, transparent: true });
  const isaret = DURAK.map((u) => {
    const g = grup(sahne), q = yol.getPointAt(u);
    g.position.set(q.x, yukseklik(q), q.z);
    const o = parca(new SphereGeometry(0.3, 20, 16), R.gok, g);
    (o.material as MeshLambertMaterial).emissive.set("#0B6FB0");
    const h = new Mesh(new TorusGeometry(0.5, 0.045, 8, 36).rotateX(Math.PI / 2), halkaM.clone());
    h.position.y = 0.06;
    g.add(h);
    return { u, g, yer: g.position.clone(), f: 0, alindi: false, top: o, halka: h };
  });

  /* ---- ışık ---- */
  const gok = new HemisphereLight("#FFFFFF", "#E8C9A4", 2.1), gunes = new DirectionalLight("#FFF1D8", 2.3);
  gunes.position.set(16, 30, -6).add(new Vector3(-4, 0, 22));
  gunes.target.position.set(0, 0, 0);
  gunes.castShadow = true;
  gunes.shadow.mapSize.set(2048, 2048);
  Object.assign(gunes.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 80 });
  gunes.shadow.bias = -0.0006;
  gunes.shadow.normalBias = 0.05;
  gunes.shadow.radius = 3;
  const ofisIsik = new PointLight("#FFC98A", 0, 16), avluIsik = new PointLight("#FFB566", 0, 22);
  ofisIsik.position.set(OX + 0.6, Y + 3.9, OZ);
  avluIsik.position.set(1, 5.2, -1);
  sahne.add(gok, gunes, gunes.target, ofisIsik, avluIsik);
  const renk = (a: string, b: string) => {
    const A = new Color(a), B = new Color(b), o = new Color();
    return (t: number) => o.copy(A).lerp(B, t);
  };
  const gokR = renk("#FFFFFF", "#A9B6E6"), yerR = renk("#E8C9A4", "#C08A62"), gunR = renk("#FFF1D8", "#FFB98A");
  const camR = renk("#8FC4E4", "#E89A3C"), camI = renk("#16405C", "#E08A28"), ampR = renk("#FFF6E2", "#FFD582");

  /* ---- kamera: kaydırma boyunca bakılan yer ve yakınlık ---- */
  const BAKIS: [number, number, number, number, number][] = [
    // ilerleme, x, y, z, yakınlık (1 = bütün ada)
    [0, 0, 4.1, 0, 1], [0.08, 0, 4.1, 0, 1], [0.22, 3, 2.4, 11, 0.56], [0.36, 0, 2.2, 7, 0.56], [0.52, -2.6, 2.8, 2.4, 0.66],
    [0.68, -7, 3, 4.6, 0.56], [0.84, -10, 4, 1.4, 0.46], [1, -11.6, 4.3, 1, 0.33],
  ];
  const DIK = new Vector3(0, 1, 0);
  const YON = new Vector3(1, 0.84, 1).normalize();
  let en = 0, boy = 0;
  const boyutla = () => {
    const w = tuval.clientWidth, h = tuval.clientHeight;
    if (!w || !h || (w === en && h === boy)) return;
    en = w; boy = h;
    cizer.setPixelRatio(Math.min(devicePixelRatio || 1, w < 700 ? 1.75 : 1.5));
    cizer.setSize(w, h, false);
  };

  let hedef = 0, p = hareketsiz ? 1 : 0, ilk = true, kare = 0, acik = false, son = 0, hiz = 0, yon = -Math.PI / 2, sonNokta = -1, sonAksam = -1, sonU = 0, sayac = 0;
  const ileri = new Vector3();
  let sacik = false, yurX = 0, yurZ = 0, ust = false, dy = 0, hizY = 0, oyunFaz = 0, kapiAc = 0, ofisAc = 0, gunE = 0, sapma = 0, sapmaHedef = 0;
  let yonX = 0, yonY = 0;
  const oyuncu = new Vector3(), bakan = new Vector3(), yonKam = new Vector3();
  let yakinS = 1, ortada = false;
  /** Yürünemeyen yerler: x0, z0, x1, z1 */
  const DUVAR: [number, number, number, number][] = [
    [-15.3, -14.3, -8.8, -6.1], [-7, -14.5, 8.9, -8.4], [-6.3, -8.5, -0.5, -5.5], [2.5, -8.5, 8.3, -5.5], [10.3, -13.4, 15.7, -1.9], [-15.3, -5.2, -8.4, 6.2], [-8.5, -1.6, -7, 7.3],
    [-4.4, 8.2, -1.5, 12.2], [2.2, 8.2, 5.1, 12.2], [-15.2, 8.2, -10, 9], [5.4, 8.2, 15.2, 9], [8, 2.2, 10, 4.2],
    ...([[-4.6, 0.6], [-5.3, -2.6], [-2.4, -2.9], [6.6, -2.4], [9.4, 0.2], [12.4, 4.2], [10.3, 6.2], [-1.2, -3.9]] as [number, number][]).map(([x, v]) => [x - 0.6, v - 0.6, x + 0.6, v + 0.6] as [number, number, number, number]),
  ];
  const ESYA: [number, number, number, number][] = [[-14.9, -4.3, -12.4, 0.2], [-12.9, 2.5, -10.9, 4.5], [-11.8, -4.9, -9, -3.8]];
  const icinde = (l: [number, number, number, number][], x: number, v: number, pay: number) =>
    l.some(([a, b, c, e]) => x > a - pay && x < c + pay && v > b - pay && v < e + pay);
  const gecer = (x: number, v: number) => {
    if (ust) {
      const merdiven = x > -8.25 && x < -7.3 && v > -1.1 && v < 8.3, esik = x > -9.4 && x < -7.3 && v > -0.55 && v < 0.55;
      const oda = x > -14.5 && x < -8.95 && v > -4.5 && v < 5.6 && !icinde(ESYA, x, v, 0.25);
      return merdiven || esik || oda;
    }
    if (x > -8.25 && x < -7.3 && v > 7 && v < 9) return true;
    const kose = Math.hypot(Math.max(0, Math.abs(x) - 12.6), Math.max(0, Math.abs(v - 0.5) - 12));
    return Math.abs(x) < 16.3 && v > -15 && v < 16.3 && kose < 3.9 && !icinde(DUVAR, x, v, 0.3);
  };
  const yurut = (dt: number) => {
    let g = Math.hypot(yonX, yonY);
    if (g > 1) { yonX /= g; yonY /= g; g = 1; }
    if (g > 0.08) {
      // ekrandaki yukarı, sahnede kameradan uzağa düşer
      const a = Math.PI / 4 + sapma, sx = Math.cos(a), sz = -Math.sin(a), ix = -Math.sin(a), iz = -Math.cos(a);
      const mx = (sx * yonX + ix * yonY) * 5.4 * dt, mz = (sz * yonX + iz * yonY) * 5.4 * dt;
      const x0 = yurX, z0 = yurZ;
      if (gecer(yurX + mx, yurZ)) yurX += mx;
      if (gecer(yurX, yurZ + mz)) yurZ += mz;
      oyunFaz += Math.hypot(yurX - x0, yurZ - z0) * 2.5;
      yon += Math.atan2(Math.sin(Math.atan2(mx, mz) - yon), Math.cos(Math.atan2(mx, mz) - yon)) * (1 - Math.exp(-dt * 12));
    }
    if (!ust && yurX > -8.3 && yurX < -7.25 && yurZ < 7.55 && yurZ > 6.9) ust = true;
    else if (ust && yurZ > 7.7) ust = false;
    const taban = ust ? 0.1 + kirp((7.6 - yurZ) / 6) * (KAT - 0.05) : yurZ > 12.3 ? 0.02 : yurX > -0.4 && yurX < 2.4 && yurZ < -4.3 ? 0.1 + kirp((-4.3 - yurZ) / 1.3) * 0.75 : 0.12;
    hizY -= 22 * dt;
    dy = Math.max(0, dy + hizY * dt);
    if (!dy) hizY = 0;
    oyuncu.set(yurX, taban, yurZ);
    return g > 0.08 ? 1 : 0;
  };
  const ciz = (ms: number, dt: number) => {
    boyutla();
    const t = ms / 1000;
    // kaydırma sıçrasa da karakter yetişir, ışınlanmaz
    if (ilk) { p = hedef; ilk = false; } else p += (hedef - p) * (1 - Math.exp(-dt * 5));
    sapma += (sapmaHedef + (sacik ? 0 : Math.sin(p * Math.PI * 2) * 0.24) - sapma) * (1 - Math.exp(-dt * 4));
    const u = kirp((p - 0.07) / 0.85), q = sacik ? oyuncu : yol.getPointAt(u);
    const v = ((u - sonU) * UZUN) / Math.max(dt, 0.001);
    sonU = u;
    const yuru = sacik ? yurut(dt) : kirp(Math.abs(v) / 2.2);
    const y = sacik ? oyuncu.y : yukseklik(q);
    if (!sacik) { hizY -= 22 * dt; dy = Math.max(0, dy + hizY * dt); if (!dy) hizY = 0; }
    hiz += (yuru - hiz) * (1 - Math.exp(-dt * 10));
    if (!sacik) {
      yol.getTangentAt(u, ileri);
      const geri = v < -0.4 ? Math.PI : 0;
      // durunca ve sonda kameraya döner
      const bak = u >= 0.995 || u <= 0.001 ? Math.PI / 4 + sapma : Math.atan2(ileri.x, ileri.z) + geri;
      const fark = Math.atan2(Math.sin(bak - yon), Math.cos(bak - yon));
      yon += fark * (1 - Math.exp(-dt * 9));
    }
    const faz = sacik ? oyunFaz : u * UZUN * 2.5, son1 = sacik ? 0 : yumusak(p, 0.94, 0.99), basta = sacik ? 0 : 1 - yumusak(p, 0.02, 0.07);
    nokta.position.set(q.x, y + dy + Math.abs(Math.cos(faz)) * 0.09 * hiz + Math.max(0, Math.sin(t * 5)) * 0.16 * son1 * (1 - hiz), q.z);
    nokta.rotation.y = yon;
    poz(faz, hiz, Math.max(son1, basta) * (1 - hiz), t);
    kuyruk.rotation.z = Math.sin(t * 2) * 0.4;

    // binalar: geçtiği kapı yatar, geldiği ofis açılır
    if (sacik) {
      const arkada = !ust && q.x > -6.5 && q.x < 5.6 && q.z > 1.5 && q.z < 12.6;
      kapiAc += ((arkada ? 1 : 0) - kapiAc) * (1 - Math.exp(-dt * 6));
      ofisAc += ((ust ? 1 : 0) - ofisAc) * (1 - Math.exp(-dt * 4));
    } else {
      kapiAc = yumusak(p, 0.24, 0.34);
      ofisAc = yumusak(p, 0.66, 0.8);
    }
    const k = yumusak(kapiAc, 0, 0.7), a = yumusak(ofisAc, 0, 0.86);
    kapiUst.scale.y = 1 - k * 0.985;
    kapiUst.visible = k < 0.999;
    kapi.scale.y = 1 - yumusak(kapiAc, 0.3, 1) * 0.93;
    cephe.scale.y = yanCephe.scale.y = Math.max(0.004, 1 - yumusak(ofisAc, 0.28, 1));
    dam.position.y = damY + a * 7;
    dam.visible = a < 0.995;
    damKil.transparent = a > 0;
    damKil.opacity = 1 - a;
    dam.children.forEach((o) => (o.castShadow = a < 0.3));

    // dört nokta
    let toplanan = 0;
    isaret.forEach((o, i) => {
      if (sacik) {
        if (!o.alindi && Math.hypot(q.x - o.g.position.x, q.z - o.g.position.z) < 0.95 && Math.abs(y - o.g.position.y) < 1) { o.alindi = true; hizY = 5.5; }
        o.f = o.alindi ? Math.min(1, o.f + dt * 1.8) : 0;
      } else {
        o.f = kirp((u - o.u + 0.012) / 0.03);
        o.alindi = u >= o.u - 0.004;
      }
      const f = o.f;
      if (o.alindi) toplanan++;
      const s1 = 1 - yumusak(f, 0, 0.7);
      o.top.scale.setScalar(Math.max(0.001, s1));
      o.top.position.y = 0.95 + Math.sin(t * 2.2 + i) * 0.12 + f * 1.3;
      o.halka.scale.setScalar(1 + f * 1.9);
      (o.halka.material as MeshBasicMaterial).opacity = 1 - f;
      o.halka.visible = f < 1;
    });

    // gün akşama döner
    gunE += ((sacik ? (toplanan / 4) * 0.9 : yumusak(p, 0.4, 0.8)) - gunE) * (sacik ? 1 - Math.exp(-dt * 1.2) : 1);
    const e = gunE;
    gok.color.copy(gokR(e)); gok.groundColor.copy(yerR(e)); gok.intensity = 2.1 - e * 0.75;
    gunes.color.copy(gunR(e)); gunes.intensity = 2.3 - e * 1.4;
    ofisIsik.intensity = e * a * 70; avluIsik.intensity = e * 60;
    cam.color.copy(camR(e)); cam.emissive.copy(camI(e)); cam.emissiveIntensity = 0.6 + e * 0.35;
    ampul.color.copy(ampR(e));
    pm.opacity = e * 0.75;

    // kamera
    let i = 0;
    while (i < BAKIS.length - 2 && p > BAKIS[i + 1][0]) i++;
    const A = BAKIS[i], B = BAKIS[i + 1], m = yumusak(p, A[0], B[0]);
    const bx = A[1] + (B[1] - A[1]) * m, by = A[2] + (B[2] - A[2]) * m, bz = A[3] + (B[3] - A[3]) * m, yakin = A[4] + (B[4] - A[4]) * m;
    const oran = en / boy || 1;
    // dar ekranda yürürken karaktere biraz daha sokul
    const sokul = oran < 1 ? 1 - 0.27 * Math.sin((Math.PI * (yakin - 0.33)) / 0.67) : 1;
    yakinS = sacik ? yakinS + ((oran < 1 ? 0.42 : 0.5) - yakinS) * (1 - Math.exp(-dt * 3)) : yakin * sokul;
    const yarim = Math.max(22, 24.5 / oran) * yakinS;
    pm.size = ((1.7 * boy) / (2 * yarim)) * cizer.getPixelRatio();
    kamera.left = -yarim * oran; kamera.right = yarim * oran; kamera.top = yarim; kamera.bottom = -yarim;
    // yazı geniş ekranda solda, telefonda altta: ada boş tarafa kayar
    if (sacik || ortada) kamera.clearViewOffset();
    else if (oran > 1.15) kamera.setViewOffset(en, boy, -en * 0.13, -boy * 0.03, en, boy);
    else kamera.setViewOffset(en, boy, 0, -boy * (0.15 - 0.09 * yumusak(p, 0.08, 0.2)), en, boy);
    if (sacik) bakan.lerp(ileri.set(q.x, y + 1.4, q.z), 1 - Math.exp(-dt * 5));
    else bakan.set(bx, by, bz);
    yonKam.copy(YON).applyAxisAngle(DIK, sapma);
    kamera.position.copy(bakan).addScaledVector(yonKam, 90);
    kamera.lookAt(bakan);
    kamera.updateProjectionMatrix();
    // gölge yürürken her kare, dururken arada bir yenilenir
    cizer.shadowMap.needsUpdate = hiz > 0.02 || Math.abs(hedef - p) > 0.0004 || sacik || sayac++ % 4 === 0;
    cizer.render(sahne, kamera);
    tuval.dataset.ucgen = `${cizer.info.render.triangles}/${cizer.info.render.calls}`;

    if (toplanan !== sonNokta || Math.abs(e - sonAksam) > 0.008) {
      sonNokta = toplanan; sonAksam = e;
      bildir({ nokta: toplanan, aksam: e, oyun: sacik });
    }
  };
  const dongu = (ms: number) => {
    kare = acik ? requestAnimationFrame(dongu) : 0;
    const bekle = !sacik && Math.abs(hedef - p) < 0.0004 && hiz < 0.02 && !dy && Math.abs(sapmaHedef) < 0.001 ? 32 : 0; // dururken 30 kare yeter
    if (ms - son < bekle) return;
    const dt = Math.min(0.1, (ms - son) / 1000 || 0.016);
    son = ms;
    ciz(ms, dt);
  };
  tuval.dataset.ucgen = "";
  return {
    ilerle(x) {
      hedef = kirp(x);
    },
    oyna(x) {
      if (x === sacik) return;
      sacik = x;
      sonNokta = -1;
      yonX = yonY = 0;
      isaret.forEach((o, i) => {
        o.alindi = false;
        o.f = 0;
        if (x) o.g.position.set(SACIK[i][0], SACIK[i][2], SACIK[i][1]);
        else o.g.position.copy(o.yer);
      });
      if (x) { yurX = 2.4; yurZ = 13.2; ust = false; }
    },
    yonver(x, y) {
      yonX = x; yonY = y;
    },
    cevir(a) {
      sapmaHedef = kirp(a, -0.5, 0.5);
    },
    ortala: () => void (ortada = true),
    yer: () => [yurX, yurZ, ust],
    zipla() {
      if (!dy) hizY = 7.5;
    },
    oynat(x) {
      if (x === acik) return;
      acik = x;
      if (acik && !kare) { son = performance.now(); kare = requestAnimationFrame(dongu); }
      else if (!acik) { cancelAnimationFrame(kare); kare = 0; }
    },
    kapat() {
      acik = false;
      cancelAnimationFrame(kare);
      sahne.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
      });
      cizer.dispose();
    },
  };
}
