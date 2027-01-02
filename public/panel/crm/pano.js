// Müşteri takibi: bugün, yarın ve önümüzdeki 7 gün bütün müşterilerde ne var. Yeni kayıt tutmaz, var olanları bir araya getirir:
// paylaşımlar ve günler takvimden (takvim.js), müşterinin sayfasındaki gün gün işler ve bütçe plan dosyasından (yanit.js), acil istekler Aciller'den, reklam sayısı Meta'dan.
import { ka, tl, say, an, gunK, saatB, zaman } from "../ortak.js";
import { liste } from "./depo.js";
import { O, bugun, musteriler } from "./ortam.js";
import { olayDurum, olaylar } from "./takvim.js";
import { acikIstek, sayfaPlan } from "./yanit.js";

const utc = (g) => new Date(`${g}T12:00Z`), ekle = (g, n) => new Date(+utc(g) + n * 864e5).toISOString().slice(0, 10), yaz = (g, o) => new Intl.DateTimeFormat("tr-TR", { timeZone: "UTC", ...o }).format(utc(g));
const pzt = (g) => ekle(g, -((utc(g).getUTCDay() + 6) % 7)), PAY = new Set(["Reels", "Post", "Story"]), BITTI = new Set(["cikti", "yapildi"]);
const ACIL = { geldi: "Geldi, başlanmadı", yapiliyor: "Yapılıyor", onayda: "Müşterinin onayında" };

/** Müşterinin sayfasındaki gün gün işler: bir kerelik (`ozel`) ve her hafta dönen (`ritim`). İşaretlenen iş yapıldı görünür. */
function sayfaIsleri(m, g) {
  const Y = liste("yanit", (y) => y.m === m.ad && y.x.tur === "is").sort((a, b) => a.zaman.localeCompare(b.zaman)), E = new Set(liste("etkinlik", (e) => e.kime === `m:${m.ad}` && e.isid).map((e) => e.isid));
  return sayfaPlan(m.ad).flatMap((P) => [...(P.ozel ?? []).filter((x) => x.t === g), ...(P.ritim && g >= (P.baslangic ?? g) ? (P.ritim[(utc(g).getUTCDay() + 6) % 7] ?? []).map((x) => ({ ...x, id: `${x.id}-${pzt(g)}` })) : [])])
    .filter((x) => !x.id || !E.has(x.id)).map((x) => ({ ad: x.ad, saat: "", grup: x.kim === "biz" ? "biz" : "mus", son: x.id && Y.findLast((y) => y.x.id === x.id)?.x.yapildi ? "yapildi" : x.kim === "biz" ? "gorev" : "isg", durum: x.id && Y.findLast((y) => y.x.id === x.id)?.x.yapildi ? "Yapıldı" : x.kim === "biz" ? "Biz yapacağız" : "Müşteri yapacak" }));
}
const olaydan = (x) => ({ ad: x.ad, saat: x.saat, is: x.is, id: x.id, t: x.t, son: x.ek?.startsWith("müşteri") && x.son !== "yapildi" ? "isg" : x.son, grup: PAY.has(x.tur) ? "pay" : x.ek?.startsWith("müşteri") ? "mus" : "biz", durum: [PAY.has(x.tur) ? x.tur : "", olayDurum(x)].filter(Boolean).join(", ") || "Görüşme" });
/** Sıradaki haftanın bütçesi: cuma gününden sonra gelecek hafta sorulur. Sayfasında bütçe sorusu olmayan müşteride null. */
function butce(m) {
  const P = sayfaPlan(m.ad).find((p) => p.ucretsiz || p.butce?.length); if (!P) return null;
  const b = bugun(), h = P.ucretsiz && P.ucretsiz.bit >= b ? P.ucretsiz.bas : [5, 6, 0].includes(utc(b).getUTCDay()) ? ekle(pzt(b), 7) : pzt(b), y = liste("yanit", (k) => k.m === m.ad && k.x.tur === "butce" && k.x.hafta === h && k.x.tutar).sort((a, c) => c.zaman.localeCompare(a.zaman))[0];
  return { hafta: `${yaz(h, { day: "numeric", month: "long" })} haftası`, tutar: y?.x.tutar ?? null };
}
/** Bugünkü reklam durumu. Meta bağlantısı canlı değilse eski rakam gösterilmez. */
function reklam(m) {
  const v = m.v; if (!v?.h || (!O.D.canli && gunK(an(O.D.veri.zaman)) !== bugun())) return "";
  const g = v.h.gun.find((x) => x.t === bugun()) ?? v.h.bugun;
  return v.durum === "borc" ? `<span class="kirmizi">Reklam durdu, ${tl(v.h.bakiye, 2)} ödeme bekliyor</span>` : v.durum === "kapali" ? "Reklam kapalı" : `Reklam açık, bugün ${O.D.canli ? "" : `saat ${saatB.format(an(O.D.veri.zaman))} itibarıyla `}${tl(Math.round(g?.h ?? 0))} harcandı, ${say(g?.c ?? 0)} kişi yazdı`;
}
function topla(gunler) {
  const E = olaylar().filter((x) => x.suz === "mevcut"), b = bugun(), ilk = gunler[0] === b;
  return musteriler().filter((m) => m.ad !== "Fourpoint" && m.asama !== "durdu").map((m) => {
    const B = E.filter((x) => x.yer === `m-${m.kisa}`), G = gunler.map((g) => ({ g, L: [...B.filter((x) => x.t === g).map(olaydan), ...sayfaIsleri(m, g)].sort((x, y) => (x.saat || "99").localeCompare(y.saat || "99") || ["pay", "biz", "mus"].indexOf(x.grup) - ["pay", "biz", "mus"].indexOf(y.grup)) }));
    const gec = ilk ? B.filter((x) => x.t < b && x.t >= ekle(b, -7) && (PAY.has(x.tur) ? x.son === "kaydi" || x.son === "onay" : x.son === "isg" || x.son === "gorev")).map(olaydan) : [];
    return { m, G, L: G.flatMap((x) => x.L), gec, acil: ilk ? acikIstek(m.ad) : [], butce: butce(m), planli: B.some((x) => x.t >= b && PAY.has(x.tur)) };
  });
}
const ic = (x) => (x.is ? `<button type="button" class="metin" data-is="${x.is}" data-id="${ka(x.id)}">${ka(x.ad)}</button>` : ka(x.ad)), rozet = (x) => `<span class="ic ${x.son}">${ka(x.durum)}</span>`;
const satir = (x, ek = "") => `<li><span class="osa">${ek || ka(x.saat || "Gün içinde")}</span><span>${ic(x)}</span>${rozet(x)}</li>`;
const butceYaz = (B) => (B ? (B.tutar ? `${B.hafta}: ${tl(B.tutar)} onaylı` : `<span class="sariy">${B.hafta} için bütçe onayı yok</span>`) : "");
const logo = (m) => `<span class="logo ${m.zemin ?? ""}">${m.logo ? `<img src="${ka(m.logo)}" alt="">` : ka(m.ad.split(" ").map((x) => x[0]).slice(0, 2).join(""))}</span>`;

const gunKart = (K, bugunMu) => `<article class="pnk">${logo(K.m)}<div><h3><a href="#musteri/${K.m.kisa}">${ka(K.m.ad)}</a></h3><p class="sol">${[bugunMu && reklam(K.m), butceYaz(K.butce)].filter(Boolean).join(" · ")}</p>
  <ul class="pnl">${K.acil.map((a) => `<li><span class="osa kirmizi">Acil</span><span><a href="#musteri/${K.m.kisa}/yanit">${ka(a.ad)}</a></span><span class="ic onay">${ACIL[a.durum]}</span></li>`).join("")}${K.L.map((x) => satir(x)).join("")}</ul>
  ${K.gec.length ? `<details${K.gec.length < 4 ? " open" : ""}><summary>Günü geçenler: ${K.gec.length}</summary><ul class="pnl">${K.gec.map((x) => satir(x, yaz(x.t, { day: "numeric", month: "short" }))).join("")}</ul></details>` : ""}</div></article>`;
function haftaTablo(T, gunler) {
  return `<div class="pnh"><div class="pnb" aria-hidden="true"><span></span>${gunler.map((g, i) => `<span><b>${i ? yaz(g, { weekday: "long" }) : "Bugün"}</b> ${yaz(g, { day: "numeric", month: "short" })}</span>`).join("")}</div>
  ${T.map((K) => `<section><h3><a href="#musteri/${K.m.kisa}">${ka(K.m.ad)}</a><small>${butceYaz(K.butce)}</small></h3>${K.G.map(({ g, L }, i) => `<div class="${L.length ? "" : "bosg"}${i ? "" : " bu"}"><small class="png">${i ? yaz(g, { weekday: "long", day: "numeric", month: "long" }) : "Bugün"}</small>${L.map((x) => `<p class="${x.son}" title="${ka(x.durum)}"><b>${ka(x.saat || (x.grup === "pay" ? "Paylaşım" : x.grup === "biz" ? "Biz" : "Müşteri"))}</b> ${ic(x)}</p>`).join("")}</div>`).join("")}</section>`).join("")}</div>
  <p class="lej"><span class="ic planli">Yayına hazır</span><span class="ic onayli">Onaylı, kurulmadı</span><span class="ic onay">Onay bekliyor</span><span class="ic cikti">Çıktı</span><span class="ic gorev">Biz yapacağız</span><span class="ic isg">Müşteriden beklenen</span></p>`;
}

export default {
  sayfa(ne) {
    const b = bugun(), sec = ne === "yarin" || ne === "hafta" ? ne : "", gunler = sec === "hafta" ? Array.from({ length: 7 }, (_, i) => ekle(b, i)) : [sec ? ekle(b, 1) : b], T = topla(gunler), H = T.flatMap((K) => K.L), P = H.filter((x) => x.grup === "pay");
    const dolu = T.filter((K) => K.L.length || K.acil.length || K.gec.length).sort((x, y) => y.acil.length - x.acil.length || Math.max(0, ...y.L.map((i) => i.grup === "pay")) - Math.max(0, ...x.L.map((i) => i.grup === "pay")) || y.L.length - x.L.length), bos = T.filter((K) => !dolu.includes(K)), plansiz = T.filter((K) => !K.planli);
    const ad = sec === "hafta" ? "önümüzdeki 7 gün" : sec ? "yarın" : "bugün", kutu = (n, a, alt = "") => `<div><b>${n}</b><span>${a}</span><small>${alt}</small></div>`, kalan = (g) => H.filter((x) => x.grup === g && !BITTI.has(x.son)).length, butcesiz = T.filter((K) => K.butce && !K.butce.tutar).length, acil = T.flatMap((K) => acikIstek(K.m.ad)).length;
    return `<div class="bas"><div><h2>Müşteri takibi</h2><p class="sol">${sec === "hafta" ? `${yaz(gunler[0], { day: "numeric", month: "long" })} - ${yaz(gunler[6], { day: "numeric", month: "long" })}` : yaz(gunler[0], { weekday: "long", day: "numeric", month: "long" })}</p></div></div>
    <nav class="sekme" aria-label="Gün seç">${[["", "Bugün"], ["yarin", "Yarın"], ["hafta", "7 gün"]].map(([k, a]) => `<a href="#takip${k && `/${k}`}"${k === sec ? ' aria-current="page"' : ""}>${a}</a>`).join("")}</nav>
    <div class="ozet5">${kutu(P.length, "paylaşım", `${P.filter((x) => x.son === "planli" || x.son === "cikti").length} tanesi hazır ya da çıktı`)}${kutu(P.filter((x) => x.son === "onay").length, "onay bekliyor", ad)}${kutu(kalan("biz"), "iş bizde", ad)}${kutu(kalan("mus"), "iş müşteride", ad)}${kutu(acil, "acil istek", butcesiz ? `${butcesiz} müşteride bütçe onayı yok` : "")}</div>
    ${O.D.canli ? "" : `<p class="sariy pnn">Meta bağlantısı canlı değil, son kayıt ${zaman(O.D.veri.zaman)}. Çıkan paylaşımlar ve reklam rakamları bu yüzden eksik olabilir.</p>`}
    ${sec === "hafta" ? haftaTablo(T.filter((K) => K.L.length), gunler) : dolu.map((K) => gunKart(K, !sec)).join("") || `<p class="bos">Bu gün için kayıt yok.</p>`}
    ${(sec === "hafta" ? T.filter((K) => !K.L.length) : bos).length ? `<p class="pnn"><b>${sec === "hafta" ? "Bu 7 günde" : sec ? "Yarın" : "Bugün"} işi olmayanlar:</b> ${(sec === "hafta" ? T.filter((K) => !K.L.length) : bos).map((K) => `<a href="#musteri/${K.m.kisa}">${ka(K.m.ad)}</a>`).join(", ")}</p>` : ""}
    ${plansiz.length ? `<p class="pnn"><b>Önünde planlı paylaşımı olmayanlar:</b> ${plansiz.map((K) => `<a href="#musteri/${K.m.kisa}">${ka(K.m.ad)}</a>`).join(", ")}</p>` : ""}`;
  },
};
