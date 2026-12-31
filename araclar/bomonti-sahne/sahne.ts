/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck: three sitenin bağımlılığı değil, yalnızca bu dosya paketlenirken kurulur.
// Değişince, bu klasörde: npm i --no-save three@0.188.0 esbuild
// npx esbuild sahne.ts --bundle --minify --format=esm --legal-comments=eof --outfile=../../public/3d/bomonti.js
import {
  ACESFilmicToneMapping, AdditiveBlending, BackSide, BoxGeometry, BufferGeometry, CanvasTexture, CapsuleGeometry,
  CatmullRomCurve3, Color, ConeGeometry, CylinderGeometry, DirectionalLight, DoubleSide, ExtrudeGeometry,
  Float32BufferAttribute, FogExp2, Group, HemisphereLight, IcosahedronGeometry, InstancedMesh, Material, Matrix4, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, Object3D, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PointLight,
  Quaternion, RepeatWrapping, Scene, Shape, SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace, Texture,
  TubeGeometry, Vector3, WebGLRenderer,
} from "three";

// @ts-nocheck: three sitenin bağımlılığı değil, yalnızca bu dosya paketlenirken kurulur.
// Paketleme (bu klasörde): npm i --no-save three@0.188.0 esbuild && npx esbuild sahne.ts --bundle --minify --format=esm --outfile=../../public/3d/bomonti.js
/**
 * Bomontiada avlusu, akşam: ofis bölümündeki 3B sahne.
 *
 * Gerçek avlunun fotoğrafına bakılarak elle kuruldu; dışarıdan model ya da
 * resim yüklenmez. Mekânlardaki işletme tabelaları bilerek konmadı.
 */
type BomontiSahnesi = { cevir: (dx: number) => void; oynat: (acik: boolean) => void; kapat: () => void };

const HARDAL = "#b98a3c", GRI = "#66645f", TUGLA = "#8a4a34", CELIK = "#15171b", SICAK = "#ffb14a";

/** Tekrarlanabilir rastgelelik: sahne her açılışta aynı görünür. */
function zar(tohum: number) {
  let s = tohum;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

function doku(w: number, h: number, ciz: (c: CanvasRenderingContext2D) => void, tekrar?: [number, number]): CanvasTexture {
  const t = document.createElement("canvas");
  t.width = w;
  t.height = h;
  const c = t.getContext("2d");
  if (c) ciz(c);
  const d = new CanvasTexture(t);
  d.colorSpace = SRGBColorSpace;
  d.anisotropy = 8;
  if (tekrar) {
    d.wrapS = d.wrapT = RepeatWrapping;
    d.repeat.set(tekrar[0], tekrar[1]);
  }
  return d;
}

export function bomontiSahnesi(tuval: HTMLCanvasElement, hareketsiz: boolean): BomontiSahnesi {
  const r = zar(41);
  const cizer = new WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: "high-performance" });
  cizer.toneMapping = ACESFilmicToneMapping;
  cizer.toneMappingExposure = 1.25;
  cizer.shadowMap.enabled = true;
  cizer.shadowMap.type = PCFShadowMap;
  const sahne = new Scene();
  sahne.fog = new FogExp2("#3a4354", 0.0062);
  const kamera = new PerspectiveCamera(44, 1.5, 0.5, 400);

  /* ---- yüzeyler ---- */
  const siva = (renk: string) =>
    doku(256, 256, (c) => {
      c.fillStyle = renk;
      c.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 900; i++) {
        c.fillStyle = r() > 0.5 ? "rgba(255,240,210,.018)" : "rgba(0,0,0,.022)";
        c.fillRect(r() * 256, r() * 256, 4 + r() * 34, 3 + r() * 20);
      }
    }, [0.12, 0.12]);
  const tuglaDoku = (renk: string, tekrar: [number, number]) =>
    doku(256, 256, (c) => {
      c.fillStyle = "#4d2f25";
      c.fillRect(0, 0, 256, 256);
      const ana = new Color(renk);
      for (let y = 0; y < 16; y++)
        for (let x = -1; x < 8; x++) {
          const k = ana.clone().offsetHSL((r() - 0.5) * 0.02, 0, (r() - 0.5) * 0.09);
          c.fillStyle = `#${k.getHexString()}`;
          c.fillRect(x * 32 + (y % 2) * 16 + 1, y * 16 + 1, 30, 14);
        }
    }, tekrar);
  const mat = (o: ConstructorParameters<typeof MeshStandardMaterial>[0]) => new MeshStandardMaterial({ roughness: 0.9, ...o });
  const hardal = mat({ map: siva(HARDAL) });
  const gri = mat({ map: siva(GRI) });
  const tugla = mat({ map: tuglaDoku(TUGLA, [0.35, 0.35]) });
  const tuglaDuz = mat({ color: "#7a4231" });
  const celik = mat({ color: CELIK, roughness: 0.45, metalness: 0.6 });
  const koyu = mat({ color: "#1c1d20" });
  const ahsap = mat({ color: "#a4793f" });
  const beyaz = mat({ color: "#e9e4da", side: DoubleSide });
  const metalCati = mat({
    metalness: 0.35, roughness: 0.55,
    map: doku(128, 16, (c) => {
      c.fillStyle = "#5a6067";
      c.fillRect(0, 0, 128, 16);
      c.fillStyle = "#454a50";
      for (let x = 0; x < 128; x += 16) c.fillRect(x, 0, 2, 16);
    }, [0.12, 0.12]),
  });
  /** İçinden sıcak ışık gelen cam: raflar, perde ve lamba lekeleriyle. */
  const sicakCam = (tohum: number, guc = 1.5) => {
    const q = zar(tohum);
    const d = doku(256, 256, (c) => {
      const g = c.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, "#ffb65a");
      g.addColorStop(0.55, "#c96f22");
      g.addColorStop(1, "#4a230c");
      c.fillStyle = g;
      c.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 26; i++) {
        c.fillStyle = q() > 0.45 ? "rgba(30,12,4,.5)" : "rgba(255,214,140,.55)";
        c.fillRect(q() * 256, 60 + q() * 196, 8 + q() * 46, 5 + q() * 60);
      }
      for (let i = 0; i < 9; i++) {
        const x = q() * 256, y = 20 + q() * 80, l = c.createRadialGradient(x, y, 0, x, y, 22);
        l.addColorStop(0, "rgba(255,246,214,1)");
        l.addColorStop(1, "rgba(255,190,90,0)");
        c.fillStyle = l;
        c.fillRect(x - 22, y - 22, 44, 44);
      }
    });
    return new MeshBasicMaterial({ map: d, color: new Color(guc, guc, guc) });
  };
  const camlar = [sicakCam(7, 0.8), sicakCam(19, 0.6), sicakCam(31, 0.95)];

  /* ---- yardımcılar ---- */
  const ekle = (g: BufferGeometry, m: Material, x: number, y: number, z: number, ust: Object3D = sahne) => {
    const o = new Mesh(g, m);
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = !(m instanceof MeshBasicMaterial);
    ust.add(o);
    return o;
  };
  /** Kutunun dokusu metre ölçeğinde akar, uzun duvarda esnemez. */
  const kutu = (w: number, h: number, d: number, m: Material, x: number, y: number, z: number, ust?: Object3D) => {
    const g = new BoxGeometry(w, h, d), uv = g.attributes.uv, n = g.attributes.normal;
    for (let i = 0; i < uv.count; i++) {
      const yan = Math.abs(n.getX(i)) > 0.5, tepe = Math.abs(n.getY(i)) > 0.5;
      uv.setXY(i, uv.getX(i) * (yan ? d : w), uv.getY(i) * (tepe ? d : h));
    }
    return ekle(g, m, x, y + h / 2, z, ust);
  };
  /** Beşik çatı: mahya x ekseni boyunca. */
  const cati = (w: number, h: number, d: number, m: Material, yan: Material, x: number, y: number, z: number, ust?: Object3D) => {
    const a = w / 2, b = d / 2, u = Math.hypot(b, h), g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute([-a, 0, b, a, 0, b, a, h, 0, -a, 0, b, a, h, 0, -a, h, 0, a, 0, -b, -a, 0, -b, -a, h, 0, a, 0, -b, -a, h, 0, a, h, 0], 3));
    g.setAttribute("uv", new Float32BufferAttribute([0, 0, w, 0, w, u, 0, 0, w, u, 0, u, 0, 0, w, 0, w, u, 0, 0, w, u, 0, u], 2));
    g.computeVertexNormals();
    ekle(g, m, x, y, z, ust);
    const k = new BufferGeometry();
    k.setAttribute("position", new Float32BufferAttribute([-a, 0, -b, -a, 0, b, -a, h, 0, a, 0, b, a, 0, -b, a, h, 0], 3));
    k.setAttribute("uv", new Float32BufferAttribute([0, 0, d, 0, b, h, 0, 0, d, 0, b, h], 2));
    k.computeVertexNormals();
    ekle(k, yan, x, y, z, ust);
  };
  const kemer = (w: number, h: number, bas: number) => {
    const s = new Shape(), a = w / 2;
    s.moveTo(-a, 0);
    s.lineTo(a, 0);
    s.lineTo(a, h - bas);
    s.quadraticCurveTo(a * 0.6, h, 0, h);
    s.quadraticCurveTo(-a * 0.6, h, -a, h - bas);
    s.closePath();
    return s;
  };
  /** Kemerli pencere: tuğla söve, cam, kayıtlar. Yüzü +z'ye bakar. */
  const pencere = (w: number, h: number, cam: Material, x: number, y: number, z: number, ust: Object3D = sahne) => {
    const g = new Group();
    g.position.set(x, y, z);
    ust.add(g);
    ekle(new ExtrudeGeometry(kemer(w + 0.55, h + 0.35, 0.75), { depth: 0.12, bevelEnabled: false }), tuglaDuz, 0, -0.08, 0, g);
    const c = new ExtrudeGeometry(kemer(w, h, 0.7), { depth: 0.06, bevelEnabled: false }), uv = c.attributes.uv, p = c.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h);
    ekle(c, cam, 0, 0, 0.1, g);
    for (let i = 1; i < 5; i++) kutu(0.06, h - 0.35, 0.06, celik, -w / 2 + (w * i) / 5, 0, 0.2, g);
    for (let i = 1; i < 4; i++) kutu(w, 0.06, 0.06, celik, 0, (h * i) / 4.4, 0.2, g);
  };
  const halo = doku(64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,225,170,1)");
    g.addColorStop(0.25, "rgba(255,180,90,.45)");
    g.addColorStop(1, "rgba(255,150,60,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
  });
  const haloMat = new SpriteMaterial({ map: halo, blending: AdditiveBlending, depthWrite: false, transparent: true });
  const isilti = (x: number, y: number, z: number, b: number, ust: Object3D = sahne) => {
    const s = new Sprite(haloMat);
    s.position.set(x, y, z);
    s.scale.setScalar(b);
    ust.add(s);
  };
  const lamba = (x: number, y: number, z: number, guc: number, uzak: number, renk = SICAK) => {
    const l = new PointLight(renk, guc, uzak, 1.7);
    l.position.set(x, y, z);
    sahne.add(l);
  };

  /* ---- gökyüzü ve uzaktaki kuleler ---- */
  const gok = doku(16, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    for (const [k, v] of [[0, "#1b2740"], [0.3, "#33445f"], [0.43, "#6f7a8a"], [0.5, "#b39c8c"], [0.54, "#6b625f"], [1, "#22242a"]] as const) g.addColorStop(k, v);
    c.fillStyle = g;
    c.fillRect(0, 0, 16, 512);
  });
  ekle(new SphereGeometry(190, 24, 24), new MeshBasicMaterial({ map: gok, side: BackSide, fog: false }), 0, 0, 0);
  const kule = (x: number, z: number, w: number, h: number, d: number, renk: string, tohum: number, dolu: number) => {
    const q = zar(tohum), nx = Math.round(w * 1.3), ny = Math.round(h / 2.2);
    const t = doku(nx * 8, ny * 8, (c) => {
      c.fillStyle = renk;
      c.fillRect(0, 0, nx * 8, ny * 8);
      for (let i = 0; i < nx; i++)
        for (let j = 0; j < ny; j++) {
          c.fillStyle = q() < dolu ? "#d9a35c" : "rgba(8,14,24,.55)";
          c.fillRect(i * 8 + 2, j * 8 + 2, 5, 4);
        }
    });
    const o = new Mesh(new BoxGeometry(w, h, d), new MeshStandardMaterial({ map: t, emissiveMap: t, emissive: "#ffffff", emissiveIntensity: 0.32, roughness: 0.6 }));
    o.position.set(x, h / 2, z);
    sahne.add(o);
  };
  kule(-22, -78, 9, 56, 9, "#59606b", 5, 0.04);
  kule(-15.5, -76, 5, 38, 8, "#525964", 8, 0.03);
  kule(-1, -92, 8, 48, 8, "#616772", 11, 0.05);
  kule(4.6, -90, 4, 31, 7, "#555c67", 13, 0.03);
  kule(-37, -44, 17, 46, 14, "#27303d", 17, 0.02);
  kule(41, -46, 28, 52, 16, "#26313f", 23, 0.03);

  /* ---- zemin: tuğla döşeme, boyalı çizgiler ---- */
  const zemin = doku(2048, 2048, (c) => {
    c.fillStyle = "#4a4240";
    c.fillRect(0, 0, 2048, 2048);
    for (let y = 0; y < 256; y++)
      for (let x = -1; x < 128; x++) {
        const k = 60 + r() * 20;
        c.fillStyle = `rgb(${k + 12},${k + 1},${k - 3})`;
        c.fillRect(x * 16 + (y % 2) * 8 + 0.6, y * 8 + 0.6, 14.8, 6.8);
      }
    const serit = (x: number, y: number, a: number, u: number, k: number, renk: string) => {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.fillStyle = renk;
      c.fillRect(-u / 2, -k / 2, u, k);
      c.restore();
    };
    c.scale(2, 2);
    c.globalAlpha = 0.6;
    for (const [x, y, u] of [[470, 560, 130], [560, 480, 90], [660, 640, 150], [760, 560, 120], [850, 700, 140], [410, 700, 80]]) serit(x, y, 0.72, u * 0.55, 5, "#d9a43c");
    for (const [x, y, u] of [[520, 660, 150], [610, 540, 80], [700, 740, 170], [450, 470, 70], [590, 780, 110]]) serit(x, y, 0.72, u * 0.5, 5, "#c33f3a");
    c.globalAlpha = 0.24;
    c.fillStyle = "#cf3440";
    c.beginPath();
    c.moveTo(470, 640);
    c.quadraticCurveTo(600, 560, 720, 630);
    c.lineTo(840, 690);
    c.quadraticCurveTo(650, 740, 560, 690);
    c.closePath();
    c.fill();
  });
  const yer = ekle(new PlaneGeometry(64, 64), mat({ map: zemin, roughness: 0.62 }), 0, 0, 0);
  yer.rotation.x = -Math.PI / 2;

  /* ---- ortadaki gri taş bina ve terası ---- */
  kutu(23, 9.4, 12, gri, 10.5, 0, -18);
  cati(24, 4.4, 13.4, metalCati, gri, 10.5, 9.4, -18);
  kutu(7, 8.8, 12, gri, -4.4, 0, -18.4);
  cati(7.6, 3.4, 13, metalCati, gri, -4.4, 8.8, -18.4);
  for (let i = 0; i < 4; i++) {
    pencere(3.5, 3.5, camlar[i % 3], 2.2 + i * 5.1, 2.7, -12.02);
    pencere(2.1, 2, i ? mat({ color: "#1d2530", roughness: 0.25, metalness: 0.5 }) : camlar[1], 2.2 + i * 5.1, 7, -12.02);
    if (i < 3) {
      isilti(4.75 + i * 5.1, 4.4, -11.6, 1.6);
      kutu(0.16, 0.4, 0.16, celik, 4.75 + i * 5.1, 4.2, -11.9);
    }
  }
  // sağır duvardaki beyaz kabartmalar
  const susleme = new Group();
  susleme.position.set(-4.2, 6.4, -12.3);
  sahne.add(susleme);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    ekle(new CylinderGeometry(0.24, 0.24, 0.08, 20), beyaz, 0.6 + Math.cos(a) * 0.3, 0.9 + Math.sin(a) * 0.3, 0, susleme).rotation.x = Math.PI / 2;
  }
  const baklava = kutu(0.62, 0.62, 0.08, beyaz, -0.4, -0.8, 0, susleme);
  baklava.rotation.z = Math.PI / 4;
  baklava.scale.set(0.75, 1, 1);
  baklava.rotation.order = "ZXY";
  kutu(1.5, 2.6, 0.2, koyu, -4, 1.4, -12.35);

  kutu(19.5, 1.7, 6.4, koyu, 9.6, 0, -8.8);
  kutu(18.4, 0.14, 0.16, new MeshBasicMaterial({ color: new Color(2.6, 1.7, 0.7) }), 9.4, 2.35, -11.8);
  for (let i = 0; i < 40; i++) kutu(0.05, 0.95, 0.05, celik, 0.2 + i * 0.49, 1.7, -5.7);
  kutu(19.4, 0.08, 0.1, ahsap, 9.7, 2.65, -5.7);
  for (let i = 0; i < 4; i++) kutu(3, 2.1, 0.12, ahsap, 6.2 + i * 3.12, 0, -5.45);
  const afis = ["#e9e4da", "#e2b93b", "#24303f", "#c65a3a", "#d8d2c4", "#1f2933"];
  afis.forEach((renk, i) => kutu(0.7, 1, 0.04, mat({ color: renk }), 7 + i * 1.7, 0.6 + (i % 2) * 0.35, -5.36));
  // terasa çıkan basamaklar
  for (let i = 0; i < 5; i++) kutu(3, 0.34, 0.45, mat({ color: "#514b47" }), -1.6, 0, -9.6 + i * 0.45 + 0).scale.y = 5 - i;

  /* ---- soldaki çelik ve cam yapı, üstünde teras ---- */
  kutu(14, 13, 8, hardal, -16.5, 0, -17.6);
  cati(14.6, 2.8, 8.8, metalCati, hardal, -16.5, 13, -17.6);
  kutu(13.4, 7.2, 8, koyu, -14.4, 0, -11);
  for (let i = 0; i < 9; i++) {
    const x = -20.4 + i * 1.5;
    ekle(new PlaneGeometry(1.42, 2.5), camlar[i % 3], x, 1.5, -6.9);
    ekle(new PlaneGeometry(1.42, 2.6), camlar[(i + 1) % 3], x, 4.7, -6.9);
    kutu(0.12, 7, 0.2, celik, x + 0.75, 0, -6.85);
    kutu(0.05, 2.6, 0.12, celik, x, 3.4, -6.85);
  }
  kutu(13.8, 0.5, 0.7, celik, -14.4, 2.85, -6.8);
  kutu(13.8, 0.75, 0.9, celik, -14.4, 6.2, -6.8);
  kutu(0.12, 6.2, 8, celik, -7.65, 0, -11);
  for (let i = 0; i < 28; i++) kutu(0.04, 0.95, 0.04, celik, -21 + i * 0.49, 7.2, -7.1);
  kutu(13.4, 0.06, 0.08, celik, -14.4, 8.1, -7.1);
  // soldaki yüksek hardal duvar
  kutu(5, 21, 13, hardal, -24.4, 0, -0.5);
  kutu(0.22, 21, 0.22, celik, -21.8, 0, 3.4);

  /* ---- sağdaki tuğla bina ---- */
  const sag = new Group();
  sag.position.set(24.6, 0, -3.5);
  sag.rotation.y = -0.62;
  sahne.add(sag);
  kutu(13, 7.2, 9, tugla, 0, 0, 0, sag);
  cati(13.8, 2.6, 10, mat({ map: tuglaDoku("#6d3f33", [0.5, 0.6]) }), tugla, 0, 7.2, 0, sag);
  pencere(3.2, 4, camlar[2], -2.4, 2.1, 4.52, sag);
  pencere(3.2, 4, camlar[0], 2.6, 2.1, 4.52, sag);
  kutu(2.4, 2.5, 0.2, koyu, -5.2, 0, 4.5, sag);

  /* ---- ağaçlar, şemsiyeler, masalar, insanlar ---- */
  const govde = mat({ color: "#4a3626" });
  const agac = (x: number, y: number, z: number, b: number, renk: string, sik: number) => {
    ekle(new CylinderGeometry(0.07 * b, 0.13 * b, 2.4 * b, 7), govde, x, y + 1.2 * b, z);
    const g = new IcosahedronGeometry(0.34 * b, 0), im = new InstancedMesh(g, mat({ color: "#ffffff", flatShading: true }), sik);
    const k = new Matrix4(), ana = new Color(renk);
    for (let i = 0; i < sik; i++) {
      const a = r() * Math.PI * 2, h = r(), R = (0.4 + 1.15 * Math.sin(Math.PI * Math.min(0.95, h + 0.12))) * b * Math.sqrt(r());
      const s = 0.55 + r() * 0.8;
      k.makeScale(s, s * 0.8, s).setPosition(x + Math.cos(a) * R, y + (2 + h * 2.4) * b, z + Math.sin(a) * R);
      im.setMatrixAt(i, k);
      im.setColorAt(i, ana.clone().offsetHSL(0, 0, (r() - 0.5) * 0.12));
    }
    im.castShadow = im.receiveShadow = true;
    sahne.add(im);
  };
  agac(-12.2, 0, 0.6, 1.5, "#48663a", 150);
  agac(-19.4, 0, 7, 1.55, "#3c5932", 170);
  agac(-18.6, 7.2, -9.4, 0.72, "#8a8f5c", 70);
  agac(-9.6, 7.2, -9.2, 0.75, "#8a8f5c", 70);
  const semsiye = (x: number, z: number, b: number, y = 0) => {
    const g = ekle(new ConeGeometry(b, 0.62, 4, 1, true), beyaz, x, y + 3, z);
    g.rotation.y = Math.PI / 4;
    kutu(0.08, 3, 0.08, celik, x, y, z);
  };
  semsiye(-16.4, -1.4, 2.15);
  semsiye(-12.6, -3, 2.1);
  semsiye(-9.4, -1.2, 2.15);
  semsiye(-13.2, 3.4, 2.15);
  const kapali = (x: number, y: number, z: number, m: Material) => {
    ekle(new ConeGeometry(0.42, 2.5, 8), m, x, y + 2.3, z);
    kutu(0.07, 1.4, 0.07, celik, x, y, z);
  };
  const bej = mat({ color: "#7d6a55" });
  for (const [x, y, z] of [[2.4, 0, -3.6], [9.4, 0, -3.4], [14.6, 0, -2.8]]) kapali(x, y, z, bej);
  for (const x of [-15.8, -14.2, -11.4]) kapali(x, 7.2, -9.6, beyaz);
  kapali(14.6, 1.7, -10.4, koyu);

  const masa: [number, number, number][] = [];
  for (const [x0, z0, nx, nz, ax, az] of [[-18.4, -3.4, 5, 3, 2.7, 2.5], [-17.2, 5, 4, 3, 2.7, 2.6]] as const)
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) masa.push([x0 + i * ax + (r() - 0.5) * 0.7, 0, z0 + j * az + (r() - 0.5) * 0.7]);
  for (let i = 0; i < 6; i++) masa.push([3.6 + i * 2.5, 0, -3.4 + (i % 2) * 1.5]);
  for (let i = 0; i < 8; i++) masa.push([1.6 + i * 2.2, 1.7, -8.2 + (i % 2) * 1.2]);
  for (let i = 0; i < 4; i++) masa.push([-19 + i * 3, 7.2, -8.6]);
  masa.push([16.8, 0, 2.2], [13.6, 0, 0.8]);
  const kisiler: { x: number; y: number; z: number; ayakta: boolean }[] = [];
  const tabla = new InstancedMesh(new BoxGeometry(1.15, 0.07, 0.8), mat({ color: "#6b4a2e" }), masa.length);
  const ayak = new InstancedMesh(new BoxGeometry(0.08, 0.74, 0.08), celik, masa.length);
  const mum = new InstancedMesh(new SphereGeometry(0.07, 8, 8), new MeshBasicMaterial({ color: new Color(3, 1.9, 0.8) }), masa.length);
  const k = new Matrix4();
  masa.forEach(([x, y, z], i) => {
    tabla.setMatrixAt(i, k.makeTranslation(x, y + 0.76, z));
    ayak.setMatrixAt(i, k.makeTranslation(x, y + 0.37, z));
    mum.setMatrixAt(i, k.makeTranslation(x, y + 0.87, z));
    if (i % 2 === 0) isilti(x, y + 0.95, z, 0.9);
    for (const [dx, dz] of [[-0.85, 0.12], [0.85, -0.1], [-0.2, 0.75], [0.25, -0.75]]) if (r() < 0.8) kisiler.push({ x: x + dx, y, z: z + dz, ayakta: false });
  });
  for (let i = 0; i < 13; i++) kisiler.push({ x: -5.5 + r() * 21, y: 0, z: -2.5 + r() * 13, ayakta: true });
  tabla.castShadow = true;
  sahne.add(tabla, ayak, mum);
  const beden = new InstancedMesh(new CapsuleGeometry(0.21, 0.55, 4, 10), mat({ color: "#ffffff" }), kisiler.length);
  const bas = new InstancedMesh(new SphereGeometry(0.135, 12, 10), mat({ color: "#ffffff" }), kisiler.length);
  const bacak = new InstancedMesh(new CapsuleGeometry(0.14, 0.55, 3, 8), mat({ color: "#22252d" }), kisiler.length);
  const giysi = ["#a79f92", "#2c3950", "#6d332e", "#33494a", "#1c1f27", "#8a6a45", "#46536a", "#8c9097", "#23262e"].map((q) => new Color(q));
  const ten = ["#d9a98a", "#b9835f", "#e3bb9c", "#8f6144"].map((q) => new Color(q)), sifir = new Matrix4().makeScale(0, 0, 0);
  kisiler.forEach((q, i) => {
    const h = q.ayakta ? 0.55 : 0, s = 0.8 + r() * 0.1;
    beden.setMatrixAt(i, k.makeScale(s, s, s * 0.72).setPosition(q.x, q.y + (0.72 + h) * s, q.z));
    bas.setMatrixAt(i, k.makeScale(s, s * 1.1, s).setPosition(q.x, q.y + (1.3 + h) * s, q.z));
    bacak.setMatrixAt(i, q.ayakta ? k.makeScale(s, s, s).setPosition(q.x, q.y + 0.42 * s, q.z) : sifir);
    beden.setColorAt(i, giysi[Math.floor(r() * giysi.length)]);
    bas.setColorAt(i, r() < 0.5 ? new Color("#2b1d15") : ten[Math.floor(r() * ten.length)]);
  });
  beden.castShadow = bacak.castShadow = true;
  sahne.add(beden, bas, bacak);

  /* ---- avluyu geçen ampul dizileri ---- */
  const teller: { grup: Group; faz: number }[] = [];
  const cam = mat({ color: "#fff1d6", emissive: "#ffcf8a", emissiveIntensity: 1.5, roughness: 0.15 });
  const dizi = (a: Vector3, b: Vector3, sark: number, adet: number, faz: number) => {
    const g = new Group(), orta = a.clone().lerp(b, 0.5);
    g.position.copy(orta);
    g.quaternion.setFromUnitVectors(new Vector3(1, 0, 0), b.clone().sub(a).normalize());
    const u = a.distanceTo(b) / 2, ters = g.quaternion.clone().invert(), asagi = new Vector3(0, -1, 0).applyQuaternion(ters);
    const nokta = (t: number) => new Vector3((t * 2 - 1) * u, 0, 0).addScaledVector(asagi, sark * 4 * t * (1 - t));
    ekle(new TubeGeometry(new CatmullRomCurve3(Array.from({ length: 24 }, (_, i) => nokta(i / 23))), 48, 0.03, 5), celik, 0, 0, 0, g);
    for (let i = 1; i < adet; i++) {
      const p = nokta(i / adet).addScaledVector(asagi, 0.24);
      ekle(new SphereGeometry(0.2, 18, 14), cam, p.x, p.y, p.z, g).castShadow = false;
      isilti(p.x, p.y, p.z, 1.5, g);
    }
    sahne.add(g);
    teller.push({ grup: g, faz });
  };
  dizi(new Vector3(-21.6, 7.6, 4), new Vector3(20.4, 8.4, -5.4), 2.6, 11, 0);
  dizi(new Vector3(-7.6, 8, -7), new Vector3(16, 9, 13), 2.4, 8, 1.7);
  dizi(new Vector3(20, 7.6, -5), new Vector3(14, 9.6, 14), 1.8, 7, 3.1);

  /* ---- ışık ---- */
  sahne.add(new HemisphereLight("#8fa6cc", "#3a2a20", 1.15));
  const ay = new DirectionalLight("#a9bbdd", 1.05);
  ay.position.set(-14, 34, 22);
  ay.castShadow = true;
  ay.shadow.mapSize.set(2048, 2048);
  ay.shadow.bias = -0.0006;
  ay.shadow.normalBias = 0.05;
  Object.assign(ay.shadow.camera, { left: -32, right: 32, top: 30, bottom: -26, far: 90 });
  sahne.add(ay);
  lamba(-14, 3.4, -3.6, 70, 17);
  lamba(-14, 9.6, -8, 26, 11);
  lamba(6, 4.6, -9.6, 60, 14);
  lamba(14.6, 4.6, -9.6, 50, 13);
  lamba(17, 4.4, 4.4, 95, 19, "#ff9a3c");
  lamba(2, 6.4, 4.5, 60, 22, "#ffb868");
  lamba(-15, 3, 8, 34, 13);

  /* ---- görüş ve hareket ---- */
  const hedef = new Vector3(-0.6, 4.3, -7);
  let aci = 0, istenen = 0, onceki = 0, istek = 0, acik = false, saat = 0;
  const q0 = new Quaternion(), qx = new Vector3(1, 0, 0), ilk = teller.map((t) => t.grup.quaternion.clone());
  const boyutla = () => {
    const w = tuval.clientWidth, h = tuval.clientHeight;
    if (!w || !h) return;
    cizer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 600 ? 2 : 1.5));
    cizer.setSize(w, h, false);
    kamera.aspect = w / h;
    // dar ekranda yatay görüş korunur
    kamera.fov = w / h < 1.5 ? 50 : 42;
    kamera.updateProjectionMatrix();
  };
  const ciz = (t: number) => {
    const y = aci + (hareketsiz ? 0 : Math.sin(t * 0.16) * 0.09), R = 33;
    kamera.position.set(hedef.x + Math.sin(y) * R, 12.4 + (hareketsiz ? 0 : Math.sin(t * 0.11) * 0.35), hedef.z + Math.cos(y) * R);
    kamera.lookAt(hedef);
    if (!hareketsiz) teller.forEach((o, i) => o.grup.quaternion.copy(ilk[i]).multiply(q0.setFromAxisAngle(qx, Math.sin(t * 0.9 + o.faz) * 0.05)));
    cizer.render(sahne, kamera);
  };
  const dongu = (ms: number) => {
    const dt = Math.min(0.05, (ms - onceki) / 1000);
    onceki = ms;
    saat += dt;
    aci += (istenen - aci) * Math.min(1, dt * 6);
    ciz(saat);
    istek = acik ? requestAnimationFrame(dongu) : 0;
  };
  boyutla();
  ciz(0);
  cizer.shadowMap.autoUpdate = false;
  const gozcu = new ResizeObserver(() => {
    boyutla();
    ciz(saat);
  });
  gozcu.observe(tuval);

  return {
    cevir(dx) {
      istenen = Math.max(-0.42, Math.min(0.42, istenen - dx * 0.004));
      if (hareketsiz) {
        aci = istenen;
        ciz(0);
      }
    },
    oynat(a) {
      acik = a && !hareketsiz;
      if (acik && !istek) {
        onceki = performance.now();
        istek = requestAnimationFrame(dongu);
      }
    },
    kapat() {
      acik = false;
      cancelAnimationFrame(istek);
      gozcu.disconnect();
      sahne.traverse((o) => {
        const m = o as Mesh;
        m.geometry?.dispose();
        for (const x of [m.material].flat()) {
          if (!x) continue;
          (x as MeshStandardMaterial).map?.dispose();
          x.dispose();
        }
      });
      (halo as Texture).dispose();
      cizer.dispose();
    },
  };
}
