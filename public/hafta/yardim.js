// "Yardım" sekmesi: başlangıç rehberini (/basla) müşterinin adıyla açar. Adımların listesi ve adları rehberden gelir, burada ayrıca yazılmaz.
import { ADIM } from "/basla/adimlar.js";
import { WA } from "/rapor/veri.js";
const ka = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** haric: bu müşteride gösterilmeyecek adımlar. Sözleşme zaten bu sayfada olduğu için hiç gösterilmez. */
export function yardimKur({ P, bolum, haric = [], once = "#kayit" }) {
  const H = ["sozlesme", ...haric], link = (git) => `/basla#${new URLSearchParams({ ad: P.ad, haric: H.join(","), ...(git && { git }) })}`, yeni = `target="_blank" rel="noopener"`, yer = document.createElement("template");
  yer.innerHTML = bolum("yardim", "buz", "Nasıl yapılır?", "Hesaplarınızı bize açmanın ve istediklerimizi hazırlamanın yolu burada. Rehber örnek ekranlarda adım adım gösterir, şifre istemez.", "mesaj", `<div class="yrd">
    <div class="gec"><a class="btn" href="${ka(link())}" ${yeni}>Rehberi baştan açın</a><a class="btn beyz" href="https://wa.me/${WA}?text=${encodeURIComponent(`${P.ad}, bir konuda yardım istiyoruz.`)}" ${yeni}>Bize yazın</a></div>
    <h3>Tek bir konuya bakın</h3><ul>${ADIM.filter((a) => !H.includes(a.id)).map((a) => `<li><a href="${ka(link(a.id))}" ${yeni}><b>${a.ad}</b><small>Yaklaşık ${a.dk} dakika</small></a></li>`).join("")}</ul></div>`);
  document.querySelector(once).before(yer.content);
}
