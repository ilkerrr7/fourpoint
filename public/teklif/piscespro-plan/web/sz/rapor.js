// Rapor sekmesi: bugüne kadar yapılan işler (P.yapilan) ve yazılı raporlar (P.rapor + CRM'den yazılanlar). Pakete dahil işlerin tam listesi de burada çizilir.
// yapilan: { b, not, sayi: [[sayı, ad]], serit: [[resim, ad, içerik id]], L: [{ ad, is: [iş] }] }   dahil: [[konu, [iş], amaç?]]
// rapor: { t, baslik, sayi: [[ad, değer]], metin: [[başlık, yazı, { g?: Grafik3B verisi, tablo?: { bas: [], sat: [[]] }, L?: [madde] }]] }
const ka = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), li = (L) => `<ul>${L.map((x) => `<li>${ka(x)}</li>`).join("")}</ul>`;
const konu = (L) => `<div class="dhl">${L.map(([ad, is, amac]) => `<article><h4>${ka(ad)}</h4>${amac ? `<p class="amc">${ka(amac)}</p>` : ""}${li(is)}</article>`).join("")}</div>`;
/** Sözleşme bölümündeki "Pakette neler var?" listesi. */
export const dahilHtml = (L) => konu(L);
/** "Ne yaptık?" bölümünün içi. */
export const yapilanHtml = (Y) => `<ul class="yps">${Y.sayi.map(([n, a]) => `<li><b>${ka(n)}</b><span>${ka(a)}</span></li>`).join("")}</ul>
  ${Y.serit?.length ? `<div class="ypr" tabindex="0" role="group" aria-label="Hazırlanan videolar ve paylaşımlar">${Y.serit.map(([r, a, id]) => `<button type="button" data-ac="${ka(id)}"><img src="${ka(r)}" alt="" loading="lazy"><span>${ka(a)}</span></button>`).join("")}</div>` : ""}${konu(Y.L.map((x) => [x.ad, x.is]))}${Y.not ? `<p class="not" style="margin-top:22px">${ka(Y.not)}</p>` : ""}`;
const tablo = ({ bas, sat, yazi }) => `<div class="tbl${yazi ? " yz" : ""}" tabindex="0" role="group" aria-label="${ka(bas[0])} tablosu"><table><thead><tr>${bas.map((x) => `<th scope="col">${ka(x)}</th>`).join("")}</tr></thead><tbody>${sat.map((r) => `<tr>${r.map((x, i) => (i ? `<td data-ad="${ka(bas[i])}">${ka(x)}</td>` : `<th scope="row">${ka(x)}</th>`)).join("")}</tr>`).join("")}</tbody></table></div>`;
let onceki = "";
/** Yazılı raporlar, en yenisi açık. Grafik, raporu açılınca çizilir (genişliğini ölçer). */
export function raporCiz(kutu, R, grafik) {
  const iz = JSON.stringify(R.map((x) => x.baslik)); if (!kutu.offsetParent && onceki === iz) return;
  if (onceki !== iz || !kutu.firstChild) {
    onceki = iz;
    kutu.innerHTML = R.length ? R.map((x, i) => `<details class="rpr" data-r="${i}"${i ? "" : " open"}><summary>${ka(x.baslik)}</summary>${x.sayi?.length ? `<ul class="yps">${x.sayi.map(([a, d]) => `<li><b>${ka(d)}</b><span>${ka(a)}</span></li>`).join("")}</ul>` : ""}<div class="rpm">${(x.metin ?? []).map(([a, m, e], j) => `<section${e?.g || e?.tablo ? ' class="gen"' : ""}><h4>${ka(a)}</h4>${m ? `<p>${ka(m)}</p>` : ""}${e?.L ? li(e.L) : ""}${e?.g ? `<div class="rpg" data-g="${i}-${j}"></div>` : ""}${e?.tablo ? tablo(e.tablo) : ""}</section>`).join("")}</div></details>`).join("") : `<p>İlk ay sonu raporunuz burada duracak.</p>`;
    kutu.querySelectorAll(".rpr").forEach((d) => d.addEventListener("toggle", () => ciz(d)));
  }
  const ciz = (d) => { if (d.open) d.querySelectorAll(".rpg").forEach((g) => { if (g.clientWidth && !g.firstChild) { const [i, j] = g.dataset.g.split("-"); grafik(g, R[i].metin[j][2].g); } }); };
  kutu.querySelectorAll(".rpr").forEach(ciz);
}
