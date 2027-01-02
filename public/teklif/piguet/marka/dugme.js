/* Four Point düğmeleri. Gerekli: three.js (window.THREE, 0.160.1) ve dugme.css.
   Gerçek <button> yerinde kalır: yazı, odak ve tıklama tarayıcınındır. 3B gövde düğmenin arkasındaki tuvale çizilir.
   Bütün düğmeler tek WebGL bağlamını paylaşır, düğme dururken hiçbir şey çizilmez.
   Kullanım: FourPointDugme.bagla(document.body)   Ayrıntı: KULLANIM.md */
(() => {
const PI = Math.PI, RAD = PI / 180, UZAK = 900, EGIK = .62;            // EGIK: gövdenin altından görünen kalınlık
const PAD = {x: 18, u: 16, a: 30};                                     // tuvalin düğmeden taşan payı
const AYAR = {kalinlik: 'dolgun', yuzey: 'parlak', hareket: 'canli', enCok: 80};
const KALIN = {ince: 5, orta: 8, dolgun: 13};
const YUZEY = {mat: [.72, 0], saten: [.42, .35], parlak: [.2, .7]};
const YAY = {sakin: [230, 25], canli: [300, 17]};
const azHareket = matchMedia('(prefers-reduced-motion: reduce)');

/* ---- biçimler: markadaki kural, en çok üç çizgi ve bir nokta. k: kalınlık, n: [x, y, yarıçap] ---- */
const arc = (cx, cy, r, a, b) => Array.from({length: 33}, (_, i) => { const t = (a + (b - a) * i / 32) * RAD; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; });
const poly = (p, r = .3) => {
  const o = [];
  p.forEach((q, i) => {
    if (!i || i === p.length - 1) return o.push(q);
    const uc = s => { const d = Math.hypot(s[0] - q[0], s[1] - q[1]), k = Math.min(r, d / 2) / d; return [q[0] + (s[0] - q[0]) * k, q[1] + (s[1] - q[1]) * k]; };
    const s = uc(p[i - 1]), e = uc(p[i + 1]);
    for (let j = 0; j <= 8; j++) { const t = j / 8, u = 1 - t; o.push([u * u * s[0] + 2 * u * t * q[0] + t * t * e[0], u * u * s[1] + 2 * u * t * q[1] + t * t * e[1]]); }
  });
  return o;
};
const B = {
  /* markanın kendi biçimleri (four-point-kimlik ile aynı ölçü) */
  logo:   {k: .232, p: [arc(0, 0, 1.02, 161.9, 108.1), arc(0, 0, 1.02, 198.1, 251.9), arc(0, 0, 1.02, 288.1, 341.9)], n: [.808, .808, .394]},
  arama:  {k: .175, p: [arc(-.22, .22, .84, 205, 62), arc(-.22, .22, .84, 238, 389), poly([[.66, -.66], [1.12, -1.12]])], n: [-.22, .22, .3]},
  mesaj:  {k: .185, p: [poly([[-1.1, .22], [-1.1, .95], [.3, .95]], .5), poly([[-1.1, -.24], [-1.1, -1.12], [-.45, -.62], [-.22, -.62]], .3), poly([[.24, -.62], [1.06, -.62], [1.06, .22]], .5)], n: [.96, .86, .33]},
  konum:  {k: .175, p: [[...arc(0, .36, .8, 108, 205), [0, -.84]], poly([[-.46, -1.32], [.46, -1.32]]), [...arc(0, .36, .8, 72, -25), [.33, -.52]]], n: [0, .36, .31]},
  grafik: {k: .27, p: [poly([[-.86, -.92], [-.86, -.55]]), poly([[0, -.92], [0, -.02]]), poly([[.86, -.92], [.86, .42]])], n: [.86, 1.05, .31]},
  /* CRM işleri */
  rapor:  {k: .21, p: [arc(0, -.5, 1.15, 180, 134), arc(0, -.5, 1.15, 110, 70), arc(0, -.5, 1.15, 46, 0)], n: [0, -.42, .4]},
  rakip:  {k: .27, p: [poly([[-.86, -.92], [-.86, -.2]]), poly([[0, -.92], [0, .35]]), poly([[.86, -.92], [.86, -.45]])], n: [0, 1.02, .33]},
  teklif: {k: .175, p: [poly([[.3, -1.14], [-.86, -1.14], [-.86, 1.14], [.86, 1.14], [.86, -.3]], .4), poly([[-.36, .52], [.36, .52]]), poly([[-.36, -.06], [.1, -.06]])], n: [.84, -.98, .32]},
  randevu:{k: .175, p: [poly([[-.3, .86], [-1.06, .86], [-1.06, -1.06], [1.06, -1.06], [1.06, .86], [.3, .86]], .42), poly([[0, 1.2], [0, .62]]), poly([[-.5, .14], [.5, .14]])], n: [.42, -.45, .27]},
  telefon:{k: .2, p: [poly([[-1.0, .98], [-1.0, .1], [-.1, -1.0], [.98, -1.0]], .95), arc(-.12, -.12, 1.12, 8, 82), arc(-.12, -.12, .6, 5, 85)], n: [-.1, -.1, .24]},
  sozlesme:{k: .175, p: [poly([[-1.08, -1.02], [1.08, -1.02]]), poly([[-.92, -.5], [-.72, .06], [.42, 1.16]], .2), poly([[-.4, -.5], [.72, .62]])], n: [.98, 1.1, .27]},
  /* küçük işler, daha çok düz simge olarak */
  oynat:  {k: .3, p: [poly([[-.62, 0], [-.62, .86], [.86, 0], [-.62, -.86], [-.62, 0]], .2), poly([[-.4, 0], [.3, 0]])]},
  dur:    {k: .33, p: [poly([[-.48, .72], [-.48, -.72]]), poly([[.48, .72], [.48, -.72]])]},
  ekle:   {k: .2, p: [poly([[-.95, 0], [.95, 0]]), poly([[0, -.95], [0, .95]])]},
  kapat:  {k: .2, p: [poly([[-.72, -.72], [.72, .72]]), poly([[-.72, .72], [.72, -.72]])]},
  onay:   {k: .22, p: [poly([[-.95, -.05], [-.3, -.7], [.95, .7]], .12)]},
  sil:    {k: .175, p: [poly([[-1.0, .62], [1.0, .62]]), poly([[-.74, .2], [-.64, -1.1], [.64, -1.1], [.74, .2]], .34)], n: [0, 1.08, .24]},
  duzenle:{k: .19, p: [poly([[-1.0, -1.0], [-.86, -.36], [.42, .92]], .12), poly([[-.4, -1.02], [1.0, .36]])], n: [.92, .98, .29]},
  kopyala:{k: .175, p: [poly([[-1.04, -.36], [-1.04, 1.04], [.36, 1.04]], .42), poly([[-.4, -1.04], [-.4, .4], [1.04, .4], [1.04, -1.04], [-.1, -1.04]], .42)]},
  indir:  {k: .19, p: [poly([[0, .3], [0, -.5]]), poly([[-.56, -.08], [0, -.62], [.56, -.08]], .1), poly([[-1.0, -1.12], [1.0, -1.12]])], n: [0, .98, .27]},
  yenile: {k: .19, p: [arc(0, 0, .95, 60, 330)], n: [.86, .5, .3]},
};
const yaz = v => +v.toFixed(2);
/** Düz simge: yazıyla aynı renkte çizgi, nokta gök */
const simge = ad => { const b = B[ad]; return b ? `<svg class="fd-ik" viewBox="-1.6 -1.6 3.2 3.2" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="${b.k * 2}">${b.p.map(p => `<path d="M${p.map(q => yaz(q[0]) + ' ' + yaz(-q[1])).join('L')}"/>`).join('')}${b.n ? `<circle cx="${b.n[0]}" cy="${-b.n[1]}" r="${b.n[2]}" fill="var(--fd-nokta)" stroke="none"/>` : ''}</svg>` : ''; };

/* ---- renkler: gövde, işaretin üç yayı, nokta ---- */
const ACIK = ['#12203a', '#1fa8e8', '#1f63e6'], KREM = ['#f7f4ee', '#f7f4ee', '#f7f4ee'];
const RENK = {
  acik: {ana: ['#1b5bdc', KREM, '#5ccbfa'], ikincil: ['#ffffff', ACIK, '#1fa8e8'], simge: ['#ffffff', ACIK, '#1fa8e8'], kart: ['#ffffff', ACIK, '#1fa8e8'], tehlikeli: ['#c62a50', KREM, '#ffffff'], oluk: '#e2dccf', oluk1: '#1f63e6', dilim: '#0f1b31'},
  koyu: {ana: ['#1f60e2', KREM, '#5ccbfa'], ikincil: ['#1c2b46', ['#f7f4ee', '#5ccbfa', '#5b97ff'], '#5ccbfa'], simge: ['#1c2b46', KREM, '#5ccbfa'], kart: ['#1c2b46', ['#f7f4ee', '#5ccbfa', '#5b97ff'], '#5ccbfa'], tehlikeli: ['#c62a50', KREM, '#ffffff'], oluk: '#26354f', oluk1: '#1f63e6', dilim: '#f7f4ee'},
};

/* ---- three.js: tek sahne, her çizimde sıradaki düğmeye göre giydirilir ---- */
let G = null, duz = false;
function kur() {
  const T = window.THREE; if (!T) throw Error('three yok');
  const r = new T.WebGLRenderer({antialias: true, alpha: true, failIfMajorPerformanceCaveat: !AYAR.zorla});
  r.domElement.addEventListener('webglcontextlost', () => duzeDon('baglam'));
  const s = new T.Scene(), oda = new T.Scene();
  const levha = (w, h, x, y, z, g) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({color: new T.Color(g, g, g), side: 2})); m.position.set(x, y, z); m.lookAt(0, 0, 0); oda.add(m); };
  oda.background = new T.Color(.5, .52, .56); levha(9, 4, -4, 8, 4, 3.4); levha(2, 8, 8, 2, 3, 1.6); levha(9, 3, 0, -8, 3, .5);
  const pm = new T.PMREMGenerator(r); s.environment = pm.fromScene(oda, .04).texture; pm.dispose();
  const ort = new T.AmbientLight(0xffffff, 1.45), L = new T.DirectionalLight(0xffffff, 1.5); L.position.set(-2.4, 4.6, 6); s.add(ort, L);
  const mat = (o = {}) => new T.MeshPhysicalMaterial({roughness: .42, clearcoat: .35, clearcoatRoughness: .25, envMapIntensity: .28, specularIntensity: .6, ...o});
  const kok = new T.Group(); kok.matrixAutoUpdate = false; s.add(kok);
  const dik = new T.Group();                                           // küreler ve biçimler eğilmeden durur, yoksa yumurta gibi uzar
  const govde = new T.Mesh(new T.BufferGeometry(), mat()), oluk = new T.Mesh(new T.BufferGeometry(), mat({roughness: .6, clearcoat: 0}));
  const yuva = new T.Group(), don = new T.Group(), parlak = {roughness: .22, clearcoat: .9, clearcoatRoughness: .1, envMapIntensity: .7};
  const kure = new T.SphereGeometry(1, 40, 28), nokta = new T.Mesh(kure, mat(parlak));
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), g = x.createRadialGradient(32, 32, 6, 32, 32, 32);
  g.addColorStop(0, 'rgba(4,10,24,.62)'); g.addColorStop(.62, 'rgba(4,10,24,.34)'); g.addColorStop(1, 'rgba(4,10,24,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const golge = () => new T.Mesh(new T.PlaneGeometry(2, 2), new T.MeshBasicMaterial({map: new T.CanvasTexture(cv), transparent: true, depthWrite: false}));
  const cukur = golge(), bicimGolge = golge();
  const tup = (p, k) => new T.Mesh(boru(T, p, k), mat(parlak));
  const yaylar = B.logo.p.map(p => { const m = tup(p, .215); don.add(m); return m; });
  const tik = tup(B.onay.p[0], .24), unlem = tup([[0, -.1], [0, 1.0]], .25);
  don.add(nokta); yuva.add(don, tik, unlem);
  const top = new T.Mesh(kure, mat(parlak)), topGolge = golge();
  const bicim = new T.Group(), cizgi = [0, 1, 2].map(() => { const m = new T.Mesh(new T.BufferGeometry(), mat(parlak)); bicim.add(m); return m; }), bnokta = new T.Mesh(kure, mat(parlak)); bicim.add(bnokta);
  kok.add(govde, oluk, cukur, topGolge, bicimGolge); dik.add(yuva, top, bicim); s.add(dik);
  G = {T, r, s, kok, dik, govde, oluk, yuva, don, cukur, yaylar, nokta, tik, unlem, top, topGolge, bicim, cizgi, bnokta, bicimGolge, cam: new T.PerspectiveCamera(30, 1, 10, 3000), geo: new Map(), bic: {}, w: 0, h: 0};
}
/* yuvarlak uçlu boru */
function boru(T, p, k) {
  const M = 14, C = 5, P = [], Q = [], I = [], n = p.length;
  const halka = (c, t, a) => { const u = [-t[1], t[0]], ca = Math.cos(a), sa = Math.sin(a); for (let j = 0; j < M; j++) { const b = j / M * 2 * PI, x = Math.cos(b) * ca, z = Math.sin(b) * ca, q = [u[0] * x + t[0] * sa, u[1] * x + t[1] * sa, z]; Q.push(...q); P.push(c[0] + q[0] * k, c[1] + q[1] * k, q[2] * k); } };
  const yon = i => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  for (let i = 0; i < C; i++) halka(p[0], yon(0), -PI / 2 * (1 - i / C));
  for (let i = 0; i < n; i++) halka(p[i], yon(i), 0);
  for (let i = 1; i <= C; i++) halka(p[n - 1], yon(n - 1), PI / 2 * i / C);
  for (let i = 0; i < P.length / 3 / M - 1; i++) for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + (j + 1) % M; I.push(a, b, a + M, b, b + M, a + M); }
  return geo(T, P, I, Q);
}
function geo(T, P, I, Q) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); if (Q) g.setAttribute('normal', new T.Float32BufferAttribute(Q, 3)); else g.computeVertexNormals(); return g; }
/* yuvarlak köşeli gövde: kesit [içe pay, yükseklik] halkalarından örülür */
function halkali(anahtar, w, h, r, kesit) {
  if (G.geo.has(anahtar)) return G.geo.get(anahtar);
  const K = Math.max(10, Math.min(22, Math.round(r * .8))), P = [], I = []; r = Math.min(r, w / 2, h / 2);
  const M = 4 * (K + 1);
  for (const [pay, z] of kesit) for (let q = 0; q < 4; q++) for (let j = 0; j <= K; j++) {
    const a = (q + j / K) * PI / 2, sx = q === 0 || q === 3 ? 1 : -1, sy = q < 2 ? 1 : -1, R = Math.max(.01, r - pay), ek = Math.max(0, pay - r);
    P.push(sx * Math.max(0, w / 2 - r - ek) + R * Math.cos(a), sy * Math.max(0, h / 2 - r - ek) + R * Math.sin(a), z);
  }
  for (let i = 0; i < kesit.length - 1; i++) for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + (j + 1) % M; I.push(a, b, a + M, b, b + M, a + M); }
  const o = P.length / 3, son = (kesit.length - 1) * M; P.push(0, 0, kesit.at(-1)[1]); for (let j = 0; j < M; j++) I.push(son + j, son + (j + 1) % M, o);
  const g = geo(G.T, P, I);
  if (G.geo.size > 160) { const [k, e] = G.geo.entries().next().value; e.dispose(); G.geo.delete(k); }
  G.geo.set(anahtar, g); return g;
}
function govdeGeo(w, h, r, d) {
  const b = Math.min(d * .42, 4.2), k = [[0, 0], [0, (d - b) * .5]];
  for (let i = 0; i <= 7; i++) { const a = i / 7 * PI / 2; k.push([b * (1 - Math.cos(a)), d - b + b * Math.sin(a)]); }
  k.push([b + .6, d], [b + 3, d]);
  return halkali(`g${w}|${h}|${r}|${d}`, w, h, r, k.filter(q => q[0] < h / 2 - 1));
}
const olukGeo = (w, h) => halkali(`o${w}|${h}`, w, h, h / 2, [[0, 0], [0, 2.4], [.7, 3.6], [1.8, 4], [2.9, 3.6], [3.7, 2.2], [4.1, .4], [6, 0]]);
const bicimGeo = ad => G.bic[ad] ||= B[ad].p.map(p => boru(G.T, sik(p), B[ad].k));
/* düz çizgilere ara nokta ekler */
const sik = p => p.length > 2 ? p : Array.from({length: 6}, (_, i) => [p[0][0] + (p[1][0] - p[0][0]) * i / 5, p[0][1] + (p[1][1] - p[0][1]) * i / 5]);

/* ---- düğmenin canlı hâli ---- */
const hepsi = new Map(), etkin = new Set();
const YAYLI = {kalk: 0, bas: 0, ex: 0, ey: 0, calis: 0, tamam: 0, hata: 0, kapali: 0, acik: 0, x: 0, en: 0, bx: 0, by: 0};
const tur = el => ['ana', 'ikincil', 'tehlikeli', 'simge', 'kart', 'anahtar', 'secim', 'kaydir'].find(t => el.classList.contains('fd-' + t));

function sar(el) {
  if (el.classList.contains('fd-secim')) { if (!el.querySelector(':scope>.fd-c')) el.prepend(tuval()); return; }
  let y = el.querySelector(':scope>.fd-y');
  if (!y) { y = document.createElement('span'); y.className = 'fd-y'; }
  const dis = [...el.childNodes].filter(n => n !== y && !n.classList?.contains('fd-c'));
  if (dis.length) { y.replaceChildren(...dis); if (el._fd) el._fd.metin = null; }
  if (el.dataset.fdSimge && !y.querySelector('.fd-ik')) y.insertAdjacentHTML('afterbegin', simge(el.dataset.fdSimge));
  if (!y.isConnected || y.parentNode !== el) el.append(y);
  if (!el.querySelector(':scope>.fd-c')) el.prepend(tuval());
}
function tuval() { const c = document.createElement('canvas'); c.className = 'fd-c'; c.setAttribute('aria-hidden', 'true'); c.width = c.height = 1; return c; }

function ekle(el) {
  const t = tur(el); if (!t || el._fd) return; sar(el);
  const v = {el, t, w: el.offsetWidth, h: el.offsetHeight, s: {...YAYLI}, q: {...YAYLI}, hiz: {...YAYLI}, tut: 0, durum: 'hazir', gor: true, ilk: true, faz: 0};
  el._fd = v; hepsi.set(el, v); v.uc = !duz && hepsi.size <= AYAR.enCok; esitle(v);
  io.observe(el); ro.observe(el); if (v.uc) el.classList.add('fd-uc');
}
function cikar(el) { const v = el._fd; if (!v) return; io.unobserve(el); ro.unobserve(el); hepsi.delete(el); etkin.delete(v); el._fd = null; }
/* DOM'daki durumu hedefe çevirir */
function esitle(v) {
  const {el, q} = v, kapali = el.disabled || el.getAttribute('aria-disabled') === 'true' && v.durum !== 'calisiyor', on = v.on;
  const ust = (v.ust || on === 'ust') && !kapali, bas = (v.basili || on === 'bas') && !kapali;
  q.kapali = kapali || on === 'kapali' ? 1 : 0; q.bas = bas && !q.kapali ? 1 : 0; q.kalk = ust && !bas && !q.kapali ? 1 : 0;
  q.calis = v.durum === 'calisiyor' ? 1 : 0; q.tamam = v.durum === 'bitti' ? 1 : 0; q.hata = v.durum === 'hata' ? 1 : 0;
  if (!ust) q.ex = q.ey = q.bx = q.by = 0;
  const gir = el.querySelector('input'); if (v.t === 'anahtar') q.acik = (gir ? gir.checked : el.getAttribute('aria-checked') === 'true') ? 1 : 0; if (v.t === 'kaydir' && gir) q.acik = (gir.value - gir.min) / (gir.max - gir.min);
  if (v.t === 'secim') { const a = [...el.querySelectorAll('button,a')].find(b => b.hasAttribute('aria-current') || b.getAttribute('aria-pressed') === 'true' || b.getAttribute('aria-checked') === 'true' || b.getAttribute('aria-selected') === 'true'); if (a) { q.x = a.offsetLeft + a.offsetWidth / 2 - el.clientWidth / 2; q.en = a.offsetWidth; } else q.en = 0; }
  if (v.ilk || azHareket.matches) Object.assign(v.s, q);
  uyan(v);
}
const uyan = v => { if (!v.uc || duz) return; etkin.add(v); if (!donuyor) { donuyor = true; son = 0; requestAnimationFrame(dongu); } };
let donuyor = false, son = 0, olcum = [], tarama = 0;

function ilerle(v, dt) {
  const [k, c] = v.t === 'kaydir' ? [1500, 62] : YAY[AYAR.hareket], {s, q, hiz} = v; let en = 0;
  for (let n = 0; n < 2; n++) for (const a in s) { const kk = a === 'bas' && q.bas ? k * 3 : k, cc = a === 'bas' && q.bas ? c * 1.8 : c; hiz[a] += ((q[a] - s[a]) * kk - hiz[a] * cc) * dt / 2; s[a] += hiz[a] * dt / 2; }
  for (const a in s) { const o = a === 'x' || a === 'en' ? .02 : 1; en = Math.max(en, Math.abs(q[a] - s[a]) * o, Math.abs(hiz[a]) * .05 * o); }
  if (en < .0015) { Object.assign(s, q); for (const a in hiz) hiz[a] = 0; return false; }
  return true;
}
function dongu(ms) {
  const dt = Math.min(.034, son ? (ms - son) / 1000 : .016); son = ms; let cizilen = 0;
  for (const v of [...etkin]) {
    if (!v.el.isConnected) { cikar(v.el); continue; }
    if (!v.gor || !v.w) { etkin.delete(v); continue; }
    if (v.ilk && cizilen >= 10) continue;                              // sayfa açılırken yükü karelere böl
    const oynar = azHareket.matches ? (Object.assign(v.s, v.q), false) : ilerle(v, dt);
    if (v.tutuyor || v.tut > 0) tutIlerle(v, dt);
    const suren = v.durum === 'calisiyor' && !azHareket.matches; if (suren) v.faz += dt; else if (v.s.calis < .02) v.faz = 0;
    if (v.sars) { v.sars -= dt; if (v.sars <= 0) v.sars = 0; }
    const t0 = performance.now();
    try { if (!G) kur(); ciz(v); } catch (e) { duzeDon(e.message); return; }
    cizilen++; v.ilk = false;
    if (!AYAR.zorla && olcum.length < 40 && olcum.push(performance.now() - t0) === 40 && olcum.slice(10).sort((a, b) => a - b)[15] > 9) { duzeDon('yavas'); return; }
    if (!oynar && !suren && !v.tutuyor && !v.tut && !v.sars) etkin.delete(v);
  }
  if (etkin.size && !document.hidden) requestAnimationFrame(dongu); else donuyor = false;
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && etkin.size && !donuyor) { donuyor = true; son = 0; requestAnimationFrame(dongu); } });

const kar = (a, b, t) => a + (b - a) * t, sinir = t => Math.min(1, Math.max(0, t));
function ciz(v) {
  const {r, s: sahne, kok, dik, govde, oluk, yuva, don, cukur, yaylar, nokta, tik, unlem, top, topGolge, bicim, cizgi, bnokta, bicimGolge, cam} = G, {el, s, t} = v;
  const c = el.querySelector(':scope>.fd-c'); if (!c) return;
  const dpr = Math.min(devicePixelRatio || 1, 2), W = v.w + PAD.x * 2, H = v.h + PAD.u + PAD.a, w = Math.round(W * dpr), h = Math.round(H * dpr);
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  if (w > G.w || h > G.h) { G.w = Math.max(w, G.w); G.h = Math.max(h, G.h); r.setPixelRatio(1); r.setSize(G.w, G.h, false); }
  const P = RENK[el.closest('[data-fd-zemin=koyu]') ? 'koyu' : 'acik'], [gr, yr, nr] = P[el.classList.contains('fd-mavi') ? 'ana' : t] || [], koyu = P === RENK.koyu;
  const D = Math.round(KALIN[AYAR.kalinlik] * (t === 'kart' ? 1.25 : t === 'simge' || v.h < 42 ? .8 : 1)), [pur, vern] = YUZEY[AYAR.yuzey];
  const ince = kar(1, .14, sinir(s.kapali)), oran = Math.max(.1, ince * (1 - .62 * s.bas)), yuk = 3.2 * s.kalk * (t === 'kart' ? 1.6 : 1), yuz = D * oran + yuk;
  const sars = v.sars ? Math.sin(v.sars * 34) * v.sars * 9 : 0;
  /* eğik bakış: yüzey düğmenin kutusuyla çakışır, kalınlık altta kalır */
  const taban = t === 'anahtar' || t === 'secim' || t === 'kaydir' ? 0 : D; kok.matrix.set(1, 0, 0, sars, 0, 1, EGIK, (PAD.a - PAD.u) / 2 - EGIK * taban, 0, 0, 1, 0, 0, 0, 0, 1); kok.matrixWorldNeedsUpdate = true; dik.position.set(0, (PAD.a - PAD.u) / 2 - EGIK * taban, 0);
  const egik = z => EGIK * z;
  for (const m of [govde, oluk, cukur, yuva, top, topGolge, bicim, bicimGolge]) m.visible = false;
  const sol = x => { x.roughness = pur; x.clearcoat = vern; };
  if (t === 'kaydir') {
    const x = kar(14 - v.w / 2, v.w / 2 - 14, sinir(s.acik)), gw = Math.max(12, Math.round((x + v.w / 2 - 2) / 3) * 3), R = 12.5;
    oluk.visible = govde.visible = top.visible = topGolge.visible = true; oluk.geometry = olukGeo(v.w - 2, 16); oluk.material.color.set('#d5e6f0');
    govde.geometry = govdeGeo(gw, 9, 4.5, 5); govde.material.color.set('#1f63e6'); sol(govde.material); govde.scale.set(1, 1, 1); govde.rotation.set(0, 0, 0); govde.position.set(3.5 - v.w / 2 + gw / 2, -egik(5) * .5, .5);
    top.scale.setScalar(R * (1 + .08 * s.kalk - .06 * s.bas)); top.position.set(x, 1 + s.kalk, R); top.material.color.set('#1fa8e8'); topGolge.position.set(x + 1, -R * .35, 6); topGolge.scale.setScalar(R * 1.25); topGolge.material.opacity = .45;
  } else if (t === 'anahtar' || t === 'secim') {
    oluk.visible = true; oluk.geometry = olukGeo(v.w, v.h);
    oluk.material.color.set(P.oluk); if (t === 'anahtar') oluk.material.color.lerp(renk(P.oluk1), sinir(s.acik)); if (s.kapali) oluk.material.color.lerp(renk(P.oluk), s.kapali * .9);
    if (t === 'anahtar') {
      const R = v.h / 2 - 5.2, yol = v.w / 2 - v.h / 2, hz = Math.min(.16, Math.abs(v.hiz.acik) * .02), x = kar(-yol, yol, s.acik);
      top.visible = topGolge.visible = true; top.scale.set(R * (1 + hz), R * (1 - hz * .6), R * (1 - .22 * s.bas)); top.position.set(x, 1.2 + s.kalk, R * .9);
      top.material.color.set(koyu ? '#f7f4ee' : '#ffffff').lerp(renk('#5ccbfa'), sinir(s.acik)); if (s.kapali) top.material.color.lerp(renk(P.oluk), s.kapali * .45);
      topGolge.position.set(x + 1, -R * .3, .6); topGolge.scale.setScalar(R * 1.28); topGolge.material.opacity = .6;
    } else if (s.en > 1) {
      govde.visible = true; const gw = Math.round((v.q.en || s.en) - 3), gd = Math.max(4, Math.round(D * .6)); govde.geometry = govdeGeo(gw, v.h - 13, (v.h - 13) / 2, gd); govde.material.color.set(P.dilim); sol(govde.material);
      govde.scale.set((s.en - 3) / gw, 1, ince); govde.rotation.set(0, 0, 0); govde.position.set(s.x, -egik(gd) * .62, .5);
    }
  } else {
    const yarıcap = t === 'kart' ? 24 : v.h / 2;
    govde.visible = true; govde.geometry = govdeGeo(v.w, v.h, yarıcap, D); govde.material.color.set(gr); sol(govde.material);
    if (s.kapali > .01) govde.material.color.lerp(renk(koyu ? '#1a2740' : '#e6e0d4'), sinir(s.kapali));
    govde.scale.set(1, 1, oran); govde.rotation.set(s.ex, s.ey, 0); govde.position.set(0, 0, yuk);
    /* yuva: noktanın oturduğu yer. Çalışırken üç yay çıkar, işaret tamamlanır */
    const ana = t === 'ana' || t === 'tehlikeli', cl = sinir(s.calis), tm = sinir(s.tamam), ht = sinir(s.hata), tt = v.tut, isl = Math.max(cl, tm, ht, tt), R = v.h < 42 ? 8.5 : 10.5;
    if (ana || isl > .01) {
      const yx = t === 'simge' ? 0 : v.w / 2 - (t === 'kart' ? 27 : v.h * .5), yy = t === 'kart' ? v.h / 2 - 27 : 0;
      yuva.visible = true; yuva.position.set(yx, yy + egik(yuz), yuz + s.ex * yy - s.ey * yx + .5); yuva.scale.setScalar(1);
      const acil = Math.max(cl, sinir(tt * 4)), logo = B.logo.n, dr = kar(ana ? R * .6 : .01, R * .385, acil), dn = kar(dr, R * .27, ht) * (1 - tm);
      don.rotation.z = -donus(v.faz) * cl; don.scale.setScalar(1);
      nokta.visible = dn > .3; nokta.scale.setScalar(Math.max(.01, dn)); nokta.position.set(logo[0] * R * acil * (1 - ht), kar(logo[1] * R * acil, -R * .78, ht), kar(kar(dr * .28, -dr * .1, s.bas) + s.kalk * 2.4, R * .3, Math.max(acil, ht)));
      nokta.material.color.set(nr); if (s.kapali) nokta.material.color.lerp(renk(koyu ? '#4b5b78' : '#b9b2a3'), sinir(s.kapali));
      yaylar.forEach((m, i) => { const b = Math.max(cl, sinir(tt * 3.15 - i)); m.visible = b > .02; m.scale.setScalar(Math.max(.01, R * b)); m.position.z = R * .2 * b; m.material.color.set(yr[i]); });
      tik.visible = tm > .02; tik.scale.setScalar(Math.max(.01, R * .82 * s.tamam)); tik.position.z = R * .3; tik.material.color.set(ana ? '#f7f4ee' : '#1f63e6');
      unlem.visible = ht > .02; unlem.scale.setScalar(Math.max(.01, R * .8 * s.hata)); unlem.position.z = R * .3; unlem.material.color.set(ana ? '#f7f4ee' : '#cf2f56'); if (ht > .5 && !ana) nokta.material.color.set('#cf2f56');
      cukur.visible = ana && s.kapali < .6; cukur.scale.setScalar(R * kar(.98, 1.5, isl)); cukur.material.opacity = (koyu ? .75 : .6) * (1 - s.kapali) * (1 - isl * .45); cukur.position.set(yx, yy - .6, yuz + s.ex * yy - s.ey * yx + .5);
    }
    if ((t === 'kart' || t === 'simge') && el.dataset.bicim && B[el.dataset.bicim]) {
      const b = B[el.dataset.bicim], gs = bicimGeo(el.dataset.bicim), S = +el.dataset.boy || 25, kutu = el.querySelector('.fd-yer'); let kx = 0, ky = 0; for (let e = kutu; e && e !== el; e = e.offsetParent) { kx += e.offsetLeft; ky += e.offsetTop; }
      const bx = kutu ? kx + kutu.offsetWidth / 2 - v.w / 2 : 0, by = kutu ? v.h / 2 - ky - kutu.offsetHeight / 2 : t === 'simge' ? 0 : v.h / 4;
      bicim.visible = bicimGolge.visible = true; bicim.scale.setScalar(S * (1 + .05 * s.kalk)); const z = yuz + S * kar(.42, .3, s.bas) + 9 * s.kalk;
      bicim.position.set(bx, by + egik(yuz) + 4 * s.kalk, z); bicim.rotation.set(-.16 + s.bx, .34 + s.by, 0);
      gs.forEach((g, i) => { cizgi[i].geometry = g; }); cizgi.forEach((m, i) => { m.visible = i < gs.length; m.material.color.set(yr[i]); if (s.kapali) m.material.color.lerp(renk(koyu ? '#4b5b78' : '#a9a294'), sinir(s.kapali)); });
      bnokta.visible = !!b.n; if (b.n) { bnokta.scale.setScalar(b.n[2]); bnokta.position.set(b.n[0], b.n[1] + .13 * s.kalk, .22 * s.kalk); bnokta.material.color.set(nr); if (s.kapali) bnokta.material.color.lerp(renk(koyu ? '#5b6b88' : '#b9b2a3'), sinir(s.kapali)); }
      bicimGolge.position.set(bx + 3 + s.kalk * 2, by - 7 - s.kalk * 5, yuz + .5); bicimGolge.scale.set(S * 1.5, S * 1.3, 1); bicimGolge.material.opacity = kar(.17, .12, s.kalk) * (1 - s.kapali * .8);
    }
  }
  const uzak = UZAK; cam.aspect = w / h; cam.fov = 2 * Math.atan(H / 2 / uzak) / RAD; cam.position.set(0, 0, uzak + taban); cam.updateProjectionMatrix();
  r.setViewport(0, 0, w, h); r.setScissor(0, 0, w, h); r.setScissorTest(true); r.render(sahne, cam);
  const x = c.getContext('2d'); x.clearRect(0, 0, w, h);
  if (taban) {                                                          // yere düşen gölge: yumuşak ve temas
    const alt = EGIK * D, golge = (dx, dy, bl, al, kis) => { x.save(); x.shadowColor = `rgba(6,14,32,${al * (1 - s.kapali)})`; x.shadowBlur = bl * dpr; x.shadowOffsetX = 5000; x.shadowOffsetY = 0; x.fillStyle = '#000'; x.beginPath(); const rr = (t === 'kart' ? 24 : v.h / 2) - kis; x.roundRect((PAD.x + dx + kis) * dpr - 5000, (PAD.u + dy + kis) * dpr, (v.w - 2 * kis) * dpr, (v.h - 2 * kis) * dpr, Math.max(1, rr) * dpr); x.fill(); x.restore(); };
    golge(0, alt + 5 + yuk * 1.4 - 3 * s.bas, 15 + yuk * 2.2 - 6 * s.bas, koyu ? .6 : .2, 4); golge(0, alt + 1.5, 4, koyu ? .5 : .24, 1);
  }
  x.drawImage(r.domElement, 0, G.h - h, w, h, 0, 0, w, h);
  if (taban && AYAR.yuzey === 'parlak' && s.kapali < .9) camla(x, dpr, v, s, EGIK * (D - yuz), sars, gr, 1 - s.kapali);
  el.style.setProperty('--fy', (taban ? EGIK * (D - yuz) : 0).toFixed(2) + 'px'); el.style.setProperty('--fx', sars.toFixed(2) + 'px');
}
/* parlak yüzey: üst kenarda ışık şeridi, imleçle kayan yansıma. Yazının arkası açılmaz, okunurluk korunur */
function camla(x, dpr, v, s, dy, dx, gr, g) {
  const beyaz = gr === '#ffffff', X = PAD.x + dx, Y = PAD.u + dy, w = v.w, h = v.h, R = v.t === 'kart' ? 24 : h / 2;
  x.save(); x.scale(dpr, dpr); x.beginPath(); x.roundRect(X + 2, Y + 2, w - 4, h - 4, R - 2); x.clip();
  /* kenarı izleyen ince ışık, altına doğru söner */
  let q = x.createLinearGradient(0, Y + 2, 0, Y + 2 + Math.min(h * .55, 30)); q.addColorStop(0, `rgba(255,255,255,${.85 * g})`); q.addColorStop(1, 'rgba(255,255,255,0)');
  x.strokeStyle = q; x.lineWidth = 1.6; x.beginPath(); x.roundRect(X + 3.6, Y + 3.4, w - 7.2, h - 6.8, R - 3.4); x.stroke();
  if (!beyaz) { q = x.createLinearGradient(0, Y, 0, Y + Math.min(h * .26, 14)); q.addColorStop(0, `rgba(255,255,255,${.3 * g})`); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(X, Y, w, 14); }
  if (beyaz) { q = x.createLinearGradient(0, Y + h * .5, 0, Y + h); q.addColorStop(0, 'rgba(31,120,232,0)'); q.addColorStop(1, `rgba(31,120,232,${.13 * g})`); x.fillStyle = q; x.fillRect(X, Y, w, h); }
  if (s.kalk > .02) { const c = X + w * (.5 + s.by * .9), en = Math.min(46, w * .3); q = x.createLinearGradient(c - en, 0, c + en, h * .35); const al = (beyaz ? .1 : .06) * s.kalk * g, r = beyaz ? '31,120,232' : '255,255,255'; q.addColorStop(0, `rgba(${r},0)`); q.addColorStop(.5, `rgba(${r},${al})`); q.addColorStop(1, `rgba(${r},0)`); x.fillStyle = q; x.fillRect(X, Y, w, h); }
  x.restore();
}
const RC = {}; const renk = h => RC[h] ||= new G.T.Color(h);
/* işaret çeyrek çeyrek döner: her adımda hızlanır, oturur */
const donus = f => { const a = f / .62, n = Math.floor(a), u = a - n, e = u < .5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2; return (n + e) * PI / 2; };

function duzeDon(neden) { duz = true; api.neden = neden; for (const v of hepsi.values()) { v.el.classList.remove('fd-uc'); v.el.style.removeProperty('--fy'); v.el.style.removeProperty('--fx'); } etkin.clear(); donuyor = false; document.dispatchEvent(new CustomEvent('fd-duz', {detail: neden})); }

/* ---- izleyiciler ---- */
const io = new IntersectionObserver(l => l.forEach(e => { const v = e.target._fd; if (v) { v.gor = e.isIntersecting; if (v.gor) uyan(v); } }), {rootMargin: '120px'});
const ro = new ResizeObserver(l => l.forEach(e => { const v = e.target._fd; if (v) { v.w = e.target.offsetWidth; v.h = e.target.offsetHeight; esitle(v); if (v.t === 'secim') Object.assign(v.s, {x: v.q.x, en: v.q.en}); } }));
const SEC = '.fd-kaydir,.fd-ana,.fd-ikincil,.fd-tehlikeli,.fd-simge,.fd-kart,.fd-anahtar,.fd-secim';
const bul = n => n.closest?.('.fd');

/* ---- hareketler: tek yerden dinlenir ---- */
function dinle(kok) {
  const gorunum = e => { const el = bul(e.target); return el && kok.contains(el) ? el._fd : null; };
  let su = null;
  kok.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const v = gorunum(e); if (v === su) return; if (su) { su.ust = false; esitle(su); } su = v; if (v) { v.ust = true; esitle(v); } });
  kok.addEventListener('pointerleave', () => { if (su) { su.ust = su.basili = false; esitle(su); su = null; } });
  kok.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return; const v = su; if (!v || v.t === 'secim' || v.t === 'anahtar' || v.t === 'kaydir' || !v.uc || v.q.kapali || azHareket.matches) return;
    const b = v.el.getBoundingClientRect(), x = sinir((e.clientX - b.left) / b.width) - .5, y = sinir((e.clientY - b.top) / b.height) - .5, m = 5 / Math.max(40, v.w / 2), n = 3 / Math.max(20, v.h / 2);
    v.q.ey = x * m * 1.4; v.q.ex = y * n * 1.2; v.q.by = x * .9; v.q.bx = y * .6; uyan(v);
  });
  kok.addEventListener('pointerdown', e => { if (e.button || e.target.tagName === 'SELECT') return; const v = gorunum(e); if (!v) return; v.basili = true; v.basma = performance.now(); v.yut = false; if (onayli(v) && v.durum === 'hazir' && !v.el.disabled) { v.tutuyor = true; } esitle(v); });
  const birak = () => { for (const v of hepsi.values()) if (v.basili) { v.tutuyor = false; setTimeout(() => { v.basili = false; esitle(v); }, Math.max(0, 110 - (performance.now() - v.basma))); } };
  addEventListener('pointerup', birak); addEventListener('pointercancel', birak); addEventListener('blur', birak);
  kok.addEventListener('keydown', e => { const v = gorunum(e); if (!v || e.key !== ' ' && e.key !== 'Enter') return; if (e.repeat && onayli(v)) return e.preventDefault(); if (e.repeat) return; v.basili = true; v.basma = performance.now(); esitle(v); });
  kok.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') birak(); });
  kok.addEventListener('contextmenu', e => { const v = gorunum(e); if (v?.tutuyor) e.preventDefault(); });
  /* çalışırken ikinci tıklama gitmez; silme gibi işler onay ister */
  kok.addEventListener('click', e => {
    const v = gorunum(e); if (!v) return; const dur = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (v.el.getAttribute('aria-disabled') === 'true' || v.durum === 'calisiyor') return dur();
    if (!onayli(v)) return;
    if (v.izin) { v.izin = false; return; }
    if (v.yut) { v.yut = false; return dur(); }
    const z = performance.now(); if (v.kurulu && z - v.kurulu > 350) { cozul(v); return; }
    dur(); if (!v.kurulu) { v.kurulu = z; metin(v, v.el.dataset.fdOnay || 'Eminseniz bir daha basın'); v.saat = setTimeout(() => cozul(v), 4000); }
  }, true);
}
const onayli = v => v.el.hasAttribute('data-fd-onay');
const cozul = v => { clearTimeout(v.saat); v.kurulu = 0; if (v.durum === 'hazir') metin(v, null); };
function tutIlerle(v, dt) {
  v.tut = sinir(v.tut + (v.tutuyor ? dt / 1.0 : -dt * 3.5));
  if (v.tutuyor && v.tut >= 1) { v.tutuyor = false; v.tut = 0; v.yut = true; cozul(v); v.izin = true; v.el.click(); v.izin = false; }
}
/* Yalnız yazıyı değiştirir, simge yerinde kalır */
function metin(v, m) {
  const y = v.el.querySelector(':scope>.fd-y'), k = y && (y.querySelector('b') || y); if (!k) return;
  const d = [...k.childNodes].filter(n => n.nodeType === 3 && n.data.trim()).at(-1); if (!d) return;
  if (m == null) { if (v.metin != null) { d.data = v.metin; v.metin = null; } return; }
  if (v.metin == null) v.metin = d.data; d.data = m;
}
let soyle;
const duyur = m => { if (!m) return; if (!soyle) { soyle = document.createElement('div'); soyle.className = 'fd-duyur'; soyle.setAttribute('role', 'status'); document.body.append(soyle); } soyle.textContent = m; };

/** durum: hazir | calisiyor | bitti | hata | kapali. yazi: o sırada düğmede görünecek söz */
function durum(el, d, yazi, sure) {
  const v = el._fd; if (!v) return; clearTimeout(v.don); if (v.kurulu) cozul(v); v.tut = 0; v.tutuyor = false;
  if (v.durum === 'hazir' && d !== 'hazir' && d !== 'kapali' && v.t !== 'anahtar') el.style.minWidth = el.offsetWidth + 'px';
  v.durum = d === 'kapali' ? 'hazir' : d; el.dataset.fdDurum = v.durum; if (v.durum === 'hazir') { delete el.dataset.fdDurum; el.style.minWidth = ''; }
  if (d === 'calisiyor') { el.setAttribute('aria-busy', 'true'); el.setAttribute('aria-disabled', 'true'); } else { el.removeAttribute('aria-busy'); if (d === 'kapali') el.setAttribute('aria-disabled', 'true'); else el.removeAttribute('aria-disabled'); }
  metin(v, v.durum === 'hazir' ? null : yazi ?? null); if (v.durum !== 'hazir') duyur(yazi);
  if (d === 'hata' && !azHareket.matches) v.sars = .5;
  if ((d === 'bitti' || d === 'hata') && sure !== 0) v.don = setTimeout(() => durum(el, 'hazir'), sure || (d === 'bitti' ? 1700 : 3200));
  esitle(v);
}
/** Bir işi düğmeye bağlar: çalışıyor, bitti, olmadı hâllerini kendisi gösterir */
async function is(el, fn, s = {}) {
  durum(el, 'calisiyor', s.calisiyor || 'Hazırlanıyor');
  try { const r = await fn(); durum(el, 'bitti', s.bitti || 'Hazır'); return r; } catch (e) { durum(el, 'hata', s.hata || 'Olmadı, tekrar deneyin'); throw e; }
}
/** Köke bağlanır, sonradan eklenen düğmeleri de bulur. esle: {'.btn-primary': 'ana', '.btn-default': 'ikincil'} var olan düğmelere sınıf verir */
function bagla(kok = document.body, o = {}) {
  const esle = Object.entries(o.esle || {}), S = SEC;
  const tara = n => { if (n.nodeType !== 1) return; for (const [s, t] of esle) for (const e of [n, ...n.querySelectorAll(s)]) if (e.matches(s) && !e.classList.contains('fd')) e.classList.add('fd', 'fd-' + t); for (const e of [n, ...n.querySelectorAll(S)]) if (e.matches(S) && !e._fd) ekle(e); };
  tara(kok); dinle(kok);
  new MutationObserver(l => { for (const m of l) {
    const v = m.target._fd;
    if (m.type === 'attributes') { if (v) esitle(v); else if (m.target.parentNode?._fd?.t === 'secim') esitle(m.target.parentNode._fd); else if (m.attributeName === 'class') tara(m.target); continue; }
    if (v && (v.t === 'secim' ? !m.target.querySelector(':scope>.fd-c') : [...m.target.childNodes].some(n => !n.classList?.contains('fd-c') && !n.classList?.contains('fd-y')) || !m.target.querySelector(':scope>.fd-c'))) { sar(v.el); esitle(v); }
    m.addedNodes.forEach(tara); if (m.removedNodes.length && !tarama) tarama = setTimeout(() => { tarama = 0; for (const e of hepsi.keys()) if (!e.isConnected) cikar(e); }, 500);
  } }).observe(kok, {subtree: true, childList: true, attributes: true, attributeFilter: ['disabled', 'aria-disabled', 'aria-checked', 'aria-pressed', 'aria-selected', 'aria-current', 'data-bicim', 'class']});
}
/** kalinlik: ince | orta | dolgun, yuzey: mat | saten | parlak, hareket: sakin | canli */
function ayar(o) { Object.assign(AYAR, o); for (const v of hepsi.values()) uyan(v); }
/** Örnek sayfa için: hâli elle gösterir (ust, bas, kapali ya da null) */
function onizle(el, h) { if (el._fd) { el._fd.on = h; esitle(el._fd); } }
azHareket.addEventListener('change', () => hepsi.forEach(esitle));
const api = window.FourPointDugme = {tazele() { for (const v of hepsi.values()) if (v.t === 'anahtar' || v.t === 'kaydir') esitle(v); }, bagla, durum, is, ayar, onizle, simge, bicimler: B, get duz() { return duz; }, get etkin() { return etkin.size; }, get sayi() { return hepsi.size; }, neden: null, duzeDon};
})();
