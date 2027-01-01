// Girişte müşterinin kendi logosu, 3B. Plan: logo: { w, h: 1, p: [{ r: "#renk", s: [[dış, delik, ...]] }], metal?: true } (musteri-takip/logo-cevir.py SVG'den üretir).
// Parçalar sırayla yerine oturur, altında markamızın üç yayı durur. Sürükleyince döner, dokununca bir tur atar. 3B yoksa aynı logo düz çizilir.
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

export function logoKur(kutu, L) {
  const o = T && sahne(kutu, (s) => {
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
    const yer = -B / 2 - 0.42, R = Math.max(1.55, EN / 2 + 0.3), KL = 0.085, yol = new T.Group(); yol.position.y = yer + KL; s.add(yol);
    for (const [a, b, c] of [[108, 162, 0x12203a], [198, 252, 0x1fa8e8], [288, 342, 0x1f63e6]]) {
      const m = parlak(c), A = ((a - 12) * Math.PI) / 180, Z = ((b + 12) * Math.PI) / 180, t = new T.Mesh(new T.TorusGeometry(R, KL, 16, 60, Z - A), m); t.rotation.set(-Math.PI / 2, 0, A); t.castShadow = true; yol.add(t);
      for (const e of [A, Z]) { const u = new T.Mesh(new T.SphereGeometry(KL, 16, 12), m); u.position.set(Math.cos(e) * R, 0, -Math.sin(e) * R); yol.add(u); }
    }
    const nokta = new T.Mesh(new T.SphereGeometry(0.15, 32, 24), parlak(0x1fa8e8)); nokta.castShadow = true; s.add(nokta);
    const zemin = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ color: 0x0b1424, opacity: 0.16 })); zemin.rotation.x = -Math.PI / 2; zemin.position.y = yer; zemin.receiveShadow = true; s.add(zemin);
    let t0 = null, don = 0, hedef = 0;
    return {
      // Alttaki düğmeler sahnenin üstünde durur, bu yüzden logo ortanın biraz yukarısında kalır.
      boy(w, h, c) { const z = Math.max((B + 1.5) * 1.2, (2 * R + 0.5) / (w / h)) / 2 / Math.tan(Math.PI / 12); c.aspect = w / h; c.position.set(0, z * 0.16, z); c.lookAt(0, -0.62, 0); },
      kare(t, dt) {
        t0 ??= t;
        for (const p of parca) { const u = az.matches ? 1 : Math.max(0, Math.min(1, (t - t0 - 0.15 - p.i * 0.14) / 0.9)), e = 1 - (1 - u) ** 4; p.g.position.set(0, (1 - e) * 1.7, (1 - e) * 2.2); p.g.rotation.x = (1 - e) * -1.1; p.g.scale.setScalar(Math.max(0.001, e)); }
        don += (hedef - don) * Math.min(1, dt * 4); G.rotation.y = don + (az.matches ? -0.3 : Math.sin(t * 0.7) * 0.42); G.position.y = az.matches ? 0 : Math.sin(t * 1.3) * 0.035;
        const n = az.matches ? Math.PI * 1.6 : -t * 0.5; nokta.position.set(Math.cos(n) * R, yer + 0.15 + KL * 1.4, -Math.sin(n) * R); return !az.matches || Math.abs(hedef - don) > 0.002;
      },
      surukle(x) { hedef += x * 0.011; }, birak() { hedef = Math.round(hedef / (2 * Math.PI)) * 2 * Math.PI; }, dokun() { hedef += 2 * Math.PI; }, tur() { hedef += 2 * Math.PI; this.uyan(); },
    };
  });
  if (!o) kutu.innerHTML = `<div class="lgd">${logoSvg(L)}</div>`;
  return o;
}
