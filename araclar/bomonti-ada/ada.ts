/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck: three sitenin bağımlılığı değil, yalnızca bu dosya paketlenirken kurulur.
// Değişince, bu klasörde: sh paketle.sh
/**
 * Bomonti adası: ana sayfadaki ofis bölümünün izometrik oyunu.
 *
 * Kaydırma çubuğu (0..1) tek karakteri sokaktan ofise yürütür, kamera onu
 * izler, gün akşama döner. Oyunda ziyaretçi kendi yürür: üç durak hizmet
 * gruplarını, dördüncüsü ofisi açar; sonra ada sitenin sayfalarını gezdirir.
 * Yerleşim avlunun fotoğrafındandır: solda cam bina, köşede hardal bina (ofis
 * üst katında), merdivenli dar giriş kanadı, uzun gri salon, sağda tuğla köşeli
 * bina, arkada cam kule. Mekânların tabelaları ve logomuz bilerek konmadı.
 *
 * Eksenler: +x ekranda sağ aşağı, +z sol aşağı. Kameraya +x ve +z yüzleri görünür.
 */
import {
  BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CapsuleGeometry, CatmullRomCurve3, Color, ConeGeometry,
  CylinderGeometry, DirectionalLight, ExtrudeGeometry, HemisphereLight, 
  Mesh, MeshBasicMaterial, MeshLambertMaterial, OrthographicCamera, PCFShadowMap, Plane, PlaneGeometry, PointLight, Points, PointsMaterial, Raycaster, Scene,
  Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3, WebGLRenderer, AdditiveBlending,
} from "three";
import { R, grup, kirp, noktaKur, parca, takim, yay, yumusak, zar } from "./kil";
import { simge } from "./simge";

/** durak: karakterin şu an üstünde durduğu oyun durağı (GEZI sırası), yoksa -1 */
type Durum = { nokta: number; aksam: number; oyun: boolean; durak: number };
type Ada = {
  ilerle: (p: number) => void;
  /** Serbest gezinti: sayfa kaydırması yerine yön tuşu ya da parmak yürütür. */
  oyna: (acik: boolean, acildi?: boolean) => void;
  /** Durağa kendisi yürür; -1 durdurur */
  git: (i: number) => void;
  /** Dokunulan yere yürür, kendine dokunulunca zıplar */
  tikla: (x: number, y: number) => void;
  /** Panel açıkken sahne yana (telefonda yukarı) kayar, tuşlar karakteri oynatmaz */
  panel: (acik: boolean) => void;
  /** Durakların HTML etiketleri, GEZI sırasıyla */
  etiketle: (l: (HTMLElement | null)[]) => void;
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

  const T = takim(), { Kova, kil, cam, ampul } = T;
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
  // avlunun zemininde boya çizgileri
  for (const [x, v, w, a, k] of [[1.2, 3.4, 2.6, 0.5, R.hardal], [3, 0.4, 1.9, -0.9, R.hardal], [-1.2, 5.2, 1.7, 1.2, R.tugla], [-0.4, 1.2, 1.5, -0.4, R.tugla], [6.2, 4.9, 2.2, 0.2, R.hardal], [5.9, -0.6, 1.3, 0.9, R.tugla], [0.6, -1.6, 1.8, 0.15, R.hardal], [8, 6.6, 1.5, -0.7, R.tugla]] as [number, number, number, number, string][])
    z.ekle(new BoxGeometry(w, 0.03, 0.16).rotateY(a).translate(x, 0.115, v), k, "kil", 0);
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
  const MASA: [number, number, string][] = [[-6.9, 0.6, R.krem], [-6.7, -2.3, R.gok], [-6.9, 3.5, ""], [6.9, -2.6, R.krem], [9.2, 0.2, R.mavi], [12.4, 4.2, R.krem], [10.3, 6.2, ""], [2.1, -2.9, R.krem]];
  for (const [x, v, s] of MASA) z.masa(x, 0.1, v, s);
  // park etmiş scooter
  {
    const x = 9.6, v = 13.7;
    for (const d of [-0.62, 0.62]) z.ekle(new TorusGeometry(0.24, 0.1, 8, 18).translate(x + d, 0.36, v), R.lacivert);
    z.kutu(x - 0.38, 0.42, v, 0.85, 0.42, 0.42, R.gok, 0.18).kutu(x + 0.1, 0.34, v, 0.7, 0.12, 0.4, R.gok, 0.05).kutu(x - 0.35, 0.84, v, 0.72, 0.14, 0.36, R.ahsapKoyu, 0.07);
    z.ekle(new CylinderGeometry(0.06, 0.06, 1, 8).rotateZ(0.25).translate(x + 0.55, 0.85, v), R.krem).kutu(x + 0.42, 1.28, v, 0.1, 0.08, 0.62, R.lacivert, 0.04).top(x + 0.58, 1.14, v, 0.13, "#fff", "ampul", 1);
  }
  z.bitir(sahne);

  /* ---- giriş ölçüleri ---- */
  // KAY: ofisin içi kendi ölçüsünde kurulur, köşeye bu kadar kaydırılır
  const KAT = 4.3, GIR = 1.4, ON = -7.8, CAMK = -9.3, ARKA = -14.6, KAY = -5.8, OSOL = -14.6, OSAG = -6.3, KSAG = -1.6, KX = -3.95, MER0 = -6.4, MER1 = -13.2;
  const BX = 3.6, BG = 10.4;
  const k2 = new Kova();

  /* ---- uzun gri salon: dört büyük kemer, üstte dört küçük, metal çatı ---- */
  k2.kutu(BX, 0, -11.4, BG, 6.7, 5.6, R.tas, 0.1).kutu(BX, 6.5, -11.4, BG + 0.25, 0.26, 5.85, R.tasKoyu, 0.06);
  k2.besik(BX, 6.75, -11.4, BG, 2.3, 5.6, "x", R.cinko, R.cinkoAcik, R.tas);
  // çatıdan yüksek kalkan duvarlar
  for (const x of [KSAG + 0.02, BX + BG / 2 - 0.02]) {
    const s = new Shape();
    s.moveTo(-3, 0); s.lineTo(3, 0); s.lineTo(3, 6.9); s.lineTo(0, 9.45); s.lineTo(-3, 6.9); s.closePath();
    k2.ekle(new ExtrudeGeometry(s, { depth: 0.26, bevelEnabled: false }).rotateY(Math.PI / 2).translate(x - 0.13, 0, -11.4), R.tas);
  }
  for (let i = 0; i < 4; i++) {
    const x = -0.1 + i * 2.5;
    k2.kemer("z", x, 2, -8.6, 1.75, 2.35, R.tugla, 4).kemer("z", x, 5.15, -8.6, 0.85, 0.85, R.tugla);
    if (i < 3) k2.kutu(x + 1.25, 3, -8.5, 0.12, 0.34, 0.16, "#fff", 0.03, "ampul");
  }
  for (const v of [-12.9, -10]) k2.kemer("x", v, 2, 8.95, 1.2, 2.2, R.tugla);
  k2.kemer("x", -11.4, 6.3, 8.95, 0.8, 1.1, R.tugla);
  k2.serp("z", -1.2, 8.5, 1.6, 6.2, -8.6, 18, [R.tasKoyu, "#BEC1C7"]).serp("x", -13.8, -9, 1, 6, 8.9, 10, [R.tasKoyu, "#BEC1C7"]);
  // yüksek teras: ahşap zemin, ışıklı çit, önünde afişli tahta perde
  k2.kutu(3.3, 0, -7.1, 10.8, GIR, 3, R.ahsap, 0.05);
  for (let x = -1.8; x < 8.7; x += 0.6) k2.kutu(x, GIR - 0.01, -7.1, 0.06, 0.03, 2.9, R.ahsapKoyu, 0);
  k2.kutu(3.6, GIR + 0.5, -8.4, 10, 0.07, 0.08, "#fff", 0, "ampul");
  for (let x = -1.2; x < 8.6; x += 0.32) k2.kutu(x, GIR, -8.42, 0.09, 0.46, 0.06, R.ahsapKoyu, 0);
  k2.korkuluk([-2, GIR, -5.68], [8.6, GIR, -5.68], 0.7).korkuluk([8.6, GIR, -5.68], [8.6, GIR, -8.4], 0.7);
  k2.kutu(5, 0.05, -5.5, 7.4, 1.75, 0.12, "#D9B98C", 0.02).kutu(-0.35, 0.05, -5.5, 3, 1.95, 0.16, R.gece, 0.04);
  [[2, R.mavi, 0.8], [3, R.krem, 0.6], [3.8, R.gok, 0.7], [5.5, R.tugla, 0.9], [6.5, R.krem, 0.6], [7.5, R.hardal, 0.8]].forEach(([x, k, w], i) => k2.kutu(x as number, 0.5 + (i % 2) * 0.12, -5.42, w as number, 0.95, 0.05, k as string, 0));
  const TERAS: [number, number, string][] = [[0.7, -7.6, R.krem], [7.4, -7.5, R.hardal]];
  for (const [x, v, s] of TERAS) k2.masa(x, GIR, v, s);
  for (const x of [2.9, 6]) k2.silindir(x, GIR, -7.9, 0.34, 0.28, 0.45, R.lacivert, 14).agac(x, GIR + 0.35, -7.9, 0.62);

  /* ---- sağdaki bina: gri sıva, tuğla köşeler, kırma kiremit çatı ---- */
  {
    const k3 = new Kova(), X = 13, Z = -5.6, W = 5.4, D = 8, H = 5.2;
    k3.kutu(X, 0, Z, W, H, D, R.tas, 0.08).kutu(X, 0, Z, W + 0.2, 1.5, D + 0.2, R.tasKoyu, 0.06).kutu(X, 1.5, Z, W + 0.26, 0.12, D + 0.26, R.tugla, 0.04);
    for (const [x, v] of [[X - W / 2, Z + D / 2], [X + W / 2, Z + D / 2], [X + W / 2, Z - D / 2]]) k3.kutu(x, 0, v, 0.62, H, 0.62, R.tugla, 0.04);
    k3.kutu(X, H - 0.45, Z, W + 0.2, 0.2, D + 0.2, R.tugla, 0.03).kutu(X, H - 0.1, Z, W + 0.9, 0.24, D + 0.9, R.tuglaKoyu, 0.05);
    {
      const a = W / 2 + 0.45, b = D / 2 + 0.45, h = 1.7, m = b - a, y = H + 0.14;
      const P: [number, number, number][] = [[-a, 0, b], [a, 0, b], [a, 0, -b], [-a, 0, -b], [0, h, m], [0, h, -m]];
      const g = new BufferGeometry();
      g.setAttribute("position", new BufferAttribute(new Float32Array([0, 1, 4, 1, 2, 5, 1, 5, 4, 2, 3, 5, 3, 0, 4, 3, 4, 5].flatMap((i) => P[i])), 3));
      g.computeVertexNormals();
      k3.ekle(g.translate(X, y, Z), R.kiremit, "kil", 0.12);
      // kiremit sıraları ve mahya
      for (let i = 1; i < 6; i++) { const f = i / 6; k3.kutu(X + a * (1 - f), y + h * f - 0.02, Z, 0.07, 0.07, 2 * (b - a * f), R.tugla, 0).kutu(X, y + h * f - 0.02, Z + b - a * f, 2 * a * (1 - f), 0.07, 0.07, R.tugla, 0); }
      k3.ekle(new TubeGeometry(new CatmullRomCurve3([new Vector3(X, y + h, Z + m), new Vector3(X, y + h, Z - m)]), 1, 0.1, 6), R.tugla);
    }
    for (const x of [11.75, 14.25]) k3.kemer("z", x, 2.05, Z + D / 2 + 0.02, 1.6, 2.3, R.tugla, 4).kemer("z", x, 0.3, Z + D / 2 + 0.12, 0.7, 0.85, R.tugla);
    for (const v of [-7.9, -5.6, -3.3]) k3.kemer("x", v, 2.05, X + W / 2 + 0.02, 1.3, 2.2, R.tugla, 3);
    k3.serp("z", 11, 15, 1.7, 4.6, Z + D / 2, 9, [R.tasKoyu, "#BEC1C7"]).serp("x", -9, -2, 1.7, 4.6, X + W / 2, 14, [R.tasKoyu, "#BEC1C7"]);
    k3.saksi(10.8, 0.1, -0.9, 1.1).saksi(15.3, 0.1, -0.9, 1.1);
    k3.bitir(sahne);
  }

  /* ---- arkadaki cam kule ---- */
  {
    const kt = new Kova(), U = 14;
    const kat = (a: number, y: number, h: number, renk: string) =>
      kt.ekle(new ExtrudeGeometry(yuvarlak(9.6 - a, -15.5 - a, 15.8 + a, -10.6 + a, 1.3), { depth: h, bevelEnabled: false, curveSegments: 8 }).rotateX(-Math.PI / 2).translate(0, y, 0), renk, "kil", 0.05);
    kat(0, 0, U, "#8CC3E6");
    for (let y = 0.9; y < U; y += 1.15) kat(0.03, y, 0.16, "#3F7CA8");
    for (let x = 10.9; x < 15; x += 0.62) kt.kutu(x, 0, -10.58, 0.05, U, 0.05, "#B9DDF2", 0);
    for (let v = -14.2; v < -11.6; v += 0.62) kt.kutu(15.82, 0, v, 0.05, U, 0.05, "#B9DDF2", 0);
    kat(0.06, U, 0.35, R.gece);
    kt.kutu(12.8, U + 0.3, -13, 2.4, 0.6, 2, R.cinko, 0.08);
    kt.bitir(sahne);
  }

  /* ---- giriş kanadının zemini: geniş basamaklar, hol, içeride sola çıkan merdiven ---- */
  const BASAMAK = 11;
  for (let i = 0; i < BASAMAK; i++) {
    const v = -3.4 - i * 0.32;
    k2.kutu(KX, 0.05, (v + ON) / 2, 3.5, ((i + 1) * (GIR - 0.03)) / BASAMAK, v - ON, i % 2 ? R.tas : "#BEC1C7", 0.03);
  }
  for (const x of [KX - 1.9, KX + 1.9]) k2.kutu(x, 0, -5.05, 0.3, 0.5, 3.4, R.tasKoyu, 0.06);
  for (const x of [KX - 1.9, KX + 1.9]) k2.korkuluk([x, 0.45, -3.5], [x, GIR + 0.1, -6.7], 0.75);
  k2.kutu(KX - 1.9, 0, -7.25, 0.3, GIR + 0.5, 1.1, R.tasKoyu, 0.06).saksi(-6.7, 0.1, -7.1, 1.4);
  // ofisin altı ve kanadın gövdesi
  k2.kutu((OSOL + KSAG) / 2, 0, (ARKA + CAMK) / 2, KSAG - OSOL, KAT - 0.02, CAMK - ARKA, R.tasKoyu, 0.04).kutu((OSOL + KSAG) / 2, 0, (CAMK + ON) / 2 - 0.1, KSAG - OSOL, GIR, ON - CAMK - 0.2, R.gece, 0.03);
  k2.kemer("z", -3, GIR, CAMK, 1, 1.95, R.tugla, 2, "kil").kutu(-3, GIR + 2.25, CAMK + 0.12, 0.7, 0.13, 0.16, R.kiremit, 0.05).saksi(-4.6, GIR, CAMK + 0.35, 1);
  const BAS = 18;
  for (let i = 0; i < BAS; i++) {
    const g = (MER0 - MER1) / BAS, h = ((i + 1) * (KAT - GIR)) / BAS;
    k2.kutu(MER0 - (i + 0.5) * g, GIR, -8.63, g, h, 1.2, i % 2 ? "#3A3540" : "#48424D", 0.02).kutu(MER0 - i * g - 0.03, GIR + h - 0.03, -8.63, 0.05, 0.05, 1.16, "#fff", 0, "ampul");
  }
  k2.kutu((OSOL + MER1) / 2, GIR, -8.63, MER1 - OSOL, KAT - GIR, 1.2, "#48424D", 0.03);
  k2.bitir(sahne);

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

  /* ---- çelik cam bina: altı dükkân, damı teras ---- */
  {
    const OX = -11.8, OZ = 1.25, K = 3.2, k6 = new Kova();
    k6.kutu(OX, 0, OZ, 6.4, 6, 9.5, R.gece, 0.1).kutu(OX, K - 0.28, OZ, 6.7, 0.28, 9.8, R.gece, 0.08);
    for (const y of [0.35, K + 0.2]) {
      for (let i = 0; i < 5; i++) {
        const v = -2.45 + i * 1.84;
        k6.kutu(-8.56, y, v, 0.1, 2.3, 1.55, "#fff", 0, "cam").kutu(-8.5, y, v, 0.08, 2.3, 0.06, R.lacivert, 0).kutu(-8.5, y + 1.4, v, 0.08, 0.06, 1.55, R.lacivert, 0);
      }
      for (let i = 0; i < 3; i++) k6.kutu(-13.8 + i * 2, y, 6.04, 1.7, 2.3, 0.1, "#fff", 0, "cam").kutu(-13.8 + i * 2, y, 6.1, 0.06, 2.3, 0.06, R.lacivert, 0);
    }
    k6.kutu(OX, 6, OZ, 6.8, 0.34, 9.9, R.gece, 0.1).kutu(OX, 6.32, OZ, 6.2, 0.06, 9.3, R.ahsap, 0);
    for (let v = -3.3; v < 6; v += 0.31) k6.kutu(-8.44, K + 0.05, v, 0.05, 0.5, 0.1, R.cinko, 0).kutu(-8.44, 5.55, v, 0.05, 0.4, 0.1, R.cinko, 0);
    k6.korkuluk([-8.55, 6.34, -3.4], [-8.55, 6.34, 6]).korkuluk([-15, 6.34, 6], [-8.55, 6.34, 6]);
    k6.masa(-10.6, 6.36, -1.2, R.krem).masa(-10.8, 6.36, 1.9, R.krem).masa(-12.8, 6.36, 4.2, R.krem);
    for (const [x, v] of [[-9.3, 5.2], [-9.2, 0.3], [-14.2, 2]]) k6.silindir(x, 6.36, v, 0.36, 0.28, 0.4, R.krem, 14).agac(x, 6.7, v, 0.62);
    k6.bitir(sahne);
  }

  /* ---- ofisin içi: koyu halı, sıcak ışık, uzun ahşap masa, camlı oda ---- */
  const ic = new Kova(), Y = KAT, SOL = OSOL - KAY, SAG = OSAG - KAY, WX = (SOL + SAG) / 2, WG = SAG - SOL;
  const HALI = "#8E8791", DUV = "#6A5F66", KOLTUK = "#B98D66", PUF = "#7A5A48";
  ic.kutu(WX, Y - 0.02, (ARKA + CAMK) / 2, WG, 0.08, CAMK - ARKA, HALI, 0).kutu(-3.05, Y + 0.05, -11.9, 0.5, 0.03, 4.9, R.gece, 0);
  ic.kutu(WX, Y, ARKA + 0.1, WG, 3, 0.2, DUV, 0.03).kutu(SOL + 0.1, Y, (ARKA + ON) / 2 - 0.1, 0.2, 3, ON - ARKA - 0.2, DUV, 0.03);
  // pencereler, altlarında gizli ışık
  for (const x of [-7.7, -6.5, -4.9, -3.7, -1.6]) ic.kemer("z", x, Y + 1.02, ARKA + 0.2, 0.5, 1.55, "#8B7B7C");
  ic.kutu(WX, Y + 0.8, ARKA + 0.3, WG - 0.3, 0.06, 0.1, "#fff", 0, "ampul").kutu(WX, Y, ARKA + 0.26, WG - 0.3, 0.78, 0.14, "#584E55", 0.02);
  // boru ve kirişler
  for (const [h, v, q] of [[2.86, ARKA + 0.4, 0.1], [2.68, ARKA + 0.62, 0.06]]) ic.ekle(new CylinderGeometry(q, q, WG - 0.3, 12).rotateZ(Math.PI / 2).translate(WX, Y + h, v), q > 0.08 ? R.tas : R.kiremit);
  // sol duvar: hardal duvar resmi, krem daire ve koyu gövde
  ic.kutu(SOL + 0.22, Y + 0.1, -11.95, 0.06, 2.75, 4.5, R.hardal, 0);
  {
    const duvara = (g: BufferGeometry, x: number, yy: number, v: number) => g.rotateY(Math.PI / 2).translate(SOL + x, Y + yy, v);
    ic.ekle(duvara(new CylinderGeometry(0.95, 0.95, 0.05, 40).rotateX(Math.PI / 2), 0.27, 1.5, -12.5), R.krem, "kil", 0).ekle(duvara(new CylinderGeometry(0.34, 0.34, 0.05, 28).rotateX(Math.PI / 2), 0.31, 2.3, -11.6), R.lacivert, "kil", 0);
    const s = new Shape();
    s.moveTo(-1, 0); s.lineTo(1, 0); s.absarc(0, 0, 1, 0, Math.PI, false);
    ic.ekle(duvara(new ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false, curveSegments: 20 }).scale(0.85, 1.75, 1), 0.28, 0.12, -11.3), R.lacivert, "kil", 0);
  }
  // pencere önünde alçak koltuklar, puflar
  for (const x of [-7.1, -4.9]) {
    ic.kutu(x, Y + 0.06, -13.7, 1.9, 0.42, 0.95, KOLTUK, 0.16);
    for (const d of [-0.47, 0.47]) ic.kutu(x + d, Y + 0.3, -14.05, 0.9, 0.62, 0.34, KOLTUK, 0.15);
  }
  ic.silindir(-6, Y + 0.05, -13.6, 0.24, 0.24, 0.5, R.gece, 14).saksi(-6, Y + 0.55, -13.6, 0.6);
  for (const [x, v] of [[-7.5, -12.5], [-4, -13.1]]) ic.silindir(x, Y + 0.05, v, 0.34, 0.38, 0.44, PUF, 20).silindir(x, Y + 0.48, v, 0.3, 0.34, 0.06, KOLTUK, 20);
  const sandalye = (x: number, v: number, yon: number) =>
    ic.silindir(x, Y + 0.06, v, 0.05, 0.28, 0.4, R.gece, 10).kutu(x, Y + 0.44, v, 0.5, 0.1, 0.5, R.gece, 0.04).kutu(x, Y + 0.56, v + yon * 0.24, 0.48, 0.58, 0.08, R.gece, 0.04);
  // uzun masa ve üstünde lambalar
  ic.kutu(-4.55, Y + 0.72, -11, 2.5, 0.12, 1, R.ahsap, 0.03).kutu(-5.45, Y + 0.05, -11, 0.14, 0.68, 0.8, R.ahsapKoyu, 0.02).kutu(-3.65, Y + 0.05, -11, 0.14, 0.68, 0.8, R.ahsapKoyu, 0.02);
  for (const x of [-5.1, -4]) { sandalye(x, -11.85, -1); ic.kutu(x, Y + 0.84, -11.1, 0.46, 0.03, 0.32, R.cizgi, 0).kutu(x, Y + 0.85, -10.94, 0.46, 0.3, 0.03, R.cizgi, 0); }
  sandalye(-4.5, -10.1, 1);
  for (const x of [-5.1, -4]) ic.silindir(x, Y + 2.05, -11, 0.16, 0.42, 0.26, KOLTUK, 20).silindir(x, Y + 2, -11, 0.36, 0.36, 0.06, "#fff", 20, "ampul").silindir(x, Y + 2.3, -11, 0.015, 0.015, 0.7, R.gece, 6);
  // camlı oda: iki çalışma yeri
  for (const v of [-13.1, -10.9]) {
    ic.kutu(-1.2, Y + 0.7, v, 0.9, 0.08, 1.7, R.krem, 0.03).kutu(-1.2, Y + 0.05, v - 0.75, 0.8, 0.66, 0.06, R.ahsapKoyu, 0).kutu(-1.2, Y + 0.05, v + 0.75, 0.8, 0.66, 0.06, R.ahsapKoyu, 0);
    ic.kutu(-1.05, Y + 0.9, v, 0.08, 0.55, 0.95, R.lacivert, 0.03).kutu(-1.1, Y + 0.95, v, 0.04, 0.42, 0.8, R.gok, 0);
    ic.silindir(-1.95, Y + 0.06, v, 0.05, 0.28, 0.4, R.gece, 10).kutu(-1.95, Y + 0.44, v, 0.5, 0.1, 0.5, R.mavi, 0.04).kutu(-2.2, Y + 0.56, v, 0.08, 0.55, 0.48, R.mavi, 0.04);
  }
  // cam bölmelerin koyu çerçevesi
  for (const x of [-7.3, -5.7, -4.1, -2.75, -0.62]) ic.kutu(x, Y, CAMK, 0.07, 2.3, 0.07, R.lacivert, 0);
  ic.kutu((-7.3 + SAG) / 2, Y + 2.3, CAMK, SAG + 7.3, 0.07, 0.07, R.lacivert, 0).kutu((-7.3 + SAG) / 2, Y, CAMK, SAG + 7.3, 0.1, 0.09, R.lacivert, 0);
  for (const v of [-13, -11.2]) ic.kutu(-2.75, Y, v, 0.07, 2.3, 0.07, R.lacivert, 0);
  ic.kutu(-2.75, Y + 2.3, -11.9, 0.07, 0.07, 5.2, R.lacivert, 0);
  const oda = grup(sahne);
  oda.position.x = KAY;
  ic.bitir(oda);
  {
    const sf = new Kova(), sm = new MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.16, depthWrite: false });
    sf.kutu((-7.3 + SAG) / 2, Y + 0.1, CAMK, SAG + 7.3, 2.2, 0.03, R.buz, 0).kutu(-2.75, Y + 0.1, -11.9, 0.03, 2.2, 5.1, R.buz, 0);
    const g = grup(oda);
    sf.bitir(g, sm);
    g.children.forEach((o) => (o.castShadow = o.receiveShadow = false));
  }

  // kapanan cephe ve kalkan çatı
  const cephe = grup(sahne), dam = grup(sahne);
  const kc = new Kova(), kd = new Kova();
  {
    // giriş kanadı: dalgalı parapet, kemerli kapı, beyaz işaretler
    const UST = 6.35, q = 0.95, by = GIR + 1.35, W = (OSAG + KSAG) / 2, s = new Shape();
    s.moveTo(OSAG, 0); s.lineTo(KSAG, 0); s.lineTo(KSAG, UST); s.lineTo(KSAG - 0.5, UST);
    s.quadraticCurveTo(W + 1.25, UST + 0.05, W + 1, UST + 0.35); s.quadraticCurveTo(W, UST + 0.8, W - 1, UST + 0.35);
    s.quadraticCurveTo(W - 1.25, UST + 0.05, OSAG + 0.5, UST); s.lineTo(OSAG, UST); s.closePath();
    const d = new Shape();
    d.moveTo(KX - q, GIR); d.lineTo(KX + q, GIR); d.lineTo(KX + q, by); d.absarc(KX, by, q, 0, Math.PI, false); d.lineTo(KX - q, GIR);
    s.holes.push(d);
    kc.ekle(new ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: false, curveSegments: 14 }).translate(0, 0, ON - 0.24), R.tas);
    kc.ekle(yay(0.15, Math.PI - 0.15, q + 0.18, 0.17, 0.2).translate(KX, by, ON - 0.08), R.tugla);
    kc.kutu(KX, GIR, ON - 0.16, 1.86, 1.35, 0.06, "#fff", 0, "cam").ekle(new CylinderGeometry(0.93, 0.93, 0.06, 24, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).translate(KX, by, ON - 0.13), "#fff", "cam");
    for (const x of [-0.92, -0.5, 0, 0.5, 0.92]) kc.kutu(KX + x, GIR, ON - 0.1, 0.07, 1.4, 0.07, R.lacivert, 0);
    kc.kutu(KX, by, ON - 0.1, 1.9, 0.08, 0.07, R.lacivert, 0);
    const yaz = (g: BufferGeometry, x: number, yy: number) => kc.ekle(g.translate(x, yy, ON), "#FFFFFF", "kil", 0);
    for (const [a, b] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) yaz(new BoxGeometry(0.11, 0.66, 0.08).rotateZ(a * b * 0.6).translate(a * 0.18, b * 0.27, 0), -4.85, 4.95);
    for (let i = 0; i < 4; i++) yaz(new TorusGeometry(0.14, 0.055, 6, 18).translate(0.21 * Math.cos((i * Math.PI) / 2), 0.21 * Math.sin((i * Math.PI) / 2), 0), -3.85, 5.95);
    for (const [x, yy] of [[-3.45, 5.05], [-3.8, 4.5], [-3.1, 4.5]]) for (let i = 0; i < 3; i++) yaz(new BoxGeometry(0.085, 0.5, 0.08).rotateZ((i * Math.PI) / 3), x, yy);
    for (const x of [-5.75, -2.05]) kc.silindir(x, GIR, ON + 0.1, 0.07, 0.07, UST - GIR - 0.2, R.cinko, 10).kutu(x, UST - 0.25, ON + 0.1, 0.26, 0.2, 0.2, R.cinko, 0.03);
    kc.serp("z", -6, -5.2, GIR, 5.8, ON, 5, [R.tasKoyu, "#BEC1C7"]).serp("z", -2.8, -2, GIR + 0.6, 5.8, ON, 4, [R.tasKoyu, "#BEC1C7"]);
    // kanadın arkasındaki metal çatı, salondan alçak
    kd.besik(W, 6.1 - KAT - 3, (ARKA + ON) / 2 - 0.35, KSAG - OSAG - 0.5, 1.25, ON - ARKA - 0.8, "z", R.cinko, R.cinkoAcik, R.tas);

    // ofisin hardal cephesi
    const G = OSAG - OSOL, M = (OSOL + OSAG) / 2, H = KAT + 2.5;
    kc.kutu(M, 0, ON - 0.12, G, H, 0.24, R.hardal, 0.03).kutu(M, 0, ON - 0.02, G, 0.8, 0.24, R.tugla, 0.05).kutu(M, KAT - 0.25, ON, G, 0.2, 0.16, R.tugla, 0.03).kutu(M, H - 0.05, ON - 0.05, G + 0.1, 0.2, 0.34, R.tugla, 0.04);
    for (const x of [-13.4, -11.8, -9.2, -7.6]) kc.kemer("z", x, KAT + 0.3, ON, 0.72, 1.75, R.tugla);
    for (const x of [-12.6, -10.5, -8.3]) kc.kemer("z", x, 1.35, ON, 0.9, 1.6, R.tugla);
    kc.serp("z", OSOL + 0.5, OSAG - 0.4, 1, 6.4, ON, 20, [R.hardalKoyu, "#EFC36C"]);
    kc.kutu(OSAG - 0.1, KAT, (ARKA + ON) / 2 - 0.12, 0.2, 2.5, ON - ARKA - 0.26, R.hardal, 0);
    // üstünde koyu çıtalı kat
    const DX = M - 0.4, DZ = (ARKA + ON) / 2 - 0.9;
    kd.kutu(M, -0.5, (ARKA + ON) / 2 - 0.12, G - 0.05, 0.16, ON - ARKA - 0.3, R.cizgi, 0).kutu(DX, -0.35, DZ, G - 1.2, 1.5, 4.4, R.gece, 0.04);
    for (let x = DX - G / 2 + 0.75; x < DX + G / 2 - 0.6; x += 0.3) kd.kutu(x, -0.3, DZ + 2.24, 0.1, 1.4, 0.08, R.cinko, 0);
    for (let v = DZ - 2.1; v < DZ + 2.2; v += 0.3) kd.kutu(DX + G / 2 - 0.57, -0.3, v, 0.08, 1.4, 0.1, R.cinko, 0);
  }
  const damKil = kil.clone(), damY = Y + 3;
  kc.bitir(cephe); kd.bitir(dam, damKil);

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
  dizi([-8.55, 7.1, -3.2], [6.8, 4.9, 7.2], 0.9, 14);
  dizi([-8.55, 7.1, 4.6], [6.8, 4.9, 7.2], 0.8, 12);
  dizi([10.4, 5, -1.5], [6.8, 4.9, 7.2], 0.6, 9);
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
    ([[11.5, 12.6], [7, 12.75], [2.2, 13], [0.5, 12.4], [0.35, 10.2], [0.3, 7.4], [-0.8, 4.4], [-2.6, 1.6], [-3.8, -0.8], [-3.95, -3.2], [-3.95, -5.2], [-3.95, -7.6], [-4.5, -8.5], [-5.6, -8.65], [-8, -8.65], [-11, -8.65], [-13, -8.65], [-13.8, -8.95], [-13.75, -9.9], [-13.1, -10.9], [-12.3, -11.1]] as [number, number][])
      .map(([x, v]) => new Vector3(x, 0, v)), false, "centripetal");
  yol.arcLengthDivisions = 600;
  const UZUN = yol.getLength();
  /** Zeminin yüksekliği: avlu, dış basamak, teras, iç merdiven, ofis katı */
  const zemin = (x: number, v: number) => {
    if (x < KSAG && x > OSOL && v < ON) return v < CAMK + 0.15 ? KAT + 0.06 : GIR + kirp((MER0 - x) / (MER0 - MER1)) * (KAT - GIR + 0.04);
    if (x > -5.9 && x < 8.8 && (v < -6.6 || (x > -2 && v < -5.5))) return GIR + 0.03;
    if (x > -5.9 && x < -2 && v < -3.35) return 0.12 + kirp((-3.35 - v) / 3.3) * (GIR - 0.09);
    return v > 12.3 ? 0.02 : 0.12;
  };
  const yukseklik = (q: Vector3) => zemin(q.x, q.z);
  const enYakin = (x: number, v: number) => {
    let e = 0, m = 1e9;
    for (let i = 0; i <= 400; i++) {
      const q = yol.getPointAt(i / 400), d = (q.x - x) ** 2 + (q.z - v) ** 2;
      if (d < m) { m = d; e = i / 400; }
    }
    return e;
  };
  /* Dört nokta: yürüdükçe toplanır, sayısı ekrandaki göstergeye gider. */
  const DURAK = [enYakin(2.2, 13), enYakin(-2.6, 1.6), enYakin(-3.95, -7), 0.975];
  /* Oyunun durakları. İlk üçü hizmet grupları, dördüncü ofis; sonrakiler sitenin sayfaları. */
  const GEZI: [number, number, string][] = [
    [4.6, 2.4, "telefon"], [13, 0.5, "igne"], [4.5, -6.9, "pencere"], [-12.3, -11.1, "nokta"],
    [4.6, 2.4, "telefon"], [-6.6, 6.4, "pano"], [13, 0.5, "disli"], [4.5, -6.9, "ev"], [-12.3, -11.1, "balon"],
  ];
  const halkaM = new MeshBasicMaterial({ color: R.gok, transparent: true });
  const isaret = DURAK.map((u) => {
    const g = grup(sahne), q = yol.getPointAt(u);
    g.position.set(q.x, yukseklik(q), q.z);
    const o = parca(new SphereGeometry(0.3, 20, 16), R.gok, g);
    (o.material as MeshLambertMaterial).emissive.set("#0B6FB0");
    const h = new Mesh(new TorusGeometry(0.5, 0.045, 8, 36).rotateX(Math.PI / 2), halkaM.clone());
    h.position.y = 0.06;
    g.add(h);
    return { u, g, f: 0, top: o, halka: h };
  });
  const gezi = GEZI.map(([x, v, ad]) => {
    const g = grup(sahne), n = simge(g, T, ad);
    g.position.set(x, zemin(x, v), v);
    g.visible = false;
    const h = new Mesh(new TorusGeometry(0.62, 0.05, 8, 36).rotateX(Math.PI / 2), halkaM.clone());
    h.position.y = 0.06;
    g.add(h);
    return { g, n, halka: h, f: 0, alindi: false };
  });

  /* dokunulan yer: karakter varana kadar orada bir halka durur */
  const varis = new Mesh(new TorusGeometry(0.42, 0.07, 8, 32).rotateX(Math.PI / 2), new MeshBasicMaterial({ color: R.mavi }));
  varis.visible = false;
  sahne.add(varis);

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
  const ofisIsik = new PointLight("#FFC98A", 0, 13), avluIsik = new PointLight("#FFB566", 0, 22);
  ofisIsik.position.set(-10.8, Y + 3.4, -10.6);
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
    [0, 0, 3.3, 0, 1], [0.08, 0, 3.3, 0, 1], [0.22, 3, 2.4, 11, 0.56], [0.36, 0, 2.2, 7, 0.56], [0.5, -2.4, 2.8, 1, 0.58],
    [0.62, -4.6, 3.4, -4.6, 0.46], [0.8, -9.4, 4.6, -9, 0.38], [1, -10.6, 5.4, -11.2, 0.27],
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
  const iz = new Vector3(), isin = new Raycaster(), fare = new Vector2(), duzlem = new Plane(new Vector3(0, 1, 0), 0);
  const oyuncu = new Vector3(), bakan = new Vector3(), yonKam = new Vector3();
  let yakinS = 1, ortada = false;
  /** Yürünemeyen yerler: x0, z0, x1, z1 */
  const DUVAR: [number, number, number, number][] = [
    [-15.3, -15, -5.9, -7.8], [-1.6, -14.5, 9, -8.3], [-15.3, -3.8, -8.4, 6.2], [10.2, -15.6, 15.9, -1.5],
    [-6.1, -7.8, -5.7, -3.4], [-2.2, -6.4, -1.9, -3.4], [-2.2, -5.75, 8.9, -5.35], [8.5, -8.5, 9, -5.4], [2.7, -8.1, 3.1, -7.7], [5.8, -8.1, 6.2, -7.7],
    [-4.4, 8.2, -1.5, 12.2], [2.2, 8.2, 5.1, 12.2], [-15.2, 8.2, -10, 9], [5.4, 8.2, 15.2, 9], [8, 2.2, 10, 4.2],
    ...[...MASA, ...TERAS].map(([x, v]) => [x - 0.6, v - 0.6, x + 0.6, v + 0.6] as [number, number, number, number]),
  ];
  const ESYA: [number, number, number, number][] = [[-8.1, -14.4, -3.8, -13.2], [-5.8, -12.1, -3.3, -9.9], [-7.8, -12.8, -7.2, -12.2], [-2.3, -14.1, -0.7, -9.9]];
  const icinde = (l: [number, number, number, number][], x: number, v: number, pay: number) =>
    l.some(([a, b, c, e]) => x > a - pay && x < c + pay && v > b - pay && v < e + pay);
  const gecer = (x: number, v: number) => {
    if (x < KSAG && x > OSOL && v < ON + 0.3) {
      const o = x - KAY;
      const esik = Math.abs(x - KX) < 0.7 && v > -8.5, hol = x > -14.25 && x < -1.95 && v > -9.02 && v < -8.1, gecit = x > -14.25 && x < -13.35 && v > -10 && v < -8.5;
      // camlı odanın kapısı uzun masanın arkasında
      const ofis = o > -8.3 && o < -1 && v > -14.1 && v < -9.7 && (Math.abs(o + 2.75) > 0.25 || (v > -13 && v < -11.2)) && !icinde(ESYA, o, v, 0.2);
      return esik || hol || gecit || ofis;
    }
    const kose = Math.hypot(Math.max(0, Math.abs(x) - 12.6), Math.max(0, Math.abs(v - 0.5) - 12));
    return Math.abs(x) < 16.3 && v > -15 && v < 16.3 && kose < 3.9 && !icinde(DUVAR, x, v, 0.3);
  };
  /* Kendi yürür: 0,4'lük ızgarada en kısa yol, sonra köşeleri düzeltilir */
  const A0 = -16.4, AD = 0.4, AN = 83;
  let rota: [number, number][] = [], takildi = 0, deneme = 0, paneldeyiz = false, panelE = 0, acildi = false, ofiste = false, durak = -1, sonDurak = -2, etiketler: (HTMLElement | null)[] = [];
  const duzMu = (a: [number, number], b: [number, number]) => {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.12);
    for (let i = 0; i <= n; i++) {
      const x = a[0] + ((b[0] - a[0]) * i) / n, v = a[1] + ((b[1] - a[1]) * i) / n;
      if (!gecer(x - 0.08, v) || !gecer(x + 0.08, v) || !gecer(x, v - 0.08) || !gecer(x, v + 0.08)) return false;
    }
    return true;
  };
  const rotaBul = (x: number, v: number) => {
    const hucre = (a: number, b: number) => Math.round((a - A0) / AD) + Math.round((b - A0) / AD) * AN;
    const yer = (c: number): [number, number] => [A0 + (c % AN) * AD, A0 + Math.floor(c / AN) * AD];
    const yakin = (a: number, b: number) => {
      const c = hucre(a, b);
      for (let q = 0; q < 4; q++) for (let i = -q; i <= q; i++) for (let j = -q; j <= q; j++) { const k = c + i + j * AN; if (gecer(...yer(k))) return k; }
      return -1;
    };
    const bas = yakin(yurX, yurZ), son = yakin(x, v), once = new Map([[bas, bas]]), sira = [bas];
    if (bas < 0) return;
    for (let i = 0; i < sira.length && !once.has(son); i++)
      for (const k of [1, -1, AN, -AN]) { const c = sira[i] + k; if (!once.has(c) && gecer(...yer(c))) { once.set(c, sira[i]); sira.push(c); } }
    // oraya yürünemiyorsa (bina, ağaç, deniz) gidilebilen en yakın yere
    let bitis = son;
    const hepsi: [number, number][] = [];
    if (once.has(son) && gecer(x, v)) hepsi.push([x, v]);
    else if (!once.has(son)) {
      let m = Infinity;
      for (const c of sira) { const [a, b] = yer(c), d = Math.hypot(a - x, b - v); if (d < m) { m = d; bitis = c; } }
      if (bitis === bas) return;
    }
    for (let c = bitis; c !== bas; c = once.get(c)!) hepsi.unshift(yer(c));
    rota = [];
    let n: [number, number] = [yurX, yurZ];
    for (let i = 0; i < hepsi.length; i++) if (i === hepsi.length - 1 || !duzMu(n, hepsi[i + 1])) { rota.push(hepsi[i]); n = hepsi[i]; }
    takildi = 0;
    const s = rota[rota.length - 1];
    if (s) varis.position.set(s[0], zemin(s[0], s[1]) + 0.1, s[1]);
  };
  const yurut = (dt: number) => {
    if (yonX || yonY) rota = [];
    else if (rota.length) {
      const dx = rota[0][0] - yurX, dz = rota[0][1] - yurZ, u = Math.hypot(dx, dz);
      if (u < 0.16) { rota.shift(); deneme = 0; }
      else {
        const k = Math.min(1, u / (4.8 * dt)) * 5.4 * dt, x0 = yurX, z0 = yurZ, mx = (dx / u) * k, mz = (dz / u) * k;
        if (gecer(yurX + mx, yurZ)) yurX += mx;
        if (gecer(yurX, yurZ + mz)) yurZ += mz;
        const g = Math.hypot(yurX - x0, yurZ - z0);
        takildi = g < k * 0.2 ? takildi + dt : 0;
        if (takildi > 0.6) { const s = rota[rota.length - 1]; rota = []; if (deneme++ < 2) rotaBul(s[0], s[1]); }
        oyunFaz += g * 2.5;
        yon += Math.atan2(Math.sin(Math.atan2(mx, mz) - yon), Math.cos(Math.atan2(mx, mz) - yon)) * (1 - Math.exp(-dt * 12));
      }
    }
    const kendi = rota.length > 0;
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
    ust = yurX < KSAG && yurX > OSOL && yurZ < (yurX > -5.8 && yurX < -2.1 ? -5.4 : ON);
    const taban = zemin(yurX, yurZ);
    hizY -= 22 * dt;
    dy = Math.max(0, dy + hizY * dt);
    if (!dy) hizY = 0;
    oyuncu.set(yurX, taban, yurZ);
    return kendi || g > 0.08 ? 1 : 0;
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
      ofisAc = yumusak(p, 0.56, 0.68);
    }
    const k = yumusak(kapiAc, 0, 0.7), a = yumusak(ofisAc, 0, 0.86);
    kapiUst.scale.y = 1 - k * 0.985;
    kapiUst.visible = k < 0.999;
    kapi.scale.y = 1 - yumusak(kapiAc, 0.3, 1) * 0.93;
    cephe.scale.y = Math.max(0.004, 1 - yumusak(ofisAc, 0.28, 1));
    cephe.visible = ofisAc < 0.995;
    dam.position.y = damY + a * 7;
    dam.visible = a < 0.995;
    damKil.transparent = a > 0;
    damKil.opacity = 1 - a;
    dam.children.forEach((o) => (o.castShadow = a < 0.3));

    // dört nokta
    let toplanan = 0;
    isaret.forEach((o, i) => {
      o.g.visible = !sacik;
      if (sacik) return;
      o.f = kirp((u - o.u + 0.012) / 0.03);
      if (u >= o.u - 0.004) toplanan++;
      o.top.scale.setScalar(Math.max(0.001, 1 - yumusak(o.f, 0, 0.7)));
      o.top.position.y = 0.95 + Math.sin(t * 2.2 + i) * 0.12 + o.f * 1.3;
      o.halka.scale.setScalar(1 + o.f * 1.9);
      (o.halka.material as MeshBasicMaterial).opacity = 1 - o.f;
      o.halka.visible = o.f < 1;
    });
    varis.visible = sacik && rota.length > 0;
    varis.scale.setScalar(1 + Math.sin(t * 6) * 0.12);
    durak = -1;
    if (sacik) {
      const uc = gezi[0].alindi && gezi[1].alindi && gezi[2].alindi;
      gezi.forEach((o, i) => {
        const var1 = i < 3 ? !acildi : i === 3 ? !acildi && uc : acildi;
        let ustunde = var1 && Math.hypot(q.x - o.g.position.x, q.z - o.g.position.z) < 0.95 && Math.abs(y - o.g.position.y) < 1;
        // dördüncü nokta ile iletişim aynı masada: oradan ayrılmadan iletişim açılmaz
        if (i === 8 && ofiste) { ofiste = ustunde; ustunde = false; }
        if (i < 4 && ustunde && !o.alindi) { o.alindi = true; hizY = 5.5; rota = []; }
        if (ustunde) durak = i;
        o.f = i < 4 && o.alindi ? Math.min(1, o.f + dt * 1.8) : 0;
        o.g.visible = var1 && o.f < 1;
        // üstüne gelince nesne yukarı çekilir, karakteri kapatmaz
        const s1 = 1 - yumusak(o.f, 0, 0.8);
        o.n.scale.setScalar(Math.max(0.001, s1 * (i === 3 ? 1.2 : 1)));
        o.n.position.y += ((ustunde || (i === 8 && ofiste) ? 2.5 : 0.55) + Math.sin(t * 2.2 + i) * 0.1 + o.f - o.n.position.y) * Math.min(1, dt * 8);
        o.n.rotation.y = Math.PI / 4 + Math.sin(t * 1.1 + i) * 0.45;
        o.halka.scale.setScalar(1 + o.f * 1.9 + Math.sin(t * 3) * 0.05);
        (o.halka.material as MeshBasicMaterial).opacity = 1 - o.f;
      });
      toplanan = acildi ? 4 : gezi.filter((o) => o.alindi).length;
      if (!acildi && gezi[3].alindi && gezi[3].f >= 1) acildi = ofiste = true;
    }

    // gün akşama döner
    gunE += ((sacik ? (toplanan / 4) * 0.9 : yumusak(p, 0.4, 0.8)) - gunE) * (sacik ? 1 - Math.exp(-dt * 1.2) : 1);
    const e = gunE;
    gok.color.copy(gokR(e)); gok.groundColor.copy(yerR(e)); gok.intensity = 2.1 - e * 0.75;
    gunes.color.copy(gunR(e)); gunes.intensity = 2.3 - e * 1.4;
    ofisIsik.intensity = e * a * 48; avluIsik.intensity = e * 60;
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
    const sokul = oran < 1 ? 1 - 0.27 * yumusak(1 - yakin, 0, 0.35) : 1;
    yakinS = sacik ? yakinS + (((oran < 1 ? 0.42 : 0.5) - ofisAc * 0.1) - yakinS) * (1 - Math.exp(-dt * 3)) : yakin * sokul;
    const yarim = Math.max(22, 24.5 / oran) * yakinS;
    pm.size = ((1.7 * boy) / (2 * yarim)) * cizer.getPixelRatio();
    kamera.left = -yarim * oran; kamera.right = yarim * oran; kamera.top = yarim; kamera.bottom = -yarim;
    // yazı geniş ekranda solda, telefonda altta: ada boş tarafa kayar
    panelE += ((paneldeyiz ? 1 : 0) - panelE) * (1 - Math.exp(-dt * 5));
    if (sacik) kamera.setViewOffset(en, boy, oran > 1 ? en * 0.19 * panelE : 0, oran > 1 ? 0 : boy * 0.33 * panelE, en, boy);
    else if (ortada) kamera.clearViewOffset();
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
    if (sacik) tuval.dataset.yer = `${yurX.toFixed(1)},${yurZ.toFixed(1)},${rota.length}`;
    if (sacik) {
      // etiketler nesnenin üstünde durur; ekran dışındaki ilk hedefinki kenarda bekler
      const ilkHedef = acildi ? -1 : gezi.findIndex((o) => o.g.visible && !o.alindi);
      gezi.forEach((o, i) => {
        const e1 = etiketler[i];
        if (!e1) return;
        iz.copy(o.g.position); iz.y += o.n.position.y + 1.95;
        iz.project(kamera);
        let x = (iz.x * 0.5 + 0.5) * en, y1 = (0.5 - iz.y * 0.5) * boy;
        const pay = e1.offsetWidth / 2 + 14, ust1 = en < 700 ? 190 : 60, alt1 = boy - (en < 700 ? 180 : 110);
        const disarda = x < pay || x > en - pay || y1 < ust1 || y1 > alt1;
        // gizli etiket de sahnenin içinde kalır, yoksa telefonda sahne yana kayar
        x = kirp(x, pay, en - pay); y1 = kirp(y1, ust1, alt1);
        e1.style.transform = `translate(${x.toFixed(1)}px,${y1.toFixed(1)}px) translate(-50%,-100%)`;
        e1.dataset.acik = o.g.visible && !o.alindi && !paneldeyiz && (!disarda || i === ilkHedef) ? "1" : "";
      });
    }

    if (toplanan !== sonNokta || durak !== sonDurak || Math.abs(e - sonAksam) > 0.008) {
      sonNokta = toplanan; sonAksam = e; sonDurak = durak;
      bildir({ nokta: toplanan, aksam: e, oyun: sacik, durak });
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
    oyna(x, a = false) {
      if (x === sacik) return;
      sacik = x;
      sonNokta = -1;
      yonX = yonY = 0;
      rota = [];
      acildi = a;
      paneldeyiz = false;
      gezi.forEach((o) => { o.alindi = false; o.f = 0; o.g.visible = false; });
      if (x) { yurX = 2.4; yurZ = 13.2; ust = false; }
    },
    git(i) {
      if (i < 0) rota = [];
      else if (sacik) rotaBul(GEZI[i][0], GEZI[i][1]);
    },
    tikla(x, y) {
      if (!sacik || paneldeyiz) return;
      const k = tuval.getBoundingClientRect();
      isin.setFromCamera(fare.set(((x - k.left) / k.width) * 2 - 1, 1 - ((y - k.top) / k.height) * 2), kamera);
      // önce karakterin kendisi, sonra üstten alta katlar
      iz.copy(oyuncu); iz.y += 1;
      if (isin.ray.distanceToPoint(iz) < 0.9) { if (!dy) hizY = 7.5; return; }
      // durak nesnesine parmakla basmak yeter
      const d = gezi.findIndex((o) => {
        if (!o.g.visible || o.alindi) return false;
        iz.copy(o.g.position); iz.y += 1;
        return isin.ray.distanceToPoint(iz) < 1.3;
      });
      if (d >= 0) return rotaBul(GEZI[d][0], GEZI[d][1]);
      for (const h of [...(ofisAc > 0.5 ? [KAT + 0.06] : []), GIR + 0.03, 0.12]) {
        duzlem.constant = -h;
        if (isin.ray.intersectPlane(duzlem, iz) && gecer(iz.x, iz.z) && Math.abs(zemin(iz.x, iz.z) - h) < 0.35) return rotaBul(iz.x, iz.z);
      }
      duzlem.constant = ust ? -KAT - 0.06 : -0.12;
      if (isin.ray.intersectPlane(duzlem, iz)) rotaBul(iz.x, iz.z);
    },
    panel(x) {
      paneldeyiz = x;
      yonX = yonY = 0;
    },
    etiketle(l) {
      etiketler = l;
    },
    yonver(x, y) {
      if (paneldeyiz) return;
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
