// Bugünün raporu: görüşülen işletmeler ve mevcut müşteriler, kim ne durumda, bugün ne var.
import { ka, tl, say, gunK, goreli, kopyala } from "../ortak.js";
import { liste } from "./depo.js";
import { O, adi, bugun, musteriler } from "./ortam.js";
import { acik, gecti, satir } from "./durum.js";
import { LASAMA, adaylar } from "./potansiyel.js";
import { okutmaSor, okutmaYaz } from "./rapor.js";
import { TDURUM, tutar } from "./teklif.js";
import { gorusulen, olaylar, olayDurum, olaySatiri } from "./takvim.js";

const HAL = [["acil", "Acil"], ["takip", "Takip et"], ["iyi", "Yolunda"]];
/** Tam olarak okunmuş son gün. Bağlantı canlı değilse kayıttan önceki gündür, "dün" diye gösterilmez. */
const sonGun = () => gunK((O.D.canli ? Date.now() : +new Date(O.D.veri.zaman)) - 864e5);
const buyuk = (s) => s[0].toLocaleUpperCase("tr") + s.slice(1);
const gunFark = (g) => Math.max(0, Math.round((new Date(`${bugun()}T12:00Z`) - new Date(`${gunK(g)}T12:00Z`)) / 864e5));

function adayDurumu(k, E) {
  const t = liste("teklif", (x) => x.lead === k.id).sort((a, b) => b.g - a.g)[0], S = E.filter((x) => x.yer === `l-${k.id}` && x.son !== "yapildi" && x.tur !== "teklif"), gec = S.filter((x) => x.t < bugun()).at(-1), sira = S.find((x) => x.t >= bugun()), n = k.g ? gunFark(k.g) : null;
  const L = [];
  if (gec) L.push(`${goreli(gec.t)} yapılacaktı: ${gec.ad}`);
  if (t) L.push(`Teklif ${adi(TDURUM, t.durum).toLocaleLowerCase("tr")}, ${tutar(t)}${t.durum === "gonderildi" && t.gecerli ? `, son gün ${goreli(t.gecerli)}` : ""}`);
  else if (k.asama === "teklif") L.push("Teklif aşamasında ama CRM'de teklif kaydı yok");
  const qr = okutmaYaz(k);
  if (qr) L.push(qr); else if (k.iletildi) L.push(`Rapor mesajı hazırlandı: ${goreli(k.iletildi)}`);
  if (n >= 3) L.push(`${n} gündür kayıtta değişiklik yok`);
  const hal = gec || (t?.durum === "gonderildi" && t.gecerli && t.gecerli < bugun()) ? "acil" : !sira || n >= 5 || sira.t === bugun() ? "takip" : "iyi";
  return { ad: k.ad, k, hal, asama: adi(LASAMA, k.asama), L, sira: sira ? `Sırada ${goreli(sira.t)}${sira.saat ? ` ${sira.saat}` : ""}: ${sira.ad}` : "Sıradaki adım yazılmamış" };
}
function musteriDurumu(m, E, I) {
  const h = m.v?.h, dun = sonGun(), d = h?.gun.find((x) => x.t === dun), B = I.filter((x) => x.ad === m.ad), mus = acik(m.ad, "musteri").filter((x) => x.son !== "surekli"), biz = acik(m.ad, "biz").filter((x) => x.son !== "surekli"), T = E.filter((x) => x.yer === `m-${m.kisa}` && x.t === bugun() && x.son !== "isg"), aday = adaylar(m.ad).filter((k) => k.asama !== "kazanildi" && k.asama !== "kayip").length;
  const reklam = !h ? "Reklam hesabı yok" : m.v.durum === "borc" ? `Reklam durdu, ${tl(h.bakiye, 2)} ödeme bekliyor` : m.v.durum === "kapali" ? "Reklam kapalı" : `${buyuk(goreli(dun))} ${tl(d?.h ?? 0)} harcandı, ${say(d?.c ?? 0)} kişi yazdı`;
  const en = Math.min(...B.map((x) => x.o), 9);
  return { ad: m.ad, m, hal: en < 2 ? "acil" : en < 4 ? "takip" : "iyi", reklam, T, B, bekleyen: [mus.length && `müşteriden ${mus.length}`, biz.length && `bizden ${biz.length}`].filter(Boolean).join(", "), aday };
}
function topla() {
  const E = olaylar(), I = O.isler(), sirala = (L) => L.sort((a, b) => HAL.findIndex(([x]) => x === a.hal) - HAL.findIndex(([x]) => x === b.hal));
  const hafta = Date.now() - 7 * 864e5;
  const G = new Map();
  for (const x of E) if (x.t === bugun() && x.tur === "son") { const g = G.get(x.kim) ?? G.set(x.kim, { kim: x.kim, href: x.href, mus: 0, biz: [] }).get(x.kim); if (x.ek === "bizden bekleniyor") g.biz.push(x.ad); else g.mus++; }
  return { gunu: [...G.values()], bugunku: E.filter((x) => x.t === bugun() && x.tur !== "son"), aday: sirala(gorusulen().map((k) => adayDurumu(k, E))), mus: sirala(musteriler().filter((m) => m.ad !== "Fourpoint" && m.asama !== "durdu").map((m) => musteriDurumu(m, E, I))), biz: acik("Fourpoint").filter((k) => k.son !== "surekli"), biten: liste("lead", (k) => k.m === "Fourpoint" && (k.asama === "kazanildi" || k.asama === "kayip") && k.g > hafta) };
}
const uzunGun = () => new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(Date.now());
const programYaz = (x) => `${x.saat ? `${x.saat} ` : ""}${x.kim}: ${x.ad}${olayDurum(x) ? ` (${olayDurum(x).toLocaleLowerCase("tr")})` : ""}`;

const gunuYaz = (x) => [x.mus && `${x.mus} cevap bekleniyor`, x.biz.length && `bizden: ${x.biz.join(", ")}`].filter(Boolean).join("; ");

/** Telefona ya da ekibe yollanabilen düz yazı. */
function metin() {
  const r = topla(), b = (ad, L) => (L.length ? `*${ad}*\n${L.map((x) => `• ${x}`).join("\n")}` : "");
  return [`*Günün raporu, ${uzunGun()}*`, O.D.canli ? "" : "Reklam rakamları canlı değil, son kayıttan.", b("Bugün", r.bugunku.map(programYaz)), b("Bugün cevabı beklenenler", r.gunu.map((x) => `${x.kim}: ${gunuYaz(x)}`)), b("Görüşülenler", r.aday.map((x) => `${x.ad} (${x.asama}): ${[...x.L, x.sira].join(". ")}`)), b("Müşteriler", r.mus.map((x) => `${x.ad}, ${adi(HAL, x.hal).toLocaleLowerCase("tr")}: ${[x.reklam, x.B[0] && x.B[0].b !== "Reklam ödeme yüzünden durdu" && `${x.B[0].b}, ${x.B[0].a}`, x.bekleyen && `Bekleyen: ${x.bekleyen}`].filter(Boolean).join(". ")}`))].filter(Boolean).join("\n\n");
}
const rozet = (h) => `<span class="hal ${h}">${adi(HAL, h)}</span>`;
const kutu = (ad, b, alt) => `<div><span class="sol">${ad}</span><b class="say">${b}</b><small>${alt}</small></div>`;

const gunluk = {
  sayfa(ort) {
    okutmaSor(gorusulen(), ort);
    const r = topla(), ic = r.bugunku.filter((x) => ["Reels", "Post", "Story"].includes(x.tur)), gor = r.bugunku.filter((x) => ["gorusme", "arama", "cekim"].includes(x.tur)), acil = (L) => L.filter((x) => x.hal === "acil").length, V = r.mus.map((x) => x.m.v?.h).filter(Boolean), dun = sonGun(), d = (k) => V.reduce((t, h) => t + (h.gun.find((g) => g.t === dun)?.[k] ?? 0), 0);
    const gecik = r.mus.reduce((t, x) => t + acik(x.ad).filter(gecti).length, 0) + r.biz.filter(gecti).length;
    return `<div class="bas"><div><h2>Bugünün raporu</h2><p class="sol">${uzunGun()}</p></div><button type="button" class="ana" data-is="gunluk-kopya">Raporu mesaj olarak kopyala</button></div>
    <div class="ozet5">${kutu("Görüşülen", say(r.aday.length), acil(r.aday) ? `${acil(r.aday)} tanesi acil` : "geciken yok")}${kutu("Mevcut müşteri", say(r.mus.length), acil(r.mus) ? `${acil(r.mus)} tanesi acil` : "acil yok")}${kutu("Bugün paylaşım", say(ic.length), `${ic.filter((x) => x.son === "cikti").length} çıktı, ${ic.filter((x) => x.son === "onay").length} onay bekliyor`)}${kutu("Bugün görüşme", say(gor.length), `${gecik} işin günü geldi ya da geçti`)}${kutu(`Reklam, ${goreli(dun)}`, tl(d("h")), `${say(d("c"))} kişi yazdı`)}</div>
    <div class="ikilik"><section><h3>Bugün ne var</h3><ul class="olay">${r.bugunku.map((x) => olaySatiri(x)).join("") || `<li class="bos">Takvimde bugün için kayıt yok.</li>`}</ul>${r.gunu.length ? `<h3>Bugün cevabı beklenenler</h3><ul class="duz2">${r.gunu.map((x) => `<li><span><a href="${x.href}">${ka(x.kim)}</a><small>${ka(gunuYaz(x))}</small></span></li>`).join("")}</ul>` : ""}</section>
    <section><div class="bas"><h3>Görüşülen işletmeler</h3><div class="dugmeler"><a href="#takvim/aday">Takvimleri</a><button type="button" data-is="lead-yeni" data-m="Fourpoint">Ekle</button></div></div>${r.aday.length ? `<ul class="hlis">${r.aday.map((x) => `<li>${rozet(x.hal)}<div><b><button type="button" class="metin" data-is="lead-ac" data-id="${ka(x.k.id)}">${ka(x.ad)}</button></b> <span class="sol">${ka(x.asama)}</span>${x.L.map((y) => `<p>${ka(y)}</p>`).join("")}<p>${ka(x.sira)}</p><p class="dugmeler"><a href="#takvim/l-${ka(x.k.id)}">Takvimi</a><button type="button" class="sade" data-is="etk-yeni" data-id="l:${ka(x.k.id)}">Gün ekle</button></p></div></li>`).join("")}</ul>` : `<div class="bosluk"><p>Bu tarayıcıda görüşülen işletme kaydı yok. Görüştüklerini ekle, her sabah kimin ne durumda olduğu burada çıksın.</p></div>`}
    ${r.biten.length ? `<p class="sol">Son 7 günde sonuçlanan: ${r.biten.map((k) => `${ka(k.ad)} (${adi(LASAMA, k.asama).toLocaleLowerCase("tr")})`).join(", ")}</p>` : ""}</section></div>
    <h3>Mevcut müşteriler</h3><ul class="hlis genis">${r.mus.map((x) => `<li>${rozet(x.hal)}<div><b><a href="#musteri/${x.m.kisa}">${ka(x.ad)}</a></b><p>${ka(x.reklam)}</p>${x.T.length ? `<p>Bugün: ${x.T.map((t) => ka(`${t.saat ? `${t.saat} ` : ""}${t.ad}`)).join(", ")}</p>` : ""}</div><div>${x.B.slice(0, 3).map((y) => `<p><b class="${y.o < 2 ? "kirmizi" : ""}">${ka(y.b)}</b> <span class="sol">${ka(y.a)}</span></p>`).join("") || `<p class="sol">Uyarı yok.</p>`}</div><div class="sol">${x.bekleyen ? `<p>Bekleyen: ${x.bekleyen}</p>` : ""}${x.aday ? `<p>${x.aday} aday</p>` : ""}<p><a href="#musteri/${x.m.kisa}/takvim">Takvimi</a></p></div></li>`).join("")}</ul>
    ${r.biz.length ? `<h3>Ajansın kendi işleri</h3><ul class="yapilar">${r.biz.map(satir).join("")}</ul>` : ""}`;
  },
  eylem: { "gunluk-kopya": (b) => kopyala(metin(), b) },
};
export default gunluk;
