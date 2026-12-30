// Raporun üç boyutlu yolculuğu. Her konu bir duraktır; durak { ad, baslik, giris, sec: [{ ust, ad, satir, liste }] } bilgisini ve sahnesini verir.
import { WebGLRenderer, Scene, Color, Fog, PerspectiveCamera, HemisphereLight, DirectionalLight, Group, Mesh, Sprite, SpriteMaterial, MeshStandardMaterial, MeshBasicMaterial, CapsuleGeometry, SphereGeometry, TorusGeometry, CylinderGeometry, BoxGeometry, PlaneGeometry, RingGeometry, CanvasTexture, TextureLoader, PCFShadowMap, Raycaster, Vector2, Vector3, SRGBColorSpace } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { R, DURUM } from "../../public/rapor/veri.js";

const ARA = 40, GRI = "#B9C6DA";
const mal = (c, e = {}) => new MeshStandardMaterial({ color: c, roughness: 0.55, ...e });
const ekle = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new Mesh(geo, typeof m === "string" ? mal(m) : m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
const zemin = (g, r) => { const z = ekle(g, new CylinderGeometry(r, r, 0.5, 96), mal("#ffffff", { roughness: 0.9 }), 0, -0.25); z.castShadow = false; };
function tuvalDoku(w, h, ciz) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; ciz(c.getContext("2d"));
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t;
}
/** Her zaman okuyana dönük kısa yazı. boy: dünyadaki yükseklik. */
function yazi(g, metin, x, y, z, boy = 0.75, renk = R.lacivert) {
  const p = 64, o = document.createElement("canvas").getContext("2d"), F = `600 ${p}px Poppins, Arial`; o.font = F;
  const w = Math.ceil(o.measureText(metin).width) + 12, h = p * 1.4;
  const s = new Sprite(new SpriteMaterial({ map: tuvalDoku(w, h, (c) => { c.font = F; c.fillStyle = renk; c.textBaseline = "middle"; c.textAlign = "center"; c.fillText(metin, w / 2, h / 2); }), transparent: true, depthWrite: false, depthTest: false }));
  s.scale.set((boy * w) / h, boy, 1); s.position.set(x, y, z); g.add(s); return s;
}
/** Üstü kubbe sütun; boy zeminin üstünde kalan yüksekliktir. */
const sutun = (g, x, z, boy, r, renk) => { const m = ekle(g, new CapsuleGeometry(r, boy, 10, 28), renk, x, boy / 2 - r, z); m.userData = { boy, y: boy / 2 - r, tepe: boy }; return m; };
const yay = (g, i, r, kal, renk) => {
  const orta = [150, 30, 270][i] * (Math.PI / 180), acik = 84 * (Math.PI / 180), m = mal(renk), y = ekle(g, new TorusGeometry(r, kal, 24, 72, acik), m); y.rotation.z = orta - acik / 2;
  for (const u of [-1, 1]) { const a = orta + (u * acik) / 2; ekle(g, new SphereGeometry(kal, 28, 20), m, Math.cos(a) * r, Math.sin(a) * r); }
  return orta;
};
const kaide = (g, x, renk = "#ffffff", r = 1.35) => ekle(g, new CylinderGeometry(r, r, 0.5, 64), renk, x, 0.25);
/** Birkaç parçadan oluşan, birlikte seçilen nesne. */
const nesne = (g, x, y, z) => { const n = new Group(); n.position.set(x, y, z); n.userData = { nesne: true, tepe: 0 }; g.add(n); return n; };

const KUR = {
  karsilama(b, g, v, iste) {
    Object.assign(b, { hedef: [0, 2.7, 0], uzak: 20, gen: 6.7, yuk: 0.24, doner: true });
    zemin(g, 7.4);
    const h = new Group(), L = [R.gok, R.mavi, R.lacivert];
    if (v.foto?.length) {
      h.rotation.x = -Math.PI / 2; h.position.y = 0.32; g.add(h); L.forEach((c, i) => yay(h, i, 6.1, 0.42, c));
      const n = v.foto.length;
      v.foto.forEach((u, i) => {
        const a = (i - (n - 1) / 2) * 0.42, e = 2.75, p = nesne(g, Math.sin(a) * 7.6, 2.35 + (i % 2) * 0.55, Math.cos(a) * 7.6 - 6.4); p.rotation.y = a * 0.8; delete p.userData.nesne;
        ekle(p, new RoundedBoxGeometry(e, 3.6, 0.16, 4, 0.08), "#ffffff");
        const r = ekle(p, new PlaneGeometry(e - 0.24, 3.36), new MeshBasicMaterial({ color: "#ffffff" }), 0, 0, 0.09); r.castShadow = false;
        new TextureLoader().load(u, (t) => { t.colorSpace = SRGBColorSpace; const o = t.image.width / t.image.height, k = (e - 0.24) / 3.36; if (o > k) { t.repeat.x = k / o; t.offset.x = (1 - k / o) / 2; } else { t.repeat.y = o / k; t.offset.y = (1 - o / k) / 2; } r.material.map = t; r.material.needsUpdate = true; iste(); });
      });
    } else { h.position.y = 4.3; g.add(h); L.forEach((c, i) => yay(h, i, 3, 0.62, c)); ekle(h, new SphereGeometry(0.85, 32, 24), R.gok); b.hedef = [0, 3.6, 0]; }
  },
  sayi(b, g, v) {
    Object.assign(b, { hedef: [0, 1.9, 0], uzak: 19, gen: 6.6, yuk: 0.2 });
    zemin(g, 7.6);
    const n = v.sayi.length, L = [R.mavi, R.gok, R.lacivert, R.mavi];
    v.sayi.forEach(([t], i) => {
      const o = nesne(g, (i - (n - 1) / 2) * 3, 0, i % 2 ? 1.1 : 0), h = 3.4 - (i % 2) * 0.7;
      ekle(o, new RoundedBoxGeometry(2.5, h, 1.6, 5, 0.3), L[i % 4], 0, h / 2);
      const p = 150, y = ekle(o, new PlaneGeometry(2.3, 1.15), new MeshBasicMaterial({ transparent: true, map: tuvalDoku(460, 230, (c) => { c.font = `600 ${t.length > 4 ? 108 : p}px Poppins, Arial`; c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(t, 230, 122); }) }), 0, h / 2 + 0.1, 0.81); y.castShadow = y.receiveShadow = false;
      b.sec[i].m = o;
    });
  },
  cevre(b, g, v) {
    Object.assign(b, { hedef: [0, 2.1, 0], uzak: 21.5, gen: 8.5, yuk: 0.42, doner: true, halka: 0.95 });
    zemin(g, 9.4);
    const enCok = Math.max(1, ...v.salon.map((s) => s[2])), boy = (n) => 0.35 + (n / enCok) * 6.4, diger = b.sec.filter((o) => !o.biz), biz = b.sec.find((o) => o.biz);
    // En yüksekler ortada arkada, kısalar iki yana iner: önde duran müşteriyi kimse kapatmaz.
    const sira = []; diger.forEach((o, i) => (i % 2 ? sira.push(o) : sira.unshift(o)));
    biz.m = sutun(g, 0, 4.6, boy(biz.n), 0.72, R.mavi); biz.etiketPay = 1.5;
    const yarim = Math.min(107, sira.length * 11);
    sira.forEach((o, i) => { const a = (sira.length > 1 ? (i / (sira.length - 1)) * 2 * yarim - yarim : 0) * (Math.PI / 180); o.m = sutun(g, Math.sin(a) * 7.4, -Math.cos(a) * 7.4, boy(o.n), 0.52, o.puan === b.enPuan ? R.gok : GRI); });
    for (let i = 0; i < 5; i++) ekle(g, new SphereGeometry(0.17, 20, 16), mal(R.gok, { emissive: R.gok, emissiveIntensity: 0.25 }), (i - 2) * 0.48, boy(biz.n) + 0.95 - Math.abs(i - 2) * 0.09, 4.6);
  },
  saglik(b, g) {
    Object.assign(b, { hedef: [0, 4.3, 0], uzak: 19.5, gen: 5, yuk: 0.1, sinir: 0.55 });
    zemin(g, 6.4);
    const T = new Group(); T.position.y = 4.9; g.add(T);
    Object.entries(DURUM).forEach(([d, [, renk]], i) => {
      const orta = yay(T, i, 3.5, 0.8, renk), S = b.sec.filter((o) => o.d === d), adim = Math.min(0.56, 1.3 / Math.max(1, S.length - 1));
      S.forEach((o, j) => { const a = orta - (j - (S.length - 1) / 2) * adim; o.m = ekle(T, new SphereGeometry(S.length > 4 ? 0.34 : 0.46, 32, 24), R.krem, Math.cos(a) * 3.5, Math.sin(a) * 3.5, 0.62); o.m.userData = { buyur: true, tepe: 0 }; });
    });
  },
  plan(b, g, v) {
    Object.assign(b, { hedef: [0, 1.9, 0], uzak: 19, gen: 6.9, yuk: 0.26, don: -0.2, sinir: 0.6 });
    zemin(g, 8);
    const n = v.plan.length, x = (i) => (i - (n - 1) / 2) * 3.3, y = (i) => 1.1 + i * 0.55;
    for (let i = 0; i < n - 1; i++) { const a = new Vector3(x(i), y(i), 0), c = new Vector3(x(i + 1), y(i + 1), 0), t = ekle(g, new CylinderGeometry(0.14, 0.14, a.distanceTo(c), 20), GRI); t.position.copy(a).lerp(c, 0.5); t.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), c.clone().sub(a).normalize()); }
    v.plan.forEach(([t], i) => { const o = nesne(g, x(i), y(i), 0); ekle(o, new SphereGeometry(0.72, 36, 28), [R.lacivert, R.gok, R.mavi, R.gok][i % 4]); const s = ekle(g, new CylinderGeometry(0.09, 0.09, y(i), 12), GRI, x(i), y(i) / 2); s.castShadow = false; yazi(g, t, x(i), y(i) + 1.35, 0, 0.72); b.sec[i].m = o; });
  },
  yol(b, g, v) {
    Object.assign(b, { hedef: [0, 2.7, 0], uzak: 21, gen: 7.4, yuk: 0.22, don: -0.42, sinir: 0.6, halka: 0.86 });
    zemin(g, 8.4);
    const enb = Math.max(v.yol.orta ?? 0, ...b.sec.map((o) => o.n)), k = 6 / enb;
    b.sec.forEach((o, i) => { const x = (i - (b.sec.length - 1) / 2) * 1.95; o.m = sutun(g, x, 0, Math.max(0.3, o.n * k), 0.66, i === 0 ? GRI : v.yol.orta && o.n >= v.yol.orta ? R.mavi : R.gok); yazi(g, String(o.n), x, Math.max(0.3, o.n * k) + 0.55, 0, 0.75); });
    if (v.yol.orta) ekle(g, new BoxGeometry(14.2, 0.07, 2.6), mal(R.lacivert, { transparent: true, opacity: 0.28 }), 0, v.yol.orta * k).castShadow = false;
  },
  istek(b, g) {
    Object.assign(b, { hedef: [0, 1.7, 0], uzak: 17, gen: 5.6, yuk: 0.26 });
    zemin(g, 6.6);
    [-3.6, 0, 3.6].forEach((x, i) => {
      kaide(g, x, R.krem); const o = nesne(g, x, 0.5, 0); b.sec[i].m = o;
      if (i === 0) { ekle(o, new RoundedBoxGeometry(2.1, 1.35, 0.95, 5, 0.18), R.lacivert, 0, 0.95); const l = ekle(o, new CylinderGeometry(0.46, 0.5, 0.5, 40), R.gok, 0, 0.95, 0.65); l.rotation.x = Math.PI / 2; const c = ekle(o, new CylinderGeometry(0.3, 0.3, 0.06, 32), "#ffffff", 0, 0.95, 0.92); c.rotation.x = Math.PI / 2; ekle(o, new RoundedBoxGeometry(0.6, 0.3, 0.5, 3, 0.08), R.lacivert, -0.5, 1.72); }
      if (i === 1) { ekle(o, new RoundedBoxGeometry(1.45, 2.6, 0.24, 5, 0.12), R.lacivert, 0, 1.4); ekle(o, new RoundedBoxGeometry(1.25, 2.3, 0.05, 4, 0.02), "#ffffff", 0, 1.4, 0.12); const t = ekle(o, new CylinderGeometry(0.42, 0.42, 0.08, 40), R.mavi, 0, 1.5, 0.18); t.rotation.x = Math.PI / 2; ekle(o, new BoxGeometry(0.1, 0.24, 0.06), "#ffffff", -0.12, 1.44, 0.25).rotation.z = 0.78; ekle(o, new BoxGeometry(0.1, 0.44, 0.06), "#ffffff", 0.08, 1.51, 0.25).rotation.z = -0.7; }
      if (i === 2) { const s = ekle(o, new CylinderGeometry(1.12, 1.12, 0.42, 56), R.gok, 0, 1.3); s.rotation.x = Math.PI / 2; const c = ekle(o, new CylinderGeometry(0.93, 0.93, 0.06, 56), "#ffffff", 0, 1.3, 0.22); c.rotation.x = Math.PI / 2; ekle(o, new RoundedBoxGeometry(0.12, 0.6, 0.06, 2, 0.02), R.lacivert, 0, 1.56, 0.28); ekle(o, new RoundedBoxGeometry(0.44, 0.12, 0.06, 2, 0.02), R.lacivert, 0.18, 1.3, 0.28); }
    });
  },
  paket(b, g) {
    Object.assign(b, { hedef: [0, 2, 0], uzak: 18, gen: 6.2, yuk: 0.3 });
    zemin(g, 7.2);
    const L = [R.gok, R.mavi, R.lacivert];
    b.sec.forEach((s, i) => { const o = nesne(g, (i - 1) * 4, 0, i === 1 ? 0.8 : 0); for (let j = 0; j <= i; j++) ekle(o, new RoundedBoxGeometry(2.5, 0.82, 2.1, 5, 0.26), L[j], 0, 0.42 + j * 0.92); yazi(o, s.kisa ?? s.ad, 0, 1.5 + i * 0.92, 0, 0.7); s.m = o; if (i === b.oneri) { const h = ekle(g, new RingGeometry(1.95, 2.1, 64), R.gok, o.position.x, 0.02, o.position.z); h.rotation.x = -Math.PI / 2; h.castShadow = false; } });
  },
  ozel(b, g, v) {
    Object.assign(b, { hedef: [0, 2.1, 0], uzak: 15, gen: 4.2, yuk: 0.2, doner: true });
    zemin(g, 5.6);
    if (v.ozel?.stand) {
      const o = new Group(); o.position.y = 0.2; g.add(o); ekle(o, new RoundedBoxGeometry(3.3, 0.36, 1.9, 5, 0.16), R.lacivert, 0, 0.1);
      const p = new Group(); p.position.set(0, 0.2, -0.1); p.rotation.x = -0.16; o.add(p); ekle(p, new RoundedBoxGeometry(2.8, 3.8, 0.2, 5, 0.1), "#ffffff", 0, 1.95);
      const y = ekle(p, new PlaneGeometry(2.6, 3.6), new MeshBasicMaterial({ transparent: true, map: tuvalDoku(520, 720, (c) => {
        c.fillStyle = R.mavi; c.textAlign = "center"; c.font = "600 54px Poppins, Arial"; c.fillText("Yorumunuz", 260, 110); c.fillText("bizim için değerli", 260, 178, 480);
        for (let i = 0; i < 5; i++) { const x = 84 + i * 88; c.beginPath(); for (let j = 0; j < 10; j++) { const a = (j * Math.PI) / 5 - Math.PI / 2, r = j % 2 ? 16 : 38; c.lineTo(x + Math.cos(a) * r, 262 + Math.sin(a) * r); } c.fillStyle = R.gok; c.fill(); }
        c.lineWidth = 26; c.lineCap = "round"; [[R.gok, 150], [R.mavi, 30], [R.lacivert, 270]].forEach(([r, d]) => { c.strokeStyle = r; const a = (-d * Math.PI) / 180; c.beginPath(); c.arc(260, 500, 125, a - 0.73, a + 0.73); c.stroke(); });
      }) }), 0, 1.95, 0.105); y.castShadow = false;
    } else { const h = new Group(); h.position.y = 2.9; g.add(h); [R.gok, R.mavi, R.lacivert].forEach((c, i) => yay(h, i, 2.1, 0.44, c)); ekle(h, new SphereGeometry(0.6, 32, 24), R.gok); b.hedef = [0, 2.5, 0]; }
  },
};

/** duraklar: metin.js'in ürettiği liste. secildi(durak, sıra): sıra -1 ise durağın girişi. */
export function sahneKur(tuval, etiket, v, duraklar, secildi) {
  const az = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cizici = new WebGLRenderer({ canvas: tuval, antialias: true });
  cizici.outputColorSpace = SRGBColorSpace; cizici.shadowMap.enabled = true; cizici.shadowMap.type = PCFShadowMap;
  const sahne = new Scene(), kam = new PerspectiveCamera(34, 1, 0.1, 200);
  sahne.background = new Color(R.buz); sahne.fog = new Fog(R.buz, 30, 70);
  sahne.add(new HemisphereLight("#ffffff", "#d9d2c4", 2.3));
  const gunes = new DirectionalLight("#ffffff", 2.4); gunes.castShadow = true; gunes.shadow.mapSize.set(1024, 1024); gunes.shadow.radius = 4;
  Object.assign(gunes.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 50 }); sahne.add(gunes, gunes.target);

  let su = 0, eski = 0, gecis = 1, secili = -1, aci = 0, yuk = 0.2, hAci = 0, hYuk = 0.2, uzak = 20, buyume = 0, kare = 0, once = 0, dokundu = false, gorunur = true;
  const iste = () => { if (!kare && gorunur) kare = requestAnimationFrame(ciz); };
  const B = duraklar.map((d, i) => { const g = new Group(), b = { don: 0, ...d, g, sec: d.sec.map((s) => ({ ...s })) }; g.position.x = i * ARA; KUR[d.k](b, g, v, iste); g.visible = i === 0; if (b.halka) { b.isaret = new Mesh(new RingGeometry(b.halka, b.halka + 0.13, 48), mal(R.gok)); b.isaret.rotation.x = -Math.PI / 2; b.isaret.visible = false; g.add(b.isaret); } sahne.add(g); return b; });

  function sec(i) {
    const b = B[su]; if (!b.sec.length) return;
    secili = i < 0 ? -1 : i % b.sec.length; const o = b.sec[secili];
    etiket.textContent = o?.etiket ?? "";
    if (b.isaret) { b.isaret.visible = Boolean(o); if (o) b.isaret.position.set(o.m.position.x, 0.02, o.m.position.z); }
    secildi(su, secili); iste();
  }
  function git(i) {
    if (i < 0 || i >= B.length) return;
    eski = su; su = i; const b = B[i]; gecis = az || eski === i ? 1 : 0; buyume = az ? 1 : 0; dokundu = false; secili = -1; etiket.textContent = "";
    if (b.isaret) b.isaret.visible = false;
    // Eski açı yeni durağa taşınmaz, yolculuk boyunca yumuşakça değişir.
    hAci = b.don; hYuk = b.yuk; if (az) { aci = hAci; yuk = hYuk; }
    secildi(i, -1); iste();
  }
  const pay = (b) => Math.max(b.uzak, b.gen / (Math.tan((kam.fov * Math.PI) / 360) * kam.aspect));
  const p = new Vector3(), q = new Vector3();
  function ciz(t) {
    kare = 0; const dt = Math.min((t - (once || t)) / 1000, 0.05); once = t;
    const b = B[su], e = B[eski], y = az ? 1 : 1 - Math.exp(-dt * 5);
    gecis = Math.min(1, gecis + dt / 1.15); const u = gecis < 0.5 ? 4 * gecis ** 3 : 1 - (-2 * gecis + 2) ** 3 / 2;
    B.forEach((x, i) => { x.g.visible = i === su || (gecis < 1 && i === eski); });
    if (b.doner && !dokundu && !az) hAci = Math.sin(t / 5200) * 0.3;
    aci += (hAci - aci) * y; yuk += (hYuk - yuk) * y;
    p.set(b.hedef[0] + su * ARA, b.hedef[1], b.hedef[2]); q.set(e.hedef[0] + eski * ARA, e.hedef[1], e.hedef[2]); q.lerp(p, u);
    uzak = pay(e) + (pay(b) - pay(e)) * u + Math.sin(Math.PI * u) * 7; sahne.fog.near = uzak + 8; sahne.fog.far = uzak + 48;
    kam.position.set(q.x + Math.sin(aci) * Math.cos(yuk) * uzak, q.y + Math.sin(yuk) * uzak, q.z + Math.cos(aci) * Math.cos(yuk) * uzak); kam.lookAt(q);
    gunes.position.set(q.x + 7, 17, 11); gunes.target.position.set(q.x, 0, 0);
    if (gecis > 0.55) buyume = Math.min(1, buyume + dt * 0.9);
    let hareket = gecis < 1 || buyume < 1 || Math.abs(hAci - aci) + Math.abs(hYuk - yuk) > 0.0008;
    b.sec.forEach((o, i) => {
      const d = o.m.userData, k = Math.max(0, Math.min(1, buyume * 1.9 - (i / b.sec.length) * 0.9)), ac = 1 - (1 - k) ** 3;
      if (d.boy) { o.m.position.y = d.y - d.boy * (1 - ac); return; }
      const h = (i === secili ? (d.buyur ? 1.42 : 1.12) : 1) * ac, s = o.m.scale.x + (h - o.m.scale.x) * (az ? 1 : Math.min(1, dt * 11)); o.m.scale.setScalar(Math.max(0.001, s)); if (Math.abs(h - s) > 0.004) hareket = true;
    });
    cizici.render(sahne, kam);
    const o = b.sec[secili];
    if (etiket.textContent && o && gecis === 1) {
      o.m.getWorldPosition(p); p.y = o.m.userData.tepe + (o.etiketPay ?? 0.45); p.project(kam);
      const w = tuval.clientWidth, x = Math.max(etiket.offsetWidth / 2 + 6, Math.min(w - etiket.offsetWidth / 2 - 6, ((p.x + 1) / 2) * w));
      etiket.style.transform = `translate(${x}px,${((1 - p.y) / 2) * tuval.clientHeight}px) translate(-50%,-100%)`; etiket.style.opacity = 1;
    } else etiket.style.opacity = 0;
    if (hareket || (b.doner && !dokundu && !az)) iste(); else once = 0;
  }
  function boyut() { const w = tuval.clientWidth, h = tuval.clientHeight; if (!w || !h) return; cizici.setPixelRatio(Math.min(devicePixelRatio, 2)); cizici.setSize(w, h, false); kam.aspect = w / h; kam.updateProjectionMatrix(); iste(); }

  // Sürükleme döndürür, dokunma seçer.
  let bas = null; const isin = new Raycaster(), nokta = new Vector2();
  tuval.addEventListener("pointerdown", (e) => { bas = { x: e.clientX, y: e.clientY, a: aci, k: yuk, h: 0 }; });
  tuval.addEventListener("pointermove", (e) => {
    if (!bas) return; const dx = e.clientX - bas.x, dy = e.clientY - bas.y; bas.h = Math.max(bas.h, Math.hypot(dx, dy)); if (bas.h < 6) return;
    dokundu = true; if (!tuval.hasPointerCapture(e.pointerId)) tuval.setPointerCapture(e.pointerId);
    const b = B[su]; hAci = bas.a - dx * 0.008; if (b.sinir) hAci = Math.max(b.don - b.sinir, Math.min(b.don + b.sinir, hAci));
    hYuk = Math.max(0.06, Math.min(1.1, bas.k + dy * 0.005)); iste();
  });
  tuval.addEventListener("pointerup", (e) => {
    if (bas && bas.h < 6 && gecis === 1) {
      const k = tuval.getBoundingClientRect(); nokta.set(((e.clientX - k.left) / k.width) * 2 - 1, 1 - ((e.clientY - k.top) / k.height) * 2); isin.setFromCamera(nokta, kam);
      const b = B[su], c = isin.intersectObjects(b.sec.map((o) => o.m), true)[0];
      if (c) { dokundu = true; let n = c.object; const i = () => b.sec.findIndex((o) => o.m === n); while (i() < 0) n = n.parent; sec(i()); }
    }
    bas = null;
  });
  tuval.addEventListener("pointercancel", () => { bas = null; });
  document.addEventListener("visibilitychange", () => { gorunur = !document.hidden; once = 0; iste(); });
  new ResizeObserver(boyut).observe(tuval);
  boyut(); git(0);
  return { git, sec: (i) => { dokundu = true; const n = B[su].sec.length; sec((i + n) % n); }, get su() { return su; }, get secili() { return secili; } };
}
