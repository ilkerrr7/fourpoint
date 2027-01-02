// Ayın içerik takvimi: videolar, kaydırmalı paylaşımlar ve hikâyeler hafta hafta. Dokununca pencerede oynar, sayfa sayfa çevrilir, metni okunur.
// İçerik satırı (plan.mjs icerik): { id, t, saat, ad, ne, tur?: "video", video?, kapak?, gorsel?: [], hikaye?, metin?, yayin?: true (çıktı), hazir?: true (onaylı, sırada), taslak?: true (yeniden düzenleniyor), soru?: true (onaylı, `iste` sorusuna cevap gelince yayınlanır) }
const ka = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
const OK = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;

/** Video, kaydırmalı paylaşım ya da yer tutucu. Haftanın içerikleri ve takvim penceresi aynı parçayı kullanır. */
export function medyaHtml(c) {
  if (c.video) return `<video controls playsinline preload="none"${c.kapak ? ` poster="${ka(c.kapak)}"` : ""} src="${ka(c.video)}" aria-label="${ka(c.ad)}"></video>`;
  if (!c.gorsel?.length) return `<div class="vb"${c.kapak ? ` style="background-image:url(${ka(c.kapak)})"` : ""}><span>${c.tur === "video" ? "Video hazırlanıyor" : "Hazırlanıyor"}</span></div>`;
  const n = c.gorsel.length; return `<div class="kay"><ul tabindex="0" aria-label="${ka(c.ad)}, ${n} sayfa">${c.gorsel.map((g, i) => `<li><img src="${ka(g)}" width="900" height="1125" alt="${ka(c.ad)}, ${i + 1}. sayfa"${i ? ' loading="lazy"' : ""}></li>`).join("")}</ul>${n > 1 ? `<button type="button" data-kay="-1" aria-label="Önceki sayfa" hidden>${OK("M15 5l-7 7 7 7")}</button><button type="button" data-kay="1" aria-label="Sonraki sayfa">${OK("M9 5l7 7-7 7")}</button>` : ""}</div>${n > 1 ? `<span class="durak" role="img" aria-label="Sayfa 1, toplam ${n}">${c.gorsel.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</span>` : ""}`;
}
export function kaydirKur(kok, az) {
  $$(".kay", kok).forEach((k) => {
    const u = $("ul", k), d = k.nextElementSibling, n = u.children.length, yer = () => Math.round(u.scrollLeft / u.clientWidth);
    u.onscroll = () => { const i = yer(); $$("i", d ?? u).forEach((x, j) => x.classList.toggle("on", j === i)); d?.setAttribute("aria-label", `Sayfa ${i + 1}, toplam ${n}`); $$("button", k).forEach((b) => (b.hidden = +b.dataset.kay < 0 ? i < 1 : i > n - 2)); };
    k.onclick = (e) => { const b = e.target.closest("[data-kay]"); if (b) u.scrollTo({ left: (yer() + +b.dataset.kay) * u.clientWidth, behavior: az.matches ? "instant" : "smooth" }); };
  });
}

export function takvimKur({ P, D, H, bugun, buHafta, icerik, odak, haftaAd, ekle, pzt, yaz, oyHtml, oyYollandi, az, cevap }) {
  const kutu = $("#tkv"), pen = document.createElement("dialog"); pen.className = "pen"; document.body.append(pen);
  const oy = (c) => (c.id && (D.oy[c.id]?.o || oyYollandi(c.id))) || "";
  const hal = (c) => c.yayin ? ["y", "Yayınlandı"] : oy(c).startsWith("Değişsin") ? ["d", "Değişiklik istediniz"] : c.taslak ? ["d", "Yeniden düzenliyoruz"] : c.hazir ? ["h", "Sırada"] : !c.video && !c.gorsel?.length ? ["b", "Hazırlanıyor"] : oy(c) ? ["h", "Onayladınız"] : c.soru ? ["o", "Cevabınızı bekliyor"] : ["o", "Onayınızı bekliyor"];
  const tur = (c) => c.tur === "video" ? "Video" : c.tur === "story" ? "Hikâye" : c.gorsel?.length > 1 ? `Kaydırmalı, ${c.gorsel.length} sayfa` : c.gorsel?.length ? "Tek kare" : "Paylaşım";
  const SUZ = [["Hepsi", () => true], ["Videolar", (c) => c.tur === "video"], ["Kaydırmalı", (c) => c.gorsel?.length > 1], ["Hikâyeler", (c) => c.hikaye]];
  const DUR = [["", "Hepsi"], ["y", "Yayınlanan"], ["h", "Sırada"], ["o", "Onayınızı bekleyen"], ["d", "Düzenlenen"], ["b", "Hazırlanan"]];
  // Bugünden sonraki haftalarda plandaki boşluklar yer tutucuyla dolar, geçmiş haftada yalnız gerçek içerik görünür.
  const hafta = (t) => (H.includes(t) && t >= buHafta ? icerik(t) : P.icerik.filter((c) => c.t >= t && c.t <= ekle(t, 6))).toSorted((a, b) => (a.t + (a.saat ?? "") < b.t + (b.saat ?? "") ? -1 : 1));
  const aylar = [...new Set([...P.icerik.map((c) => c.t), ...H].map((t) => t.slice(0, 7)))].sort(); let ay = aylar.includes(bugun.slice(0, 7)) ? bugun.slice(0, 7) : aylar[0], suz = 0, dur = "", L = [];
  const haftalar = () => { const X = []; for (let t = pzt(`${ay}-01`); t.slice(0, 7) <= ay; t = ekle(t, 7)) X.push(t); return X; };
  function ciz() {
    L = []; const W = haftalar().map((t) => [t, hafta(t)]).filter(([, x]) => x.length), hepsi = W.flatMap(([, x]) => x);
    kutu.innerHTML = `${aylar.length > 1 ? `<div class="hs" role="group" aria-label="Ay seçin">${aylar.map((a) => `<button type="button" data-ayi="${a}" aria-pressed="${a === ay}">${yaz(`${a}-01`, { month: "long", year: "numeric" })}</button>`).join("")}</div>` : ""}<div class="hs szg" role="group" aria-label="Duruma göre">${DUR.map(([k, a]) => [k, a, hepsi.filter((c) => !k || hal(c)[0] === k).length]).filter(([k, , n]) => n || !k || k === dur).map(([k, a, n]) => `<button type="button" data-dur="${k}" aria-pressed="${k === dur}">${k ? `<i class="n-${k}"></i>` : ""}${a} <small>${n}</small></button>`).join("")}</div><div class="hs szg" role="group" aria-label="İçerik türü">${SUZ.map(([a, f], i) => [i ? a : "Her tür", hepsi.filter((c) => f(c) && (!dur || hal(c)[0] === dur)).length, i]).filter(([, n, i]) => n || !i || i === suz).map(([a, n, i]) => `<button type="button" data-tsz="${i}" aria-pressed="${i === suz}">${a} <small>${n}</small></button>`).join("")}</div>
    ${W.map(([t, x]) => { const y = x.filter((c) => SUZ[suz][1](c) && (!dur || hal(c)[0] === dur)); if (!y.length) return ""; const o = P.odak[t] ?? (t >= buHafta ? odak(t) : null); return `<div class="tkh"><div><p class="not">${haftaAd(t)}${t === buHafta ? ", bu hafta" : ""}</p>${o ? `<h3>${ka(o[0])}</h3>` : ""}</div><ul>${y.map((c) => { const g = c.gorsel?.[0] ?? c.kapak, [k, a] = hal(c); return `<li><button type="button" data-ic="${L.push(c) - 1}"><span class="tkg${k === "b" ? " bosg" : ""}">${g ? `<img src="${ka(g)}" alt="" loading="lazy">` : ""}${c.video ? `<i class="oyn">${OK("M9 6l9 6-9 6z")}</i>` : ""}</span><span class="tkt">${yaz(c.t, { day: "numeric", month: "long", weekday: "short" })}</span><b>${ka(c.ad)}</b><small>${tur(c)}</small><em class="h-${k}">${a}</em></button></li>`; }).join("")}</ul></div>`; }).join("")}`;
  }
  function ac(c) {
    const [k, a] = hal(c), son = c.id && oyYollandi(c.id);
    pen.setAttribute("aria-label", c.ad);
    pen.innerHTML = `<button type="button" class="kpt" aria-label="Kapat">${OK("M6 6l12 12M18 6L6 18")}</button><div class="ic${c.tur === "video" ? " vd" : ""}"><div>${medyaHtml(c)}</div><div><p class="not">${yaz(c.t, { day: "numeric", month: "long", weekday: "long" })}${c.saat ? `, ${c.saat}` : ""}. ${tur(c)}</p><h3>${ka(c.ad)}</h3><em class="h-${k}">${a}</em><p>${ka(c.ne)}</p>${c.iste ? `<p class="iste"><b>Sizden isteğimiz:</b> ${ka(c.iste)}</p>${cevap && c.id ? cevap.html(`i-${c.id}`, c.ad) : ""}` : ""}${c.id && !c.yayin ? oyHtml(c.id) : ""}${son ? `<p class="not" style="margin-top:12px">Son cevabınız: ${ka(son)}</p>` : ""}${c.metin ? `<details><summary>${c.metinAd ?? "Paylaşımın yazısı"}</summary><p class="mtn">${ka(c.metin)}</p></details>` : ""}${c.hikaye ? `<h4>Hikâyesi</h4><img class="hky" src="${ka(c.hikaye)}" alt="${ka(c.ad)}, hikâye görseli" loading="lazy">` : ""}</div></div>`;
    pen.showModal(); pen.scrollTop = 0; kaydirKur(pen, az);
  }
  kutu.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return; if (b.dataset.ic) return ac(L[+b.dataset.ic]);
    const s = b.dataset.dur != null ? `[data-dur="${(dur = b.dataset.dur)}"]` : b.dataset.ayi ? `[data-ayi="${(ay = b.dataset.ayi)}"]` : `[data-tsz="${(suz = +b.dataset.tsz)}"]`, x = b.parentNode.scrollLeft; ciz(); const y = $(s, kutu); if (y) { y.parentNode.scrollLeft = x; y.focus({ preventScroll: true }); }
  });
  pen.addEventListener("click", (e) => { if (e.target === pen || e.target.closest(".kpt")) pen.close(); });
  pen.addEventListener("close", () => { const i = L.findIndex((c) => c.ad === pen.getAttribute("aria-label")); pen.innerHTML = ""; ciz(); $(`[data-ic="${i}"]`, kutu)?.focus({ preventScroll: true }); document.dispatchEvent(new Event("takvimkapandi")); });
  ciz(); return { ciz, ac: (id) => { const c = P.icerik.find((x) => x.id === id); if (c) ac(c); } };
}
