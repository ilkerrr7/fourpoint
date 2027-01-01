// 3B sahne yardımcıları: yalnız görünürken çizer, sürükleme ve dokunma olaylarını sahneye verir. three.min.js yüklendikten sonra içe aktarılır.
const T = window.THREE, az = matchMedia("(prefers-reduced-motion:reduce)");
export function sahne(kutu, kur, Kam) {
  if (!T) return null; let r; try { r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch { return null; }
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.domElement.setAttribute("aria-hidden", "true"); kutu.prepend(r.domElement);
  const s = new T.Scene(), oda = new T.Scene(), kam = Kam ?? new T.PerspectiveCamera(30, 1, 0.1, 80);
  for (const [w, y, a, b, c, g] of [[9, 5, 0, 7, 3, 4.2], [5, 9, -8, 1, 4, 2], [5, 9, 8, 1, 4, 1.4], [14, 14, 0, 0, -9, 0.8]]) { const m = new T.Mesh(new T.PlaneGeometry(w, y), new T.MeshBasicMaterial({ color: new T.Color(g, g, g), side: 2 })); m.position.set(a, b, c); m.lookAt(0, 0, 0); oda.add(m); }
  const pm = new T.PMREMGenerator(r); s.environment = pm.fromScene(oda, 0.03).texture; pm.dispose();
  const o = kur(s, kam); let gor = false, don = 0, once = 0;
  const kare = (ms) => { don = 0; if (!gor) return; const dt = Math.min(0.05, (ms - once) / 1000 || 0.016); once = ms; const devam = o.kare(ms / 1000, az.matches ? 9 : dt); r.render(s, kam); if (devam && !document.hidden) uyan(); };
  const uyan = () => { if (!don) don = requestAnimationFrame(kare); }; o.uyan = uyan;
  new IntersectionObserver((l) => { gor = l.at(-1).isIntersecting; if (gor) uyan(); }).observe(kutu);
  new ResizeObserver(() => { const w = kutu.clientWidth, y = kutu.clientHeight; if (!w || !y) return; r.setSize(w, y, false); o.boy(w, y, kam); kam.updateProjectionMatrix(); uyan(); }).observe(kutu);
  document.addEventListener("visibilitychange", uyan);
  const isin = new T.Raycaster(), N = new T.Vector2(); let b = null, son, yol;
  const isinla = (e) => { const k = kutu.getBoundingClientRect(); isin.setFromCamera(N.set(((e.clientX - k.left) / k.width) * 2 - 1, 1 - ((e.clientY - k.top) / k.height) * 2), kam); return isin; };
  kutu.addEventListener("pointerdown", (e) => { if (e.target.closest("button")) return; b = true; son = [e.clientX, e.clientY]; yol = 0; o.bas?.(isinla(e), e); });
  addEventListener("pointermove", (e) => { if (!b) return; const x = e.clientX - son[0], y = e.clientY - son[1]; yol += Math.abs(x) + Math.abs(y); son = [e.clientX, e.clientY]; if (yol > 5) o.surukle?.(x, y, e); uyan(); });
  const birak = (e) => { if (!b) return; b = null; if (yol <= 5 && e.type === "pointerup") o.dokun?.(isinla(e)); else o.birak?.(); uyan(); }; addEventListener("pointerup", birak); addEventListener("pointercancel", birak);
  return o;
}
export const parlak = (c, x = {}) => new T.MeshPhysicalMaterial({ color: c, roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.2, envMapIntensity: 0.55, ...x });
export const isik = (s, x, y, z, q, g) => { s.add(new T.AmbientLight(0xffffff, 0.6)); const L = new T.DirectionalLight(0xffffff, g); L.position.set(x, y, z); L.castShadow = true; L.shadow.mapSize.set(2048, 2048); L.shadow.radius = 6; L.shadow.normalBias = 0.03; Object.assign(L.shadow.camera, { left: -q, right: q, top: q, bottom: -q, near: 0.5, far: 50 }); s.add(L); };
