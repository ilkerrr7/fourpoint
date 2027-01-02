// Aylık plan: temel hizmetler ilk ayda başlar, uzun sözleşmede her ay üstüne yenisi eklenir. Sözleşme bölümüyle birlikte açılır, aynı veriyi kullanır.
const ka = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
import { sunulan } from "./sozlesme.js";
export function aylikKur({ P, H, haftaAd, icerik, sahne, parlak, isik, T, az, bolum }) {
  const S = sunulan(P), N = S.aylar.length, $ = (s) => document.querySelector(s); let ay = 0;
  /** O aya kadar eklenenler: [hizmet, hangi ayda başladı] */
  const hizmet = (i) => [...S.temel.map((x) => [x, 0]), ...S.aylar.slice(0, i + 1).flatMap((a, n) => (a.ek ?? []).map((x) => [x, n]))];
  const yer = document.createElement("template");
  yer.innerHTML = bolum("aylik", "beyaz", "Aylık plan", N > 1 ? "İlk aydan itibaren paketin tamamını alırsınız. Devam ettikçe yeni hizmetler eklenir, eklenenler sonraki aylarda da sürer." : "İlk aydan itibaren paketin tamamını alırsınız. Ne yapacağımız burada, sözleşmesi hemen altında.", "logo", `<div class="ayl"><div><div class="ayk" id="ayk"></div><div class="ayd" role="group"${N > 1 ? "" : " hidden"} aria-label="Ay seçin">${S.aylar.map((_, i) => `<button type="button" data-aylik="${i}"><b>${i + 1}. ay</b><small>${hizmet(i).length} hizmet</small></button>`).join("")}</div></div><div><div id="ayp" aria-live="polite"></div><div class="gec"><a class="btn" href="#dahil">Pakette neler var?</a><a class="btn beyz" href="#sozlesme">Sözleşmeye geçin</a></div></div></div>
  <h3 class="szb">Önümüzdeki dört hafta</h3><ol class="ayh">${S.reklam === false ? H.map((t) => `<li><b>${haftaAd(t)}</b><dl>${icerik(t).map((c) => `<dt>${ka(c.gun)}</dt><dd>${ka(c.ad)}</dd>`).join("") || "<dt>Hazırlık haftası</dt><dd>Bu hafta yayın yok</dd>"}</dl></li>`).join("") : H.map((t) => { const L = icerik(t), v = L.find((c) => c.tur === "video"), p = L.find((c) => c.tur !== "video" && c.gorsel?.length) ?? L.find((c) => c.tur !== "video"); return `<li><b>${haftaAd(t)}</b><dl><dt>Düzenli paylaşım</dt><dd>${ka(p.ad)}</dd><dt>Video</dt><dd>${ka(v.ad)}</dd></dl></li>`; }).join("")}</ol>${S.reklam === false ? "" : `<p class="not">Bütçeyi bu plana yazmıyoruz, her hafta ayrıca onayınıza sunuyoruz.</p>`}`);
  $("#satis").before(yer.content); if (!T) $("#ayk").hidden = true;

  // Her hizmet bir parça. Sütunlar aylar; o ay eklenenler mavi, önceki aylardan sürenler lacivert.
  const sut = sahne($("#ayk"), (s) => {
    isik(s, -5, 10, 9, 9, 1.5); const X = 2.5, Y = 0.5, parca = [], G = new T.Group(); s.add(G);
    S.aylar.forEach((_, i) => hizmet(i).forEach(([, n], j) => {
      const yeni = n === i && i > 0, m = parlak(yeni ? (i === 1 ? 0x1fa8e8 : 0x1f63e6) : 0x12203a), g = new T.Mesh(new T.CapsuleGeometry(0.2, 1.3, 10, 28), m);
      g.rotation.z = Math.PI / 2; g.castShadow = g.receiveShadow = true; g.userData.i = i; g.position.set((i - (N - 1) / 2) * X, 0.2 + j * Y, 0); G.add(g); parca.push({ g, i, j, renk: new T.Color(yeni ? (i === 1 ? 0x1fa8e8 : 0x1f63e6) : 0x12203a), y: 0.2 + j * Y, v: az.matches ? 1 : 0 });
    }));
    const zemin = new T.Mesh(new T.PlaneGeometry(50, 50), new T.ShadowMaterial({ color: 0x0b1424, opacity: 0.14 })); zemin.rotation.x = -Math.PI / 2; zemin.receiveShadow = true; s.add(zemin);
    const solgun = new T.Color(0xc5d3e2), yk = hizmet(N - 1).length * Y; let t0 = null, don = 0;
    return {
      boy(w, h, c) { const z = Math.max(yk * 1.4, (N * X) / (w / h)) / 2 / Math.tan(Math.PI / 12); c.aspect = w / h; c.position.set(0, yk * 0.5 + z * 0.16, z); c.lookAt(0, yk * 0.46, 0); },
      kare(t, dt) {
        t0 ??= t; let hr = false; for (const p of parca) { const h = t - t0 > p.i * 0.25 + p.j * 0.05 ? 1 : p.v; p.v += (h - p.v) * Math.min(1, dt * 7); if (p.v < 0.998) hr = true; p.g.position.y = p.y + (1 - p.v) * 5; p.g.scale.setScalar(Math.max(0.001, p.v)); const k = p.i === ay ? 1 : 0; p.k = (p.k ?? k) + (k - (p.k ?? k)) * Math.min(1, dt * 7); if (Math.abs(k - p.k) > 0.003) hr = true; p.g.material.color.copy(solgun).lerp(p.renk, p.k); p.g.position.z = p.k * 0.5; }
        G.rotation.y += (don - G.rotation.y) * Math.min(1, dt * 5); return hr || Math.abs(don - G.rotation.y) > 0.002;
      },
      surukle(x) { don = Math.max(-0.6, Math.min(0.6, don + x * 0.006)); }, birak() { don = 0; }, dokun(r) { const o = r.intersectObjects(parca.map((p) => p.g))[0]; if (o) sec(o.object.userData.i); },
    };
  });
  function sec(i) {
    ay = i; const L = hizmet(i), yeni = L.filter(([, n]) => n === i && i > 0), eski = L.filter(([, n]) => n < i || i === 0), li = (A) => `<ul>${A.map(([x]) => `<li>${ka(x)}</li>`).join("")}</ul>`;
    document.querySelectorAll("[data-aylik]").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.aylik === i));
    $("#ayp").innerHTML = `<p class="not">${i + 1}. ay${i ? `${S.devam ? ", devam sözleşmesinde" : `, ${S.sure.some(([a]) => a === i + 1) ? `${i + 1}${i + 1 < N ? " ve daha uzun" : ""}` : S.sure.find(([a]) => a > i)?.[0]} aylık sözleşmede`}` : ""}</p><h3>${ka(S.aylar[i].ad)}</h3>${yeni.length ? `<div class="iste"><b>Bu ay eklenen</b>${li(yeni)}</div>` : ""}<h4>${i ? "Devam eden" : "Pakete dahil"}</h4>${li(eski)}`; sut?.uyan();
  }
  $("#aylik").addEventListener("click", (e) => { const b = e.target.closest("[data-aylik]"); if (b) sec(+b.dataset.aylik); }); sec(0);
}
