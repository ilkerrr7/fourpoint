/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck: three sitenin bağımlılığı değil, yalnızca paketlenirken kurulur (bkz. paketle.sh).
/** Bomonti adası ve hizmet adalarının ortak parçaları: renkler, kil parçalar, karakter "Nokta". */
import {
  BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CapsuleGeometry, CatmullRomCurve3, Color, ConeGeometry, CylinderGeometry,
  ExtrudeGeometry, Group, IcosahedronGeometry, Material, Mesh, MeshBasicMaterial, MeshLambertMaterial, PlaneGeometry, Scene, Shape,
  SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export const R = {
  lacivert: "#0B1424", gece: "#1B2A44", mavi: "#1F63E6", gok: "#1FA8E8", buz: "#DDF1FC", krem: "#F7F4EE", cizgi: "#DCD6CA",
  hardal: "#E3AE4B", hardalKoyu: "#C98F2F", tugla: "#C4674A", tuglaKoyu: "#A34F37", kiremit: "#D98059",
  tas: "#A9ACB3", tasKoyu: "#8A8E98", cinko: "#5F7188", cinkoAcik: "#74879F",
  yaprak: "#5FAE8B", yaprakAcik: "#83C7A3", yaprakKoyu: "#418A70", govde: "#8A6248",
  parke: "#E6D5BE", parkeKoyu: "#D8C2A5", yol: "#3B4A63", kaldirim: "#D5D9DF", ahsap: "#D19F66", ahsapKoyu: "#A97845",
};

export const kirp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const yumusak = (x: number, a: number, b: number) => {
  const t = kirp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export function zar(s: number) {
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** Oturulabilen yer: y oturma yüksekliği, yon bakılan yön */
export type Oturak = { x: number; y: number; z: number; yon: number };

/** Düz yazı levhası, +z'ye bakar. Yazı tipi sayfanınkidir; geç yüklenirse yeniden çizilir. */
export function yazi(metin: string, h: number, renk: string, dikey = false) {
  const t = document.createElement("canvas"), c = t.getContext("2d")!, B = 96, harf = dikey ? [...metin] : [metin];
  const tip = `600 ${B}px ${getComputedStyle(document.body).fontFamily || "sans-serif"}`;
  c.font = tip;
  const w = Math.max(...harf.map((x) => c.measureText(x).width));
  t.width = Math.ceil(w * 1.06) + 16; t.height = Math.ceil(B * (dikey ? harf.length * 0.95 + 0.3 : 1.3));
  const doku = new CanvasTexture(t);
  doku.colorSpace = SRGBColorSpace;
  doku.anisotropy = 4;
  const ciz = () => {
    c.clearRect(0, 0, t.width, t.height);
    c.font = tip; c.fillStyle = renk; c.textAlign = "center"; c.textBaseline = "middle";
    harf.forEach((x, i) => c.fillText(x, t.width / 2, B * (dikey ? 0.6 + i * 0.95 : 0.68), t.width));
    doku.needsUpdate = true;
  };
  ciz();
  document.fonts?.load(tip).then(ciz, () => {});
  const b = h / B;
  return new Mesh(new PlaneGeometry(t.width * b, t.height * b), new MeshBasicMaterial({ map: doku, transparent: true, depthWrite: false }));
}

type Tur = "kil" | "cam" | "ampul";

/** Her sahnenin kendi malzeme takımı: pencere ve ampul rengi sahneye göre değişebilsin. */
export function takim(tohum = 77) {
  const r = zar(tohum), tabure: Oturak[] = [];
  /* ---- malzeme: renk köşelerde, böylece bütün bina tek çizimde çıkar ---- */
  const kil = new MeshLambertMaterial({ vertexColors: true });
  const cam = new MeshLambertMaterial({ color: "#9CCBE6" });
  const ampul = new MeshBasicMaterial({ color: "#FFF3D6" });

  /** Parçaları biriktirir, sonra tür başına tek ağa dönüştürür. */
  class Kova {
    p: Record<Tur, BufferGeometry[]> = { kil: [], cam: [], ampul: [] };
    ekle(g0: BufferGeometry, renk: string, tur: Tur = "kil", gecis = 0.1) {
      const g = g0.index ? g0.toNonIndexed() : g0;
      g.deleteAttribute("uv");
      g.computeBoundingBox();
      const k = new Color(renk), n = g.attributes.position.count, d = new Float32Array(n * 3);
      const a = g.boundingBox!.min.y, h = Math.max(0.01, g.boundingBox!.max.y - a);
      for (let i = 0; i < n; i++) {
        // alttan üste hafif açılan ton: kil parçası gibi dursun
        const f = 1 - gecis + ((g.attributes.position.getY(i) - a) / h) * gecis * 1.4;
        d[i * 3] = k.r * f; d[i * 3 + 1] = k.g * f; d[i * 3 + 2] = k.b * f;
      }
      g.setAttribute("color", new BufferAttribute(d, 3));
      this.p[tur].push(g);
      return this;
    }
    /** x, z ortası; y tabanı */
    kutu(x: number, y: number, z: number, w: number, h: number, d: number, renk: string, yuvar = 0.1, tur: Tur = "kil") {
      const q = Math.min(yuvar, w / 2.01, h / 2.01, d / 2.01);
      const g = q > 0.02 ? new RoundedBoxGeometry(w, h, d, Math.min(w, h, d) < 0.5 ? 1 : 2, q) : new BoxGeometry(w, h, d);
      return this.ekle(g.translate(x, y + h / 2, z), renk, tur);
    }
    silindir(x: number, y: number, z: number, ust: number, alt: number, h: number, renk: string, kenar = 20, tur: Tur = "kil") {
      return this.ekle(new CylinderGeometry(ust, alt, h, kenar).translate(x, y + h / 2, z), renk, tur);
    }
    top(x: number, y: number, z: number, b: number, renk: string, tur: Tur = "kil", ayrinti = 2) {
      return this.ekle(new IcosahedronGeometry(b, ayrinti).translate(x, y, z), renk, tur, 0.16);
    }
    /** Yüz: "z" kameranın soluna bakan, "x" sağına bakan duvar. (u, y) duvar üstündeki orta alt nokta, k duvarın düzlemi. */
    yuz(g: BufferGeometry, yon: "x" | "z", u: number, y: number, k: number) {
      if (yon === "z") return g.translate(u, y, k);
      return g.rotateY(Math.PI / 2).translate(k, y, u);
    }
    /** Marka yayından doğan pencere: üstü tam kemer, çevresi kalın söve. */
    kemer(yon: "x" | "z", u: number, y: number, k: number, w: number, h: number, sove: string, bolme = 2, tur: Tur = "cam") {
      const bicim = (gen: number, yuk: number) => {
        const s = new Shape(), q = gen / 2, d = yuk - q;
        s.moveTo(-q, 0); s.lineTo(q, 0); s.lineTo(q, d); s.absarc(0, d, q, 0, Math.PI, false); s.lineTo(-q, 0);
        return s;
      };
      const e = 0.16;
      const dis = bicim(w + e * 2, h + e);
      dis.holes.push(bicim(w, h));
      this.ekle(this.yuz(new ExtrudeGeometry(dis, { depth: 0.18, bevelEnabled: false, curveSegments: 10 }), yon, u, y, k - 0.02), sove);
      if (tur === "cam") {
        this.ekle(this.yuz(new ExtrudeGeometry(bicim(w, h), { depth: 0.05, bevelEnabled: false, curveSegments: 10 }), yon, u, y, k), "#fff", "cam");
        for (let i = 1; i < bolme; i++)
          this.ekle(this.yuz(new BoxGeometry(0.06, h - w * 0.12, 0.05).translate(-w / 2 + (w * i) / bolme, h / 2 - w * 0.05, 0.08), yon, u, y, k), R.lacivert);
        this.ekle(this.yuz(new BoxGeometry(w, 0.06, 0.05).translate(0, h - w / 2, 0.08), yon, u, y, k), R.lacivert);
      } else this.ekle(this.yuz(new ExtrudeGeometry(bicim(w, h), { depth: 0.04, bevelEnabled: false, curveSegments: 10 }), yon, u, y, k), R.lacivert);
      this.ekle(this.yuz(new RoundedBoxGeometry(w + 0.5, 0.14, 0.3, 1, 0.05).translate(0, -0.05, 0.1), yon, u, y, k), sove);
      return this;
    }
    /** Duvardan hafif taşan tek tük tuğla: yüzey boş kalmasın. */
    serp(yon: "x" | "z", u0: number, u1: number, y0: number, y1: number, k: number, adet: number, renkler: string[]) {
      for (let i = 0; i < adet; i++) {
        const w = 0.42 + r() * 0.2;
        this.ekle(this.yuz(new RoundedBoxGeometry(w, 0.17, 0.1, 1, 0.04), yon, u0 + r() * (u1 - u0), y0 + Math.round((r() * (y1 - y0)) / 0.24) * 0.24, k), renkler[i % renkler.length]);
      }
      return this;
    }
    /** Beşik çatı; mahya "x" ya da "z" boyunca. Üstünde kenet çizgileri. */
    besik(x: number, y: number, z: number, w: number, h: number, d: number, mahya: "x" | "z", renk: string, kenet: string, yan: string) {
      const boy = mahya === "x" ? w : d, en = (mahya === "x" ? d : w) + 0.7;
      const s = new Shape();
      s.moveTo(-en / 2, 0); s.lineTo(en / 2, 0); s.lineTo(0, h); s.closePath();
      const ic = new ExtrudeGeometry(s, { depth: boy - 0.1, bevelEnabled: false }).translate(0, 0, -boy / 2 + 0.05);
      const dondur = (g: BufferGeometry) => (mahya === "x" ? g.rotateY(Math.PI / 2) : g).translate(x, y, z);
      this.ekle(dondur(ic), yan);
      const egim = Math.atan2(h, en / 2), uz = Math.hypot(h, en / 2) + 0.15;
      for (const t of [-1, 1]) {
        const levha = (g: BufferGeometry) => dondur(g.rotateZ(-t * egim).translate((t * en) / 4, h / 2 + 0.06, 0));
        this.ekle(levha(new RoundedBoxGeometry(uz, 0.18, boy + 0.5, 2, 0.07)), renk);
        const n = Math.round(boy / 0.85);
        for (let i = 0; i < n; i++) this.ekle(levha(new BoxGeometry(uz - 0.1, 0.1, 0.09).translate(0, 0.11, -boy / 2 + ((i + 0.5) * boy) / n)), kenet);
      }
      return this;
    }
    agac(x: number, y: number, z: number, b: number) {
      this.silindir(x, y, z, 0.09 * b, 0.15 * b, 1.3 * b, R.govde, 8);
      const t = [R.yaprak, R.yaprakAcik, R.yaprakKoyu];
      for (const [dx, dy, dz, q, i] of [[0, 1.9, 0, 0.85, 0], [0.5, 1.6, 0.2, 0.58, 2], [-0.45, 1.65, 0.3, 0.6, 2], [0.1, 2.5, 0.1, 0.6, 1], [0.1, 1.6, 0.6, 0.5, 0]])
        this.top(x + dx * b, y + dy * b, z + dz * b, q * b, t[i]);
      return this;
    }
    saksi(x: number, y: number, z: number, b = 1) {
      this.silindir(x, y, z, 0.3 * b, 0.22 * b, 0.45 * b, R.krem, 14);
      return this.top(x, y + 0.72 * b, z, 0.36 * b, R.yaprak).top(x + 0.18 * b, y + 0.95 * b, z + 0.1 * b, 0.22 * b, R.yaprakAcik);
    }
    masa(x: number, y: number, z: number, semsiye?: string) {
      this.silindir(x, y + 0.72, z, 0.52, 0.52, 0.09, R.ahsap).silindir(x, y, z, 0.06, 0.22, 0.72, R.lacivert, 10);
      const a0 = r() * 3;
      for (let i = 0; i < 3; i++) {
        const a = a0 + (i * Math.PI * 2) / 3, u = x + Math.cos(a) * 0.95, v = z + Math.sin(a) * 0.95;
        this.silindir(u, y, v, 0.2, 0.16, 0.44, i ? R.gok : R.mavi, 12);
        tabure.push({ x: u, y: y + 0.44, z: v, yon: Math.atan2(x - u, z - v) });
      }
      if (semsiye) {
        this.silindir(x, y + 0.8, z, 0.05, 0.05, 1.7, R.ahsapKoyu, 8);
        this.ekle(new ConeGeometry(1.45, 0.62, 8).translate(x, y + 2.65, z), semsiye, "kil", 0.2).top(x, y + 3.0, z, 0.09, R.lacivert, "kil", 1);
      } else this.top(x, y + 0.9, z, 0.09, "#fff", "ampul", 1);
      return this;
    }
    korkuluk(a: [number, number, number], b: [number, number, number], h = 0.85) {
      const A = new Vector3(...a), B = new Vector3(...b), n = Math.max(1, Math.round(A.distanceTo(B) / 0.55));
      for (let i = 0; i <= n; i++) {
        const q = A.clone().lerp(B, i / n);
        this.ekle(new BoxGeometry(0.05, h, 0.05).translate(q.x, q.y + h / 2, q.z), R.gece);
      }
      A.y += h; B.y += h;
      return this.ekle(new TubeGeometry(new CatmullRomCurve3([A, B]), 1, 0.055, 6), R.gece);
    }
    bitir(ust: Group | Scene, kilM: Material = kil) {
      for (const [t, m] of [["kil", kilM], ["cam", cam], ["ampul", ampul]] as const) {
        if (!this.p[t].length) continue;
        const o = new Mesh(mergeGeometries(this.p[t])!, m);
        o.castShadow = t !== "ampul";
        o.receiveShadow = t === "kil";
        ust.add(o);
      }
    }
  }
  return { Kova, kil, cam, ampul, r, tabure };
}

export const yay = (a0: number, a1: number, q: number, e: number, kalin: number) => {
  const s = new Shape();
  s.absarc(0, 0, q + e, a0, a1, false); s.absarc(0, 0, q - e, a1, a0, true);
  return new ExtrudeGeometry(s, { depth: kalin, bevelEnabled: false, curveSegments: 20 });
};
export const YAYLAR: [number, number, string][] = [[1.94, 2.77, R.lacivert], [3.51, 4.34, R.gok], [5.08, 5.91, R.mavi]];

export const grup = (ust: Group | Scene) => {
  const g = new Group();
  ust.add(g);
  return g;
};
export const parca = (g: BufferGeometry, renk: string, ust: Group) => {
  const o = new Mesh(g, new MeshLambertMaterial({ color: renk }));
  o.castShadow = true;
  ust.add(o);
  return o;
};

/** Karakter: "Nokta". Gövdesi markanın yayı, başı markanın noktası. */
export function noktaKur(ust: Group | Scene) {
  const nokta = grup(ust), govde = grup(nokta);
  const uzuv = (x: number, y: number, b: number, h: number, renk: string, ust: Group) => {
    const g = grup(ust);
    g.position.set(x, y, 0);
    parca(new CapsuleGeometry(b, h, 4, 10).translate(0, -h / 2, 0), renk, g);
    return g;
  };
  const bacak = [-0.17, 0.17].map((x) => {
    const g = uzuv(x, 0.62, 0.12, 0.36, R.lacivert, nokta);
    parca(new SphereGeometry(0.16, 14, 10).scale(1, 0.7, 1.45).translate(0, -0.5, 0.07), "#FFFFFF", g);
    return g;
  });
  parca(new CapsuleGeometry(0.33, 0.44, 6, 20).translate(0, 1.02, 0), R.mavi, govde);
  parca(new TorusGeometry(0.27, 0.085, 10, 24).rotateX(Math.PI / 2).translate(0, 1.5, 0), R.hardal, govde);
  parca(new RoundedBoxGeometry(0.5, 0.58, 0.26, 2, 0.1).translate(0, 1.08, -0.38), R.krem, govde);
  parca(new RoundedBoxGeometry(0.34, 0.2, 0.1, 2, 0.05).translate(0, 0.98, -0.53), R.tugla, govde);
  const kol = [-0.4, 0.4].map((x) => {
    const g = uzuv(x, 1.3, 0.1, 0.42, R.mavi, govde);
    parca(new SphereGeometry(0.12, 12, 10).translate(0, -0.5, 0), R.gok, g);
    return g;
  });
  const bas = grup(govde);
  bas.position.y = 1.98;
  parca(new SphereGeometry(0.46, 28, 20), R.gok, bas);
  for (const x of [-0.16, 0.16]) {
    parca(new SphereGeometry(0.066, 12, 10).scale(1, 1.35, 0.6).translate(x, 0.05, 0.43), R.lacivert, bas);
    parca(new SphereGeometry(0.07, 10, 8).scale(1, 0.6, 0.4).translate(x * 1.75, -0.1, 0.37), "#8FD6F7", bas);
  }
  parca(new TorusGeometry(0.1, 0.024, 8, 16, Math.PI).rotateZ(Math.PI).translate(0, -0.06, 0.445), R.lacivert, bas);
  nokta.scale.setScalar(0.92);

  return {
    nokta,
    /** faz: yürünen yol; hiz 0..1; salla 0..1 el sallama; t saniye */
    poz(faz: number, hiz: number, salla: number, t: number) {
      const s = Math.sin(faz) * hiz;
      bacak[0].rotation.x = s * 0.85; bacak[1].rotation.x = -s * 0.85;
      kol[0].rotation.set(-s * 0.7, 0, -0.16);
      kol[1].rotation.set(s * 0.7, 0, 0.16 + salla * (2.45 + Math.sin(t * 8) * 0.3));
      govde.rotation.x = hiz * 0.09;
      govde.scale.y = 1 + Math.sin(t * 2.4) * 0.012;
      bas.position.y = 1.98 + Math.sin(t * 2.4) * 0.025;
      bas.rotation.z = Math.sin(t * 1.3) * 0.05 * (1 - hiz);
    },
    /** poz'dan sonra: bacaklar öne, sur ise kollar gidonda */
    otur(sur: boolean) {
      for (const b of bacak) b.rotation.x = sur ? -1.05 : -1.5;
      if (sur) kol.forEach((k, i) => k.rotation.set(-1.15, 0, i ? 0.1 : -0.1));
    },
  };
}
