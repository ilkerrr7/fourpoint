/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck: three sitenin bağımlılığı değil, yalnızca bu dosya paketlenirken kurulur.
// Değişince, bu klasörde: sh paketle.sh
/**
 * Bomonti adası: ana sayfadaki ofis bölümünün izometrik oyunu.
 *
 * Kaydırma çubuğu (0..1) tek karakteri avludan kapıya, oradan 12 numaralı
 * ofise (ofis.ts) yürütür. Oyunda ziyaretçi kendi yürür: hizmetler ofisteki
 * dört istasyondadır (istasyon.ts). Dışarıda oturulur, mekânlarda bir şeyler
 * içilir, sevilen kedi peşe takılır; scooter aşağıdaki yoldan çerçevenin dışına
 * çıkarsa site sıradaki bölüme geçer.
 * Yerleşim ve tabelalar avlunun fotoğraflarındandır: solda cam bina, köşede
 * hardal bina, merdivenli dar giriş kanadı, Babylon'un uzun gri salonu, sağda
 * Kilimanjaro'nun tuğla köşeli binası, arkada cam kule.
 *
 * Eksenler: +x ekranda sağ aşağı, +z sol aşağı. Kameraya +x ve +z yüzleri görünür.
 */
import {
  BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CapsuleGeometry, CatmullRomCurve3, Color, ConeGeometry,
  CylinderGeometry, DirectionalLight, ExtrudeGeometry, HemisphereLight, IcosahedronGeometry, InstancedMesh, Object3D,
  Mesh, MeshBasicMaterial, MeshLambertMaterial, OrthographicCamera, PCFShadowMap, Plane, PlaneGeometry, PointLight, Points, PointsMaterial, Raycaster, Scene,
  Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3, WebGLRenderer, AdditiveBlending,
} from "three";
import { R, grup, kirp, parca, takim, yay, yazi, yumusak, zar, type Oturak } from "./kil";
import { maskotKur } from "./maskot";
import { DURMA, HY, IC_YOL, cikista, icGecer, icZemin, ofisKur } from "./ofis";
import { ISTASYONLAR } from "./istasyon";
import { simge } from "./simge";

/** durak: karakterin önünde durduğu istasyonun ya da mekânın ("m-…") adı; sahne: sunumun sahnesi; etki: çalışan mekân; cikti: scooter çerçevenin altından çıktı */
type Durum = { aksam: number; oyun: boolean; durak: string; iceride: boolean; sahne: number; etki: string; isikli: boolean; cikti: boolean; suruyor: boolean; yakin: string };
type Ada = {
  ilerle: (p: number) => void;
  /** Serbest gezinti: sayfa kaydırması yerine yön tuşu ya da parmak yürütür. */
  oyna: (acik: boolean) => void;
  /** Durağa kendisi yürür (dışarıdaysa önce kapıdan girer); boş ad durdurur */
  git: (ad: string) => void;
  /** Dokunulan yere yürür, kendine dokunulunca zıplar */
  /** Dönen: açılacak istasyon; açık istasyona basıldıysa "sonraki"; panel açıkken boş yere basıldıysa "kapat" */
  tikla: (x: number, y: number) => string;
  /** Panel açıkken sahne yana (telefonda yukarı) kayar, tuşlar karakteri oynatmaz */
  panel: (acik: boolean, genis?: boolean) => void;
  /** Sitenin ilk ekranı: oyun başlamıştır ama başlık durur, ada bütün görünür */
  basta: (acik: boolean) => void;
  /** İstasyonu ya da istasyondaki bir hizmeti öne alır: kamera yaklaşır, sürüklenince döner, dokununca zıplar; boş ad bırakır */
  bak: (id: string) => void;
  /** Öne alınan hizmeti çevirir (radyan) ya da zıplatır */
  cevirHizmet: (a: number) => void;
  hoplat: () => void;
  /** Fare neyin üstünde: ofiste istasyonun adı balon yazıyla çıkar */
  uzerinde: (x: number, y: number) => void;
  /** HTML etiketleri, ada göre; "balon" istasyon adını taşır */
  etiketle: (l: Record<string, HTMLElement | null>) => void;
  /** Ekrandaki yön, -1..1: x sağ, y yukarı */
  yonver: (x: number, y: number) => void;
  /** Sahnenin dönüşü, radyan (en çok yarım) */
  cevir: (a: number) => void;
  zipla: () => void;
  /** Resim çekerken: yazıya yer açmadan, tam ortadan */
  ortala: () => void;
  /** Denemede karakterin yeri */
  yer: () => [number, number, boolean];
  /** Denemede: ofisin içine ışınlar */
  isinla: (x: number, z: number) => void;
  oynat: (acik: boolean) => void; kapat: () => void;
  /** Sunum sahnelerinin kaydırmadaki yeri, 0..1 */
  sahneler: number[];
  /** Mekânda yapılacak iş: sahneye çık, masaya otur, ışıkları yak. Başladıysa yeniden basmak bir yudum ya da alkıştır; yürüyünce biter */
  yap: (ad: string) => void };

export function adaSahnesi(tuval: HTMLCanvasElement, hareketsiz: boolean, bildir: (d: Durum) => void, ses: (ad: string) => void = () => {}): Ada {
  const cizer = new WebGLRenderer({ canvas: tuval, antialias: true, alpha: true, powerPreference: "high-performance" });
  cizer.shadowMap.enabled = true;
  cizer.shadowMap.type = PCFShadowMap;
  cizer.shadowMap.autoUpdate = false;
  const ana = new Scene(), sahne = grup(ana);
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
  for (let i = 0; i < 80; i++) {
    const x = -14 + r() * 29, v = -7 + r() * 14.6;
    z.ekle(new BoxGeometry(0.55, 0.04, 0.24).rotateY(r() > 0.5 ? 0 : Math.PI / 2).translate(Math.round(x * 2) / 2, 0.105, Math.round(v * 2) / 2), "#DECBB1", "kil", 0);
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
  const MASA: [number, number, string][] = [[-6.9, 0.6, R.krem], [-6.7, -2.3, R.krem], [-6.9, 3.5, ""], [6.9, -2.6, R.krem], [9.2, 0.2, ""], [12.4, 4.2, R.krem], [10.3, 6.2, ""], [2.1, -2.9, R.krem]];
  for (const [x, v, s] of MASA) z.masa(x, 0.1, v, s);
  // kapı önü: ahşap zemin, çalılar, paletten banklar, kırmızı beyaz dubalar
  z.kutu(-6.6, 0, 10.2, 6.4, 0.16, 3, R.ahsap, 0.03);
  for (let x = -9.5; x < -3.5; x += 0.5) z.kutu(x, 0.15, 10.2, 0.05, 0.03, 2.9, R.ahsapKoyu, 0);
  for (const [x, v, b] of [[-9.2, 8.3, 0.5], [-8.3, 8.2, 0.62], [-7.3, 8.3, 0.55], [-6.3, 8.2, 0.6], [6.6, 9.9, 0.5], [7.5, 10.1, 0.58], [8.5, 9.9, 0.48]]) z.top(x, 0.35, v, b, R.yaprakKoyu).top(x + 0.3, 0.55, v + 0.15, b * 0.65, R.yaprak);
  const bank = (x: number, v: number) => {
    z.kutu(x, 0.42, v, 2, 0.14, 0.62, R.ahsap, 0.03);
    for (const d of [-0.8, 0.8]) z.kutu(x + d, 0.1, v, 0.14, 0.34, 0.56, R.ahsapKoyu, 0);
    for (const d of [-0.5, 0.5]) T.tabure.push({ x: x + d, y: 0.56, z: v, yon: 0 });
  };
  bank(-7.9, 10); bank(-5, 10); bank(3.4, 9.2);
  for (const x of [-2.9, 4.9]) z.silindir(x, 0, 11.4, 0.12, 0.14, 0.34, R.tugla, 12).silindir(x, 0.34, 11.4, 0.11, 0.12, 0.26, "#fff", 12).silindir(x, 0.6, 11.4, 0.1, 0.11, 0.26, R.tugla, 12);
  z.bitir(sahne);
  /* scooter: binilir, sürülür, inilen yerde kalır. Önü +z */
  const scooter = grup(sahne);
  {
    const q = new Kova();
    for (const d of [-0.62, 0.62]) q.ekle(new TorusGeometry(0.24, 0.1, 8, 18).translate(d, 0.34, 0), R.lacivert);
    q.kutu(-0.38, 0.4, 0, 0.85, 0.42, 0.42, R.gok, 0.18).kutu(0.1, 0.32, 0, 0.7, 0.12, 0.4, R.gok, 0.05).kutu(-0.35, 0.82, 0, 0.72, 0.14, 0.36, R.ahsapKoyu, 0.07);
    q.ekle(new CylinderGeometry(0.06, 0.06, 1, 8).rotateZ(0.25).translate(0.55, 0.83, 0), R.krem).kutu(0.42, 1.26, 0, 0.1, 0.08, 0.62, R.lacivert, 0.04).top(0.58, 1.12, 0, 0.13, "#fff", "ampul", 1);
    const g = grup(scooter);
    q.bitir(g);
    g.rotation.y = -Math.PI / 2;
    scooter.position.set(6.4, 0.02, 13.4);
    scooter.rotation.y = Math.PI / 2;
  }

  /* ---- çerçevenin dışına tek çıkış: adanın alt köşesinden ekranın altına inen yol, yalnızca oyunda ---- */
  const EGIM = 0.13, RB = 14.7, PARK = 8.4;
  const rampa = grup(sahne);
  {
    const q = new Kova(), L = PARK + 1.9;
    q.kutu(0, -0.3, L / 2, 3.6, 0.3, L, R.yol, 0.04).kutu(-1.8, -0.34, L / 2, 0.16, 0.5, L, R.krem, 0.03).kutu(1.8, -0.34, L / 2, 0.16, 0.5, L, R.krem, 0.03);
    for (let i = 0; i < 2; i++) for (const d of [-1, 1]) q.ekle(new BoxGeometry(0.9, 0.04, 0.26).rotateY(d * 0.7).translate(d * 0.3, 0.02, 2.4 + i * 3), R.hardal, "kil", 0);
    // park yeri: mavi zemin, beyaz çerçeve, iki duba
    q.kutu(0, 0.01, PARK, 2.9, 0.03, 2.5, R.krem, 0).kutu(0, 0.03, PARK, 2.6, 0.03, 2.2, R.mavi, 0);
    for (const d of [-1.3, 1.3]) q.silindir(d, 0, L - 0.35, 0.1, 0.13, 0.6, R.lacivert, 10).top(d, 0.66, L - 0.35, 0.13, R.gok, "kil", 1);
    q.bitir(rampa);
    rampa.rotation.set(EGIM, Math.PI / 4, 0, "YXZ");
    rampa.position.set(RB, 0.05, RB);
    rampa.visible = false;
  }

  /* ---- giriş ölçüleri ---- */
  const KAT = 4.3, GIR = 1.4, ON = -7.8, CAMK = -9.3, ARKA = -14.6, OSOL = -14.6, OSAG = -6.3, KSAG = -1.6, KX = -3.95;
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
  const TERAS: [number, number, string][] = [[0.7, -7.6, ""], [7.4, -7.5, R.hardal]];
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
  k2.bitir(sahne);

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

  /* ---- giriş kanadının ve hardal binanın cephesi, çatıları ---- */
  const dam = grup(sahne);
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
    for (const x of [-12.6, -10.5]) kc.kemer("z", x, 1.35, ON, 0.9, 1.6, R.tugla);
    kc.serp("z", OSOL + 0.5, OSAG - 0.4, 1, 6.4, ON, 20, [R.hardalKoyu, "#EFC36C"]);
    for (const yy of [3.2, 2.72]) kc.kutu(-7.3, yy, ON + 0.14, 1.95, 0.42, 0.14, R.gece, 0.03);
    kc.kutu(OSAG - 0.1, KAT, (ARKA + ON) / 2 - 0.12, 0.2, 2.5, ON - ARKA - 0.26, R.hardal, 0);
    // üstünde koyu çıtalı kat
    const DX = M - 0.4, DZ = (ARKA + ON) / 2 - 0.9;
    kd.kutu(M, -0.5, (ARKA + ON) / 2 - 0.12, G - 0.05, 0.16, ON - ARKA - 0.3, R.cizgi, 0).kutu(DX, -0.35, DZ, G - 1.2, 1.5, 4.4, R.gece, 0.04);
    for (let x = DX - G / 2 + 0.75; x < DX + G / 2 - 0.6; x += 0.3) kd.kutu(x, -0.3, DZ + 2.24, 0.1, 1.4, 0.08, R.cinko, 0);
    for (let v = DZ - 2.1; v < DZ + 2.2; v += 0.3) kd.kutu(DX + G / 2 - 0.57, -0.3, v, 0.08, 1.4, 0.1, R.cinko, 0);
  }
  dam.position.y = KAT + 3;
  kc.bitir(sahne); kd.bitir(dam);

  /* ---- tabelalar: mekânların adı, düz yazıyla ---- */
  const tabela = (t: string, h: number, renk: string, x: number, yy: number, v: number, dikey = false, yan = false) => {
    const o = yazi(t, h, renk, dikey);
    o.position.set(x, yy, v);
    if (yan) o.rotation.y = Math.PI / 2;
    sahne.add(o);
    return o;
  };
  tabela("babylon", 1, "#3FE07A", 1.5, 4.86, -8.28);
  tabela("KILIMANJARO", 0.3, "#FFE2A8", 10.3, 3.3, -1.25, true);
  tabela("bomontiada", 0.5, R.lacivert, 5, 1.62, -5.36);
  tabela("THE POPULIST", 0.62, "#FFFFFF", -8.36, 5.82, 1.3, false, true);
  tabela("PLAZA CUBES", 0.27, "#FFE2A8", -7.3, 3.42, ON + 0.27);
  tabela("OFİS 12", 0.27, "#FFE2A8", -7.3, 2.94, ON + 0.27);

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

  const { nokta, poz, otur, yudum, birak } = maskotKur(ana);

  /* ---- avlunun kedisi ---- */
  const kedi = grup(ana), KEDI_EV = [4.9, 3.6] as const;
  {
    const q = new Kova();
    q.ekle(new CapsuleGeometry(0.17, 0.34, 4, 12).rotateX(Math.PI / 2).translate(0, 0.26, 0), R.krem).top(0, 0.5, 0.34, 0.19, R.krem).top(0.02, 0.36, -0.1, 0.17, R.hardal);
    for (const x of [-0.1, 0.1]) q.ekle(new ConeGeometry(0.07, 0.15, 4).translate(x, 0.7, 0.33), R.hardal).top(x * 0.7, 0.53, 0.51, 0.028, R.lacivert, "kil", 1);
    q.bitir(kedi);
    kedi.position.set(KEDI_EV[0], 0.13, KEDI_EV[1]);
    kedi.rotation.y = -1.9;
  }
  const kuyruk = grup(kedi);
  parca(new TubeGeometry(new CatmullRomCurve3([new Vector3(0, 0, 0), new Vector3(0, 0.1, -0.22), new Vector3(0, 0.36, -0.3)]), 10, 0.045, 6), R.hardal, kuyruk);
  kuyruk.position.set(0, 0.28, -0.3);

  /* ---- yol ---- */
  const yol = new CatmullRomCurve3(
    ([[11.5, 12.6], [7, 12.75], [2.2, 13], [0.6, 12.2], [0.35, 10.2], [0.3, 7.4], [-0.8, 4.4], [-2.6, 1.6], [-3.8, -0.8], [-3.95, -3.2], [-3.95, -5.2], [-3.95, -7.7]] as [number, number][])
      .map(([x, v]) => new Vector3(x, 0, v)), false, "centripetal");
  yol.arcLengthDivisions = 600;
  const UZUN = yol.getLength();
  const icYol = new CatmullRomCurve3(IC_YOL.map(([x, v]) => new Vector3(x, 0, v)), false, "centripetal");
  icYol.arcLengthDivisions = 400;
  const IC_UZUN = icYol.getLength();
  /** Kaydırmada kapıdan geçilen an */
  const PK = 0.34;
  let iceride = false, ofis: ReturnType<typeof ofisKur> | null = null;
  /** Ofis ilk gerektiğinde kurulur, hizmetler sonraki karelerde birer birer */
  const ofisAl = () => {
    if (!ofis) { ofis = ofisKur(ana); ofis.g.visible = false; }
    return ofis;
  };
  const rampada = (x: number, v: number) => x + v > RB * 2 && Math.abs(x - v) < 2.3;
  /** Zeminin yüksekliği: avlu, basamak, teras; içeride ofis.ts bilir */
  const zemin = (x: number, v: number) => {
    if (iceride) return icZemin(x, v);
    if (rampada(x, v)) return 0.06 - Math.max(0, (x + v) / Math.SQRT2 - RB * Math.SQRT2) * Math.tan(EGIM);
    if (x > -5.9 && x < 8.8 && (v < -6.6 || (x > -2 && v < -5.5))) return GIR + 0.03;
    if (x > -5.9 && x < -2 && v < -3.35) return 0.12 + kirp((-3.35 - v) / 3.3) * (GIR - 0.09);
    return v > 12.3 ? 0.02 : 0.12;
  };
  const enYakin = (yol: CatmullRomCurve3, x: number, v: number) => {
    let e = 0, m = 1e9;
    for (let i = 0; i <= 400; i++) {
      const q = yol.getPointAt(i / 400), d = (q.x - x) ** 2 + (q.z - v) ** 2;
      if (d < m) { m = d; e = i / 400; }
    }
    return e;
  };
  /* Sunumun ofisteki durakları: üç hizmet bölümü ve masa */
  const DURAK = [enYakin(icYol, -11.5, -0.7), enYakin(icYol, -1.5, -0.7), enYakin(icYol, 10, -0.7)];
  /* Sunum: başlık, avlu, Babylon, giriş, üç hizmet bölümü, masa. */
  const DIS = (x: number, v: number) => 0.05 + enYakin(yol, x, v) * (PK - 0.05), IC = (u: number) => PK + (u + 0.006) * (0.93 - PK);
  const SAHNE = [0, DIS(0.3, 7.4), DIS(-2.6, 1.6), PK - 0.032, IC(DURAK[0]), IC(DURAK[1]), IC(DURAK[2]), 1];
  /* Avludaki mekânlar: karakterin durduğu yer ve tabelanın yeri. Adlar BomontiAda.tsx ile aynıdır. */
  const MEKAN: { ad: string; x: number; z: number; t: [number, number, number] }[] = [
    { ad: "m-giris", x: 0.5, z: 10.9, t: [0.5, 2.6, 10.9] },
    { ad: "m-populist", x: -5.3, z: 3.3, t: [-8.4, 5.2, 1.3] },
    { ad: "m-babylon", x: 4.4, z: -6.6, t: [1.5, 4.9, -8.3] },
    { ad: "m-kilimanjaro", x: 10.7, z: 0.9, t: [11.4, 4.2, -1.3] },
  ];
  /* Ofisin durakları: dört istasyon. Yazı yok, yerinde nabız atan bir halka var. */
  const halkaM = new MeshBasicMaterial({ color: R.gok, transparent: true });
  const gezi = DURMA.map(({ ad, x, z: v }) => {
    const g = grup(ana), n = grup(g), sade = ad === "quick_action";
    if (sade) { simge(n, T, "balon"); n.scale.setScalar(1.25); }
    g.position.set(x, icZemin(x, v), v);
    g.visible = false;
    const h = new Mesh(new TorusGeometry(0.8, 0.07, 8, 40).rotateX(Math.PI / 2), halkaM.clone()), d = new Mesh(new TorusGeometry(0.8, 0.035, 6, 40).rotateX(Math.PI / 2), halkaM.clone());
    h.position.y = d.position.y = 0.06;
    g.add(h, d);
    return { ad, sade, g, n, halka: h, dalga: d };
  });

  const mekan = MEKAN.map((m) => {
    const g = grup(sahne);
    g.position.set(m.x, zemin(m.x, m.z) + 0.07, m.z);
    g.visible = false;
    const h = new Mesh(new TorusGeometry(0.62, 0.06, 8, 36).rotateX(Math.PI / 2), halkaM.clone());
    (h.material as MeshBasicMaterial).color.set(R.hardal);
    g.add(h);
    return { ...m, g };
  });
  /* Babylon'un sahne ışıkları: terasa inen dört renkli huzme */
  const huzme = ["#3FE07A", R.gok, "#FF6FA8", R.hardal].map((k, i) => {
    const g = grup(sahne), h = new Mesh(new ConeGeometry(0.95, 4.6, 24, 1, true).translate(0, -2.3, 0), new MeshBasicMaterial({ color: k, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, side: 2 }));
    g.position.set(1.4 + i * 2, GIR + 4.4, -7.2);
    g.add(h);
    return { g, m: h.material as MeshBasicMaterial };
  });
  /* Masaya gelenler: soğuk içecek, Kilimanjaro'da yanında tabak */
  const ikram = [grup(sahne), grup(sahne)], icYer = new Vector3();
  {
    const a = new Kova(), b = new Kova();
    a.silindir(0, 0, 0, 0.13, 0.1, 0.34, R.gok, 16).silindir(0, 0.3, 0, 0.12, 0.12, 0.05, "#fff", 16).kutu(0.05, 0.28, 0, 0.03, 0.3, 0.03, R.tugla, 0).top(-0.1, 0.38, 0, 0.07, R.hardal);
    b.silindir(0, 0, 0, 0.34, 0.24, 0.06, "#fff", 24).top(-0.08, 0.1, 0.04, 0.13, R.tugla).top(0.1, 0.09, 0.08, 0.1, R.hardal).top(0.05, 0.1, -0.11, 0.11, R.yaprak).top(0.17, 0.08, -0.04, 0.06, R.yaprakAcik);
    a.bitir(ikram[0]); b.bitir(ikram[1]);
    ikram.forEach((g) => { g.visible = false; });
  }
  /* Açılan hizmet: kameranın öne aldığı sergi */
  const secili = { ist: "", id: "", acik: false, f: 0, don: 0, hedef: 0, hop: 0, x: 0, z: 0 };
  let etki = "", etkiF = 0, isikli = false, sevgi = 0, sunumSahne = 0, sonSahne = -1, sonEtki = "-";
  const kalpler = [0, 1, 2].map((i) => {
    const s = new Shape();
    s.moveTo(0, -0.16); s.bezierCurveTo(-0.3, 0.04, -0.14, 0.24, 0, 0.1); s.bezierCurveTo(0.14, 0.24, 0.3, 0.04, 0, -0.16);
    const o = parca(new ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: false }), i % 2 ? R.gok : R.tugla, ana);
    o.rotation.y = Math.PI / 4;
    o.visible = false;
    return o;
  });

  /* ---- küçük parçalar: toz, konfeti, ışıltı. Ölen tanenin boyu sıfırdır, yeri yenisine kalır ---- */
  type Tane = { x: number; y: number; z: number; a: number; b: number; c: number; omur: number; son: number; boy: number; agir: number; don: number };
  const tk = new Object3D(), tRenk = new Color();
  const kume = (geo: BufferGeometry, n: number) => {
    const m = new InstancedMesh(geo, new MeshBasicMaterial(), n), l: Tane[] = [];
    m.frustumCulled = false;
    m.visible = false;
    for (let i = 0; i < n; i++) { l.push({ x: 0, y: 0, z: 0, a: 0, b: 0, c: 0, omur: 1, son: 1, boy: 0, agir: 0, don: 0 }); m.setColorAt(i, tRenk.set("#fff")); }
    ana.add(m);
    let sira = 0;
    return {
      at(renk: string, t: Omit<Tane, "omur" | "don">) {
        if (hareketsiz) return;
        m.setColorAt(sira, tRenk.set(renk).multiplyScalar(iceride ? 0.95 : 1 - aksam * 0.25));
        m.instanceColor.needsUpdate = true;
        l[sira] = { ...t, omur: 0, don: Math.random() * 6 };
        sira = (sira + 1) % n;
        m.visible = true;
      },
      kare(dt: number) {
        if (!m.visible) return;
        let canli = false;
        l.forEach((t, i) => {
          t.omur += dt;
          const f = t.omur / t.son;
          if (f < 1) {
            canli = true;
            t.b -= t.agir * dt;
            const s = Math.exp(-dt * 1.6);
            t.a *= s; t.c *= s;
            t.x += t.a * dt; t.y += t.b * dt; t.z += t.c * dt;
          }
          tk.position.set(t.x, t.y, t.z);
          tk.rotation.set(t.don + t.omur * 5, t.don * 2 + t.omur * 3, 0);
          tk.scale.setScalar(f < 1 ? t.boy * Math.min(1, f * 8) * (1 - f * f) : 0);
          tk.updateMatrix();
          m.setMatrixAt(i, tk.matrix);
        });
        m.instanceMatrix.needsUpdate = true;
        m.visible = canli;
      },
    };
  };
  const tozlar = kume(new IcosahedronGeometry(1, 1), 60), pullar = kume(new BoxGeometry(1, 0.18, 0.62), 150), isiltilar = kume(new IcosahedronGeometry(1, 0), 70);
  const KONFETI = [R.mavi, R.gok, R.hardal, R.tugla, "#FFFFFF", "#3FE07A"];
  const rast = (a: number) => (Math.random() - 0.5) * 2 * a;
  const toz = (x: number, y: number, v: number, n: number, guc: number) => {
    for (let i = 0; i < n; i++) { const a = (i / n) * 6.28 + rast(0.4); tozlar.at(iceride ? "#E9DCC8" : R.krem, { x, y: y + 0.08, z: v, a: Math.cos(a) * guc, b: 0.5 + Math.random() * 0.4, c: Math.sin(a) * guc, son: 0.5 + Math.random() * 0.25, boy: 0.1 + Math.random() * 0.07, agir: 0.6 }); }
  };
  const konfeti = (x: number, y: number, v: number, n: number, guc = 1) => {
    for (let i = 0; i < n; i++) pullar.at(KONFETI[i % KONFETI.length], { x: x + rast(0.4), y, z: v + rast(0.4), a: rast(4.2) * guc, b: (4 + Math.random() * 3.5) * guc, c: rast(4.2) * guc, son: 1.5 + Math.random() * 0.9, boy: (0.13 + Math.random() * 0.08) * (iceride ? 1 : 1.7), agir: 6.5 });
  };
  const parilti = (x: number, y: number, v: number, n: number, yay1: number, renkler = [R.hardal, R.gok, "#FFFFFF"]) => {
    for (let i = 0; i < n; i++) { const a = (i / n) * 6.28 + rast(0.3); isiltilar.at(renkler[i % renkler.length], { x: x + Math.cos(a) * yay1, y: y + rast(0.5), z: v + Math.sin(a) * yay1, a: Math.cos(a) * 1.3, b: 1 + Math.random() * 1.3, c: Math.sin(a) * 1.3, son: 0.7 + Math.random() * 0.5, boy: 0.06 + Math.random() * 0.06, agir: 0.4 }); }
  };
  /* akşam avluda dolaşan ateş böcekleri */
  const BOCEK = 26, bYer = new Float32Array(BOCEK * 3), bg = new BufferGeometry();
  bg.setAttribute("position", new BufferAttribute(bYer, 3));
  const bm = new PointsMaterial({ map: isilti, transparent: true, depthWrite: false, blending: AdditiveBlending, sizeAttenuation: false, opacity: 0 });
  const bocekler = new Points(bg, bm);
  bocekler.frustumCulled = false;
  sahne.add(bocekler);
  let oncekiAdim = 0, adimAn = 0, oncekiDy = 0, oncekiBin = false, oncekiDurak = "", dumanAn = 0, konfetiAn = 0;

  /* dokunulan yer: karakter varana kadar orada bir halka durur */
  const varis = new Mesh(new TorusGeometry(0.42, 0.07, 8, 32).rotateX(Math.PI / 2), new MeshBasicMaterial({ color: R.mavi }));
  varis.visible = false;
  ana.add(varis);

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
  const neon = new PointLight("#3FE07A", 0, 7);
  sahne.updateMatrixWorld();
  ana.add(gok, gunes, gunes.target, ofisIsik, avluIsik, neon);
  const isiklar = () => {
    if (iceride) { ofisIsik.position.set(-10.5, 7.2, -4); avluIsik.position.set(1, 6.6, 3); neon.position.set(10.5, 7.2, -4); neon.color.set("#FFC98A"); neon.distance = 15; }
    else { ofisIsik.position.set(3.6, 3.4, -6.4); avluIsik.position.set(1, 5.2, 1.5); neon.position.set(1.2, 4.9, -7.4); neon.color.set("#3FE07A"); neon.distance = 7; }
  };
  isiklar();

  /* ---- kapıdan geçerken kararan perde ---- */
  const perde = new Mesh(new PlaneGeometry(400, 400), new MeshBasicMaterial({ color: R.lacivert, transparent: true, opacity: 0, depthTest: false, depthWrite: false }));
  perde.renderOrder = 999;
  perde.visible = false;
  ana.add(perde);
  const renk = (a: string, b: string) => {
    const A = new Color(a), B = new Color(b), o = new Color();
    return (t: number) => o.copy(A).lerp(B, t);
  };
  const gokR = renk("#FFFFFF", "#A9B6E6"), yerR = renk("#E8C9A4", "#C08A62"), gunR = renk("#FFF1D8", "#FFB98A");
  const camR = renk("#8FC4E4", "#E89A3C"), camI = renk("#16405C", "#E08A28"), ampR = renk("#FFF6E2", "#FFD582");

  /* ---- kamera ---- */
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

  let hedef = 0, p = hareketsiz ? 1 : 0, ilk = true, kare = 0, acik = false, son = 0, hiz = 0, yon = -Math.PI / 2, sonAksam = -1, sonU = 0, sayac = 0;
  const ileri = new Vector3();
  let sacik = false, yurX = 0, yurZ = 0, dy = 0, hizY = 0, oyunFaz = 0, aksam = 0, sapma = 0, sapmaHedef = 0;
  let yonX = 0, yonY = 0;
  const iz = new Vector3(), isin = new Raycaster(), fare = new Vector2(), duzlem = new Plane(new Vector3(0, 1, 0), 0);
  const oyuncu = new Vector3(), bakan = new Vector3(), yonKam = new Vector3();
  let yakinS = 1, ortada = false, sonIceride = false;
  /** Yürünemeyen yerler: x0, z0, x1, z1 */
  const DUVAR: [number, number, number, number][] = [
    [-15.3, -15, -5.9, -7.8], [-1.6, -14.5, 9, -8.3], [-15.3, -3.8, -8.4, 6.2], [10.2, -15.6, 15.9, -1.5],
    [-6.1, -7.8, -5.7, -3.4], [-2.2, -6.4, -1.9, -3.4], [-2.2, -5.75, 8.9, -5.35], [8.5, -8.5, 9, -5.4], [2.7, -8.1, 3.1, -7.7], [5.8, -8.1, 6.2, -7.7],
    [-15.2, 8.2, -10, 9], [5.4, 8.2, 15.2, 9], [8, 2.2, 10, 4.2], [-9.4, 7.8, -5.9, 8.7], [6.2, 9.5, 9, 10.5], [-8.9, 9.7, -6.9, 10.3], [-6, 9.7, -4, 10.3], [2.4, 8.9, 4.4, 9.5],
    ...[...MASA, ...TERAS].map(([x, v]) => [x - 0.6, v - 0.6, x + 0.6, v + 0.6] as [number, number, number, number]),
  ];
  const icinde = (l: [number, number, number, number][], x: number, v: number, pay: number) =>
    l.some(([a, b, c, e]) => x > a - pay && x < c + pay && v > b - pay && v < e + pay);
  const KAPI: [number, number] = [KX, ON - 0.1];
  const gecer = (x: number, v: number) => {
    if (iceride) return icGecer(x, v);
    if (x < KSAG && x > OSOL && v < ON + 0.3) return Math.abs(x - KX) < 0.7 && v > ON - 0.5;
    if (biniyor && rampada(x, v)) return true;
    const kose = Math.hypot(Math.max(0, Math.abs(x) - 12.6), Math.max(0, Math.abs(v - 0.5) - 12));
    // scooter basamak çıkmaz
    return Math.abs(x) < 16.3 && v > -15 && v < 16.3 && kose < 3.9 && !(biniyor && zemin(x, v) > 0.2) && !icinde(DUVAR, x, v, 0.3);
  };
  /* Varınca yapılacak iş: otur, bin; kapıdan geçince sürecek yolculuk: bekleyen */
  let is: { tur: "otur"; yer: Oturak } | { tur: "bin" } | null = null;
  let oturan: Oturak | null = null, biniyor = false, bekleyen = "", gecis = 0, gecisYon = 0, yakinOturak: Oturak | null = null;
  const oturaklar = () => (iceride ? [] : T.tabure.filter((o) => o.y < 2.4)); // ofisin koltukları dekor
  /* Sevilen kedi arkadaş olur: geçilen yerlerden (patika) peşten gelir */
  let dost = false, kediFaz = 0, kediHiz = 0, patika: [number, number][] = [];
  /* Mekânda içilen: son yudumdan geçen süre */
  let yudumAn = 0, yudumSes = false;
  /* Aşağıdaki yola giren scooter kendi iner, kamera arkasında kalır */
  let iniyor = false, cikti = false, sonCikti = false, sonBin = false, yakinIst = "", sonYakin = "", parkAn = 0, ustunde1 = "";
  /* Kendi yürür: 0,4'lük ızgarada en kısa yol, sonra köşeleri düzeltilir */
  const A0 = -17.2, AD = 0.4, AN = 87;
  let rota: [number, number][] = [], takildi = 0, deneme = 0, paneldeyiz = false, panelE = 0, genisP = false, genisE = 0, basta1 = false, bastaE = 0, durak = "", sonDurak = "-", etiketler: Record<string, HTMLElement | null> = {};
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
  const kalk = () => { oturan = null; is = null; ikram.forEach((g) => { g.visible = false; }); if (etki !== "m-giris") etki = ""; };
  /** Mekânın en yakın masası ve yüzü kameraya dönük taburesi */
  const masaBul = (x: number, v: number) => {
    const m = [...MASA].sort((a, b) => Math.hypot(a[0] - x, a[1] - v) - Math.hypot(b[0] - x, b[1] - v))[0];
    return { m, o: T.tabure.filter((a) => a.y < 1 && Math.hypot(a.x - m[0], a.z - m[1]) < 1.1).sort((a, b) => a.x + a.z - b.x - b.z)[0] };
  };
  const in1 = () => {
    if (!biniyor) return;
    biniyor = false;
    if (rampada(yurX, yurZ)) yurX = yurZ = RB - 0.6;
    scooter.position.set(yurX, zemin(yurX, yurZ), yurZ);
    scooter.rotation.y = yon;
    // yanına in
    const a = yon + Math.PI / 2;
    for (const k of [1, -1]) if (gecer(yurX + Math.sin(a) * 0.8 * k, yurZ + Math.cos(a) * 0.8 * k)) { yurX += Math.sin(a) * 0.8 * k; yurZ += Math.cos(a) * 0.8 * k; break; }
  };
  const gitDurak = (ad: string) => {
    const m = MEKAN.find((a) => a.ad === ad);
    if (m) { if (!iceride) { kalk(); in1(); rotaBul(m.x, m.z); } return; }
    const o = gezi.find((g) => g.ad === ad);
    if (!o && ad !== "ofis") return;
    kalk();
    if (iceride) return void (o ? rotaBul(o.g.position.x, o.g.position.z) : 0);
    in1();
    bekleyen = ad;
    if (o && !gecisYon) { rota = []; gecisYon = 1; }
    else rotaBul(...KAPI);
  };
  /** Kapıdan geçir: perde tam karanlıkken çağrılır */
  const gecir = (ic: boolean) => {
    iceride = ic;
    rota = [];
    const hd = ic && ISTASYONLAR.findIndex((i) => i.id === bekleyen), y1 = hd !== false && hd >= 0 ? DURMA[hd] : null;
    [yurX, yurZ] = y1 ? [y1.x - 2, y1.z + 0.9] : ic ? IC_YOL[1] : [KX, -6.4];
    if (y1 && !icGecer(yurX, yurZ)) [yurX, yurZ] = [y1.x, y1.z];
    yon = ic ? -Math.PI / 2 : 0;
    patika = [];
    if (dost) kedi.position.set(yurX + (ic ? 0.9 : 0.5), zemin(yurX, yurZ), yurZ + (ic ? 0.3 : -0.6));
    oyuncu.set(yurX, zemin(yurX, yurZ), yurZ);
    bakan.copy(oyuncu).y += 1.4;
    const ad = bekleyen;
    bekleyen = "";
    if (ic && ad && ad !== "ofis") gitDurak(ad);
  };
  const adim = (mx: number, mz: number, dt: number) => {
    const x0 = yurX, z0 = yurZ;
    if (gecer(yurX + mx, yurZ)) yurX += mx;
    if (gecer(yurX, yurZ + mz)) yurZ += mz;
    const g = Math.hypot(yurX - x0, yurZ - z0);
    oyunFaz += g * 2.5;
    yon += Math.atan2(Math.sin(Math.atan2(mx, mz) - yon), Math.cos(Math.atan2(mx, mz) - yon)) * (1 - Math.exp(-dt * 12));
    return g;
  };
  const yurut = (dt: number) => {
    const H = biniyor ? 10 : iceride ? 7 : 5.4;
    if (biniyor && !iniyor && yurX + yurZ > RB * 2 + 2.6) { iniyor = true; rota = []; ses("motor"); }
    if (iniyor) {
      if (!biniyor) { parkAn += dt; if (parkAn > 1.1) cikti = true; return 0; }
      const son1 = RB + PARK * Math.SQRT1_2, kalan = son1 - (yurX + yurZ) / 2;
      if (kalan < 0.06) {
        // scooter kendini park eder: yana döner, karakter iner
        biniyor = false; parkAn = 0;
        scooter.position.set(son1 - 0.3, zemin(son1, son1), son1 + 0.3);
        scooter.rotation.y = -Math.PI / 4;
        yurX = son1 + 0.55; yurZ = son1 - 0.55; yon = Math.PI / 4;
        oyuncu.set(yurX, zemin(yurX, yurZ), yurZ);
        ses("varis"); parilti(son1, oyuncu.y + 0.6, son1, 18, 1.4);
        return 0;
      }
      const k = Math.min(kalan, Math.min(H + 2, 1.2 + kalan * 2.4) * dt * Math.SQRT1_2);
      yurX += k; yurZ += k;
      yurX += (yurX < yurZ ? 1 : -1) * Math.min(Math.abs(yurX - yurZ), dt * 3);
      yon += Math.atan2(Math.sin(Math.PI / 4 - yon), Math.cos(Math.PI / 4 - yon)) * (1 - Math.exp(-dt * 8));
      hizY = dy = 0;
      oyuncu.set(yurX, zemin(yurX, yurZ) + 0.36, yurZ);
      return 1;
    }
    if (gecisYon) {
      // kapı: karar, geç, aç
      gecis += dt * 4 * (gecisYon > 0 ? 1 : -1);
      if (gecisYon > 0 && gecis >= 1) { gecir(!iceride); gecisYon = -1; }
      else if (gecisYon < 0 && gecis <= 0) { gecis = 0; gecisYon = 0; }
    }
    if (yonX || yonY) { rota = []; bekleyen = ""; kalk(); }
    else if (rota.length && gecisYon <= 0) {
      const dx = rota[0][0] - yurX, dz = rota[0][1] - yurZ, u = Math.hypot(dx, dz);
      if (u < 0.16) { rota.shift(); deneme = 0; }
      else {
        const k = Math.min(1, u / (H * 0.9 * dt)) * H * dt, g = adim((dx / u) * k, (dz / u) * k, dt);
        takildi = g < k * 0.2 ? takildi + dt : 0;
        if (takildi > 0.6) { const s = rota[rota.length - 1]; rota = []; if (deneme++ < 2) rotaBul(s[0], s[1]); }
      }
      if (!rota.length && is) {
        if (is.tur === "otur" && Math.hypot(is.yer.x - yurX, is.yer.z - yurZ) < 1.9) oturan = is.yer;
        else if (is.tur === "bin" && Math.hypot(scooter.position.x - yurX, scooter.position.z - yurZ) < 1.9) { biniyor = true; yurX = scooter.position.x; yurZ = scooter.position.z; yon = scooter.rotation.y; }
        is = null;
      }
    }
    const kendi = rota.length > 0;
    let g = Math.hypot(yonX, yonY);
    if (g > 1) { yonX /= g; yonY /= g; g = 1; }
    if (g > 0.08 && gecisYon <= 0) {
      // ekrandaki yukarı, sahnede kameradan uzağa düşer
      const a = Math.PI / 4 + sapma, sx = Math.cos(a), sz = -Math.sin(a), ix = -Math.sin(a), iz = -Math.cos(a);
      adim((sx * yonX + ix * yonY) * H * dt, (sz * yonX + iz * yonY) * H * dt, dt);
    }
    if (!gecisYon && (iceride ? cikista(yurX, yurZ) : Math.abs(yurX - KX) < 0.8 && yurZ < ON + 0.15)) gecisYon = 1;
    hizY -= 22 * dt;
    dy = Math.max(0, dy + hizY * dt);
    if (!dy) hizY = 0;
    if (oturan) { oyuncu.set(oturan.x, oturan.y - 0.5, oturan.z); yon = oturan.yon; }
    else oyuncu.set(yurX, zemin(yurX, yurZ) + (biniyor ? 0.36 : 0), yurZ);
    return kendi || g > 0.08 ? 1 : 0;
  };
  const yolNokta = (x: number) => {
    // kaydırma: önce dışarıdaki yol, kapıdan sonra içerideki
    const ic = x > PK;
    return ic ? icYol.getPointAt(kirp((x - PK) / (0.93 - PK))) : yol.getPointAt(kirp((x - 0.05) / (PK - 0.05)));
  };
  const ciz = (ms: number, dt: number) => {
    boyutla();
    const t = ms / 1000;
    // kaydırma sıçrasa da karakter yetişir, ışınlanmaz
    if (ilk) { p = hedef; ilk = false; } else p += (hedef - p) * (1 - Math.exp(-dt * 5));
    if (!sacik) { iceride = p > PK; gecis = kirp(1.5 - Math.abs(p - PK) / 0.014); }
    if (sacik || p > 0.1) ofisAl();
    if (ofis && ofis.kur()) sayac = 0;
    sapma += ((secili.acik ? 0 : sapmaHedef) + (sacik ? 0 : Math.sin(p * Math.PI * 2) * 0.2) - sapma) * (1 - Math.exp(-dt * 4));
    const U1 = iceride ? IC_UZUN / (0.93 - PK) : UZUN / (PK - 0.05);
    const yuru = sacik ? yurut(dt) : kirp(Math.abs(((p - sonU) * U1) / Math.max(dt, 0.001)) / 2.2);
    const q = sacik ? oyuncu : yolNokta(p), y = sacik ? oyuncu.y : zemin(q.x, q.z);
    const u = kirp((p - PK) / (0.93 - PK));
    if (!sacik) { hizY -= 22 * dt; dy = Math.max(0, dy + hizY * dt); if (!dy) hizY = 0; }
    hiz += ((biniyor || oturan ? 0 : yuru) - hiz) * (1 - Math.exp(-dt * 10));
    if (!sacik) {
      const a = iceride ? icYol : yol, k = iceride ? u : kirp((p - 0.05) / (PK - 0.05));
      a.getTangentAt(k, ileri);
      const geri = (p - sonU) * U1 < -0.4 * dt ? Math.PI : 0;
      // başta ve sonda kameraya döner
      const bak = (iceride && u >= 0.995) || p <= 0.051 ? Math.PI / 4 + sapma : Math.atan2(ileri.x, ileri.z) + geri;
      yon += Math.atan2(Math.sin(bak - yon), Math.cos(bak - yon)) * (1 - Math.exp(-dt * 9));
    }
    sonU = p;
    if (iceride !== sonIceride) { ses("kapi"); sonIceride = iceride; isiklar(); }
    sahne.visible = !iceride;
    if (ofis) ofis.g.visible = iceride;
    const faz = sacik ? oyunFaz : p * U1 * 2.5, son1 = sacik ? 0 : yumusak(p, 0.94, 0.99), basta = sacik ? 0 : 1 - yumusak(p, 0.02, 0.06);
    nokta.position.set(q.x, y + dy + Math.abs(Math.cos(faz)) * 0.09 * hiz + Math.max(0, Math.sin(t * 5)) * 0.16 * son1 * (1 - hiz), q.z);
    nokta.rotation.y = yon;
    nokta.scale.setScalar(1 - 0.5 * secili.f); // açılan hizmetin önünü kapatmasın
    poz(faz, hiz, Math.max(son1, basta) * (1 - hiz), t);
    if (oturan || biniyor) otur(biniyor);
    if (biniyor) { scooter.position.set(yurX, zemin(yurX, yurZ) + dy, yurZ); scooter.rotation.y = yon; }
    kuyruk.rotation.z = Math.sin(t * 2) * 0.4;
    if (iceride && ofis) {
      secili.f += ((secili.acik ? 1 : 0) - secili.f) * (1 - Math.exp(-dt * 5));
      secili.hop = Math.max(0, secili.hop - dt * 1.3);
      if (secili.acik) secili.don += (secili.hedef - secili.don) * (1 - Math.exp(-dt * 9));
      else secili.don *= Math.exp(-dt * 4);
      ofis.kare(t, q, en < 700 ? 10 : 16, secili, dt);
    }

    varis.visible = sacik && rota.length > 0;
    varis.scale.setScalar(1 + Math.sin(t * 6) * 0.12);
    durak = ""; yakinIst = "";
    if (sacik && iceride) { let m = 7; for (const i of ISTASYONLAR) { const u = Math.hypot(i.x - q.x, i.z - q.z); if (u < m) { m = u; yakinIst = i.id; } } }
    if (sacik) {
      const duruyor = !rota.length && !yonX && !yonY && !gecisYon;
      for (const o of gezi) {
        o.g.visible = iceride;
        if (!iceride) continue;
        // önünden geçmek değil, durmak sayılır
        const ustunde = Math.hypot(q.x - o.g.position.x, q.z - o.g.position.z) < 0.8;
        if (ustunde && duruyor) durak = o.ad;
        if (o.sade) {
          // üstüne gelince nesne yukarı çekilir, karakteri kapatmaz
          o.n.position.y += ((ustunde ? 2.7 : 0.6) + Math.sin(t * 2.2) * 0.1 - o.n.position.y) * Math.min(1, dt * 8);
          o.n.rotation.y = Math.PI / 4 + Math.sin(t * 1.1) * 0.45;
        }
        // nabız; bir istasyon açıkken ötekiler söner
        const gor = o.ad === secili.ist ? 1 : 1 - 0.75 * secili.f, f = (t * 0.6 + o.g.position.x * 0.07) % 1;
        o.halka.scale.setScalar(ustunde ? 1.12 : 1 + Math.sin(t * 3) * 0.05);
        (o.halka.material as MeshBasicMaterial).opacity = gor;
        o.dalga.scale.setScalar(1 + f * 0.9);
        (o.dalga.material as MeshBasicMaterial).opacity = (1 - f) * 0.8 * gor;
      }
    }
    if (sacik && !iceride && !rota.length && !yonX && !yonY && !gecisYon && !biniyor)
      for (const m of MEKAN) if (Math.hypot(q.x - m.x, q.z - m.z) < 1 || (etki === m.ad && m.ad !== "m-giris" && (oturan || etki === "m-babylon"))) { durak = m.ad; break; }
    for (const m of mekan) { m.g.visible = sacik; m.g.scale.setScalar(durak === m.ad ? 1.15 : 1 + Math.sin(t * 3) * 0.06); }
    // sahnede dans: huzmeler sallanır, karakter zıplayıp döner; sunumda Babylon'a gelince de yanar
    const dans = etki === "m-babylon";
    etkiF += ((dans || (!sacik && sunumSahne === 2) ? 1 : 0) - etkiF) * (1 - Math.exp(-dt * 4));
    huzme.forEach((h, i) => {
      h.g.visible = !iceride && etkiF > 0.01;
      h.g.rotation.z = Math.sin(t * 1.7 + i * 1.3) * 0.32;
      h.g.rotation.x = Math.cos(t * 1.3 + i) * 0.12;
      h.m.opacity = etkiF * (0.3 + 0.16 * Math.sin(t * 7 + i * 2));
    });
    if (dans) {
      nokta.position.y += Math.abs(Math.sin(t * 6.4)) * 0.34;
      nokta.rotation.y = yon + Math.sin(t * 3.2) * 0.9;
      poz(t * 6.4, 0.55, 1, t);
    }
    // mekânda: bardak masadan ağza gider gelir; sahnede elde kalkar
    const iciyor = oturan && (etki === "m-populist" || etki === "m-kilimanjaro");
    if (iciyor || dans) {
      yudumAn = (yudumAn + dt) % 4.2;
      const b = dans ? 1 : yumusak(yudumAn, 0.3, 0.9) * (1 - yumusak(yudumAn, 2, 2.6)), a = nokta.rotation.y, yan = dans ? 0.62 : 0.14, on = dans ? 0.3 : 0.8;
      if (iciyor) yudum(b);
      const ax = nokta.position.x + Math.sin(a) * on + Math.cos(a) * yan, az = nokta.position.z + Math.cos(a) * on - Math.sin(a) * yan, ay = nokta.position.y + (dans ? 2.05 : 1.16);
      ikram[0].visible = true;
      ikram[0].position.set(icYer.x + (ax - icYer.x) * b, icYer.y + (ay - icYer.y) * b + Math.sin(b * Math.PI) * 0.2, icYer.z + (az - icYer.z) * b);
      ikram[0].rotation.set(dans ? 0 : -0.75 * b * b, a, 0, "YXZ");
      if (b > 0.6 && !yudumSes) { yudumSes = true; if (!dans) ses("bardak"); }
      if (b < 0.3) yudumSes = false;
    }
    // adım, zıplama, scooter: sesi ve tozu
    const adimS = Math.floor(faz / Math.PI + 0.5);
    if (adimS !== oncekiAdim) {
      if (hiz > 0.35 && !dy && !biniyor && !oturan && !gecisYon && t - adimAn > 0.13) { adimAn = t; ses(iceride ? "ahsap" : "tas"); toz(q.x, y, q.z, 2, 0.5); }
      oncekiAdim = adimS;
    }
    if (dy && !oncekiDy) { ses("zipla"); toz(q.x, y, q.z, 5, 0.9); }
    else if (!dy && oncekiDy) { ses(iceride ? "ahsap" : "tas"); toz(q.x, y, q.z, 9, 1.7); }
    oncekiDy = dy;
    if (biniyor !== oncekiBin) { oncekiBin = biniyor; ses(biniyor ? "motor" : "motor-sus"); }
    if (biniyor && yuru && t - dumanAn > 0.09) { dumanAn = t; toz(q.x - Math.sin(yon) * 0.9, y + 0.1, q.z - Math.cos(yon) * 0.9, 1, 0.3); }
    if (durak !== oncekiDurak) { if (durak && sacik) { ses("varis"); parilti(q.x, y + 0.5, q.z, 10, 0.6); } oncekiDurak = durak; }
    if ((dans || (!sacik && sunumSahne === 2)) && t - konfetiAn > (dans ? 0.5 : 1.1)) { konfetiAn = t; konfeti(1.4 + Math.random() * 6, GIR + 1.6, -7, 9, 0.75); }
    tozlar.kare(dt); pullar.kare(dt); isiltilar.kare(dt);
    // kedi sevilince zıplar, kalpler yükselir; artık arkadaştır: peşten gelir, oturana eşlik eder, scooterın arkasına biner
    sevgi = Math.max(0, sevgi - dt / 2.2);
    const kp = kedi.position;
    kedi.visible = !iceride || (sacik && dost);
    let kh = 0;
    if (sacik && dost) {
      if (biniyor) {
        patika = [];
        kp.set(yurX - Math.sin(yon) * 0.78, scooter.position.y + 0.92, yurZ - Math.cos(yon) * 0.78);
        kedi.rotation.y = yon;
      } else {
        const s1 = patika[patika.length - 1];
        if (!s1 || Math.hypot(s1[0] - yurX, s1[1] - yurZ) > 0.3) patika.push([yurX, yurZ]);
        const uz = Math.hypot(kp.x - yurX, kp.z - yurZ);
        if (sevgi < 0.4 && uz > 1.5) kh = Math.min(9, 1.5 + (uz - 1.5) * 3.4);
        for (let kalan = kh * dt; kalan > 0 && patika.length > 1; ) {
          const [hx, hz] = patika[0], u = Math.hypot(hx - kp.x, hz - kp.z);
          if (u < 0.12) { patika.shift(); continue; }
          const k = Math.min(kalan, u), a = Math.atan2(hx - kp.x, hz - kp.z);
          kp.x += Math.sin(a) * k; kp.z += Math.cos(a) * k; kalan -= k;
          kedi.rotation.y += Math.atan2(Math.sin(a - kedi.rotation.y), Math.cos(a - kedi.rotation.y)) * (1 - Math.exp(-dt * 12));
        }
        kediFaz += kh * dt * 3.2;
      }
    }
    kediHiz += ((kh ? 1 : 0) - kediHiz) * (1 - Math.exp(-dt * 9));
    if (!(dost && biniyor)) kp.y = zemin(kp.x, kp.z) + Math.abs(Math.sin(kediFaz)) * 0.16 * kediHiz + (sevgi > 0 ? Math.abs(Math.sin(t * 8)) * 0.3 * sevgi : 0);
    kalpler.forEach((k, i) => {
      const f = (1 - sevgi) * 1.5 - i * 0.22;
      k.visible = sevgi > 0 && f > 0 && f < 1;
      k.position.set(kp.x + (i - 1) * 0.3, kp.y + 0.97 + f * 1.5, kp.z - (i - 1) * 0.3);
      k.scale.setScalar(1.3 * Math.sin(Math.PI * kirp(f)));
    });

    // gün kapıya doğru akşama döner; ofisin ışığı hep sıcak
    const aksamH = iceride ? 1 : sacik ? (isikli || dans ? 1 : 0) : yumusak(p, 0.12, PK) * 0.75;
    aksam += (aksamH - aksam) * (sacik && !gecisYon ? 1 - Math.exp(-dt * 1.2) : 1);
    const e = aksam;
    if (iceride) {
      gok.color.set("#FFF3E4"); gok.groundColor.set("#9A7B6A"); gok.intensity = 1.75;
      gunes.color.set("#FFD9AE"); gunes.intensity = 1.5;
      ofisIsik.intensity = avluIsik.intensity = neon.intensity = 46;
    } else {
      gok.color.copy(gokR(e)); gok.groundColor.copy(yerR(e)); gok.intensity = 2.1 - e * 0.75;
      gunes.color.copy(gunR(e)); gunes.intensity = 2.3 - e * 1.4;
      ofisIsik.intensity = e * 26; avluIsik.intensity = e * 60; neon.intensity = e * 7;
    }
    cam.color.copy(camR(e)); cam.emissive.copy(camI(e)); cam.emissiveIntensity = 0.6 + e * 0.35;
    ampul.color.copy(ampR(e));
    pm.opacity = e * 0.75;
    bocekler.visible = e > 0.25 && !iceride;
    if (bocekler.visible) {
      for (let i = 0; i < BOCEK; i++) {
        const a = i * 2.4, u = 3 + ((i * 37) % 9);
        bYer[i * 3] = 1 + Math.cos(a + t * 0.13) * u + Math.sin(t * 0.7 + i) * 0.7;
        bYer[i * 3 + 1] = 1.3 + ((i * 13) % 7) * 0.45 + Math.sin(t * 0.9 + i * 1.7) * 0.5;
        bYer[i * 3 + 2] = 3.5 + Math.sin(a + t * 0.11) * u * 0.8 + Math.cos(t * 0.6 + i) * 0.6;
      }
      bg.attributes.position.needsUpdate = true;
      bm.opacity = (e - 0.25) * (0.75 + 0.25 * Math.sin(t * 2.3));
    }

    // kamera
    const oran = en / boy || 1;
    const takip = sacik ? 1 : yumusak(p, 0.05, 0.15);
    const icYakin = oran < 1 ? 0.4 : 0.4, disYakin = oran < 1 ? 0.42 : 0.5;
    const yakinH = iceride && sacik && secili.acik ? (genisP && oran < 1 ? 1.25 : 1) * (secili.ist === "quick_action" ? (oran < 1 ? 3.4 / oran : 6.2) : oran < 1 ? 4.3 / oran : 7.4) / Math.max(22, 24.5 / oran) : iceride ? icYakin : basta1 && sacik ? 1 : 1 + (disYakin - 1) * takip;
    yakinS = sacik && !gecisYon ? yakinS + (yakinH - yakinS) * (1 - Math.exp(-dt * 3)) : yakinH;
    const yarim = Math.max(22, 24.5 / oran) * yakinS;
    pm.size = ((1.7 * boy) / (2 * yarim)) * cizer.getPixelRatio();
    bm.size = pm.size * 0.45;
    kamera.left = -yarim * oran; kamera.right = yarim * oran; kamera.top = yarim; kamera.bottom = -yarim;
    // yazı geniş ekranda solda, telefonda altta: ada boş tarafa kayar
    panelE += ((paneldeyiz ? 1 : 0) - panelE) * (1 - Math.exp(-dt * 5));
    genisE += ((genisP && paneldeyiz ? 1 : 0) - genisE) * (1 - Math.exp(-dt * 5));
    bastaE += ((basta1 && !iceride ? 1 : 0) - bastaE) * (1 - Math.exp(-dt * 4));
    // panel altta, istasyon üstte kalır; geniş ekranda hizmet popup'ı sağda, istasyon solda
    if (sacik) kamera.setViewOffset(en, boy, oran < 1 ? 0 : en * (0.24 * genisE - (oran > 1.15 ? 0.13 : 0) * bastaE),
      boy * (oran < 1 ? 0.15 * panelE + 0.2 * genisE - 0.15 * bastaE : 0.19 * (panelE - genisE) - 0.03 * bastaE), en, boy);
    else if (ortada) kamera.clearViewOffset();
    else if (oran > 1.15) kamera.setViewOffset(en, boy, -en * 0.13, -boy * 0.03, en, boy);
    else kamera.setViewOffset(en, boy, 0, -boy * (0.15 - 0.09 * yumusak(p, 0.08, 0.2)), en, boy);
    if (sacik && iceride && secili.acik) bakan.lerp(ileri.set(secili.x, HY + 1.9, secili.z), 1 - Math.exp(-dt * 4));
    else if (iniyor) bakan.lerp(ileri.set(RB + 3.4, 0.6, RB + 3.4), 1 - Math.exp(-dt * 2));
    else if (sacik) bakan.lerp(basta1 && !iceride ? ileri.set(0, 3.3, 0) : ileri.set(q.x, y + 1.4, q.z), 1 - Math.exp(-dt * 5));
    else bakan.set(q.x * takip, 3.3 + (y + 1.4 - 3.3) * takip, q.z * takip);
    yonKam.copy(YON).applyAxisAngle(DIK, sapma);
    kamera.position.copy(bakan).addScaledVector(yonKam, 90);
    kamera.lookAt(bakan);
    kamera.updateProjectionMatrix();
    perde.visible = gecis > 0;
    (perde.material as MeshBasicMaterial).opacity = kirp(gecis);
    perde.position.copy(bakan).addScaledVector(yonKam, 60);
    perde.quaternion.copy(kamera.quaternion);
    // gölge yürürken her kare, dururken arada bir yenilenir
    cizer.shadowMap.needsUpdate = hiz > 0.02 || Math.abs(hedef - p) > 0.0004 || sacik || sayac++ % 4 === 0;
    cizer.render(ana, kamera);
    tuval.dataset.ucgen = `${cizer.info.render.triangles}/${cizer.info.render.calls}`;
    if (sacik) {
      tuval.dataset.yer = `${yurX.toFixed(1)},${yurZ.toFixed(1)},${rota.length},${iceride ? "ic" : "dis"},${oturan ? "oturuyor" : biniyor ? "suruyor" : ""}`;
      // semboller nesnenin üstünde durur, yalnızca avluda; ofiste yerdeki halkalar yeter
      const dar = en < 700;
      yakinOturak = null;
      if (!iceride && !oturan && !biniyor && !rota.length) {
        let m = 2.3;
        for (const o of oturaklar()) { const d = Math.hypot(o.x - q.x, o.z - q.z); if (d < m && Math.abs(o.y - y) < 1.2) { m = d; yakinOturak = o; } }
      }
      const koy = (ad: string, x: number, yy: number, v: number, goster: boolean, hep: boolean) => {
        const e1 = etiketler[ad];
        if (!e1) return;
        iz.set(x, yy, v).project(kamera);
        let sx = (iz.x * 0.5 + 0.5) * en, sy = (0.5 - iz.y * 0.5) * boy;
        const pay = e1.offsetWidth / 2 + 14, ust1 = dar ? 275 : 112, alt1 = boy - (dar ? 180 : 110);
        const disarda = sx < pay || sx > en - pay || sy < ust1 || sy > alt1 || (!dar && sx < 420 && sy < 240) || (basta1 && !iceride && (dar ? sy < boy * 0.56 : sx < 600)); // sol üstte karakter kartı durur
        // gizli etiket de sahnenin içinde kalır, yoksa telefonda sahne yana kayar
        sx = kirp(sx, pay, en - pay); sy = kirp(sy, ust1, alt1);
        e1.style.transform = `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) translate(-50%,-100%)`;
        const acikE = (goster && (!basta1 || ad !== "ofis" || !disarda)) && !iniyor && !paneldeyiz && !gecisYon && (!disarda || hep);
        e1.dataset.acik = acikE ? "1" : "";
        // Enter, karakterin dibindeki düğmeye basar; ofisten çıkarmaz
        const u = Math.hypot(x - q.x, v - q.z);
        if (acikE && u < enterU && ad !== "asagi") { enterU = u; enterAd = ad; }
      };
      let enterU = 2.2, enterAd = "";
      for (const m of MEKAN) koy(m.ad, ...m.t, !iceride && !oturan && durak !== m.ad && (!dar || Math.hypot(m.t[0] - q.x, m.t[2] - q.z) < 10), false);
      koy("kedi", kp.x, kp.y + 1.4, kp.z, !iceride && !dost && !oturan && Math.hypot(kp.x - q.x, kp.z - q.z) < 6, false);
      koy("ofis", KX, 5.6, ON, !iceride, true);
      koy("bin", scooter.position.x, 2.3, scooter.position.z, !basta1 && !iceride && !biniyor, false);
      koy("in", q.x, y + 3.2, q.z, biniyor && !rota.length, true);
      koy("otur", yakinOturak?.x ?? 0, (yakinOturak?.y ?? 0) + 0.9, yakinOturak?.z ?? 0, !!yakinOturak && !durak, false);
      koy("asagi", RB + 1.6, 1.2, RB + 1.6, biniyor, false);
      const bal = etiketler.balon;
      if (bal) {
        // farenin üstünde durduğu istasyon; yoksa karakterin yanına geldiği
        const o = iceride && !paneldeyiz && !gecisYon ? ISTASYONLAR.find((a) => a.id === ustunde1) ?? ISTASYONLAR.find((a) => Math.hypot(a.x - q.x, a.z - q.z) < 5) : undefined;
        if (o) {
          if (bal.textContent !== o.title) bal.textContent = o.title;
          iz.set(o.x, HY + (o.hizmetler.length ? 5 : 3.6), o.z).project(kamera);
          const pay = bal.offsetWidth / 2 + 10;
          bal.style.transform = `translate(${kirp((iz.x * 0.5 + 0.5) * en, pay, en - pay).toFixed(1)}px,${Math.max(90, (0.5 - iz.y * 0.5) * boy).toFixed(1)}px) translate(-50%,-50%)`;
        }
        bal.dataset.acik = o ? "1" : "";
      }
      if (durak || rota.length) enterAd = "";
      for (const k in etiketler) { const e1 = etiketler[k]; if (e1 && k !== "balon") e1.dataset.enter = k === enterAd ? "1" : ""; }
      tuval.dataset.enter = enterAd;
    }

    // yazı, sahneye yaklaşınca değişir
    sunumSahne = 0;
    for (let i = 1; i < SAHNE.length; i++) if (p > SAHNE[i] - (SAHNE[i] - SAHNE[i - 1]) * (i === 1 ? 0.55 : 0.35)) sunumSahne = i;
    if (sunumSahne !== sonSahne || etki !== sonEtki || durak !== sonDurak || Math.abs(e - sonAksam) > 0.008 || ilkBildiri !== iceride || cikti !== sonCikti || biniyor !== sonBin || yakinIst !== sonYakin) {
      sonCikti = cikti; sonBin = biniyor; sonYakin = yakinIst;
      sonSahne = sunumSahne; sonEtki = etki;
      sonAksam = e; sonDurak = durak; ilkBildiri = iceride;
      bildir({ aksam: e, oyun: sacik, durak, iceride, sahne: sunumSahne, etki, isikli, cikti, suruyor: biniyor || iniyor, yakin: yakinIst });
    }
  };
  let ilkBildiri: boolean | null = null;
  const dongu = (ms: number) => {
    kare = acik ? requestAnimationFrame(dongu) : 0;
    const bekle = !sacik && Math.abs(hedef - p) < 0.0004 && hiz < 0.02 && !dy && Math.abs(sapmaHedef) < 0.001 ? 32 : 0; // dururken 30 kare yeter
    if (ms - son < bekle) return;
    const dt = Math.min(0.1, (ms - son) / 1000 || 0.016);
    son = ms;
    ciz(ms, dt);
  };
  const otur1 = (o: Oturak) => { kalk(); is = { tur: "otur", yer: o }; rotaBul(o.x, o.z); if (!rota.length) { oturan = o; is = null; } };
  const bin1 = () => { kalk(); is = { tur: "bin" }; rotaBul(scooter.position.x, scooter.position.z); if (!rota.length) { is = null; biniyor = true; } };
  tuval.dataset.ucgen = "";
  return {
    ilerle(x) {
      hedef = kirp(x);
    },
    oyna(x) {
      if (x === sacik) return;
      sacik = x;
      bastaE = x && basta1 ? 1 : 0;
      yonX = yonY = 0;
      rota = [];
      if (iniyor) { biniyor = false; scooter.position.set(6.4, 0.02, 13.4); scooter.rotation.y = Math.PI / 2; }
      in1(); kalk();
      iniyor = cikti = dost = false;
      patika = [];
      kedi.position.set(KEDI_EV[0], 0.13, KEDI_EV[1]); kedi.rotation.y = -1.9;
      rampa.visible = x;
      bekleyen = "";
      gecis = gecisYon = 0;
      secili.acik = false;
      paneldeyiz = false;
      isikli = false; etki = ""; sevgi = 0;
      gezi.forEach((o) => { o.g.visible = false; });
      // sunumda nereye gelindiyse oyun oradan başlar
      if (x && p > 0.1) { const q = yolNokta(p); iceride = p > PK; yurX = q.x; yurZ = q.z; }
      else { iceride = false; aksam = 0; }
      if (x && p <= 0.1) { yurX = 2.4; yurZ = 13.2; yon = Math.PI / 4; }
      if (x && !gecer(yurX, yurZ)) { iceride = false; yurX = 2.4; yurZ = 13.2; }
      if (!x) p = hedef;
    },
    git(ad) {
      if (!sacik) return;
      if (!ad) { rota = []; bekleyen = ""; }
      else if (ad === "bin") bin1();
      else if (ad === "in") in1();
      else if (ad === "otur") { if (yakinOturak) otur1(yakinOturak); }
      else if (ad === "kedi") {
        const { x, z: v } = kedi.position, d = Math.hypot(x - yurX, v - yurZ);
        sevgi = 1; ses("kedi");
        // oturan yerinden sever
        if (!dost && !oturan && d > 1.6) rotaBul(x + ((yurX - x) / d) * 1.2, v + ((yurZ - v) / d) * 1.2);
        if (!dost) { dost = true; patika = []; }
      }
      else if (ad === "avlu") { if (iceride && !gecisYon) { kalk(); bekleyen = ""; rota = []; gecisYon = 1; } }
      else gitDurak(ad);
    },
    tikla(x, y) {
      if (!sacik || gecisYon > 0 || iniyor) return "";
      const k = tuval.getBoundingClientRect();
      isin.setFromCamera(fare.set(((x - k.left) / k.width) * 2 - 1, 1 - ((y - k.top) / k.height) * 2), kamera);
      const yakin = (a: number, b: number, c: number) => isin.ray.distanceToPoint(iz.set(a, b, c));
      const d = iceride && ISTASYONLAR.find((o) => yakin(o.x, HY + (o.hizmetler.length ? 2 : 1), o.z) < (o.hizmetler.length ? 2.9 : 1.4));
      let donus = "";
      if (paneldeyiz) {
        if (d && d.id === secili.ist) { secili.hop = 1; ses("kart"); parilti(secili.x, HY + 1, secili.z, 10, 1.2); return "sonraki"; }
        // başka istasyon ona geçirir, boş yer paneli kapatıp yürütür
        if (!d) { donus = "kapat"; paneldeyiz = false; secili.acik = false; }
      }
      if (d) { gitDurak(d.id); return d.id; }
      if (kedi.visible && yakin(kedi.position.x, kedi.position.y + 0.4, kedi.position.z) < 0.6) { this.git("kedi"); return donus; }
      // önce karakterin kendisi, sonra nesneler, sonra basılan yüzey
      if (yakin(oyuncu.x, oyuncu.y + 1, oyuncu.z) < 0.9) { this.zipla(); return donus; }
      bekleyen = "";
      if (!iceride && !biniyor && yakin(scooter.position.x, 0.8, scooter.position.z) < 0.9) { bin1(); return donus; }
      if (!biniyor) {
        let o: Oturak | null = null, m = 0.42;
        for (const a of oturaklar()) { const u = yakin(a.x, a.y, a.z); if (u < m) { m = u; o = a; } }
        if (o) { otur1(o); return donus; }
      }
      if (!iceride && yakin(KX, 2.6, ON) < 1.3) { gitDurak("ofis"); return donus; }
      if (!iceride) for (const m of MEKAN) if (yakin(...m.t) < (m.ad === "m-giris" ? 0.9 : 1.9)) { gitDurak(m.ad); return donus; }
      kalk();
      // her yer basılır: bina, ağaç, koltuk, zemin. Yüzey kıpırdar, karakter oraya en yakın yere yürür
      const yuzey: Mesh[] = [];
      (iceride ? ofis!.g : sahne).traverseVisible((o) => { if (o.isMesh && !o.material.transparent) yuzey.push(o); });
      const v = isin.intersectObjects(yuzey, false)[0];
      if (v) iz.copy(v.point);
      else {
        duzlem.constant = -Math.max(0.12, zemin(yurX, yurZ));
        if (!isin.ray.intersectPlane(duzlem, iz)) return donus;
      }
      const a = iz.x, b = iz.z;
      parilti(a, iz.y + 0.1, b, 7, 0.25);
      ses("dugme");
      // aşağıdaki yola basınca scooter oraya sürer
      if (biniyor && rampada(a, b)) rotaBul(RB + 1.5, RB + 1.5);
      else rotaBul(a, b);
      return donus;
    },
    sahneler: SAHNE,
    yap(ad) {
      if (!sacik || iceride) return;
      if (ad === "m-giris") { isikli = !isikli; ses("isik");
        if (isikli) { hizY = 5; for (let i = 0; i < isikYer.length; i += 6) parilti(isikYer[i], isikYer[i + 1], isikYer[i + 2], 4, 0.2, [R.hardal, "#FFF3CF"]); }
        return; }
      if (etki === ad) {
        // isterse kalkar: düğme kaldırmaz, bir yudum daha içirir ya da alkışlatır
        if (ad === "m-babylon") { ses("alkis"); konfeti(2, GIR + 1, -7, 30); konfeti(6.6, GIR + 1, -7, 30); }
        else { yudumAn = 0.3; parilti(nokta.position.x, nokta.position.y + 1.6, nokta.position.z, 8, 0.8); }
        return;
      }
      kalk();
      etki = ad;
      yudumAn = 0;
      if (ad === "m-babylon") { yon = Math.PI / 4; ses("alkis"); konfeti(2, GIR + 1, -7, 40); konfeti(6.6, GIR + 1, -7, 40); konfetiAn = son / 1000 + 1; return; }
      const m = MEKAN.find((a) => a.ad === ad)!, { o, m: [mx, mz] } = masaBul(m.x, m.z), yy = zemin(mx, mz) + 0.78;
      ses(ad === "m-populist" ? "bardak" : "tabak");
      oturan = o;
      yurX = m.x; yurZ = m.z;
      icYer.set(mx + (o.x - mx) * 0.24 + 0.16, yy, mz + (o.z - mz) * 0.24 - 0.16);
      if (ad === "m-kilimanjaro") { ikram[1].position.set(mx + (o.x - mx) * 0.3 - 0.2, yy, mz + (o.z - mz) * 0.3 + 0.2); ikram[1].visible = true; }
    },
    basta(x) { basta1 = x; },
    panel(x, genis = false) {
      paneldeyiz = x; genisP = genis;
      yonX = yonY = 0;
    },
    bak(id) {
      const o = ISTASYONLAR.find((a) => a.id === id || a.hizmetler.includes(id));
      secili.acik = !!o;
      if (!o) return;
      if (secili.ist !== o.id) secili.f = secili.don = 0;
      secili.hedef = 0;
      const secim = id !== o.id;
      secili.ist = o.id; secili.id = secim ? id : ""; secili.x = o.x; secili.z = o.z; secili.hop = secim ? 1 : 0;
      ses("ac"); if (secim) { parilti(o.x, HY + 1.6, o.z, 22, 2.2); konfeti(o.x, HY + 1.4, o.z, 18, 0.6); }
    },
    cevirHizmet(a) { secili.hedef += a; },
    hoplat() { secili.hop = 1; },
    uzerinde(x, y) {
      ustunde1 = "";
      if (!sacik || !iceride || paneldeyiz) return;
      const k = tuval.getBoundingClientRect();
      isin.setFromCamera(fare.set(((x - k.left) / k.width) * 2 - 1, 1 - ((y - k.top) / k.height) * 2), kamera);
      const o = ISTASYONLAR.find((a) => isin.ray.distanceToPoint(iz.set(a.x, HY + (a.hizmetler.length ? 2 : 1), a.z)) < (a.hizmetler.length ? 2.9 : 1.4));
      if (o) ustunde1 = o.id;
      tuval.style.cursor = o ? "pointer" : "";
    },
    etiketle(l) {
      etiketler = l;
    },
    yonver(x, y) {
      if (paneldeyiz || iniyor) return;
      yonX = x; yonY = y;
    },
    cevir(a) {
      sapmaHedef = kirp(a, -0.5, 0.5);
    },
    ortala: () => void (ortada = true),
    yer: () => [yurX, yurZ, iceride],
    isinla(x, v) { ofisAl(); iceride = true; yurX = x; yurZ = v; bakan.set(x, icZemin(x, v) + 1.4, v); },
    zipla() {
      if (oturan) kalk();
      else if (biniyor) in1();
      else if (!dy) hizY = 7.5;
    },
    oynat(x) {
      if (x === acik) return;
      acik = x;
      if (acik && !kare) { son = performance.now(); kare = requestAnimationFrame(dongu); }
      else if (!acik) { cancelAnimationFrame(kare); kare = 0; }
    },
    kapat() {
      acik = false;
      birak();
      cancelAnimationFrame(kare);
      ana.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
      });
      cizer.dispose();
    },
  };
}
