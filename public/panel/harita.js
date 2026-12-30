// Canlı harita: izometrik İstanbul. Deniz ve ilçeler three.js ile çizilir, işletme rozetleri HTML'dir ki her yakınlıkta net kalsın.
import * as T from "three";

const OLCEK = 100, MERKEZ = [29.09, 40.975], KOS = Math.cos(0.7155);
const xz = (lat, lon) => [(lon - MERKEZ[0]) * KOS * OLCEK, -(lat - MERKEZ[1]) * OLCEK];
const geri = (x, z) => [MERKEZ[1] - z / OLCEK, MERKEZ[0] + x / (KOS * OLCEK)];
const AZ = matchMedia("(prefers-reduced-motion:reduce)").matches;
const EN = 0.42, BOY = 0.8; // kameranın yana ve aşağı bakış açısı
const DOLU = 0.9, KARA = 0.45;
const BAS = { x: -4, z: -4, enlem: 92 }; // açılışta ekrana sığan genişlik (birim)
const KUTU = [-125, -85, 125, 65]; // kıyı uzaklığı dokusunun kapladığı alan
const KOPRU = [[[41.0482, 29.027], [41.0428, 29.0405]], [[41.0918, 29.0545], [41.0905, 29.0675]], [[41.205, 29.103], [41.2005, 29.1205]]];
const ROTA = [
  [[40.995, 28.97], [40.95, 28.985], [40.9, 29.04], [40.895, 29.1], [40.915, 29.05], [40.965, 28.995]],
  [[40.95, 28.62], [40.93, 28.85], [40.86, 28.98], [40.8, 28.85], [40.84, 28.6]],
  [[40.79, 29.02], [40.83, 29.2], [40.78, 29.24], [40.75, 29.1]],
  [[41.3, 29.18], [41.37, 28.95], [41.48, 28.75], [41.46, 29.1]],
];
const el = (ad, sinif, metin) => { const e = document.createElement(ad); if (sinif) e.className = sinif; if (metin) e.textContent = metin; return e; };
const svg = (ad) => document.createElementNS("http://www.w3.org/2000/svg", ad);

export async function haritaKur({ kap, tuval, etiket, sec }) {
  const cizer = new T.WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: "low-power" });
  cizer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const sahne = new T.Scene();
  sahne.background = new T.Color(0x8fd0ee);
  const kamera = new T.OrthographicCamera(-1, 1, 1, -1, 1, 800);
  const yon = new T.Vector3(-Math.sin(EN) * Math.cos(BOY), Math.sin(BOY), Math.cos(EN) * Math.cos(BOY));
  sahne.add(new T.HemisphereLight(0xffffff, 0xcfc2ab, 1.75));
  const gunes = new T.DirectionalLight(0xfff4e0, 1.45);
  gunes.position.set(-40, 60, 10);
  sahne.add(gunes);

  /* ---------- kara ---------- */
  const [ilceler, komsu] = await Promise.all(["istanbul", "komsu"].map(async (d) => (await fetch(`/panel/${d}.json`)).json()));
  const halka = (h) => h.map(([lon, lat]) => { const [x, z] = xz(lat, lon); return new T.Vector2(x, -z); });
  const blok = (h, kalin, renk) => {
    const g = new T.ExtrudeGeometry(new T.Shape(h), { depth: kalin, bevelEnabled: false }).rotateX(-Math.PI / 2);
    return new T.Mesh(g, [new T.MeshLambertMaterial({ color: renk }), new T.MeshLambertMaterial({ color: new T.Color(renk).multiplyScalar(0.72) })]);
  };
  for (const h of komsu) sahne.add(blok(halka(h[0]?.[0]?.length ? h[0] : h), KARA, 0xe9e2d3));
  const sinir = new T.LineBasicMaterial({ color: 0x9c8f78 });
  const TON = [0xfdfaf3, 0xf5efe2, 0xfaf4e8, 0xf1eadb];
  const alan = (h) => Math.abs(T.ShapeUtils.area(h));
  const ilce = ilceler.map(([ad, parca], i) => {
    const H = parca.map(halka), buyuk = H.reduce((a, b) => (alan(b) > alan(a) ? b : a));
    const m = H.map((h) => blok(h, DOLU, TON[i % 4]));
    for (const h of H) sahne.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(h.map((v) => new T.Vector3(v.x, DOLU + 0.03, -v.y))), sinir));
    sahne.add(...m);
    let A = 0, X = 0, Y = 0;
    buyuk.forEach((p, j) => { const q = buyuk[(j + 1) % buyuk.length], c = p.x * q.y - q.x * p.y; A += c; X += (p.x + q.x) * c; Y += (p.y + q.y) * c; });
    const yazi = el("span", "ilce", ad);
    etiket.append(yazi);
    return { ad, H, m, ton: TON[i % 4], yazi, alan: alan(buyuk), p: new T.Vector3(X / (3 * A), DOLU, -Y / (3 * A)) };
  }).sort((a, b) => b.alan - a.alan);
  const icinde = (x, y, h) => {
    let s = false;
    for (let i = 0, j = h.length - 1; i < h.length; j = i++) if (h[i].y > y !== h[j].y > y && x < ((h[j].x - h[i].x) * (y - h[i].y)) / (h[j].y - h[i].y) + h[i].x) s = !s;
    return s;
  };

  /* ---------- deniz ---------- */
  // Kıyıya uzaklık bir dokuya yazılır: sığ su açık, derin su koyu, dalga köpükleri kıyıya paralel.
  const GX = 750, GY = 450, c2 = Object.assign(document.createElement("canvas"), { width: GX, height: GY }), c = c2.getContext("2d", { willReadFrequently: true });
  const px = (x, z) => [((x - KUTU[0]) / (KUTU[2] - KUTU[0])) * GX, ((z - KUTU[1]) / (KUTU[3] - KUTU[1])) * GY];
  c.fillStyle = "#fff";
  for (const h of [...ilceler.flatMap(([, p]) => p), ...komsu.map((k) => (k[0]?.[0]?.length ? k[0] : k))]) {
    c.beginPath();
    for (const v of halka(h)) c.lineTo(...px(v.x, -v.y));
    c.fill();
  }
  const ham = c.getImageData(0, 0, GX, GY).data, uz = new Float32Array(GX * GY);
  for (let i = 0; i < uz.length; i++) uz[i] = ham[i * 4 + 3] > 127 ? 0 : 1e4;
  const bak = (i, x, y, dx, dy, k) => { const a = x + dx, b = y + dy; if (a >= 0 && a < GX && b >= 0 && b < GY) uz[i] = Math.min(uz[i], uz[b * GX + a] + k); };
  for (let y = 0; y < GY; y++) for (let x = 0; x < GX; x++) { const i = y * GX + x; bak(i, x, y, -1, 0, 1); bak(i, x, y, 0, -1, 1); bak(i, x, y, -1, -1, 1.414); bak(i, x, y, 1, -1, 1.414); }
  for (let y = GY - 1; y >= 0; y--) for (let x = GX - 1; x >= 0; x--) { const i = y * GX + x; bak(i, x, y, 1, 0, 1); bak(i, x, y, 0, 1, 1); bak(i, x, y, 1, 1, 1.414); bak(i, x, y, -1, 1, 1.414); }
  const birim = (KUTU[2] - KUTU[0]) / GX, bayt = new Uint8Array(GX * GY * 4);
  for (let i = 0; i < uz.length; i++) { bayt[i * 4] = Math.min(uz[i] * birim * 16, 255); bayt[i * 4 + 3] = 255; }
  const doku = new T.DataTexture(bayt, GX, GY);
  doku.magFilter = doku.minFilter = T.LinearFilter;
  doku.needsUpdate = true;
  const suM = new T.ShaderMaterial({
    uniforms: { t: { value: 0 }, d: { value: doku }, k: { value: new T.Vector4(...KUTU) } },
    vertexShader: "varying vec2 p;void main(){p=vec2(position.x,-position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `uniform float t;uniform sampler2D d;uniform vec4 k;varying vec2 p;
      float dalga(vec2 q){return sin(q.x*1.1+t*.7+sin(q.y*.6+t*.4)*1.6)*sin(q.y*1.7-t*.55+sin(q.x*.5)*1.3);}
      void main(){
        vec2 u=clamp((p-k.xy)/(k.zw-k.xy),0.,1.);
        float m=texture2D(d,u).r*16.;
        vec3 r=mix(vec3(.80,.945,.985),vec3(.60,.85,.955),smoothstep(0.,5.,m));
        r=mix(r,vec3(.44,.755,.915),smoothstep(4.,16.,m));
        float w=dalga(p*.8)+.5*dalga(p.yx*1.9+7.);
        r+=smoothstep(1.,1.45,w)*.07-smoothstep(.3,1.3,-w)*.025;
        float kopuk=smoothstep(.72,1.,sin(m*3.1-t*1.15+sin(p.x*1.3+p.y)*.7))*smoothstep(2.9,.25,m);
        r=mix(r,vec3(1.),kopuk*.62+smoothstep(.45,.1,m)*.55);
        gl_FragColor=vec4(r,1.);
      }`,
  });
  sahne.add(new T.Mesh(new T.PlaneGeometry(900, 900).rotateX(0), suM).rotateX(-Math.PI / 2));

  /* ---------- köprüler ve tekneler ---------- */
  const kirmizi = new T.MeshLambertMaterial({ color: 0xc8503c }), beyaz = new T.MeshLambertMaterial({ color: 0xffffff }), lacivert = new T.MeshLambertMaterial({ color: 0x0b1424 });
  for (const [a, b] of KOPRU) {
    const [ax, az] = xz(...a), [bx, bz] = xz(...b), A = new T.Vector3(ax, 0, az), B = new T.Vector3(bx, 0, bz), g = new T.Group(), u = A.distanceTo(B);
    const yol = new T.Mesh(new T.BoxGeometry(u + 0.5, 0.07, 0.17), beyaz);
    yol.position.y = DOLU + 0.15;
    g.add(yol);
    for (const s of [-0.3, 0.3]) { const k = new T.Mesh(new T.BoxGeometry(0.1, 1.9, 0.2), kirmizi); k.position.set(u * s, DOLU + 0.35, 0); g.add(k); }
    const ip = new T.QuadraticBezierCurve3(new T.Vector3(-u * 0.3, DOLU + 1.25, 0), new T.Vector3(0, DOLU - 0.65, 0), new T.Vector3(u * 0.3, DOLU + 1.25, 0));
    g.add(new T.Mesh(new T.TubeGeometry(ip, 12, 0.03, 5), kirmizi));
    g.position.copy(A).lerp(B, 0.5);
    g.rotation.y = -Math.atan2(bz - az, bx - ax);
    sahne.add(g);
  }
  const iz = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, depthWrite: false });
  const tekne = ROTA.map((r, i) => {
    const g = new T.Group(), govde = new T.Mesh(new T.BoxGeometry(1.5, 0.35, 0.5), i % 2 ? lacivert : beyaz), ust = new T.Mesh(new T.BoxGeometry(0.8, 0.3, 0.36), beyaz), baca = new T.Mesh(new T.BoxGeometry(0.16, 0.3, 0.16), kirmizi);
    const kuyruk = new T.Mesh(new T.BufferGeometry().setFromPoints([new T.Vector3(-0.6, 0.04, 0.12), new T.Vector3(-0.6, 0.04, -0.12), new T.Vector3(-3, 0.04, -0.6), new T.Vector3(-0.6, 0.04, 0.12), new T.Vector3(-3, 0.04, -0.6), new T.Vector3(-3, 0.04, 0.6)]), iz);
    govde.position.y = 0.2; ust.position.set(-0.1, 0.5, 0); baca.position.set(-0.2, 0.75, 0);
    g.add(govde, ust, baca, kuyruk);
    sahne.add(g);
    return { g, yol: new T.CatmullRomCurve3(r.map((k) => { const [x, z] = xz(...k); return new T.Vector3(x, 0, z); }), true), hiz: 0.008 + i * 0.0015, f: i * 0.27 };
  });

  /* ---------- rozetler ---------- */
  const cizgiler = svg("svg"), disarda = el("div", "disarda");
  cizgiler.setAttribute("aria-hidden", "true");
  etiket.prepend(cizgiler);
  etiket.append(disarda);
  const rozet = new Map(); // anahtar → {tur, ...}
  let secili = null, yerIste = null, kirli = true;

  function rozetYap(k, b) {
    const e = el("button", "rozet"), y = el("i"), ad = el("span", "ad"), say = el("b");
    e.type = "button";
    e.append(y, say, ad);
    e.onclick = () => sec(b.tur, b.id);
    e.onpointerenter = e.onfocus = () => { kirli = true; };
    const c = svg("line"), n = svg("circle");
    cizgiler.append(c, n);
    const r = { e, y, ad, say, c, n };
    rozet.set(k, r);
    return r;
  }
  /** L: [{ tur: "musteri"|"aday", id, ad, alt, logo, zemin, kisa, lat, lon, yaklasik, durum, yazi, canli }] */
  function guncelle(L, yeniSecili) {
    const kalan = new Set(rozet.keys());
    disarda.replaceChildren();
    const disar = [];
    for (const b of L) {
      const k = `${b.tur}:${b.id}`, r = rozet.get(k) ?? rozetYap(k, b), s = k === yeniSecili;
      kalan.delete(k);
      const yer = b.lat != null && xz(b.lat, b.lon), kutuda = yer && Math.abs(yer[0]) < 130 && Math.abs(yer[1]) < 90;
      const gorsel = `${b.logo ?? ""}|${b.kisa}`;
      if (r.gorsel !== gorsel) {
        r.gorsel = gorsel;
        r.y.className = b.zemin ?? "";
        r.y.replaceChildren(b.logo ? Object.assign(el("img"), { src: b.logo, alt: "", draggable: false }) : document.createTextNode(b.kisa));
      }
      r.ad.replaceChildren(document.createTextNode(b.ad), ...(b.alt ? [el("small", "", b.alt)] : []));
      r.say.textContent = b.yazi ?? "";
      r.say.hidden = !b.yazi;
      r.e.className = `rozet ${b.tur} ${b.durum ?? ""}${b.canli ? " canli" : ""}${b.yaklasik ? " yaklasik" : ""}`;
      r.e.setAttribute("aria-pressed", s);
      r.e.setAttribute("aria-label", [b.ad, b.alt, b.yazi].filter(Boolean).join(", "));
      r.n.setAttribute("class", `nokta ${b.durum ?? ""}`);
      r.p = kutuda ? new T.Vector3(yer[0], DOLU, yer[1]) : null;
      r.tur = b.tur;
      r.c.style.display = r.n.style.display = r.p ? "" : "none";
      if (r.p) { if (r.e.parentNode !== etiket) etiket.append(r.e); } else { r.e.style.transform = ""; disar.push([b.disar ?? "Yeri girilmedi", r.e]); }
    }
    for (const k of kalan) { const r = rozet.get(k); r.e.remove(); r.c.remove(); r.n.remove(); rozet.delete(k); }
    for (const [ad, e] of disar) { const s = el("span", "", ad); disarda.append(s, e); }
    disarda.hidden = !disar.length;
    // Müşterinin olduğu ilçe buz mavisi olur.
    const M = [...rozet.values()].filter((r) => r.p && r.tur === "musteri");
    for (const i of ilce) {
      const dolu = M.some((r) => i.H.some((h) => icinde(r.p.x, -r.p.z, h)));
      i.dolu = dolu;
      i.yazi.classList.toggle("dolu", dolu);
      for (const m of i.m) { m.material[0].color.setHex(dolu ? 0xcfe8fb : i.ton); m.material[1].color.setHex(dolu ? 0x7fb4dc : i.ton).multiplyScalar(dolu ? 1 : 0.72); }
    }
    if (yeniSecili !== secili) {
      secili = yeniSecili;
      const r = rozet.get(secili);
      if (r?.p) uc(r.p.x, r.p.z, Math.max(hedef.y, 2.6));
    }
    kirli = true;
  }

  /* ---------- kamera ---------- */
  let W = 0, H = 0, ilk = true;
  const hedef = { x: BAS.x, z: BAS.z, y: 1 }, simdi = { ...hedef };
  const sag = new T.Vector3(Math.cos(EN), 0, Math.sin(EN)), ileri = new T.Vector3(Math.sin(EN), 0, -Math.cos(EN));
  const olcek = () => (W / Math.max(BAS.enlem, 62 * (W / H))) * (W < 560 ? 1.5 : 1) * simdi.y; // piksel / birim
  const enAz = 0.62, enCok = 9;
  const sinirla = () => { hedef.y = Math.min(Math.max(hedef.y, enAz), enCok); hedef.x = Math.min(Math.max(hedef.x, -75), 70); hedef.z = Math.min(Math.max(hedef.z, -50), 32); };
  function uc(x, z, y) { Object.assign(hedef, { x, z, y }); sinirla(); if (AZ) Object.assign(simdi, hedef); kirli = true; }
  function yerlestir() {
    const o = olcek(), w = W / o / 2, h = H / o / 2;
    Object.assign(kamera, { left: -w, right: w, top: h, bottom: -h });
    kamera.updateProjectionMatrix();
    kamera.position.set(simdi.x, 0, simdi.z).addScaledVector(yon, 300);
    kamera.lookAt(simdi.x, 0, simdi.z);
    kamera.updateMatrixWorld();
  }
  function boyut() {
    if (!kap.clientWidth) return; // başka bölüm açıkken harita gizli
    W = kap.clientWidth; H = kap.clientHeight;
    cizer.setSize(W, H, false);
    if (ilk) { ilk = false; if (W < 560) { hedef.x = simdi.x = 2; hedef.z = simdi.z = -1; } }
    kirli = true;
  }
  new ResizeObserver(boyut).observe(kap);
  boyut();
  const kaydir = (dx, dy) => {
    const o = olcek(), a = -dx / o, b = dy / o / Math.sin(BOY);
    hedef.x += sag.x * a + ileri.x * b; hedef.z += sag.z * a + ileri.z * b;
    sinirla();
    simdi.x = hedef.x; simdi.z = hedef.z;
    kirli = true;
  };
  /** Ekrandaki noktanın yerdeki karşılığı. */
  const yerde = (ex, ey) => {
    const o = olcek(), a = (ex - W / 2) / o, b = (H / 2 - ey) / o / Math.sin(BOY) - DOLU / Math.tan(BOY);
    return [simdi.x + sag.x * a + ileri.x * b, simdi.z + sag.z * a + ileri.z * b];
  };
  function yakinlas(k, ex = W / 2, ey = H / 2) {
    const [x, z] = yerde(ex, ey), eski = hedef.y;
    hedef.y *= k; sinirla();
    const f = 1 - eski / hedef.y;
    hedef.x += (x - hedef.x) * f; hedef.z += (z - hedef.z) * f;
    sinirla();
    if (AZ) Object.assign(simdi, hedef);
    kirli = true;
  }

  const parmak = new Map();
  let yol = 0, ara = 0, etkin = false;
  tuval.style.touchAction = "pan-y"; // telefonda dikey kaydırma sayfada kalsın
  tuval.addEventListener("pointerdown", (e) => { parmak.set(e.pointerId, [e.clientX, e.clientY]); yol = 0; ara = 0; etkin = true; tuval.setPointerCapture(e.pointerId); });
  tuval.addEventListener("pointermove", (e) => {
    const p = parmak.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p[0], dy = e.clientY - p[1];
    yol += Math.hypot(dx, dy);
    parmak.set(e.pointerId, [e.clientX, e.clientY]);
    if (parmak.size === 2) {
      const [a, b] = [...parmak.values()], u = Math.hypot(a[0] - b[0], a[1] - b[1]), r = tuval.getBoundingClientRect();
      if (ara) { yakinlas(u / ara, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); simdi.y = hedef.y; }
      ara = u;
    }
    if (yol > 5) kaydir(dx / parmak.size, dy / parmak.size);
  });
  const birak = (e) => {
    const vardi = parmak.delete(e.pointerId);
    ara = 0;
    if (vardi && e.type === "pointerup" && yol < 6 && yerIste) {
      const r = tuval.getBoundingClientRect(), [lat, lon] = geri(...yerde(e.clientX - r.left, e.clientY - r.top)), f = yerIste;
      yerBitir(); f([+lat.toFixed(5), +lon.toFixed(5)]);
    }
  };
  tuval.addEventListener("pointerup", birak);
  tuval.addEventListener("pointercancel", birak);
  // Sayfa kaydırılırken harita kapmasın: tekerlek ancak haritaya bir kez dokununca yakınlaştırır.
  kap.addEventListener("wheel", (e) => {
    if (!etkin && !e.ctrlKey) return;
    e.preventDefault();
    const r = tuval.getBoundingClientRect();
    yakinlas(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016)), e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });
  kap.addEventListener("pointerleave", () => { etkin = false; });
  tuval.addEventListener("dblclick", (e) => { const r = tuval.getBoundingClientRect(); yakinlas(1.8, e.clientX - r.left, e.clientY - r.top); });
  function yerBitir() { yerIste = null; kap.classList.remove("yersec"); }
  addEventListener("keydown", (e) => { if (e.key === "Escape" && yerIste) yerBitir(); });

  /* ---------- rozetlerin ekrandaki yeri ---------- */
  const v = new T.Vector3();
  const ekran = (p) => { v.copy(p).project(kamera); return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H]; };
  function diz() {
    const dar = W < 560, L = [];
    for (const [k, r] of rozet) {
      if (!r.p) continue;
      const [ax, ay] = ekran(r.p), yc = r.tur === "musteri" ? (dar ? 19 : 24) : dar ? 12 : 14;
      const icerde = ax > -40 && ax < W + 40 && ay > -20 && ay < H + 70;
      for (const o of [r.e, r.c, r.n]) o.style.visibility = icerde ? "" : "hidden";
      if (icerde) L.push({ r, k, ax, ay, x: ax, y: ay - yc - 16, yc });
    }
    // Üst üste binen rozetler açılır; ince çizgi gerçek yerini gösterir.
    for (let tur = 0; tur < 60; tur++) {
      let oynadi = false;
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
        const a = L[i], b = L[j], en = a.yc + b.yc + 5;
        let dx = b.x - a.x, dy = b.y - a.y, u = Math.hypot(dx, dy);
        if (u >= en) continue;
        if (u < 0.5) { dx = Math.cos(j * 2.4); dy = Math.sin(j * 2.4); u = 1; }
        const f = (en - u) / 2 / u, pay = a.yc === b.yc ? 1 : a.yc > b.yc ? 0.3 : 1.7;
        a.x -= dx * f * pay; a.y -= dy * f * pay; b.x += dx * f * (2 - pay); b.y += dy * f * (2 - pay);
        oynadi = true;
      }
      if (!oynadi) break;
    }
    for (const { r, k, ax, ay, x, y, yc } of L) {
      r.e.style.transform = `translate(${(x - yc).toFixed(1)}px,${(y - yc).toFixed(1)}px)`;
      r.e.style.zIndex = k === secili ? 5 : r.tur === "musteri" ? 3 : 2;
      r.e.classList.toggle("solda", x > W - 170);
      r.c.setAttribute("x1", ax); r.c.setAttribute("y1", ay); r.c.setAttribute("x2", x); r.c.setAttribute("y2", y);
      r.n.setAttribute("cx", ax); r.n.setAttribute("cy", ay); r.n.setAttribute("r", r.tur === "musteri" ? 4 : 3);
    }
    const dolu = L.map((o) => [o.x - o.yc - 4, o.y - o.yc - 4, o.x + o.yc + 4, o.y + o.yc + 16]), o = olcek();
    for (const i of ilce) {
      const [x, y] = ekran(i.p), w = i.ad.length * 3.6 + 6;
      const goster = i.alan * o * o > (dar ? 700 : 1100) && x > 0 && x < W && y > 0 && y < H && !dolu.some((k) => x + w > k[0] && x - w < k[2] && y + 9 > k[1] && y - 9 < k[3]);
      i.yazi.hidden = !goster;
      if (goster) { dolu.push([x - w, y - 9, x + w, y + 9]); i.yazi.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; }
    }
  }

  let gorunur = true, son = 0;
  new IntersectionObserver(([e]) => { gorunur = e.isIntersecting; }).observe(kap);
  const yer = new T.Vector3(), ucus = new T.Vector3();
  function dongu(t) {
    requestAnimationFrame(dongu);
    const dt = Math.min((t - son) / 1000, 0.1);
    if (!gorunur || document.hidden || !W || (!kirli && t - son < 30)) return; // boşta saniyede 30 kare yeter
    son = t;
    const f = 1 - Math.exp(-6 * dt);
    for (const k of ["x", "z", "y"]) {
      const fark = hedef[k] - simdi[k];
      if (Math.abs(fark) > 1e-3) { simdi[k] += fark * f; kirli = true; } else simdi[k] = hedef[k];
    }
    if (!AZ) suM.uniforms.t.value = t / 1000;
    for (const n of tekne) {
      if (!AZ) n.f = (n.f + n.hiz * dt) % 1;
      n.yol.getPointAt(n.f, yer); n.yol.getTangentAt(n.f, ucus);
      n.g.position.set(yer.x, AZ ? 0 : Math.sin(t / 700 + n.hiz * 1e4) * 0.04, yer.z);
      n.g.rotation.y = -Math.atan2(ucus.z, ucus.x);
    }
    if (kirli) { kirli = false; yerlestir(); diz(); }
    cizer.render(sahne, kamera);
  }
  requestAnimationFrame(dongu);

  return {
    guncelle,
    vurgula(k) { const r = rozet.get(k); if (!r) return; r.e.classList.remove("vur"); void r.e.offsetWidth; r.e.classList.add("vur"); },
    kamera(ne) { if (ne === "bas") uc(W < 560 ? 2 : BAS.x, W < 560 ? -1 : BAS.z, 1); else yakinlas(ne === "yakin" ? 1.5 : 1 / 1.5); },
    /** Haritaya dokunulan yeri [enlem, boylam] olarak verir. Esc ile vazgeçilir. */
    yerSec(f) { yerIste = f; kap.classList.add("yersec"); },
    yerBitir,
    tekneDenizde: () => tekne.map((n) => Math.min(...n.yol.getSpacedPoints(80).map((p) => { const [x, y] = px(p.x, p.z); return uz[Math.round(y) * GX + Math.round(x)] * birim; }))),
  };
}
