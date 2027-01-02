// Girişte müşterinin kendi logosu, 3B. Plan: logo: { w, h: 1, p: [{ r: "#renk", s: [[dış, delik, ...]] }], metal?: true } (musteri-takip/logo-cevir.py SVG'den üretir).
// Logo yavaşça salınır, sürükleyince döner, dokununca bir tur atar; hiçbir zaman biçim değiştirmez.
// Biçim değiştiren Four Point çemberidir: boşta logonun çevresinde yatar, Reklamlar, Bütçe, İçerikler gibi bölümlerde ayağa kalkıp o bölümün biçimine girer. 3B yoksa logo düz çizilir.
import { isik, parlak, sahne } from "./sahne.js";
const T = window.THREE, az = matchMedia("(prefers-reduced-motion:reduce)"), cift = (n) => Array.from({ length: n.length / 2 }, (_, i) => [n[i * 2], n[i * 2 + 1]]), renk = (r) => (/^#[0-9a-f]{6}$/i.test(r) ? r : "#0B1424");
export const logoSvg = (L) => `<svg viewBox="${-L.w / 2 - 0.05} -0.55 ${L.w + 0.1} 1.1" aria-hidden="true">${L.p.map((x) => `<path fill-rule="evenodd" fill="${renk(x.r)}" d="${x.s.flat().map((n) => `M${cift(n).map(([a, b]) => `${a} ${-b}`).join("L")}Z`).join("")}"/>`).join("")}</svg>`;

/** Eğri boyunca yüzeyi pürüzsüzleştirir, gerçek köşeleri keskin bırakır. */
function yumusat(g) {
  const p = g.attributes.position, n = g.attributes.normal, M = new Map(), N = [];
  for (let i = 0; i < p.count; i++) {
    const k = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => Math.round(v * 2000)).join();
    if (!M.has(k)) M.set(k, []); M.get(k).push(i); N.push([n.getX(i), n.getY(i), n.getZ(i)]);
  }
  const duz = (i) => Math.abs(N[i][2]) > 0.999; // ön ve arka yüz dümdüz kalır
  for (const L of M.values()) for (const i of L) {
    if (duz(i)) continue; let x = 0, y = 0, z = 0; for (const j of L) if (!duz(j) && N[i][0] * N[j][0] + N[i][1] * N[j][1] + N[i][2] * N[j][2] > 0.8) { x += N[j][0]; y += N[j][1]; z += N[j][2]; }
    const b = Math.hypot(x, y, z) || 1; n.setXYZ(i, x / b, y / b, z / b);
  }
  return g;
}

/** Four Point biçiminin üç çizgisi ve noktası, markanın hareket motorundaki çizimin aynısı. */
function bicimOku(ad) {
  try {
    const x = new DOMParser().parseFromString(window.FourPoint.svg(ad), "image/svg+xml"), c = x.querySelector("circle"), n = (q, a) => Number(q.getAttribute(a)), k = n(x.documentElement, "stroke-width") / 2;
    const p = [...x.querySelectorAll("path")].map((q) => q.getAttribute("d").slice(1).split("L").map((m) => { const [a, b] = m.trim().split(" ").map(Number); return [a, -b]; })); if (p.length !== 3) return null;
    const d = [n(c, "cx"), -n(c, "cy"), n(c, "r")]; return { p, k, n: d, alt: Math.min(d[1] - d[2], ...p.flat().map((q) => q[1] - k)) };
  } catch { return null; }
}

/** dugme: girişteki bölüm bağlantıları (data-b = Four Point biçimi). Çember sırayla o biçimlere girer, üstüne gelinen düğmede durur. */
export function logoKur(kutu, L, dugme = []) {
  const F = { "": bicimOku("logo") }, sirali = [""]; for (const a of dugme) { const x = bicimOku(a.dataset.b); if (x) { F[a.dataset.b] = x; sirali.push(a.dataset.b); } }
  const o = T && F[""] && sahne(kutu, (s) => {
    const B = 2.3 / Math.max(1, L.w * 0.72), EN = L.w * B, D = 0.34, G = new T.Group(), parca = []; isik(s, -4, 7, 9, 5, 1.5); s.add(G);
    const sekil = (n, S) => { cift(n).forEach(([x, y], i) => (i ? S.lineTo(x * B, y * B) : S.moveTo(x * B, y * B))); return S; };
    L.p.forEach((x, i) => {
      const m = L.metal ? new T.MeshPhysicalMaterial({ color: renk(x.r), metalness: 0.62, roughness: 0.3, envMapIntensity: 1.1, emissive: renk(x.r), emissiveIntensity: 0.14, clearcoat: 0.5, clearcoatRoughness: 0.15 }) : parlak(renk(x.r)), g = new T.Group();
      for (const [dis, ...delik] of x.s) {
        const S = sekil(dis, new T.Shape()); S.holes = delik.map((d) => sekil(d, new T.Path()));
        const q = new T.Mesh(yumusat(new T.ExtrudeGeometry(S, { depth: D, bevelEnabled: true, bevelSize: 0.018, bevelOffset: -0.018, bevelThickness: 0.03, bevelSegments: 4, curveSegments: 1 })), m); q.position.z = -D / 2; q.castShadow = q.receiveShadow = true; g.add(q);
      }
      G.add(g); parca.push({ g, i });
    });

    /* ---------- Four Point çemberi ---------- */
    const yer = -B / 2 - 0.42, R = Math.max(1.55, EN / 2 + 0.3), KL = 0.085, OL = 0.56, cap = new T.SphereGeometry(1, 16, 12);
    const yay = [0x12203a, 0x1fa8e8, 0x1f63e6].map((c) => { const m = parlak(c), t = new T.Mesh(new T.BufferGeometry(), m), u = [new T.Mesh(cap, m), new T.Mesh(cap, m)]; for (const q of [t, ...u]) { q.castShadow = true; q.frustumCulled = false; s.add(q); } return { t, u }; });
    const nokta = new T.Mesh(new T.SphereGeometry(1, 32, 24), parlak(0x1fa8e8)); nokta.castShadow = true; s.add(nokta);
    const yatik = ([x, y]) => new T.Vector3((x / 1.02) * R, yer + KL, (-y / 1.02) * R), dik = (f) => ([x, y]) => new T.Vector3(x * OL, yer + 0.04 + (y - f.alt) * OL, Math.min(1.05, R * 0.6));
    const Y = {}; for (const [b, f] of Object.entries(F)) { const k = b ? dik(f) : yatik; Y[b] = { p: f.p.map((q) => q.map(k)), k: b ? f.k * OL : KL, n: b ? k(f.n) : null, r: b ? f.n[2] * OL : 0.15 }; }
    let eski = Y[""], yeni = Y[""], simdi = Y[""], hal = "", gec = 1;
    function dok(u) {
      const e = u * u * (3 - 2 * u); simdi = { p: eski.p.map((q, i) => q.map((a, j) => a.clone().lerp(yeni.p[i][j], e))), k: eski.k + (yeni.k - eski.k) * e };
      yay.forEach(({ t, u: uc }, i) => { const q = simdi.p[i]; t.geometry.dispose(); t.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(q), 44, simdi.k, 14); uc.forEach((x, n) => { x.position.copy(q[n ? q.length - 1 : 0]); x.scale.setScalar(simdi.k); }); });
    }
    dok(1);

    const zemin = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ color: 0x0b1424, opacity: 0.16 })); zemin.rotation.x = -Math.PI / 2; zemin.position.y = yer; zemin.receiveShadow = true; s.add(zemin);
    let t0 = null, don = 0, hedef = 0, kalk = 0, nr = 0.15; const yolda = new T.Vector3();
    return {
      // Alttaki düğmeler sahnenin üstünde durur, bu yüzden logo ortanın biraz yukarısında kalır.
      boy(w, h, c) { const z = Math.max((B + 1.5) * 1.2, /* bölüm biçiminin üstünde duran logo da kadraja sığar */ sirali.length > 1 ? 2 * (yer + 2.55 + 0.6 * B) : 0, (2 * R + 0.5) / (w / h)) / 2 / Math.tan(Math.PI / 12); c.aspect = w / h; c.position.set(0, z * 0.16, z); c.lookAt(0, -0.62, 0); },
      kare(t, dt) {
        const ilk = t0 == null; t0 ??= t;
        for (const p of parca) { const u = az.matches ? 1 : Math.max(0, Math.min(1, (t - t0 - 0.15 - p.i * 0.14) / 0.9)), e = 1 - (1 - u) ** 4; p.g.position.set(0, (1 - e) * 1.7, (1 - e) * 2.2); p.g.rotation.x = (1 - e) * -1.1; p.g.scale.setScalar(Math.max(0.001, e)); }
        if (gec < 1) { gec = Math.min(1, gec + dt / 0.85); dok(gec); }
        // Çember bir bölümün biçimindeyken müşterinin logosu küçülüp onun üstünde durur.
        kalk += ((hal ? 1 : 0) - kalk) * Math.min(1, dt * 5); G.scale.setScalar(1 - 0.4 * kalk); G.position.y = (az.matches ? 0 : Math.sin(t * 1.3) * 0.035) + kalk * (yer + 1.5 + 0.3 * B + 0.1);
        don += (hedef - don) * Math.min(1, dt * 4); G.rotation.y = don + (az.matches ? -0.3 : Math.sin(t * 0.7) * 0.42);
        const n = az.matches ? Math.PI * 1.6 : -t * 0.5, v = yeni.n ?? yolda.set(Math.cos(n) * R, yer + 0.15 + KL * 1.4, -Math.sin(n) * R), d = Math.min(1, dt * 6);
        nr += (yeni.r - nr) * d; nokta.scale.setScalar(nr); if (ilk) nokta.position.copy(v); else nokta.position.lerp(v, d);
        return !az.matches || gec < 1 || Math.abs(hedef - don) > 0.002 || Math.abs((hal ? 1 : 0) - kalk) > 0.002;
      },
      surukle(x) { hedef += x * 0.011; }, birak() { hedef = Math.round(hedef / (2 * Math.PI)) * 2 * Math.PI; }, dokun() { hedef += 2 * Math.PI; },
      bicim(b) { if (!Y[b] || b === hal) return; eski = simdi; yeni = Y[b]; hal = b; gec = 0; this.uyan(); },
    };
  });
  if (!o) { kutu.innerHTML = `<div class="lgd">${logoSvg(L)}</div>`; return o; }

  let sira = 0, tut = false, zaman; const git = (b) => { o.bicim(b); dugme.forEach((a) => a.classList.toggle("on", a.dataset.b === b)); };
  const sonra = (ms) => { clearTimeout(zaman); if (!az.matches) zaman = setTimeout(() => { if (!tut && !document.hidden && kutu.clientWidth) { sira = (sira + 1) % sirali.length; git(sirali[sira]); } sonra(sira ? 3000 : 4200); }, ms); };
  for (const a of dugme) {
    const gir = () => { tut = true; sira = Math.max(0, sirali.indexOf(a.dataset.b)); git(a.dataset.b); }, cik = () => { tut = false; if (az.matches) git(""); else sonra(1800); };
    a.addEventListener("pointerenter", gir); a.addEventListener("focus", gir); a.addEventListener("pointerleave", cik); a.addEventListener("blur", cik);
  }
  sonra(4200); return o;
}
