// Sözleşmeye eklenebilen ekstralar: dönen 3B sahne ve fiyatlı liste aynı seçimi gösterir. Liste ve fiyat şifreli plandan gelir (`sozlesme.ekstra`).
// { k, ad, ne, kosul, tur: "tek" | "ay", tutar } tutar KDV dahildir. `teyit` açılmadan müşteri bu bölümü görmez (sozlesme.js).
import { kur } from "./sozlesme-metin.js";
const ka = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
/** `gizli`: fiyatı sayfada yazmayan müşteri (sozlesme.js). */
export const ekstraHtml = (L, gizli) => `<section class="eks"><h3 class="szb">İsterseniz ekstralar</h3><p>Paketiniz bunlarsız da tamamdır. Başka bir ihtiyacınız varsa dokunup ${gizli ? "seçin" : "sözleşmenize ekleyin"}.</p><div class="ekd"><div class="ekh" aria-hidden="true"></div><div>${[["tek", "Bir kez yapılır"], ["ay", "Her ay sürer"]].map(([t, b]) => { const X = L.filter((x) => x.tur === t); return X.length ? `<h4>${b}</h4><ul>${X.map((x) => `<li><button type="button" data-ek="${ka(x.k)}"><i></i><span><b>${ka(x.ad)}</b><small>${ka(x.ne)}${x.kosul ? ` ${ka(x.kosul)}` : ""}</small></span>${gizli ? "" : `<em>${kur(x.tutar)}${t === "ay" ? "<small>her ay</small>" : ""}</em>`}</button></li>`).join("")}</ul>` : ""; }).join("")}${gizli ? "" : `<p class="not">Fiyatlara KDV dahildir.</p>`}</div></div></section>`;

const LAC = 0x12203a, MAVI = 0x1f63e6, GOK = 0x1fa8e8, KREM = 0xf7f4ee;
function simge(T, parlak, k) {
  const G = new T.Group(), ana = parlak(LAC), ek = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; G.add(o); return o; }, acik = parlak(KREM), gok = parlak(GOK);
  const top = (r, m, x, y, z) => ek(new T.SphereGeometry(r, 28, 20), m, x, y, z), cub = (r, b, m, x, y, z, a = 0) => { const o = ek(new T.CapsuleGeometry(r, b, 8, 20), m, x, y, z); o.rotation.z = a; return o; }, yay = (R, r, a, m, x, y, z, d = 0) => { const o = ek(new T.TorusGeometry(R, r, 18, 48, a), m, x, y, z); o.rotation.z = d; for (const t of a < 6 ? [0, a] : []) { const u = new T.Mesh(new T.SphereGeometry(r, 18, 12), m); u.position.set(Math.cos(t) * R, Math.sin(t) * R, 0); o.add(u); } return o; };
  const levha = (w, h, d, m, y = 0, r = 0.2) => { const s = new T.Shape(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); return ek(new T.ExtrudeGeometry(s, { depth: d, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 4, curveSegments: 10 }), m, 0, y, -d / 2); };
  const oynat = (m, z) => { const s = new T.Shape(); s.moveTo(-0.2, -0.28); s.lineTo(0.3, 0); s.lineTo(-0.2, 0.28); s.closePath(); return ek(new T.ExtrudeGeometry(s, { depth: 0.1, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 3 }), m, 0, 0, z); }, P = Math.PI;
  ({
    site() { levha(1.7, 1.2, 0.2, ana); cub(0.07, 0.85, acik, 0.2, 0.38, 0.2, P / 2); top(0.08, gok, -0.6, 0.38, 0.2); cub(0.07, 1.05, acik, 0, 0.02, 0.2, P / 2); cub(0.12, 0.35, gok, -0.28, -0.33, 0.2, P / 2); },
    eticaret() { levha(1.3, 1.15, 0.5, ana, -0.15); yay(0.34, 0.08, P, gok, 0, 0.45, 0); cub(0.07, 0.5, acik, 0, -0.1, 0.34, P / 2); },
    randevu() { levha(1.45, 1.35, 0.24, ana, -0.05); for (const x of [-0.4, 0.4]) cub(0.07, 0.25, gok, x, 0.68, 0); for (let i = 0; i < 6; i++) top(0.13, i === 4 ? gok : acik, ((i % 3) - 1) * 0.42, i < 3 ? 0.18 : -0.34, 0.2); },
    mesaj() { const o = top(0.85, ana, 0, 0.08, 0); o.scale.set(1, 0.76, 0.5); top(0.2, ana, -0.6, -0.62, 0); for (const x of [-0.36, 0, 0.36]) top(0.11, x ? acik : gok, x, 0.08, 0.42); },
    telefon() { yay(0.62, 0.17, P, ana, 0, -0.15, 0, 0); for (const x of [-0.62, 0.62]) { const o = top(0.28, ana, x, -0.25, 0); o.scale.set(1, 1.15, 1); } yay(0.22, 0.06, P * 0.9, gok, 0, -0.3, 0, 0.1); top(0.09, gok, 0, -0.45, 0); },
    santral() { top(0.34, gok, 0, 0, 0); for (let i = 0; i < 6; i++) { const a = (i * P) / 3 + P / 6; cub(0.06, 0.35, acik, Math.cos(a) * 0.48, Math.sin(a) * 0.48, 0, a - P / 2); top(0.2, ana, Math.cos(a) * 0.8, Math.sin(a) * 0.8, 0); } },
    dikey() { levha(0.95, 1.6, 0.2, ana); oynat(gok, 0.14); },
    yatay() { levha(1.8, 1.15, 0.2, ana, 0, 0.35); oynat(acik, 0.14); },
    duyuru() { top(0.26, gok, -0.5, -0.45, 0); [0.5, 0.88, 1.26].forEach((r, i) => yay(r, 0.11, P / 2, i === 2 ? acik : ana, -0.5, -0.45, 0)); },
    bakim() { yay(0.55, 0.17, P * 2, ana, 0, 0, 0); for (let i = 0; i < 8; i++) { const a = (i * P) / 4; cub(0.12, 0.12, ana, Math.cos(a) * 0.78, Math.sin(a) * 0.78, 0, a - P / 2); } top(0.2, gok, 0, 0, 0); },
  })[k]?.();
  return { G, ana };
}

/** secili(k): seçili mi. degis(k): seçimi çevirir, sayfayı yeniler. Dönen nesnenin ciz()'i listeyi ve sahneyi seçime uydurur. */
export function ekstraKur(kok, { L, secili, degis, sahne, parlak, isik, T, az }) {
  const kutu = kok.querySelector(".ekh"), N = L.length, AD = (2 * Math.PI) / N, R = Math.max(2.2, N * 0.36); let hedef = 0, aci = az.matches ? 0 : -1.6;
  const one = (i) => { const h = -i * AD; hedef = h + Math.round((hedef - h) / (2 * Math.PI)) * 2 * Math.PI; s3?.uyan(); };
  const s3 = sahne(kutu, (s) => {
    isik(s, -4, 9, 8, 7, 1.5); const HAL = new T.Group(); s.add(HAL); const mavi = new T.Color(MAVI), lac = new T.Color(LAC), gok = new T.Color(0xa9dcf8);
    const P = L.map((x, i) => { const { G, ana } = simge(T, parlak, x.sekil), y = new T.Group(), t = new T.Mesh(new T.CylinderGeometry(0.92, 0.92, 0.14, 48), parlak(KREM)); t.receiveShadow = true; t.position.y = -1.08; y.add(t, G); y.traverse((o) => (o.userData.i = i)); HAL.add(y); return { y, G, ana, t, v: 0 }; });
    const z = new T.Mesh(new T.PlaneGeometry(50, 50), new T.ShadowMaterial({ color: 0x0b1424, opacity: 0.14 })); z.rotation.x = -Math.PI / 2; z.position.y = -1.16; z.receiveShadow = true; s.add(z);
    return {
      boy(w, h, c) { const u = Math.max(5.2, 6.8 / (w / h)) / 2 / Math.tan(Math.PI / 12); c.aspect = w / h; c.position.set(0, u * 0.34, R + u * 0.94); c.lookAt(0, -0.1, R * 0.62); },
      kare(t, dt) {
        aci += (hedef - aci) * Math.min(1, dt * 5); let hr = Math.abs(hedef - aci) > 0.002;
        P.forEach((p, i) => { const a = aci + i * AD, e = secili(L[i].k) ? 1 : 0, on = Math.max(0, Math.cos(a)); p.v += (e - p.v) * Math.min(1, dt * 7); if (Math.abs(e - p.v) > 0.003) hr = true; p.y.position.set(Math.sin(a) * R, 0, Math.cos(a) * R); p.y.scale.setScalar(0.72 + on * 0.34); p.G.position.y = p.v * 0.34; p.G.rotation.y = Math.sin(a) * 0.5 + Math.sin(p.v * Math.PI) * 1.2; p.ana.color.copy(lac).lerp(mavi, p.v); p.t.material.color.set(KREM).lerp(gok, p.v); });
        return hr;
      },
      surukle(x) { hedef += x * 0.008; aci += x * 0.006; }, birak() { hedef = Math.round(hedef / AD) * AD; },
      dokun(r) { const o = r.intersectObjects(P.map((p) => p.y), true)[0]; if (o) { const i = o.object.userData.i; one(i); degis(L[i].k); } },
    };
  });
  if (!s3) kutu.hidden = true;
  kok.addEventListener("click", (e) => { const b = e.target.closest("[data-ek]"); if (!b) return; one(L.findIndex((x) => x.k === b.dataset.ek)); degis(b.dataset.ek); });
  const ciz = () => { kok.querySelectorAll("[data-ek]").forEach((b) => b.setAttribute("aria-pressed", !!secili(b.dataset.ek))); s3?.uyan(); }; ciz(); return { ciz };
}
