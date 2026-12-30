// Canlı 3D harita: İstanbul ilçeleri, müşteri başına bir sütun, reklamı harcayan müşteriye akan noktalar.
import * as T from "three";
import { OrbitControls } from "/panel/v/OrbitControls.js";

const OLCEK = 100, MERKEZ = [29.09, 40.975];
const konum = (lat, lon) => new T.Vector3((lon - MERKEZ[0]) * Math.cos(0.7155) * OLCEK, 0, -(lat - MERKEZ[1]) * OLCEK);
const RENK = { acik: 0x0a84ff, kapali: 0x8a867e, borc: 0xff6b57, yok: 0x4a5660 };
const AZ = matchMedia("(prefers-reduced-motion:reduce)").matches;
// Haritanın dışında kalanlar Marmara'nın üstünde kendi adacığında durur.
const ADACIK = { Denizli: [40.795, 29.19], "Adres bekleniyor": [40.872, 28.86] };

export async function haritaKur({ kap, tuval, etiket, musteri, sec }) {
  const cizer = new T.WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: "low-power" });
  cizer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const sahne = new T.Scene();
  sahne.background = new T.Color(0x07131f);
  sahne.fog = new T.Fog(0x07131f, 75, 150);
  const kamera = new T.PerspectiveCamera(36, 1, 0.5, 400);
  const kol = new OrbitControls(kamera, tuval);
  Object.assign(kol, { enableDamping: true, enableZoom: false, enablePan: false, minPolarAngle: 0.35, maxPolarAngle: 1.25 });
  tuval.style.touchAction = "pan-y"; // telefonda dikey kaydırma sayfada kalsın

  sahne.add(new T.HemisphereLight(0xcfe6ff, 0x0b1a28, 1.7));
  const gunes = new T.DirectionalLight(0xffffff, 2.2);
  gunes.position.set(-30, 50, 25);
  sahne.add(gunes);

  const noktalar = musteri.map((m) => {
    const [lat, lon] = m.lat ? [m.lat, m.lon] : ADACIK[m.semt] ?? ADACIK["Adres bekleniyor"];
    return { m, asil: konum(lat, lon), yer: konum(lat, lon), adacik: !m.lat };
  });
  // Şişli ve Kurtköy'de müşteriler üst üste: sütunları aç, gerçek yerlerine ince bir çizgiyle bağla.
  for (let tur = 0; tur < 200; tur++)
    noktalar.forEach((a, i) => noktalar.slice(i + 1).forEach((b) => {
      const f = b.yer.clone().sub(a.yer), u = f.length() || 0.01, eksik = 5 - u;
      if (eksik <= 0) return;
      if (u < 0.05) f.set(Math.cos(i * 2.4), 0, Math.sin(i * 2.4));
      f.normalize().multiplyScalar(eksik / 2);
      b.yer.add(f); a.yer.sub(f);
    }));

  const ilceler = await (await fetch("/panel/istanbul.json")).json();
  const kara = new T.MeshStandardMaterial({ color: 0x17344d, roughness: 0.9 });
  const dolu = new T.MeshStandardMaterial({ color: 0x235176, roughness: 0.85 });
  const kiyi = new T.LineBasicMaterial({ color: 0x3f7399, transparent: true, opacity: 0.75 });
  const icinde = (p, h) => {
    let s = false;
    for (let i = 0, j = h.length - 1; i < h.length; j = i++)
      if (h[i].y > p.y !== h[j].y > p.y && p.x < ((h[j].x - h[i].x) * (p.y - h[i].y)) / (h[j].y - h[i].y) + h[i].x) s = !s;
    return s;
  };
  for (const [, parcalar] of ilceler) {
    const halkalar = parcalar.map((h) => h.map(([lon, lat]) => { const v = konum(lat, lon); return new T.Vector2(v.x, -v.z); }));
    const var_ = noktalar.some((n) => !n.adacik && halkalar.some((h) => icinde(new T.Vector2(n.asil.x, -n.asil.z), h)));
    for (const h of halkalar) {
      const kalin = var_ ? 0.9 : 0.55;
      const g = new T.ExtrudeGeometry(new T.Shape(h), { depth: kalin, bevelEnabled: false }).rotateX(-Math.PI / 2);
      sahne.add(new T.Mesh(g, var_ ? dolu : kara));
      sahne.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(h.map((v) => new T.Vector3(v.x, kalin + 0.02, -v.y))), kiyi));
    }
  }
  const adalar = Map.groupBy ? Map.groupBy(noktalar.filter((n) => n.adacik), (n) => n.m.semt)
    : noktalar.filter((n) => n.adacik).reduce((o, n) => o.set(n.m.semt, [...(o.get(n.m.semt) ?? []), n]), new Map());
  const yazilar = [];
  for (const [ad, uye] of adalar) {
    const o = uye.reduce((t, n) => t.add(n.yer), new T.Vector3()).divideScalar(uye.length);
    const r = 2.8 + Math.max(...uye.map((n) => n.yer.distanceTo(o)));
    const d = new T.Mesh(new T.CylinderGeometry(r, r, 0.9, 48), dolu);
    d.position.copy(o).setY(0.45);
    sahne.add(d);
    const y = document.createElement("span");
    y.textContent = ad;
    etiket.append(y);
    yazilar.push({ y, p: o.clone().add(new T.Vector3(0, 0.9, r + 0.6)) });
  }

  const govde = new T.CylinderGeometry(0.85, 0.85, 1, 32).translate(0, 0.5, 0);
  const halka = new T.RingGeometry(0.95, 1.2, 40).rotateX(-Math.PI / 2);
  const vur = [];
  for (const n of noktalar) {
    n.mat = new T.MeshStandardMaterial({ color: RENK.yok, roughness: 0.35, metalness: 0.05 });
    n.kol = new T.Mesh(govde, n.mat);
    n.kol.position.copy(n.yer).setY(0.9);
    n.kol.scale.y = 0.01;
    n.kol.userData.ad = n.m.ad;
    n.boy = 0.01; n.hedef = 0.3;
    vur.push(n.kol);
    n.dalga = new T.Mesh(halka, new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0, depthWrite: false }));
    n.dalga.position.copy(n.yer).setY(1);
    n.dalgaT = 9;
    sahne.add(n.kol, n.dalga);
    if (n.yer.distanceTo(n.asil) > 0.8 && !n.adacik)
      sahne.add(new T.Line(new T.BufferGeometry().setFromPoints([n.asil.clone().setY(0.96), n.yer.clone().setY(0.96)]), new T.LineBasicMaterial({ color: 0xf4f1ea, transparent: true, opacity: 0.55 })));
    n.et = document.createElement("button");
    n.et.type = "button";
    n.et.append(m_(n.m.ad), document.createElement("b"));
    n.et.onclick = () => sec(n.m.ad);
    etiket.append(n.et);
  }
  function m_(s) { return document.createTextNode(s); }

  // Ofisten, bugün reklamı harcayan müşteriye giden yol. Harcama arttıkça noktalar hızlanır.
  const ofis = noktalar.find((n) => n.m.ad === "Fourpoint");
  const top = new T.SphereGeometry(0.2, 12, 12), topM = new T.MeshBasicMaterial({ color: 0x9adcff });
  for (const n of noktalar) if (n !== ofis && ofis) {
    const a = ofis.yer.clone().setY(1.2), b = n.yer.clone().setY(1.2), o = a.clone().lerp(b, 0.5).setY(4 + a.distanceTo(b) * 0.22);
    n.yol = new T.QuadraticBezierCurve3(a, o, b);
    n.iz = new T.Line(new T.BufferGeometry().setFromPoints(n.yol.getPoints(40)), new T.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35 }));
    n.top = [0, 0.33, 0.66].map((f) => { const t = new T.Mesh(top, topM); t.userData.f = f; return t; });
    n.akis = new T.Group();
    n.akis.add(n.iz, ...n.top);
    n.akis.visible = false;
    sahne.add(n.akis);
  }

  let W = 0, H = 0, ilk = null, uzak = 1;
  const hedef = new T.Vector3(-2, 0, -1.5);
  function bas() {
    // Dar ekranda aynı alanı görmek için kamera geri çekilir.
    const d = Math.max(66, 78 / Math.min(kamera.aspect, 1.5)) * uzak;
    kamera.position.set(hedef.x - d * 0.16, d * 0.74, hedef.z + d * 0.65);
    sahne.fog.near = d * 1.05; sahne.fog.far = d * 2.1;
    kol.target.copy(hedef); kol.update();
  }
  function boyut() {
    if (!kap.clientWidth) return; // başka bölüm açıkken harita gizli
    W = kap.clientWidth; H = kap.clientHeight;
    cizer.setSize(W, H, false);
    kamera.aspect = W / H; kamera.updateProjectionMatrix();
    if (ilk !== W) { ilk = W; bas(); }
  }
  new ResizeObserver(boyut).observe(kap);
  boyut();

  const isin = new T.Raycaster(), fare = new T.Vector2();
  let basX = 0, basY = 0;
  tuval.addEventListener("pointerdown", (e) => { basX = e.clientX; basY = e.clientY; });
  tuval.addEventListener("pointerup", (e) => {
    if (Math.hypot(e.clientX - basX, e.clientY - basY) > 6) return;
    const r = tuval.getBoundingClientRect();
    fare.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
    isin.setFromCamera(fare, kamera);
    const v = isin.intersectObjects(vur)[0];
    if (v) sec(v.object.userData.ad);
  });

  const p = new T.Vector3();
  function etiketle() {
    const kutu = [];
    for (const n of noktalar) {
      p.copy(n.yer).setY(1.3 + n.boy).project(kamera);
      n.k = { n, x: ((p.x + 1) / 2) * W, y: ((1 - p.y) / 2) * H, w: n.et.offsetWidth, h: n.et.offsetHeight, z: p.z };
      kutu.push(n.k);
    }
    kutu.sort((a, b) => b.y - a.y);
    const kon = [];
    for (const k of kutu) {
      let y = k.y - k.h - 4;
      const x = Math.min(Math.max(k.x - k.w / 2, 4), W - k.w - 4);
      for (let d = 0; d < 12; d++) {
        const c = kon.find((o) => x < o.x + o.w + 3 && x + k.w + 3 > o.x && y < o.y + o.h + 3 && y + k.h + 3 > o.y);
        if (!c) break;
        y = c.y - k.h - 4;
      }
      kon.push({ x, y, w: k.w, h: k.h });
      k.n.et.style.transform = `translate(${x.toFixed(1)}px,${Math.max(y, 2).toFixed(1)}px)`;
    }
    for (const { y, p: q } of yazilar) {
      p.copy(q).project(kamera);
      y.style.transform = `translate(${(((p.x + 1) / 2) * W).toFixed(1)}px,${(((1 - p.y) / 2) * H).toFixed(1)}px) translateX(-50%)`;
    }
  }

  let gorunur = true, son = 0;
  new IntersectionObserver(([e]) => { gorunur = e.isIntersecting; }).observe(kap);
  function dongu(t) {
    requestAnimationFrame(dongu);
    const dt = Math.min((t - son) / 1000, 0.1);
    son = t;
    if (!gorunur || document.hidden) return;
    for (const n of noktalar) {
      n.boy = AZ ? n.hedef : n.boy + (n.hedef - n.boy) * (1 - Math.exp(-5 * dt));
      n.kol.scale.y = n.boy;
      if (n.dalgaT < 6) {
        n.dalgaT += dt;
        const f = (n.dalgaT % 1.5) / 1.5;
        n.dalga.scale.setScalar(1 + f * 4);
        n.dalga.material.opacity = AZ ? 0.8 : (1 - f) * 0.9;
      } else n.dalga.material.opacity = 0;
      if (n.akis?.visible) for (const b of n.top) n.yol.getPoint(AZ ? b.userData.f : (b.userData.f + (t / 1000) * n.hiz) % 1, b.position);
    }
    kol.update();
    cizer.render(sahne, kamera);
    etiketle();
  }
  requestAnimationFrame(dongu);

  return {
    /** veriler: Map(ad → {deger, yazi, durum, bugun}) */
    guncelle(veriler, secili) {
      const enb = Math.max(...[...veriler.values()].map((v) => v.deger), 0);
      for (const n of noktalar) {
        const v = veriler.get(n.m.ad);
        n.hedef = v.deger > 0 && enb > 0 ? 0.6 + (v.deger / enb) * 8 : 0.3;
        n.mat.color.setHex(RENK[v.durum]);
        n.mat.emissive.setHex(n.m.ad === secili ? RENK[v.durum] : 0);
        n.mat.emissiveIntensity = 0.45;
        n.et.lastChild.textContent = v.yazi;
        n.et.className = v.durum;
        n.et.setAttribute("aria-pressed", n.m.ad === secili);
        if (n.akis) { n.akis.visible = v.bugun > 0; n.hiz = 0.08 + Math.min(v.bugun / 3000, 1) * 0.3; }
      }
    },
    vurgula(ad) { const n = noktalar.find((x) => x.m.ad === ad); if (n) n.dalgaT = 0; },
    kamera(ne) {
      if (ne === "bas") { uzak = 1; bas(); return; }
      const c = ne === "yakin" ? 0.82 : 1.22, y = Math.min(Math.max(uzak * c, 0.45), 1.6);
      kamera.position.sub(kol.target).multiplyScalar(y / uzak).add(kol.target);
      uzak = y;
    },
  };
}
