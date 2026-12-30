// Sağlık raporu: plan hazırlanırken çıkan bulgular.
import { ka, say } from "../ortak.js";
import { cubuklar } from "./cizim.js";
const D = [["m", "Müdahale gerekiyor", "kotu"], ["t", "Takipte", "orta"], ["i", "İyi gidiyor", "iyi"]];
const modul = {
  k: "saglik", ad: "Sağlık raporu",
  ciz(m) {
    if (!m.saglik.length) return `<div class="bosluk"><p>${ka(m.ad)} için sağlık raporu hazırlanmadı.</p></div>`;
    return `<p class="sol">Ocak planı hazırlanırken Aralık sonunda çıkarıldı. Metinler müşteriye yazıldığı hâliyle, “siz” müşteri demek.</p>${D.map(([d, ad, sinif]) => { const L = m.saglik.filter((x) => x.d === d); return L.length ? `<h3 class="sag ${sinif}">${ad} <span class="sol">${L.length}</span></h3><div class="sagl">${L.map((x) => `<details><summary><b>${ka(x.ad)}</b><span>${ka(x.v)} ${ka(x.b)}</span></summary><p>${ka(x.ne)}</p>${x.s ? `<h4>${ka(x.sb)}</h4>${cubuklar(x.s.map(([a, n]) => ({ ad: a, n, yaz: n == null ? undefined : say(n) })))}` : ""}<dl>${x.o ? `<dt>Hedef</dt><dd>${ka(x.o)}</dd>` : ""}${x.biz ? `<dt>Bizim işimiz</dt><dd>${ka(x.biz)}</dd>` : ""}${x.siz ? `<dt>Müşterinin işi</dt><dd>${ka(x.siz)}</dd>` : ""}</dl></details>`).join("")}</div>` : ""; }).join("")}`;
  },
};
export default modul;
