// Markanın sağlık durumu: başlıklar Müdahale, Takipte, İyi diye ayrılır. Plan: saglik: { giris, not, L: [{ k, d: "m"|"t"|"i", ad, v, b, o, ne, g: { b, u, s, t?, h?, ha? }, biz, siz, gun? }] }
// canli: "toplam" ya da P.sonuc hizmet adı, hedef: TL. Böyle bir başlığın sayısı ve durumu her hafta yeni sonuçtan kendiliğinden hesaplanır.
const ka = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
const AD = { m: "Müdahale", t: "Takipte", i: "İyi" }, SEKIL = { m: '<path d="M8 1.2 15 14.4H1z"/>', t: '<rect x="2" y="2" width="12" height="12" rx="2"/>', i: '<circle cx="8" cy="8" r="6.6"/>' }, ik = (d) => `<svg class="sgi i-${d}" viewBox="0 0 16 16" aria-hidden="true">${SEKIL[d]}</svg>`;
export function saglikKur({ P, aralik, grafik }) {
  const say = (n) => Math.round(n).toLocaleString("tr-TR"), dar = matchMedia("(max-width:860px)");
  const L = P.saglik.L.map((x) => {
    if (!x.canli) return x;
    const W = P.sonuc.map((s) => [aralik(s.t, s.bit), x.canli === "toplam" ? (s.yazan ? Math.round(s.harcama / s.yazan) : null) : (s.hizmet.find(([a]) => a === x.canli)?.[1] ?? null), s]).filter(([, n]) => n != null), son = W.at(-1); if (!son) return x;
    const n = son[1]; return { ...x, v: say(n), b: "TL / sohbet", o: `${say(x.hedef)} TL altı`, d: n <= x.hedef ? "i" : n <= x.hedef * 1.25 ? "t" : "m", gun: son[0], g: W.length < 4 ? x.g : { b: "Bir sohbet hafta hafta kaça mal oldu", u: "TL", t: "bar", h: x.hedef, ha: "Hedef", s: W.slice(-6).map(([a, m], i, A) => [a, m, i === A.length - 1]) } };
  }).sort((a, b) => "mti".indexOf(a.d) - "mti".indexOf(b.d));
  const say2 = (d) => L.filter((x) => x.d === d).length, kutu = $("#sgl"); let acik = -1, suz = "";
  kutu.innerHTML = `<div class="sgs" role="group" aria-label="Duruma göre süzün">${Object.keys(AD).filter(say2).map((d) => `<button type="button" data-sgs="${d}" style="flex:${say2(d)}" aria-pressed="false"><i class="z-${d}"></i><span>${ik(d)}<b>${say2(d)}</b> ${AD[d]}</span></button>`).join("")}</div>
  <div class="sgk"><ul>${L.map((x, i) => `<li><button type="button" data-sg="${i}" aria-expanded="false">${ik(x.d)}<span><b>${ka(x.ad)}</b><small>${AD[x.d]}</small></span><span class="sgv"><b>${ka(x.v)}</b><small>${ka(x.b)}</small></span></button></li>`).join("")}</ul><div class="sgp"></div></div><p class="not" style="margin-top:28px"><b>İyi:</b> hedefi tutmuş ya da güçlü. <b>Takipte:</b> çalışıyor ama hedefin gerisinde. <b>Müdahale:</b> eksik ya da kötüye gidiyor. ${ka(P.saglik.not)}</p>`;
  const pn = $(".sgp"), li = $$(".sgk>ul>li"), yer = () => (dar.matches && acik >= 0 ? li[acik] : $(".sgk")).append(pn), cizGrafik = () => { if (acik >= 0 && pn.clientWidth) grafik($(".sgg", pn), { t: "bar", ...L[acik].g }); };
  function ac(i) {
    acik = i; li.forEach((x, n) => x.firstChild.setAttribute("aria-expanded", n === i)); pn.hidden = i < 0; if (i < 0) return; yer(); const x = L[i];
    pn.innerHTML = `<h3>${ik(x.d)}${ka(x.ad)}</h3><div class="sgb"><p>Şu an<b>${ka(x.v)}</b>${ka(x.b)}</p><p>Hedef<b>${ka(x.o)}</b></p></div><p>${ka(x.ne)}</p>${x.gun ? `<p class="not" style="margin-top:8px">Ölçüm: ${ka(x.gun)}</p>` : ""}<h4>${ka(x.g.b)}</h4><div class="sgg"></div><dl><div><dt>Four Point</dt><dd>${ka(x.biz)}</dd></div><div><dt>Siz</dt><dd>${ka(x.siz)}</dd></div></dl>`; cizGrafik();
  }
  kutu.addEventListener("click", (e) => {
    const b = e.target.closest("[data-sg]"), s = e.target.closest("[data-sgs]");
    if (b) { const i = +b.dataset.sg, y = b.getBoundingClientRect().top; ac(dar.matches && i === acik ? -1 : i); scrollBy({ top: b.getBoundingClientRect().top - y, behavior: "instant" }); }
    if (s) { suz = suz === s.dataset.sgs ? "" : s.dataset.sgs; $$("[data-sgs]").forEach((x) => x.setAttribute("aria-pressed", x.dataset.sgs === suz)); $(".sgs").classList.toggle("sec", !!suz); li.forEach((x, n) => (x.hidden = !!suz && L[n].d !== suz)); if (acik < 0 ? !dar.matches : li[acik].hidden) ac(dar.matches ? -1 : li.findIndex((x) => !x.hidden)); }
  });
  dar.addEventListener("change", () => (acik < 0 && !dar.matches ? ac(0) : (yer(), cizGrafik())));
  ac(dar.matches ? -1 : 0); return { ciz: cizGrafik };
}
