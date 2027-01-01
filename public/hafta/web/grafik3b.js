/* Four Point 3B infografik (three.js). Grafik3B.ciz(kutu, veri) -> {oyna, sec} ya da 3B yoksa null (sayfa kendi düz grafiğini çizer).
   veri: {b: başlık, u: birim, s: [[ad, değer ya da null, vurgu]], h: hedef, ha: hedefin adı, t: 'kisi' | 'bar' | 'sutun'}
   'kisi'  her top bir kişi (en çok 120); bir satırdan sonrakine geçenler aşağı düşer
   'bar'   yatan silindirler, uzun adlar için     'sutun' dik silindirler, aylar ve haftalar için
   Boylar sıfırdan başlar ve değerle orantılıdır. Kamera paraleldir, yani uzaktaki çubuk kısa görünmez. null "Ölçülmüyor" yazar, çizilmez. */
(() => {
const T = window.THREE, az = matchMedia('(prefers-reduced-motion:reduce)'), R = {mavi: 0x1f63e6, gok: 0x1fa8e8, lacivert: 0x0b1424, soluk: 0xb9c6d8, raf: 0xffffff};
let r, cevre, bozuk = !T;
const hazir = () => { if (r || bozuk) return !bozuk; try {
  r = new T.WebGLRenderer({antialias: true, alpha: true, preserveDrawingBuffer: true}); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  const o = new T.Scene(); [[9, 5, 0, 7, 3, 5], [5, 9, -8, 1, 4, 2.4], [5, 9, 8, 1, 4, 1.4], [14, 14, 0, 0, -9, .8]].forEach(([w, h, x, y, z, g]) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({color: new T.Color(g, g, g), side: 2})); m.position.set(x, y, z); m.lookAt(0, 0, 0); o.add(m); });
  const p = new T.PMREMGenerator(r); cevre = p.fromScene(o, .03).texture; p.dispose(); } catch (e) { bozuk = true; } return !bozuk; };
const f = n => n == null ? 'Ölçülmüyor' : n.toLocaleString('tr-TR'), mat = c => new T.MeshPhysicalMaterial({color: c, roughness: .32, clearcoat: .7, clearcoatRoughness: .15, envMapIntensity: .55});
const yay = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2, zipla = k => { if (k < .55) return (k / .55) ** 2; if (k < .82) { k = (k - .685) / .135; return 1 - .13 * (1 - k * k); } k = Math.min(1, k); k = (k - .91) / .09; return 1 - .03 * (1 - k * k); };
/* ucu yuvarlak silindir, tabanı tam sıfırda, tepesi tam değerde */
const silindir = (y, h) => { const k = Math.min(y * .55, h / 2), n = [new T.Vector2(0, 0), new T.Vector2(y, 0)]; for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI / 2; n.push(new T.Vector2(y - k + k * Math.cos(a), h - k + k * Math.sin(a))); } n.push(new T.Vector2(0, h)); return new T.LatheGeometry(n, 40); };
function ciz(kutu, v) { const f = n => n == null ? (v.bos || 'Ölçülmüyor') : n.toLocaleString('tr-TR');
  if (!hazir() || !kutu.clientWidth) return null;
  const n = v.s.length, mx = Math.max(...v.s.map(s => s[1] || 0), v.h || 0), w = Math.round(kutu.clientWidth), enUzun = Math.max(...v.s.map(s => Math.max(...s[0].split(' ').map(x => x.length)))), tur = v.t === 'kisi' && mx <= 120 ? 'kisi' : v.t === 'sutun' || w / n > Math.max(92, enUzun * 9) && v.s.every(s => s[0].length < 16) ? 'sutun' : 'bar';
  const vur = v.s.some(s => s[2]), ana = i => !vur || v.s[i][2], birim = v.u ? ' ' + v.u : '';
  const adim = tur === 'kisi' ? Math.max(11, Math.min(20, (w - 16) / 20.5)) : 0, egim = {kisi: .86, bar: .2, sutun: .3}[tur], satir = 58;
  /* az kişili ya da ölçülmeyen satır ince raftır */
  const sira = v.s.map(s => s[1] == null || s[1] <= 20 ? 1 : 5), boyu = sira.map(k => Math.round(adim * k * Math.sin(egim)) + (k > 1 ? 40 : 46)), alt = boyu.map((_, i) => boyu.slice(0, i + 1).reduce((a, b) => a + b, 0)), H = tur === 'sutun' ? 290 : tur === 'bar' ? n * satir + 10 + (v.h ? 24 : 0) : alt[n - 1] + 12;
  kutu.textContent = ''; const g = document.createElement('div'); g.className = 'g3 g3-' + (tur === 'sutun' ? 'dik' : 'yatay'); const cv = document.createElement('canvas'), dpr = Math.min(2, devicePixelRatio || 1); cv.width = w * dpr; cv.height = H * dpr; cv.style.height = H + 'px'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', v.b + '. ' + v.s.map(s => s[0] + ' ' + f(s[1]) + (s[1] == null ? '' : birim)).join(', ')); g.append(cv);
  const oku = document.createElement('p'); oku.className = 'g3-oku'; oku.setAttribute('aria-live', 'polite'); const ipucu = tur === 'kisi' ? 'Her top bir kişi. Açık renkli olanlar sonraki adıma geçmedi. Satıra dokunun.' : 'Bir çubuğa dokunun ya da sürükleyip çevirin.'; oku.textContent = ipucu; kutu.append(g, oku);
  const ctx = cv.getContext('2d'), sc = new T.Scene(), G = new T.Group(); sc.environment = cevre; sc.add(G, new T.AmbientLight(0xffffff, .9));
  const L = new T.DirectionalLight(0xffffff, 1.9); L.position.set(-w * .45, H * .9 + 200, 520); L.castShadow = true; L.shadow.mapSize.set(2048, 2048); L.shadow.radius = 5; L.shadow.bias = -.002; L.shadow.normalBias = 1.2; const q = Math.max(w, H) * .75; Object.assign(L.shadow.camera, {left: -q, right: q, top: q, bottom: -q, near: 1, far: 2400}); sc.add(L);
  const kam = new T.OrthographicCamera(-w / 2, w / 2, H / 2, -H / 2, 1, 3000); kam.position.z = 1200;
  const cubuk = [], et = [], golge = () => new T.ShadowMaterial({color: R.lacivert, opacity: .17}); let secili = -1, dv = 0, hdv = 0, t0 = performance.now(), aktif = 0, top, toplar;
  const dugme = i => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', false); b.onclick = () => sec(secili === i ? -1 : i); g.append(b); return b; };
  if (tur === 'sutun') {
    const ar = (w - 8) / n, yc = Math.min(30, ar * .33), B = 205; G.position.y = -H / 2 + 52; G.rotation.x = egim;
    const yer = new T.Mesh(new T.PlaneGeometry(w * 1.6, 600), golge()); yer.rotation.x = -Math.PI / 2; yer.receiveShadow = true; G.add(yer);
    v.s.forEach((s, i) => { const h = (s[1] || 0) / mx * B, x = (i + .5 - n / 2) * ar, m = new T.Mesh(h > .5 ? silindir(yc, h) : new T.CylinderGeometry(yc, yc, 1.5, 40), mat(h > .5 ? ana(i) ? R.mavi : R.soluk : R.soluk)); m.position.x = x; m.castShadow = m.receiveShadow = true; m.userData = {i, h}; G.add(m); cubuk.push(m);
      const b = dugme(i); b.innerHTML = '<b></b>'; b.firstChild.textContent = f(s[1]); const a = dugme(i); a.className = 'g3-ad'; a.textContent = s[0]; a.style.whiteSpace = 'normal'; a.style.maxWidth = ar + 'px'; a.tabIndex = -1; et.push({b, p: () => new T.Vector3(x, h, 0), dx: -.5, dy: -1, y: -yc * .35 - 3}, {b: a, p: () => new T.Vector3(x, 0, 0), dx: -.5, dy: 0, y: yc * .4 + 5}); });
    if (v.h) { const y = v.h / mx * B, m = mat(R.lacivert), gg = new T.BoxGeometry(9, 2, 2); for (let x = -w / 2 + 6; x < w / 2; x += 16) { const c = new T.Mesh(gg, m); c.position.set(x, y, 0); c.renderOrder = 5; G.add(c); } m.depthTest = false; m.transparent = true; hedef(() => new T.Vector3(w / 2, y, 0)); }
  } else if (tur === 'bar') {
    const B = w - 74, yc = 12; G.rotation.x = egim; const duvar = new T.Mesh(new T.PlaneGeometry(w * 1.5, H * 1.5), golge()); duvar.position.z = -yc - 6; duvar.receiveShadow = true; G.add(duvar);
    v.s.forEach((s, i) => { const h = (s[1] || 0) / mx * B, y = H / 2 - i * satir - 42 - (v.h ? 24 : 0), m = new T.Mesh(h > .5 ? silindir(yc, h) : new T.CylinderGeometry(yc, yc, 1.5, 32), mat(h > .5 && ana(i) ? R.mavi : R.soluk)); m.rotation.z = -Math.PI / 2; m.position.set(-w / 2 + 4, y, 0); m.castShadow = true; m.userData = {i, h}; m.visible = s[1] != null; G.add(m); cubuk.push(m);
      const b = dugme(i); b.textContent = s[0]; const c = document.createElement('b'); c.textContent = f(s[1]); if (s[1] == null) c.style.cssText = 'font-size:14px;font-weight:500'; b.append(c); et.push({b, p: () => new T.Vector3(-w / 2, y + yc, 0), dx: 0, dy: -1, y: -1}); });
    if (v.h) { const x = -w / 2 + 4 + v.h / mx * B, m = mat(R.lacivert), gg = new T.BoxGeometry(2, 7, 2); for (let y = H / 2 - 24; y > -H / 2 + 4; y -= 13) { const c = new T.Mesh(gg, m); c.position.set(x, y, 0); c.renderOrder = 5; G.add(c); } m.depthTest = false; m.transparent = true; hedef(() => new T.Vector3(x, H / 2 - 11, 0), true); }
  } else {
    G.rotation.x = egim; const kr = adim * .43, say = v.s.reduce((a, s) => a + (s[1] || 0), 0), en = 20 * adim + 8; toplar = new T.InstancedMesh(new T.SphereGeometry(kr, 20, 14), new T.MeshPhysicalMaterial({roughness: .3, clearcoat: .7, clearcoatRoughness: .15, envMapIntensity: .55}), say); toplar.castShadow = true; toplar.receiveShadow = true; toplar.frustumCulled = false; G.add(toplar); top = [];
    G.position.x = -(w - en) / 2 + 2; const rafY = i => (H / 2 - alt[i] + sira[i] * adim * Math.sin(egim) / 2 + 2) / Math.cos(egim);
    v.s.forEach((s, i) => { const y = rafY(i), der = sira[i] * adim + 4, k5 = sira[i]; if (s[1] == null) { const m = mat(R.soluk); for (let x = 0; x < en; x += 14) [-1, 1].forEach(z => { const c = new T.Mesh(new T.BoxGeometry(8, 2, 2), m); c.position.set(-en / 2 + x + 4, y, z * der / 2); G.add(c); }); } else { const c = new T.Mesh(new T.BoxGeometry(en, 4, der), mat(R.raf)); c.position.set(0, y - 2, 0); c.receiveShadow = true; c.userData = {i}; G.add(c); cubuk.push(c);
        const son = v.s[i + 1]; for (let j = 0; j < s[1]; j++) top.push({i, j, x: -en / 2 + 4 + (Math.floor(j / k5) + .5) * adim, z: (j % k5 - (k5 - 1) / 2) * adim, y: y + kr, y0: i ? rafY(i - 1) + kr : y + 200, t: i * .85 + Math.floor(j / k5) * .035 + (j % k5) * .02, gec: !son || son[1] == null || j < son[1]}); }
      const b = dugme(i); b.textContent = s[0]; const c = document.createElement('b'); c.textContent = f(s[1]); if (s[1] == null) c.style.cssText = 'font-size:14px;font-weight:500'; b.append(c); et.push({b, p: () => new T.Vector3(-en / 2, y, -der / 2), dx: 0, dy: -1, y: -kr - 3}); });
  }
  function hedef(p, ust) { const e = document.createElement('span'); e.className = 'g3-hedef'; e.textContent = v.ha + ' ' + f(v.h) + birim; g.append(e); et.push({b: e, p, dx: ust ? -.5 : -1, dy: ust ? -.5 : -1, y: ust ? 0 : -3}); }
  const sure = tur === 'kisi' ? n * .85 + 1.6 : .9 + n * .09, M = new T.Matrix4(), ren = new T.Color(), A = new T.Color(R.mavi), S = new T.Color(R.soluk), K = new T.Color(R.gok), V = new T.Vector3();
  function kare(simdi) {
    if (!cv.isConnected) { aktif = 0; sc.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); return; }
    const t = az.matches ? 99 : (simdi - t0) / 1000; dv += (hdv - dv) * (az.matches ? 1 : .16); G.rotation.y = dv;
    if (toplar) { top.forEach((o, k) => { const a = (t - o.t) / .75, b = a <= 0 ? 0 : 1, hop = secili === o.i && !az.matches ? Math.max(0, Math.sin(((simdi - secT) / 1000 - o.x / w * .7 - .35) * 5)) * ((simdi - secT) < 1500) * adim * .8 : 0; M.makeScale(b || 1e-4, b || 1e-4, b || 1e-4); M.setPosition(o.x, a >= 1 ? o.y + hop : o.y0 + (o.y - o.y0) * zipla(Math.max(0, a)), o.z); toplar.setMatrixAt(k, M); ren.copy(v.s[o.i][1] === 1 ? K : A); if (!o.gec) ren.lerp(S, Math.max(0, Math.min(1, (t - (o.i + 1) * .85) * 2))); toplar.setColorAt(k, ren); }); toplar.instanceMatrix.needsUpdate = toplar.instanceColor.needsUpdate = true; }
    else cubuk.forEach((m, i) => { const k = Math.max(.002, yay((t - i * .09) / .9)), h = m.userData.h > .5, se = secili < 0 || secili === i, b = secili === i ? 1.18 : 1; m.scale.set(m.scale.x + (b - m.scale.x) * .25, h ? k : 1, m.scale.z + (b - m.scale.z) * .25); if (az.matches) m.scale.x = m.scale.z = b; m.material.color.lerp(ren.set(!h ? R.soluk : secili === i ? R.gok : se && ana(i) ? R.mavi : R.soluk), az.matches ? 1 : .2); });
    r.setPixelRatio(dpr); r.setSize(w, H, false); r.setClearColor(0, 0); r.render(sc, kam); ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(r.domElement, 0, 0, cv.width, cv.height);
    et.forEach(e => { V.copy(e.p()); G.localToWorld(V); const bw = e.b._w || (e.b._w = e.b.offsetWidth), bh = e.b._h || (e.b._h = e.b.offsetHeight); e.b.style.transform = `translate(${Math.max(0, Math.min(w - bw, V.x + w / 2 + e.dx * bw)).toFixed(1)}px,${(H / 2 - V.y + e.dy * bh + (e.y || 0)).toFixed(1)}px)`; });
    if (t < sure || simdi < aktif || Math.abs(hdv - dv) > .002) requestAnimationFrame(kare); else aktif = 0;
  }
  let secT = 0, calisiyor = () => aktif > 0; const uyan = ms => { const c = calisiyor() || (performance.now() - t0) / 1000 < sure && basladi; aktif = Math.max(aktif, performance.now() + ms); if (!c) requestAnimationFrame(kare); };
  let basladi = false; const oyna = () => { sec(-1); const c = calisiyor() || basladi && (performance.now() - t0) / 1000 < sure; t0 = performance.now(); basladi = true; aktif = t0 + sure * 1000; if (!c) requestAnimationFrame(kare); };
  function sec(i) { secili = i; secT = performance.now(); et.forEach((e, k) => { const j = tur === 'sutun' ? k >> 1 : k; if (e.b.tagName === 'BUTTON') e.b.setAttribute('aria-pressed', j === i); }); if (i < 0) oku.textContent = ipucu; else { const s = v.s[i], y = v.s[i + 1]; oku.textContent = s[0] + ': ' + f(s[1]) + (s[1] == null ? '' : birim) + (tur === 'kisi' && s[1] != null && y && y[1] != null ? '. ' + f(s[1] - y[1]) + ' kişi sonraki adıma geçmedi.' : v.h && s[1] != null ? '. ' + v.ha + ' ' + f(v.h) + birim + '.' : ''); } uyan(1600); }
  /* sürükleyince döner, dokununca seçer */
  let bx = null, oyn = 0; const isin = new T.Raycaster(), P = new T.Vector2();
  cv.addEventListener('pointerdown', e => { bx = e.clientX; oyn = 0; }); cv.addEventListener('pointermove', e => { if (bx == null) return; const d = e.clientX - bx; oyn = Math.max(oyn, Math.abs(d)); if (oyn > 6) { try { cv.setPointerCapture(e.pointerId); } catch {} hdv = Math.max(-.6, Math.min(.6, d / w * 1.6)); uyan(300); } });
  const birak = e => { if (bx != null && oyn <= 6 && e.type === 'pointerup') { const k = cv.getBoundingClientRect(); P.set((e.clientX - k.left) / k.width * 2 - 1, 1 - (e.clientY - k.top) / k.height * 2); isin.setFromCamera(P, kam); const c = isin.intersectObjects(cubuk)[0]; if (c) sec(secili === c.object.userData.i ? -1 : c.object.userData.i); } bx = null; hdv = 0; uyan(600); }; ['pointerup', 'pointercancel'].forEach(a => cv.addEventListener(a, birak));
  const io = new IntersectionObserver(l => { if (l[0].isIntersecting) { io.disconnect(); if (!basladi) oyna(); } }, {threshold: .3}); io.observe(cv);
  return kutu._g3 = {oyna, sec, tur};
}
window.Grafik3B = {ciz, bul: k => (typeof k === 'string' ? document.querySelector(k) : k)?._g3};
})();
