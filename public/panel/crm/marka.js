// Plan sayfaları ve marka kimliği.
import { ka, goreli, an } from "../ortak.js";
import { surumlu } from "/hafta/baglanti.js";

const DURUM = [["cikti", "çıktı"], ["planli", "planlandı"], ["onayli", "onaylı"], ["onay", "onay bekliyor"], ["kaydi", "kaydı"]];
const acikRenk = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return r * 0.299 + g * 0.587 + b * 0.114 > 150; };

const modul = {
  k: "plan", ad: "Plan ve marka",
  ciz(m) {
    const P = m.v?.plan ?? [], s = P.filter((p) => +an(p.t) > Date.now() && p.son !== "cikti");
    return `<div class="ikilik"><section><h3>Sayfalar</h3><ul class="duz2">${m.link.map(([ad, u]) => `<li><a href="${ka(u)}" target="_blank" rel="noopener">${ka(ad)}</a>${u.includes("/hafta?k=") ? `<a class="sade" href="#musteri/${m.kisa}/yanit">Müşteri linki</a>` : `<button type="button" class="sade" data-is="kopya" data-metin="${ka(u.startsWith("https://fourpointmedya.com/") ? surumlu(u) : u)}">Bağlantıyı kopyala</button>`}</li>`).join("") || `<li class="bos">Hazırlanmış sayfa yok.</li>`}</ul>
    <h3>Ocak planı</h3>${P.length ? `<p>${DURUM.map(([k, ad]) => [P.filter((p) => p.son === k).length, ad, k]).filter(([n]) => n).map(([n, ad, k]) => `<span class="ic ${k}">${n} ${ad}</span>`).join(" ")}</p><ul class="duz2">${s.slice(0, 10).map((p) => `<li><span>${ka(p.ad)}<small>${p.tur}</small></span><span class="sol">${goreli(p.t)}</span></li>`).join("")}</ul>${s.length > 10 ? `<p class="sol">ve ${s.length - 10} paylaşım daha, tamamı genel bakıştaki takvimde.</p>` : ""}` : `<p class="bos">Takvimde planı yok.</p>`}</section>
    <section><h3>Marka kimliği</h3>${m.logo ? `<div class="logok ${m.zemin ?? ""}"><img src="${ka(m.logo)}" alt="${ka(m.ad)} logosu"></div>` : ""}${m.marka ? `<div class="renkler">${m.marka.renk.map(([ad, h]) => `<div><button type="button" style="background:${ka(h)};color:${acikRenk(h) ? "#0A0A0A" : "#fff"}" data-is="kopya" data-metin="${ka(h)}" aria-label="${ka(ad)} rengini kopyala"><span>${ka(h)}</span></button><small>${ka(ad)}</small></div>`).join("")}</div><p class="sol">Renge dokunursan kodu kopyalanır.</p><p>Yazı tipi: ${m.marka.font.map(ka).join(", ")}</p>` : `<p class="bos">Marka kimliği henüz hazırlanmadı.</p>`}</section></div>`;
  },
};
export default modul;
