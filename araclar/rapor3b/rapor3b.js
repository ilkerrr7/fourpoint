// Müşteri raporunun üç boyutlu bölümü: mahalle, sağlık ve yol. Bütün raporlar aynı dosyayı kullanır, müşteri verisi burada yoktur.
// Kaynak: araclar/rapor3b/rapor3b.js. Derleme: npx esbuild araclar/rapor3b/rapor3b.js --bundle --minify --format=esm --outfile=public/rapor/rapor3b.js
import { WebGLRenderer, Scene, PerspectiveCamera, HemisphereLight, DirectionalLight, Group, Mesh, MeshStandardMaterial, CapsuleGeometry, SphereGeometry, TorusGeometry, CylinderGeometry, BoxGeometry, RingGeometry, PCFShadowMap, Raycaster, Vector2, Vector3, SRGBColorSpace } from "three";

/** veri: { salon: [[ad, puan, yorum]], biz, saglik: [{ d, ad, bugun, hedef, isimiz, siz }], durum: { d: [ad, renk] }, yol: [yorum], orta, renk } */
export function kur(kok, veri) {
  const R = veri.renk, az = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tuval = kok.querySelector("canvas"), kart = kok.querySelector("[data-kart]"), sekme = [...kok.querySelectorAll("[data-bolum]")], etiket = kok.querySelector("[data-etiket]");
  const cizici = new WebGLRenderer({ canvas: tuval, antialias: true, alpha: true });
  cizici.outputColorSpace = SRGBColorSpace;
  cizici.shadowMap.enabled = true; cizici.shadowMap.type = PCFShadowMap;
  const sahne = new Scene(), kam = new PerspectiveCamera(34, 1, 0.1, 200);
  sahne.add(new HemisphereLight("#ffffff", "#d9d2c4", 2.3));
  const gunes = new DirectionalLight("#ffffff", 2.4); gunes.castShadow = true;
  gunes.shadow.mapSize.set(1024, 1024); Object.assign(gunes.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 50 }); gunes.shadow.radius = 4;
  sahne.add(gunes, gunes.target);
  const mal = (c, e = {}) => new MeshStandardMaterial({ color: c, roughness: 0.55, ...e });
  const bolum = [], ARA = 60;
  const yeniBolum = (i, o) => { const g = new Group(); g.position.x = i * ARA; sahne.add(g); bolum.push({ g, sec: [], ...o }); return bolum[i]; };
  const zemin = (g, r) => { const z = new Mesh(new CylinderGeometry(r, r, 0.5, 96), mal("#ffffff", { roughness: 0.9 })); z.position.y = -0.25; z.receiveShadow = true; g.add(z); };
  /** Üstü kubbe sütun. Boy, zeminin üstünde kalan yüksekliktir; alt yarısı zeminin içindedir. */
  const sutun = (g, x, z, boy, r, renk) => {
    const m = new Mesh(new CapsuleGeometry(r, boy, 10, 28), mal(renk)); m.castShadow = true; m.receiveShadow = true;
    m.position.set(x, boy / 2 - r, z); m.userData = { boy, r, y: boy / 2 - r, tepe: boy }; g.add(m); return m;
  };
  const halka = (g, r) => { const h = new Mesh(new RingGeometry(r, r + 0.13, 48), mal(R.gok)); h.rotation.x = -Math.PI / 2; h.position.y = 0.02; g.add(h); return h; };

  // 1. Mahalle: sütun boyu Google yorum sayısı
  {
    const b = yeniBolum(0, { hedef: [0, 2.1, 0], uzak: 21.5, gen: 8.5, yuk: 0.42, don: 0, doner: true }), enCok = Math.max(...veri.salon.map((s) => s[2]));
    zemin(b.g, 9.4);
    const boy = (n) => 0.35 + (n / enCok) * 6.4, biz = veri.salon.find((s) => s[0] === veri.biz), diger = veri.salon.filter((s) => s !== biz);
    // En yüksekler ortada arkada, kısalar iki yana iner: önde duran müşteriyi kimse kapatmaz.
    const sira = []; diger.forEach((s, i) => (i % 2 ? sira.push(s) : sira.unshift(s)));
    b.sec.push({ m: sutun(b.g, 0, 4.6, boy(biz[2]), 0.72, R.mavi), s: biz });
    sira.forEach((s, i) => { const a = ((i / (sira.length - 1)) * 214 - 107) * (Math.PI / 180), yr = 7.4; b.sec.push({ m: sutun(b.g, Math.sin(a) * yr, -Math.cos(a) * yr, boy(s[2]), 0.52, s[1] === "5,0" ? R.gok : "#B9C6DA"), s }); });
    b.sec.sort((x, y) => y.s[2] - x.s[2]);
    for (let i = 0; i < 5; i++) { const n = new Mesh(new SphereGeometry(0.17, 20, 16), mal(R.gok, { emissive: R.gok, emissiveIntensity: 0.25 })); n.position.set((i - 2) * 0.48, boy(biz[2]) + 0.95 - Math.abs(i - 2) * 0.09, 4.6); n.castShadow = true; b.g.add(n); }
    b.halka = halka(b.g, 0.95); b.ilk = b.sec.findIndex((x) => x.s === biz);
    b.yaz = ({ s }, i) => ({ ust: s === biz ? "Sizin işletmeniz" : `Yorum sayısında ${i + 1}. sırada`, ad: s[0], satir: [["Google yorumu", s[2]], ["Google puanı", s[1]]] });
  }
  // 2. Sağlık: logodaki üç yay üç durum, her yayda üç konu
  {
    const b = yeniBolum(1, { hedef: [0, 4.3, 0], uzak: 19.5, gen: 5, yuk: 0.1, don: 0, sinir: 0.55 });
    zemin(b.g, 6.4);
    const T = new Group(); T.position.y = 4.9; b.g.add(T);
    Object.entries(veri.durum).forEach(([d, [ad, renk]], i) => {
      const orta = [150, 30, 270][i] * (Math.PI / 180), acik = 84 * (Math.PI / 180), r = 3.5;
      const y = new Mesh(new TorusGeometry(r, 0.8, 24, 72, acik), mal(renk)); y.rotation.z = orta - acik / 2; y.castShadow = true; T.add(y);
      for (const u of [-1, 1]) { const k = new Mesh(new SphereGeometry(0.8, 28, 20), y.material), a = orta + (u * acik) / 2; k.position.set(Math.cos(a) * r, Math.sin(a) * r, 0); k.castShadow = true; T.add(k); }
      veri.saglik.filter((s) => s.d === d).forEach((s, j) => {
        const a = orta - (j - 1) * 0.56, m = new Mesh(new SphereGeometry(0.46, 32, 24), mal(R.krem)); m.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.62); m.castShadow = true; m.userData = { tepe: 0, buyur: true }; T.add(m);
        b.sec.push({ m, s, ad });
      });
    });
    b.ilk = 0;
    b.yaz = ({ s, ad }) => ({ ust: ad, ad: s.ad, satir: [["Bugün", s.bugun], ["Hedef", s.hedef], ["Biz ne yaparız", s.isimiz], ["Sizden", s.siz]] });
  }
  // 3. Yol: ay ay yorum hedefi
  {
    const b = yeniBolum(2, { hedef: [0, 2.7, 0], uzak: 21, gen: 7.4, yuk: 0.26, don: -0.42, sinir: 0.6 }), k = 0.058;
    zemin(b.g, 8.4);
    veri.yol.forEach((n, i) => b.sec.push({ m: sutun(b.g, (i - (veri.yol.length - 1) / 2) * 1.95, 0, n * k, 0.66, i === 0 ? "#B9C6DA" : n >= veri.orta ? R.mavi : R.gok), n, i }));
    const c = new Mesh(new BoxGeometry(14.2, 0.07, 2.6), mal(R.lacivert, { transparent: true, opacity: 0.28 })); c.position.y = veri.orta * k; b.g.add(c);
    b.halka = halka(b.g, 0.86); b.ilk = 0;
    b.yaz = ({ n, i }) => ({ ust: i ? `${i}. ayın sonu, hedef` : "Bugün", ad: `${n} Google yorumu`, satir: [["Çevrenin orta değeri", n >= veri.orta ? `${veri.orta}, geçildi` : `${veri.orta}, ${veri.orta - n} yorum kaldı`]] });
  }

  let su = 0, secili = 0, aci = 0, yuk = 0, hAci = 0, hYuk = 0, odak = new Vector3(), uzak = 20, buyume = az ? 1 : 0, gorunur = false, kare = 0, once = 0, dokundu = false;
  const el = (a, t, s) => { const e = document.createElement(a); e.textContent = t; if (s) e.className = s; return e; };
  function sec(i) {
    const b = bolum[su]; secili = (i + b.sec.length) % b.sec.length;
    const o = b.sec[secili], y = b.yaz(o, secili), dl = document.createElement("dl");
    for (const [a, t] of y.satir) dl.append(el("dt", a), el("dd", t));
    kart.replaceChildren(el("small", y.ust), el("h3", y.ad), dl);
    etiket.textContent = b === bolum[2] ? String(o.n) : b === bolum[0] ? o.s[0] : "";
    if (b.halka) b.halka.position.set(o.m.position.x, 0.02, o.m.position.z);
    iste();
  }
  function git(i) {
    su = i; const b = bolum[i]; hAci = b.don; hYuk = b.yuk; buyume = az ? 1 : 0;
    sekme.forEach((s, j) => s.setAttribute("aria-pressed", j === i));
    if (az) { aci = hAci; yuk = hYuk; odak.set(b.hedef[0] + i * ARA, b.hedef[1], b.hedef[2]); }
    sec(b.ilk);
  }
  function boyut() {
    const w = tuval.clientWidth, h = tuval.clientHeight; if (!w || !h) return;
    cizici.setPixelRatio(Math.min(devicePixelRatio, 2)); cizici.setSize(w, h, false); kam.aspect = w / h; kam.updateProjectionMatrix(); iste();
  }
  const v = new Vector3();
  function ciz(t) {
    kare = 0; const dt = Math.min((t - (once || t)) / 1000, 0.05); once = t;
    const b = bolum[su], y = az ? 1 : 1 - Math.exp(-dt * 5);
    if (b.doner && !dokundu && !az) hAci = Math.sin(t / 5200) * 0.32;
    aci += (hAci - aci) * y; yuk += (hYuk - yuk) * y;
    v.set(b.hedef[0] + su * ARA, b.hedef[1], b.hedef[2]);
    // Bölümler arası uzun kaydırma yerine doğrudan geçilir, sütunlar yeniden büyür.
    if (odak.distanceTo(v) > 20) { odak.copy(v); aci = hAci; yuk = hYuk; } else odak.lerp(v, y);
    // Dar ekranda sahnenin eni sığana kadar geri çekilir.
    uzak = Math.max(b.uzak, b.gen / (Math.tan((kam.fov * Math.PI) / 360) * kam.aspect));
    kam.position.set(odak.x + Math.sin(aci) * Math.cos(yuk) * uzak, odak.y + Math.sin(yuk) * uzak, Math.cos(aci) * Math.cos(yuk) * uzak); kam.lookAt(odak);
    gunes.position.set(odak.x + 7, 17, 11); gunes.target.position.set(odak.x, 0, 0);
    buyume = Math.min(1, buyume + dt * 0.9);
    let hareket = buyume < 1 || Math.abs(hAci - aci) + Math.abs(hYuk - yuk) > 0.0008;
    b.sec.forEach((o, i) => {
      const u = o.m.userData, p = Math.max(0, Math.min(1, buyume * 1.9 - (i / b.sec.length) * 0.9)), e = 1 - (1 - p) ** 3;
      if (u.buyur) { const h = (i === secili ? 1.42 : 1) * e, s = o.m.scale.x + (h - o.m.scale.x) * (az ? 1 : Math.min(1, dt * 11)); o.m.scale.setScalar(Math.max(0.001, s)); if (Math.abs(h - s) > 0.004) hareket = true; o.m.material.color.set(i === secili ? "#ffffff" : R.krem); }
      else o.m.position.y = u.y - u.boy * (1 - e);
    });
    cizici.render(sahne, kam);
    const o = b.sec[secili];
    if (etiket.textContent && buyume > 0.95) {
      o.m.getWorldPosition(v); v.y = o.m.userData.tepe + (su === 0 && o.s[0] === veri.biz ? 1.5 : 0.45); v.project(kam);
      const w = tuval.clientWidth, x = Math.max(etiket.offsetWidth / 2 + 6, Math.min(w - etiket.offsetWidth / 2 - 6, ((v.x + 1) / 2) * w));
      etiket.style.transform = `translate(${x}px,${((1 - v.y) / 2) * tuval.clientHeight}px) translate(-50%,-100%)`; etiket.style.opacity = 1;
    } else etiket.style.opacity = 0;
    if (gorunur && (hareket || (b.doner && !dokundu && !az))) iste(); else once = 0;
  }
  function iste() { if (!kare && gorunur) kare = requestAnimationFrame(ciz); }

  // Sürükleme döndürür, dokunma seçer. Dikey kaydırma sayfaya kalır (touch-action: pan-y).
  let bas = null; const isin = new Raycaster(), nokta = new Vector2();
  tuval.addEventListener("pointerdown", (e) => { bas = { x: e.clientX, y: e.clientY, a: hAci, k: hYuk, h: 0 }; });
  tuval.addEventListener("pointermove", (e) => {
    if (!bas) return; const dx = e.clientX - bas.x, dy = e.clientY - bas.y; bas.h = Math.max(bas.h, Math.hypot(dx, dy)); if (bas.h < 6) return;
    if (!dokundu) { dokundu = true; bas.a = aci; } if (!tuval.hasPointerCapture(e.pointerId)) tuval.setPointerCapture(e.pointerId);
    const s = bolum[su].sinir; hAci = bas.a - dx * 0.008; if (s) hAci = Math.max(bolum[su].don - s, Math.min(bolum[su].don + s, hAci));
    if (e.pointerType === "mouse") hYuk = Math.max(0.06, Math.min(1.1, bas.k + dy * 0.005)); iste();
  });
  tuval.addEventListener("pointerup", (e) => {
    if (bas && bas.h < 6) {
      const k = tuval.getBoundingClientRect(); nokta.set(((e.clientX - k.left) / k.width) * 2 - 1, 1 - ((e.clientY - k.top) / k.height) * 2); isin.setFromCamera(nokta, kam);
      const b = bolum[su], c = isin.intersectObjects(b.sec.map((o) => o.m))[0]; if (c) { dokundu = true; sec(b.sec.findIndex((o) => o.m === c.object)); }
    }
    bas = null;
  });
  tuval.addEventListener("pointercancel", () => { bas = null; });
  sekme.forEach((s, i) => s.addEventListener("click", () => git(i)));
  kok.querySelector("[data-geri]").addEventListener("click", () => { dokundu = true; sec(secili - 1); });
  kok.querySelector("[data-ileri]").addEventListener("click", () => { dokundu = true; sec(secili + 1); });
  new ResizeObserver(boyut).observe(tuval);
  new IntersectionObserver(([x]) => { gorunur = x.isIntersecting; once = 0; iste(); }, { threshold: 0.05 }).observe(tuval);
  git(0); boyut();
}
