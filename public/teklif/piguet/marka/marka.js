/* Four Point hareket motoru. Logonun dört parçası (üç yay, bir nokta) her biçime dönüşür.
   Gerekli: three.js 0.160.1 (window.THREE) ve yazi.js. Kullanım: FourPoint.mount(kutu, {bicim:'logo', renk:'acik'})
   Sıvı logo: {yazi:'yan'} (yan yana), {yazi:'alt'} (alt alta), {yazi:'tek'} (yalnız yazı), {yazi:'amblem'} (yazısız) */
(() => {
const N = 44, PI = Math.PI, RAD = PI / 180;

/* ---- çizim yardımcıları: her parça tek bir yol ---- */
const arc = (cx, cy, r, a, b) => Array.from({length: 49}, (_, i) => { const t = (a + (b - a) * i / 48) * RAD; return [cx + r * Math.cos(t), cy + r * Math.sin(t), 0]; });
const poly = (pts, r = .3) => {
  const o = [];
  pts.forEach((p, i) => {
    if (!i || i === pts.length - 1) return o.push([...p, 0]);
    const a = pts[i - 1], b = pts[i + 1], to = q => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]), k = Math.min(r, d / 2) / d; return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; };
    const s = to(a), e = to(b);
    for (let j = 0; j <= 12; j++) { const t = j / 12, u = 1 - t; o.push([u * u * s[0] + 2 * u * t * p[0] + t * t * e[0], u * u * s[1] + 2 * u * t * p[1] + t * t * e[1], 0]); }
  });
  return o;
};
const orbit = (r, egik, don, a, b) => arc(0, 0, r, a, b).map(([x, y]) => { const y1 = y * Math.cos(egik), z = y * Math.sin(egik); return [x * Math.cos(don) - y1 * Math.sin(don), x * Math.sin(don) + y1 * Math.cos(don), z]; });
const sample = p => {
  const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(...p[i].map((v, k) => v - p[i - 1][k])));
  const T = L.at(-1), o = []; let j = 1;
  for (let i = 0; i < N; i++) { const d = T * i / (N - 1); while (j < p.length - 1 && L[j] < d) j++; const t = Math.min(1, Math.max(0, (d - L[j - 1]) / (L[j] - L[j - 1] || 1))); o.push(p[j - 1].map((v, k) => v + (p[j][k] - v) * t)); }
  return o;
};

/* parçalar: [sol üst, sol alt, sağ alt], nokta: [x, y, z, yarıçap], k: kalınlık */
const B = {
  logo:    {ad: 'Four Point', k: .232, p: [arc(0, 0, 1.02, 161.9, 108.1), arc(0, 0, 1.02, 198.1, 251.9), arc(0, 0, 1.02, 288.1, 341.9)], n: [.808, .808, 0, .394]},
  arama:   {ad: 'Google', k: .175, p: [arc(-.22, .22, .84, 205, 62), arc(-.22, .22, .84, 238, 389), poly([[.66, -.66], [1.12, -1.12]])], n: [-.22, .22, 0, .3]},
  kamera:  {ad: 'Çekim', k: .175, p: [poly([[-.27, .62], [-1.12, .62], [-1.12, -.88], [-.27, -.88]], .42), poly([[-.36, 1.06], [.36, 1.06]]), poly([[.27, -.88], [1.12, -.88], [1.12, .62], [.27, .62]], .42)], n: [0, -.13, 0, .4]},
  canta:   {ad: 'E-ticaret', k: .175, p: [[...poly([[-.42, .3], [-.42, .62]]), ...arc(0, .62, .42, 180, 0), ...poly([[.42, .62], [.42, .3]])], poly([[-.98, .38], [-.98, -1.1], [.98, -1.1], [.98, .1]], .42), arc(0, -.2, .42, 208, 332)], n: [1.0, .72, 0, .31]},
  mesaj:   {ad: 'WhatsApp', k: .185, p: [poly([[-1.1, .22], [-1.1, .95], [.3, .95]], .5), poly([[-1.1, -.24], [-1.1, -1.12], [-.45, -.62], [-.22, -.62]], .3), poly([[.24, -.62], [1.06, -.62], [1.06, .22]], .5)], n: [.96, .86, 0, .33]},
  konum:   {ad: 'Haritalar', k: .175, p: [[...arc(0, .36, .8, 108, 205), [0, -.84, 0]], poly([[-.46, -1.32], [.46, -1.32]]), [...arc(0, .36, .8, 72, -25), [.33, -.52, 0]]], n: [0, .36, 0, .31]},
  grafik:  {ad: 'Reklam', k: .27, p: [poly([[-.86, -.92], [-.86, -.55]]), poly([[0, -.92], [0, -.02]]), poly([[.86, -.92], [.86, .42]])], n: [.86, 1.05, 0, .31]},
  oynat:   {ad: 'Video', k: .2, p: [poly([[-.8, .82], [-.8, -.82]]), poly([[-.36, -.93], [.72, -.27]]), poly([[.72, .27], [-.36, .93]])], n: [1.0, .98, 0, .3]},
  yorunge: {ad: 'Tümü', k: .1, p: [orbit(1.42, 1.12, .5, -70, 262), orbit(1.16, 1.12, 2.55, 30, 360), orbit(.9, 1.0, 1.57, 200, 526)], n: [0, 0, 0, .4]},
};
for (const b of Object.values(B)) b.s = b.p.map(sample);

const R = {
  acik:  ['#12203a', '#1fa8e8', '#1f63e6', '#1fa8e8'],
  koyu:  ['#f7f4ee', '#5ccbfa', '#2f7bff', '#5ccbfa'],
  mavi:  ['#f7f4ee', '#f7f4ee', '#f7f4ee', '#5ccbfa'],
  gok:   ['#0b1424', '#f7f4ee', '#1f63e6', '#f7f4ee'],
};
const FLAT = {...R, acik: ['#0B1424', '#1FA8E8', '#1F63E6', '#1FA8E8'], tek: ['#0B1424', '#0B1424', '#0B1424', '#0B1424'], beyaz: ['#F7F4EE', '#F7F4EE', '#F7F4EE', '#F7F4EE']};

/* Düz ikon: 3B biçimle aynı çizim */
const svg = (ad, renk = 'acik') => {
  const b = B[ad], c = Array.isArray(renk) ? renk : FLAT[renk], f = v => +v.toFixed(3);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1.6 -1.6 3.2 3.2" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="${b.k * 2}">` +
    b.s.map((p, i) => `<path stroke="${c[i]}" d="M${p.map(q => f(q[0]) + ' ' + f(-q[1])).join('L')}"/>`).join('') + `<circle cx="${f(b.n[0])}" cy="${f(-b.n[1])}" r="${b.n[3]}" fill="${c[3]}"/></svg>`;
};

/* 4point yazısı renkleri: [harfler, i noktası] */
const YAZI = window.FourPointYazi, YR = {acik: ['#0B1424', '#1FA8E8'], koyu: ['#F7F4EE', '#5CCBFA'], mavi: ['#F7F4EE', '#5CCBFA'], gok: ['#0B1424', '#F7F4EE'], tek: ['#0B1424', '#0B1424'], beyaz: ['#F7F4EE', '#F7F4EE']};
const ISARET = ['M74.97 22.96A81 81 0 0 0 22.96 74.97A15 15 0 0 0 51.50 84.24A51 51 0 0 1 84.24 51.50A15 15 0 0 0 74.97 22.96Z', 'M22.96 125.03A81 81 0 0 0 74.97 177.04A15 15 0 0 0 84.24 148.50A51 51 0 0 1 51.50 115.76A15 15 0 0 0 22.96 125.03Z', 'M125.03 177.04A81 81 0 0 0 177.04 125.03A15 15 0 0 0 148.50 115.76A51 51 0 0 1 115.76 148.50A15 15 0 0 0 125.03 177.04Z'];
const yol = (h, k, x, y) => h.map(r => 'M' + r.map(p => (x + p[0] * k).toFixed(2) + ' ' + (y - p[1] * k).toFixed(2)).join('L') + 'Z').join('');
/** Düz logo, SVG metni. zemin: acik | koyu | mavi | gok | tek | beyaz. duzen: yan | alt | tek (yalnız yazı) | amblem | dort (birleşmiş 4). siki: kenar boşluğu bırakmaz */
const logo = (zemin = 'acik', duzen = 'yan', siki = false) => {
  const m = FLAT[zemin], y = YR[zemin], [k, x, by, W, H] = {yan: [88, 206, 139, 598, 200], alt: [76, 19, 288, 360, 330], tek: [104, 19, 123, 479, 172], amblem: [0, 0, 0, 200, 200], dort: [150, 40.8, 175, 200, 200]}[duzen], b = siki ? 17 : 0;
  const mark = duzen === 'tek' || duzen === 'dort' ? '' : `<g${duzen === 'alt' ? ` transform="translate(${W / 2 - 100} 0)"` : ''}>${ISARET.map((d, i) => `<path fill="${m[i]}" d="${d}"/>`).join('')}<circle cx="152.3" cy="47.7" r="25.5" fill="${m[3]}"/></g>`;
  const yazi = !k ? '' : `<path fill="${y[0]}" fill-rule="evenodd" d="${(duzen === 'dort' ? YAZI.h.slice(0, 1) : YAZI.h).map(h => yol(h, k, x, by)).join('')}"/>` + (duzen === 'dort' ? '' : `<circle cx="${(x + YAZI.n[0] * k).toFixed(2)}" cy="${(by - YAZI.n[1] * k).toFixed(2)}" r="${(YAZI.n[2] * k).toFixed(2)}" fill="${y[1]}"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${b} ${b && b - 3} ${W - 2 * b} ${H - 2 * b + (b && 6)}" role="img" aria-label="4point">${mark}${yazi}</svg>`;
};

/* ---- sıvı logo: bütün parçalar tek bir sıvı yüzeydir, yaklaşınca birleşir, uzaklaşınca damla gibi kopar ----
   k: yazı ölçeği, x/y: yazının başı ve taban çizgisi, cx/cy: çerçevenin ortası, w/h: kapladığı alan (birim: işaretin yarıçapı) */
const DUZ = {yan: {k: 1.36, x: 1.638, y: -.603, cx: 3.1, cy: 0, w: 9.5, h: 3.5}, alt: {k: 1.175, x: -2.489, y: -2.905, cx: 0, cy: -1.02, w: 5.6, h: 5.1}, tek: {k: 1.36, x: 0, y: 0, cx: 2.88, cy: .5, w: 6.3, h: 2.5}, amblem: {k: 2.32, x: -.915, y: -1.16, cx: 0, cy: 0, w: 3.5, h: 3.5}};
const PN = 16, IC = .25, TX = 72; // parça başına nokta, doku payı, doku sıklığı
/* birleşince ortaya çıkan 4: yaylar bu üç çizgiye akar (4'ün boyu = 1) */
const DORT = [[[.085, .352], [.545, .915]], [[.085, .352], [.705, .352]], [[.545, .085], [.545, .915]]];
const seyrek = p => Array.from({length: PN}, (_, i) => { const t = i / (PN - 1) * (p.length - 1), a = Math.floor(t), b = Math.min(p.length - 1, a + 1); return [p[a][0] + (p[b][0] - p[a][0]) * (t - a), p[a][1] + (p[b][1] - p[a][1]) * (t - a)]; });
function uzaklik(T) { // harflerin uzaklık dokusu: R = 4, G = point
  const w = Math.ceil((YAZI.w + 2 * IC) * TX), alt = YAZI.alt - IC, h = Math.ceil((1 + IC - alt) * TX), a = new Float32Array(w * h * 2).fill(9);
  YAZI.h.forEach((hf, n) => {
    const c = n ? 1 : 0, S = [], P = hf.flat(), x0 = Math.min(...P.map(p => p[0])), x1 = Math.max(...P.map(p => p[0]));
    for (const r of hf) r.forEach((p, i) => { const q = r[(i + 1) % r.length]; S.push(p[0], p[1], q[0] - p[0], q[1] - p[1]); });
    for (let i = Math.max(0, Math.floor((x0 - .05) * TX)); i < Math.min(w, Math.ceil((x1 + 2 * IC + .05) * TX)); i++) for (let j = 0; j < h; j++) {
      const x = (i + .5) / TX - IC, y = (j + .5) / TX + alt; let d = 1e9, ic = false;
      for (let s = 0; s < S.length; s += 4) { const ax = x - S[s], ay = y - S[s + 1], bx = S[s + 2], by = S[s + 3], t = Math.max(0, Math.min(1, (ax * bx + ay * by) / (bx * bx + by * by))), u = ax - bx * t, v = ay - by * t; d = Math.min(d, u * u + v * v); if ((S[s + 1] > y) !== (S[s + 1] + by > y) && x < bx * ay / by + S[s]) ic = !ic; }
      const k = (j * w + i) * 2 + c; a[k] = Math.min(a[k], (ic ? -1 : 1) * Math.sqrt(d));
    }
  });
  const H = new Uint16Array(a.length); for (let i = 0; i < a.length; i++) H[i] = T.DataUtils.toHalfFloat(Math.min(.9, a[i]));
  const t = new T.DataTexture(H, w, h, T.RGFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return [t, new T.Vector4(-IC, alt, w / TX, h / TX)];
}
const GOLGE = `
precision highp float; varying vec2 v; uniform vec2 P[${PN * 3}]; uniform float K, km, ks, kd, px, donus, yaziVar, isaretVar, sis, isik4, hacim, golge; uniform vec4 damla, damla2, inok, yer, kutu; uniform vec3 R0, R1, R2, R3, HF, NK; uniform vec2 bak; uniform sampler2D tx;
float smin(float a, float b, float k) { if (k < .001) return min(a, b); float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float cizgi(vec2 p, vec2 a, vec2 b) { vec2 q = p - a, e = b - a; return length(q - e * clamp(dot(q, e) / max(dot(e, e), 1e-6), 0., 1.)); }
float parca(vec2 p, int n) { float d = 9.; for (int i = 0; i < ${PN - 1}; i++) d = min(d, cizgi(p, P[n * ${PN} + i], P[n * ${PN} + i + 1])); return d - K; }
float koni(vec2 p) { vec2 q = p - damla.xy, e = damla2.xy - damla.xy; float L = length(e), a = damla.z, c = damla2.z; if (L <= abs(a - c) + .001) return length(q) - max(a, c); e /= L; vec2 s = vec2(abs(q.x * e.y - q.y * e.x), dot(q, e)); float b = (a - c) / L, n = sqrt(1. - b * b), k = dot(s, vec2(-b, n)); return k < 0. ? length(s) - a : k > n * L ? length(s - vec2(0., L)) - c : dot(s, vec2(n, b)) - a; }
vec2 yz(vec2 p) { vec2 q = (p - yer.xy) / yer.z, u = (q - kutu.xy) / kutu.zw, c = clamp(u, .004, .996); vec2 d = texture2D(tx, c).rg + length((u - c) * kutu.zw); return d * yer.z; }
/* bütün yüzey: uzaklık; w = karışım ağırlıkları */
float alan(vec2 p, out vec3 renk, out float kal) {
  float d = 9., t = 0., w; renk = vec3(0.); kal = 0.;
  float q0 = 9., q1 = 9., q2 = 9., dn = damla.z > .001 ? koni(p) : 9., d4 = 9., dp = 9., di = 9.;
  if (isaretVar > .5 && length(p) < 2.6) { q0 = parca(p, 0); q1 = parca(p, 1); q2 = parca(p, 2); }
  if (yaziVar > .5 || donus > 0.) { vec2 y = yz(p); d4 = y.r - sis; dp = y.g; }
  if (yaziVar < .5) { dp = 9.; }
  if (yaziVar > .5) di = length(p - inok.xy) - inok.z;
  float m = smin(smin(q0, q1, km), q2, km), top = m;
  if (yaziVar < .5) { top = smin(m, dn, max(km, ks)); d = donus > 0. ? mix(top, d4, donus) : top; }
  else { d = smin(m, smin(dn, d4, ks), kd); d = min(d, min(dp, di)); }
  #define EK(x, c, b) w = exp(-max(x - d, 0.) * 22. / (1. + 4. * km + 2. * kd)); renk += c * w; kal += b * w; t += w;
  EK(q0, R0, K) EK(q1, R1, K) EK(q2, R2, K) EK(dn, R3, max(damla.z * .9, .08))
  if (yaziVar > .5) { EK(d4, mix(HF, R3, isik4), .075 + sis) EK(dp, HF, .075) EK(di, NK, inok.z) }
  renk /= max(t, 1e-5); kal /= max(t, 1e-5);
  if (yaziVar < .5) { renk = mix(renk, mix(HF, R3, isik4), smoothstep(0., 1., donus)); kal = mix(kal, .19, donus); }
  return d;
}
void main() {
  vec3 c, b; float k, e, d = alan(v, c, k); vec4 s = vec4(0.);
  if (golge > 0.) { float g = alan(v - vec2(.2, -.24) + bak * .1, b, e); s.a = golge * (1. - smoothstep(-.12, .2, g)); }
  s.rgb = vec3(.043, .078, .141) * s.a;
  float a = clamp(.5 - d / px, 0., 1.);
  if (a > 0. && hacim > 0.) {
    float h = .02; vec2 n2 = vec2(alan(v + vec2(h, 0.), b, e) - alan(v - vec2(h, 0.), b, e), alan(v + vec2(0., h), b, e) - alan(v - vec2(0., h), b, e)) / (2. * h);
    float u = 1. - clamp(-d / max(k, .02), 0., 1.); vec3 n = normalize(vec3(n2 * u, sqrt(max(1. - u * u, 0.)) + .02));
    vec3 L = normalize(vec3(-.42 + bak.x * .8, .62 + bak.y * .8, .8)); float f = max(dot(n, L), 0.), y = .5 + .5 * n.y; vec3 r = reflect(vec3(0., 0., -1.), n);
    vec3 o = c * (.6 + .34 * f + .2 * y) + vec3(.035) * f;
    o += vec3(1.) * (.5 * smoothstep(.86, .985, dot(r, L)) + .1 * smoothstep(.2, .9, r.y) * (1. - n.z)) ; o *= 1. - .16 * pow(u, 5.);
    c = mix(c, o, hacim);
  }
  gl_FragColor = vec4(mix(s.rgb, c, a), a + s.a * (1. - a));
}`;
function siviKur() {
  const {T} = G, [doku, kutu] = uzaklik(T), u = {}, S = new T.Scene(), V = x => ({value: x});
  for (const k of ['K', 'km', 'ks', 'kd', 'px', 'donus', 'yaziVar', 'isaretVar', 'sis', 'isik4', 'hacim', 'golge']) u[k] = V(0);
  for (const k of ['damla', 'damla2', 'inok', 'yer']) u[k] = V(new T.Vector4()); for (const k of ['R0', 'R1', 'R2', 'R3', 'HF', 'NK']) u[k] = V(new T.Vector3());
  u.kutu = V(kutu); u.tx = V(doku); u.bak = V(new T.Vector2()); u.cer = V(new T.Vector4()); u.P = V(Array.from({length: PN * 3}, () => new T.Vector2()));
  const m = new T.ShaderMaterial({uniforms: u, vertexShader: 'varying vec2 v; uniform vec4 cer; void main() { v = cer.xy + position.xy * cer.zw; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: GOLGE, blending: T.NoBlending, depthTest: false, depthWrite: false});
  const q = new T.Mesh(new T.PlaneGeometry(2, 2), m); q.frustumCulled = false; S.add(q); for (const b of Object.values(B)) b.y = b.p.map(p => seyrek(sample(p)));
  return G.sivi = {S, u, cam: new T.Camera()};
}
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), kis = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a))), yum = t => t * t * (3 - 2 * t);
const DS = 3.1, BIRLES = 1.12, TS = 3.5, TBIRLES = 1.2; // damla ve toplanma süreleri, birleşme anı
function sivi(v, zaman, w, h) {
  const {r, T} = G, {S, u, cam} = G.sivi || siviKur(), o = v.o, D = DUZ[o.yazi], amb = o.yazi === 'amblem', dur = still.matches || o.sabit, as = w / h, H = Math.max(D.h, D.w / as) / (o.boy || 1);
  const rk = typeof v.renk === 'string' ? v.renk : 'acik', fl = Array.isArray(o.renk) ? o.renk : FLAT[rk], yr = YR[rk] || YR.acik;
  u.cer.value.set(D.cx - (o.x || 0) * H * as, D.cy - (o.y || 0) * H, H * as / 2, H / 2); u.px.value = H / h * 1.2; [fl[0], fl[1], fl[2], fl[3]].forEach((c, i) => u['R' + i].value.fromArray(rgb(c))); u.HF.value.fromArray(rgb(yr[0])); u.NK.value.fromArray(rgb(yr[1]));
  v.rx += ((v.px ?? 0) - v.rx) * .09; v.ry += ((v.py ?? 0) - v.ry) * .09; u.bak.value.set(v.rx, -v.ry); u.hacim.value = o.duz ? 0 : 1; u.golge.value = o.golge === false || o.duz ? 0 : rk === 'koyu' ? .5 : .15;
  u.yer.value.set(D.x, D.y, D.k, 0); u.yaziVar.value = amb ? 0 : 1; u.isaretVar.value = o.yazi === 'tek' ? 0 : 1; u.inok.value.set(D.x + YAZI.n[0] * D.k, D.y + YAZI.n[1] * D.k, YAZI.n[2] * D.k, 0);
  /* işaretin biçim değiştirmesi */
  const e = dur ? 9 : zaman - v.t0, a = B[v.a], b = B[v.b], P = u.P.value, T1 = SURE + 2 * ARA; let top = 0, t = v.an ?? (dur || v.td == null ? 99 : zaman - v.td);
  if (amb && t < TS) top = yum(kis(t, .15, TBIRLES)) - yum(kis(t, TBIRLES + .95, TS - .1));
  const dort = v.kal && amb ? (dur || t >= TBIRLES ? 1 : top) : top; top = v.kal ? dort : top;
  for (let i = 0; i < 3; i++) { const s = otur((e - i * ARA) / SURE), n = DORT[i]; for (let j = 0; j < PN; j++) {
    let x = a.y[i][j][0] + (b.y[i][j][0] - a.y[i][j][0]) * s, y = a.y[i][j][1] + (b.y[i][j][1] - a.y[i][j][1]) * s; const f = j / (PN - 1), g = Math.min(1, Math.max(0, top * 1.12 - .12 * Math.abs(f - .5) * 2));
    x += (D.x + D.k * (n[0][0] + (n[1][0] - n[0][0]) * f) - x) * g; y += (D.y + D.k * (n[0][1] + (n[1][1] - n[0][1]) * f) - y) * g; P[i * PN + j].set(x, y); } }
  const s = otur(kis(e, 0, SURE)); u.K.value = (a.k + (b.k - a.k) * s) * (1 - top) + .19 * top; u.km.value = Math.max(e < T1 ? .5 * Math.sin(PI * kis(e, 0, T1)) : 0, .55 * Math.sin(PI * Math.min(1, top * .9)) + .2 * top); u.donus.value = amb ? yum(kis(top, .82, 1)) : 0;
  /* nokta: evi N, damladığı yer Q */
  const sn = otur(kis(e, 3 * ARA, SURE + 3 * ARA)), N = [0, 1, 3].map(q => a.n[q] + (b.n[q] - a.n[q]) * sn), Q = amb ? [D.x + .545 * D.k, D.y + .62 * D.k] : [D.x + .5 * D.k, D.y + .66 * D.k], C = o.yazi === 'alt' ? [N[0] - 1.5, N[1] - 1.9] : [N[0] + (Q[0] - N[0]) * .72, Math.max(N[1], Q[1]) + (amb ? .25 : 1.05)];
  const yer = f => { const g = 1 - f; return [g * g * N[0] + 2 * g * f * C[0] + f * f * Q[0], g * g * N[1] + 2 * g * f * C[1] + f * f * Q[1]]; };
  let f = 0, fk = 0, rr = N[2], ks = 0, sis = 0, isik = 0, ez = 0;
  if (o.yazi === 'tek') rr = 0;
  else if (amb) { f = top; fk = Math.max(0, top - .12 * Math.sin(PI * top)); rr = N[2] * (1 - .62 * kis(top, .5, 1)); ks = .5 * Math.sin(PI * Math.min(1, top)) + .25 * top; isik = v.kal ? 0 : Math.sin(PI * kis(t, TBIRLES - .15, TBIRLES + .95)) * .9; }
  else if (t < DS) {
    const gel = z => { const q = kis(z, .3, BIRLES); return q < .5 ? 2 * q * q * .9 + .1 * q : .5 * .9 + .05 + (q - .5) * 1.0 + (q - .5) * (q - .5) * 0; }, git = z => 1 - yum(kis(z, 1.95, 2.8)), yl = z => z < 1.5 ? Math.min(1, gel(z)) : git(z);
    f = yl(t); fk = t < 1.5 ? yl(t - .1) : yl(t - .11); ez = Math.sin(PI * kis(t, 0, .3)) * .1 - Math.sin(PI * kis(t, 2.78, 3.08)) * .07;
    const ic = yum(kis(t, BIRLES - .12, BIRLES + .28)) * (1 - yum(kis(t, 1.72, 2.25))); rr = N[2] * (1 - ez) * (1 - ic * .97); ks = .42 * (kis(t, .75, 1.0) * (1 - kis(t, 2.5, 2.72))); 
    const c = t - BIRLES; sis = D.k * (c > 0 ? .035 * yum(kis(t, BIRLES, BIRLES + .2)) * (1 - yum(kis(t, 1.75, 2.3))) + .03 * Math.exp(-4 * c) * Math.sin(c * 15) : 0); isik = yum(kis(t, BIRLES - .05, BIRLES + .3)) * (1 - yum(kis(t, 1.75, 2.35)));
  }
  const bs = yer(f), ky = yer(fk), hiz = Math.hypot(bs[0] - ky[0], bs[1] - ky[1]), yk = Math.max(0, 1 - hiz * .45); u.damla.value.set(bs[0], bs[1] - ez * .5, rr * (1 - .12 * kis(hiz, 0, .5)), 0); u.damla2.value.set(ky[0], ky[1] - ez * .5, rr * yk * (hiz > .02 ? .8 : 1), 0); if (hiz < .02) u.damla2.value.copy(u.damla.value);
  u.ks.value = ks; u.kd.value = o.yazi === 'alt' && t < DS ? .34 * Math.sin(PI * f) : 0; u.sis.value = sis; u.isik4.value = isik;
  if (v.cb && t >= (amb ? TBIRLES : BIRLES) + .06) { const c = v.cb; v.cb = null; c(v); }
  r.setViewport(0, 0, w, h); r.setScissor(0, 0, w, h); r.setScissorTest(true); r.render(S, cam);
  v.canli = v.an != null || !dur && (e < SURE + 3 * ARA + .1 || t < (amb ? TS : DS) + .1 || Math.abs((v.px ?? 0) - v.rx) + Math.abs((v.py ?? 0) - v.ry) > .002);
}
/** Açık/koyu geçişi: nokta 4'e damlar, birleştiği anda yeni görünüm 4'ten sayfaya yayılır, sonra nokta kopup yerine döner. uygula(): sayfanın kendi tema değişikliği */
function temaGecis(v, renk, uygula) {
  const is = () => { v.renk = renk; v.temiz = false; if (v.ciz) v.ciz(); uygula?.(renk); };
  if (still.matches || !v.damla || v.gecis) { if (!v.gecis) is(); return; }
  v.gecis = true; v.damla(() => {
    const k = v.c.getBoundingClientRect(), D = DUZ[v.o.yazi], H = Math.max(D.h, D.w / (k.width / k.height)) / (v.o.boy || 1), x = k.left + k.width / 2 + (D.x + .45 * D.k - D.cx + (v.o.x || 0) * H * k.width / k.height) / H * k.height, y = k.top + k.height / 2 - (D.y + .5 * D.k - D.cy + (v.o.y || 0) * H) / H * k.height;
    const son = () => { v.gecis = false; }; if (!document.startViewTransition) { is(); return son(); }
    const st = document.createElement('style'); st.textContent = '::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}::view-transition-new(root){z-index:2}'; document.head.append(st);
    const g = document.startViewTransition(is), R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    g.ready.then(() => document.documentElement.animate({clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`]}, {duration: 720, easing: 'cubic-bezier(.45,0,.25,1)', pseudoElement: '::view-transition-new(root)'})).catch(() => {});
    g.finished.finally(() => { st.remove(); son(); });
  });
}

/* ---- three.js ---- */
const still = matchMedia('(prefers-reduced-motion: reduce)');
let G; const views = new Set();
const M = 22, CAP = 7, ROWS = N + CAP * 2;
function kur() {
  const T = window.THREE; if (!T) throw Error('three yok');
  const r = new T.WebGLRenderer({antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
  r.setPixelRatio(1); r.shadowMap.enabled = true; r.shadowMap.type = T.VSMShadowMap;
  const s = new T.Scene(), oda = new T.Scene(), kutu = (w, h, x, y, z, g) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({color: new T.Color(g, g, g), side: 2})); m.position.set(x, y, z); m.lookAt(0, 0, 0); oda.add(m); };
  oda.background = new T.Color(.62, .64, .68);
  kutu(7, 5, -5, 7, 5, 5); kutu(2, 9, 8, 1, 3, 2.6); kutu(9, 2, 0, -8, 3, .9); kutu(5, 2, 3, 6, 7, 3);
  const pm = new T.PMREMGenerator(r); s.environment = pm.fromScene(oda, .025).texture; pm.dispose();
  s.add(new T.AmbientLight(0xffffff, .55));
  const L = new T.DirectionalLight(0xffffff, 1.55); L.position.set(-3.4, 5.4, 7); L.castShadow = true; L.shadow.mapSize.set(1024, 1024); L.shadow.radius = 11; L.shadow.blurSamples = 20; L.shadow.normalBias = .03;
  Object.assign(L.shadow.camera, {left: -3.2, right: 3.2, top: 3.2, bottom: -3.2, near: 1, far: 18}); s.add(L);
  const duvar = new T.Mesh(new T.PlaneGeometry(30, 30), new T.ShadowMaterial({opacity: .2, color: 0x0b1424})); duvar.receiveShadow = true; duvar.position.z = -.8; s.add(duvar);
  const g = new T.Group(), gm = new T.Group(); s.add(g); g.add(gm);
  const mat = () => new T.MeshPhysicalMaterial({roughness: .3, clearcoat: .75, clearcoatRoughness: .12, envMapIntensity: .5});
  const idx = []; for (let i = 0; i < ROWS - 1; i++) for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + (j + 1) % M; idx.push(a, b, a + M, b, b + M, a + M); }
  const parca = [0, 1, 2].map(() => { const q = new T.BufferGeometry(); q.setAttribute('position', new T.BufferAttribute(new Float32Array(ROWS * M * 3), 3)); q.setAttribute('normal', new T.BufferAttribute(new Float32Array(ROWS * M * 3), 3)); q.setIndex(idx); const m = new T.Mesh(q, mat()); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; gm.add(m); return m; });
  const nokta = new T.Mesh(new T.SphereGeometry(1, 48, 32), mat()); nokta.castShadow = nokta.receiveShadow = true; gm.add(nokta);
  const cam = new T.PerspectiveCamera(24, 1, .1, 60);
  G = {T, r, s, g, gm, L, duvar, parca, nokta, cam, mat, w: 0, h: 0};
}
const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const nm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
function boru(mesh, p, k) {
  const P = mesh.geometry.attributes.position, Q = mesh.geometry.attributes.normal, pa = P.array, qa = Q.array; let o = 0, n;
  const tan = p.map((_, i) => nm(p[Math.min(N - 1, i + 1)].map((v, c) => v - p[Math.max(0, i - 1)][c])));
  const ring = (c, t, u, cosA, sinA) => { const b = cr(t, u); for (let j = 0; j < M; j++) { const a = j / M * 2 * PI, x = Math.cos(a), y = Math.sin(a); for (let q = 0; q < 3; q++) { const m = (u[q] * x + b[q] * y) * cosA + t[q] * sinA; qa[o] = m; pa[o++] = c[q] + m * k; } } };
  n = nm(cr(tan[0], Math.abs(tan[0][2]) > .8 ? [0, 1, 0] : [0, 0, 1]));
  for (let i = 0; i < CAP; i++) { const a = -PI / 2 * (1 - i / CAP); ring(p[0], tan[0], n, Math.cos(a), Math.sin(a)); }
  for (let i = 0; i < N; i++) { const t = tan[i], d = n[0] * t[0] + n[1] * t[1] + n[2] * t[2]; n = nm(n.map((v, q) => v - d * t[q])); ring(p[i], t, n, 1, 0); }
  for (let i = 1; i <= CAP; i++) { const a = PI / 2 * i / CAP; ring(p[N - 1], tan[N - 1], n, Math.cos(a), Math.sin(a)); }
  P.needsUpdate = Q.needsUpdate = true;
}
/* Marka eğrisi: hızlı çıkar, hafif taşar, yerine oturur */
const otur = t => { t = Math.min(1, Math.max(0, t)); const c = 1.25; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
const SURE = 1.1, ARA = .09;

function ciz(v, zaman) {
  const {T, r, s, g, L, duvar, parca, nokta, cam} = G, o = v.o, dpr = Math.min(devicePixelRatio || 1, o.keskin || 1.75);
  const w = Math.round(v.w * dpr), h = Math.round(v.h * dpr); if (!w || !h) return;
  if (v.c.width !== w || v.c.height !== h) { v.c.width = w; v.c.height = h; }
  if (w > G.w || h > G.h) { G.w = Math.max(w, G.w); G.h = Math.max(h, G.h); r.setSize(G.w, G.h, false); }
  const kopya = () => { const x = v.c.getContext('2d'); x.clearRect(0, 0, w, h); x.drawImage(r.domElement, 0, G.h - h, w, h, 0, 0, w, h); };
  if (o.yazi) { sivi(v, zaman, w, h); return kopya(); }
  const dur = still.matches || o.sabit, e = dur ? 9 : zaman - v.t0, a = B[v.a], b = B[v.b], renk = Array.isArray(o.renk) ? o.renk : R[o.renk] || R.acik;
  for (let i = 0; i < 3; i++) {
    const t = otur((e - i * ARA) / SURE), z = Math.sin(PI * Math.min(1, Math.max(0, (e - i * ARA) / SURE))) * (.55 - i * .5);
    boru(parca[i], a.s[i].map((p, j) => [p[0] + (b.s[i][j][0] - p[0]) * t, p[1] + (b.s[i][j][1] - p[1]) * t, p[2] + (b.s[i][j][2] - p[2]) * t + z]), a.k + (b.k - a.k) * Math.min(1, Math.max(0, t)));
    parca[i].material.color.set(renk[i]);
  }
  const u = (e - 3 * ARA) / SURE, t = otur(u), hop = Math.sin(PI * Math.min(1, Math.max(0, u))) * .7, nefes = dur ? 0 : Math.sin(zaman * 1.9 + v.faz) * .035;
  nokta.position.set(a.n[0] + (b.n[0] - a.n[0]) * t, a.n[1] + (b.n[1] - a.n[1]) * t + hop * .25 + nefes, hop); nokta.scale.setScalar((a.n[3] + (b.n[3] - a.n[3]) * t) * (1 + nefes * .7)); nokta.material.color.set(renk[3]);
  const [ex, ey] = o.egim || [-.12, .3], don = v.b === 'yorunge' && !dur ? zaman * .35 : 0;
  v.rx += ((v.px == null ? 0 : v.py * .5) - v.rx) * .09; v.ry += ((v.px == null ? 0 : v.px * .7) - v.ry) * .09;
  g.rotation.set(ex + v.rx + v.dy + (dur ? 0 : Math.sin(zaman * .7 + v.faz) * .06), ey + v.ry + v.dx + don + (dur ? 0 : Math.sin(zaman * .55 + v.faz) * .16), o.don || 0);
  const as = v.w / v.h, z = 3.5 / (o.boy || 1), H = as < 1 && !o.yukseklik ? z / as : z; cam.aspect = as; cam.position.set(0, 0, H / 2 / Math.tan(12 * RAD)); cam.updateProjectionMatrix();
  g.position.set((o.x || 0) * H * as, (o.y || 0) * H, 0); L.target.position.copy(g.position); L.target.updateMatrixWorld(); L.position.set(g.position.x - 3.4, g.position.y + 5.4, 7);
  duvar.visible = o.golge !== false; duvar.material.opacity = o.renk === 'koyu' ? .5 : .17;
  r.setViewport(0, 0, w, h); r.setScissor(0, 0, w, h); r.setScissorTest(true); r.render(s, cam);
  kopya();
}
let kare = 0;
function dongu(ms) {
  requestAnimationFrame(dongu); if (document.hidden) return; kare++; const z = ms / 1000; let i = 0;
  for (const v of views) {
    if (!v.c.isConnected && v.bagli) { v.birak(); continue; } v.bagli ||= v.c.isConnected; i++;
    if (!v.gor) continue;
    if (v.o.dizi && z > v.sonra && !still.matches) { const d = v.o.dizi; v.git(d[(d.indexOf(v.b) + 1) % d.length]); }
    if (!(v.w > 420) && (kare + i) % 2 && z - v.t0 > 1.6 && v.px == null) continue;
    if ((still.matches || v.o.sabit) && v.temiz) continue;
    if (v.o.yazi) { if (v.o.kendi !== false && !v.ilk && v.gor2) { v.ilk = 1; setTimeout(() => v.td == null && v.damla(), 1600); } if (v.temiz && !v.canli && v.px == null) continue; }
    ciz(v, z); v.temiz = true;
  }
}
const io = new IntersectionObserver(l => l.forEach(e => { const v = e.target._np; if (v) v.gor = e.isIntersecting; if (v && e.isIntersecting) v.gor2 = true; }), {rootMargin: '0px'});
const ro = new ResizeObserver(l => l.forEach(e => { const v = e.target._np; if (v) { v.w = e.contentRect.width; v.h = e.contentRect.height; v.temiz = false; } }));

/** Kutuya canlı işaret koyar. Seçenekler: bicim, renk ('acik'|'koyu'|'mavi'|'gok'|[4 renk]), dizi (sırayla dönüşür), bekle (sn), boy, x, y, egim [x,y], don, tut (elle çevirme), sabit, golge */
function mount(el, o = {}) {
  o = {bicim: 'logo', renk: 'acik', bekle: 3.2, ...o};
  if (!G) try { kur(); requestAnimationFrame(dongu); } catch { G = 0; el.innerHTML = o.yazi ? logo(YR[o.renk] ? o.renk : 'acik', o.yazi) : svg(o.bicim, o.renk === 'gok' ? R.gok : o.renk); el.firstChild.style.cssText = 'width:100%;height:100%;display:block'; return {o, renk: o.renk, ciz() { if (o.yazi) { el.innerHTML = logo(this.renk, o.yazi); el.firstChild.style.cssText = 'width:100%;height:100%;display:block'; } }, zipla() {}, git(b) { if (o.yazi) return; el.innerHTML = svg(b, o.renk); el.firstChild.style.cssText = 'width:100%;height:100%;display:block'; }, birak() {}, o}; }
  const c = document.createElement('canvas'); c.style.cssText = 'width:100%;height:100%;display:block'; c.setAttribute('aria-hidden', 'true'); el.append(c);
  const v = {o, c, a: o.bicim, b: o.bicim, t0: -9, w: el.clientWidth, h: el.clientHeight, rx: 0, ry: 0, dx: 0, dy: 0, faz: views.size * 1.7, gor: true, renk: o.renk, kal: !!o.kal, sonra: performance.now() / 1000 + o.bekle,
    git(b) { if (!B[b]) return; const z = performance.now() / 1000; v.a = v.b; v.b = b; v.t0 = z; v.sonra = z + o.bekle + SURE; v.temiz = false; o.degisti?.(b); },
    damla(birlesince) { if (!o.yazi) return; const z = performance.now() / 1000; if (v.td != null && z - v.td < 2.6) return; v.td = z; v.cb = birlesince; v.temiz = false; v.canli = true; }, zipla() { v.damla(); },
    tema(renk, uygula) { temaGecis(v, renk, uygula); },
    birak() { views.delete(v); io.unobserve(el); ro.unobserve(el); c.remove(); }};
  el._np = v; views.add(v); io.observe(el); ro.observe(el);
  const alan = o.alan || el;
  alan.addEventListener('pointermove', e => { const q = alan.getBoundingClientRect(); if (e.pointerType === 'mouse') { v.px = (e.clientX - q.left) / q.width - .5; v.py = (e.clientY - q.top) / q.height - .5; } if (v.bas && o.tut) { v.dx += (e.clientX - v.bas[0]) * .008; if (e.pointerType === 'mouse') v.dy += (e.clientY - v.bas[1]) * .008; v.bas = [e.clientX, e.clientY]; v.temiz = false; } if (o.yazi) v.canli = true; });
  if (o.yazi && o.dokun !== false) el.addEventListener('click', () => v.damla());
  alan.addEventListener('pointerleave', () => { v.px = v.bas = null; });
  if (o.tut) { el.style.touchAction = 'pan-y'; el.style.cursor = 'grab'; el.addEventListener('pointerdown', e => { v.bas = [e.clientX, e.clientY]; }); addEventListener('pointerup', () => { v.bas = null; }); }
  return v;
}
window.FourPoint = {mount, svg, logo, temaGecis, bicimler: B, renkler: R, sure: SURE, ara: ARA};
})();
