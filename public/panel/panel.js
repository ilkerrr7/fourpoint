// Müşteri merkezi. Veri /api/panel'den gelir, sayfa açıkken dakikada bir yenilenir.
import { $, ka, tl, say, saatB, gunB, haftaB, gunK, an, goreli, zaman, bitisGun, waNo } from "./ortak.js";
import { sifreCoz, sifreEkrani, sifreVarMi } from "./sifre.js";
import { crmKur, crmCiz, crmIsler, crmBekleyen, kartAdresi } from "./crm/crm.js";
import { esitle, al as kayit, liste, yaz as kayitYaz } from "./crm/depo.js";
import { adi, musteri, musteriler } from "./crm/ortam.js";
import potansiyel, { LASAMA } from "./crm/potansiyel.js";
import { uzaklik, yeri } from "./crm/yer.js";

const TUR = { Reels: "▶", Post: "▦", Story: "◯" };
const DURUM = { cikti: ["✓", "Çıktı"], planli: ["●", "Planlandı"], onayli: ["○", "Onaylı, yayına kurulmadı"], onay: ["?", "Onay bekliyor"], kaydi: ["!", "Kaydı"], bilinmez: ["–", "Doğrulanamıyor"] };
const OLCU = {
  bugunH: ["Bugün harcama", (v) => v.h?.bugun.h ?? 0, (n) => tl(n)],
  bugunC: ["Bugün yazan", (v) => v.h?.bugun.c ?? 0, (n) => `${say(n)} kişi`],
  h7: ["7 gün harcama", (v) => v.h7, (n) => tl(n)],
  c7: ["7 gün yazan", (v) => v.c7, (n) => `${say(n)} kişi`],
  p7: ["7 gün paylaşım", (v) => v.p7, (n) => `${say(n)} paylaşım`],
  borc: ["Ödeme bekleyen", (v) => (v.durum === "borc" ? v.h.bakiye : 0), (n) => tl(n)],
};

let anahtar = "", D = null, onceki = null, V = new Map(), harita = null, secili = null, aday = null, yerKimin = null, olcu = "bugunH", aralik = 14, sira = ["h7", -1], degisim = [], mesgul = false, sonOkuma = 0;

/* ---------- veri ---------- */
function hesapla() {
  V = new Map();
  const simdi = Date.now(), k7 = gunK(simdi - 7 * 864e5), k14 = gunK(simdi - 14 * 864e5), bugun = gunK(simdi);
  for (const m of D.musteri) {
    const h = D.veri.hesap.find((x) => x.m === m.ad), ig = D.veri.ig.find((x) => x.m === m.ad);
    const top = (a, b, k) => (h?.gun ?? []).reduce((t, g) => (g.t >= a && g.t < b ? t + g[k] : t), 0);
    const durum = !h ? "yok" : h.durum.startsWith("Ödeme") ? "borc" : h.kampanya.length ? "acik" : "kapali";
    const plan = D.plan.filter((p) => p.m === m.ad).map((p) => ({ ...p, son: planDurum(p, ig, simdi) }));
    V.set(m.ad, { m, h, ig, durum, plan, h7: top(k7, bugun, "h"), c7: top(k7, bugun, "c"), oh7: top(k14, k7, "h"), oc7: top(k14, k7, "c"), p7: (ig?.medya ?? []).filter((x) => simdi - an(x.t) < 7 * 864e5).length });
  }
}
/** Planın gerçekte çıkıp çıkmadığı: aynı gün, aynı türde paylaşım aranır. Story 24 saat sonra Meta'dan silinir. */
function planDurum(p, ig, simdi) {
  const z = +an(p.t), k = p.t.slice(0, 10);
  if (!ig) return z > simdi ? p.durum : "bilinmez";
  const tur = p.tur === "Story" ? ig.story.map((t) => ({ t })) : ig.medya.filter((x) => x.tur === p.tur);
  if (z - 36e5 < simdi && p.durum !== "onay" && tur.some((x) => gunK(an(x.t)) === k && (p.t.length === 10 || an(x.t) - z > -36e5))) return "cikti";
  if (z + 15 * 6e4 > simdi) return p.durum;
  if (p.tur === "Story" && p.durum !== "onay" && simdi - z > 864e5) return "bilinmez";
  return "kaydi";
}
const maliyet = (h, c) => (c ? h / c : null);

function farklar() {
  if (!onceki || !D.canli) return;
  const s = saatB.format(Date.now()), yeni = [];
  for (const [ad, v] of V) {
    const h = onceki.veri.hesap.find((x) => x.m === ad), ig = onceki.veri.ig.find((x) => x.m === ad);
    const c = (v.h?.bugun.c ?? 0) - (h?.bugun.c ?? 0);
    if (h && c > 0) yeni.push([ad, `${c} yeni kişi yazdı`]);
    if (h && v.h && h.durum !== v.h.durum) yeni.push([ad, `Reklam hesabı artık: ${v.h.durum}`]);
    if (ig && v.ig) {
      const eski = new Set(ig.medya.map((x) => x.id));
      for (const x of v.ig.medya) if (!eski.has(x.id) && Date.now() - an(x.t) < 864e5) yeni.push([ad, `Yeni ${x.tur}: ${x.ad || "yazısız"}`]);
      if (v.ig.story.length > ig.story.length) yeni.push([ad, "Yeni story çıktı"]);
    }
  }
  for (const [ad, ne] of yeni) { degisim.unshift({ ad, ne, s }); harita?.vurgula(`musteri:${ad}`); }
  degisim = degisim.slice(0, 12);
}

/* ---------- özet ---------- */
function ozet() {
  const t = (f) => [...V.values()].reduce((a, v) => a + f(v), 0);
  const h = t((v) => v.h?.bugun.h ?? 0), c = t((v) => v.h?.bugun.c ?? 0), h7 = t((v) => v.h7), c7 = t((v) => v.c7), om = maliyet(t((v) => v.oh7), t((v) => v.oc7)), m = maliyet(h7, c7);
  const borc = [...V.values()].filter((v) => v.durum === "borc"), kay = [...V.values()].flatMap((v) => v.plan).filter((p) => p.son === "kaydi").length, onay = [...V.values()].flatMap((v) => v.plan).filter((p) => p.son === "onay").length;
  const kutu = (ad, b, alt, kotu) => `<div class="${kotu ? "kotu" : ""}"><span class="sol">${ad}</span><b class="say">${b}</b><small>${alt}</small></div>`;
  $("#ozet").innerHTML =
    kutu(D.canli ? "Bugün harcanan" : "Son kayıtta harcanan", tl(h), `${[...V.values()].filter((v) => v.durum === "acik").length} müşteride reklam açık`) +
    kutu("Bugün yazan", `${say(c)} kişi`, `son 7 günde ${say(c7)} kişi`) +
    kutu("Yazan kişi başına", m ? tl(m) : "–", om && m ? `son 7 gün, önceki hafta ${tl(om)}` : "son 7 gün") +
    kutu("Ödeme bekleyen", tl(borc.reduce((a, v) => a + v.h.bakiye, 0)), borc.length ? borc.map((v) => ka(v.m.ad)).join(", ") : "Hepsi ödenmiş", borc.length) +
    kutu("Takvimde kayan", say(kay), `${say(onay)} içerik onay bekliyor`, kay);
}

/* ---------- yan panel ---------- */
function isler() {
  const L = [], simdi = Date.now(), ekle = (o, ad, b, a) => L.push({ o, ad, b, a });
  for (const [ad, v] of V) {
    if (v.durum === "borc") ekle(0, ad, "Reklam ödeme yüzünden durdu", `${tl(v.h.bakiye, 2)} bekliyor`);
    const kay = v.plan.filter((p) => p.son === "kaydi");
    if (kay.length) ekle(1, ad, `${kay.length} paylaşım kaydı`, kay.slice(0, 2).map((p) => `${zaman(p.t)}: ${p.ad}`).join(" · "));
    const yakin = v.plan.filter((p) => p.son === "onay" && an(p.t) - simdi < 3 * 864e5);
    if (yakin.length) ekle(2, ad, `${yakin.length} içerik onay bekliyor`, `İlki ${zaman(yakin[0].t)}: ${yakin[0].ad}`);
    const kur = v.plan.filter((p) => p.son === "onayli" && an(p.t) - simdi < 3 * 864e5);
    if (kur.length) ekle(2, ad, "Onaylı ama yayına kurulmadı", `İlki ${zaman(kur[0].t)}: ${kur[0].ad}`);
    if (v.h && v.durum !== "borc" && v.h.bakiye > 10000) ekle(3, ad, "Reklam bakiyesi büyüyor", `${tl(v.h.bakiye)} birikti, hesap hâlâ aktif`);
    const m = maliyet(v.h7, v.c7), o = maliyet(v.oh7, v.oc7);
    if (m && o && v.h7 > 500 && m > o * 1.4) ekle(3, ad, "Mesaj başı maliyet arttı", `${tl(o)} iken ${tl(m)} oldu`);
    for (const k of v.durum === "acik" ? v.h.kampanya : []) if (k.bitis && an(k.bitis) - simdi < 3 * 864e5) ekle(4, ad, "Reklam bitiyor", `${k.ad}, ${bitisGun(k.bitis)}`);
    if (v.ig?.son && simdi - an(v.ig.son) > 14 * 864e5) ekle(5, ad, "Uzun süredir kalıcı paylaşım yok", `Son paylaşım ${goreli(v.ig.son)}`);
  }
  L.push(...crmIsler());
  return L.sort((a, b) => a.o - b.o);
}
/** Ajansın görüştüğü, henüz sonuçlanmamış işletmeler. */
const acikAday = () => liste("lead", (k) => k.m === "Fourpoint" && k.asama !== "kazanildi" && k.asama !== "kayip");
const musteriYeri = (m) => yeri(m.kart) ?? (() => { const p = D.musteri.find((x) => x.ad === m.ad); return p?.lat ? { lat: p.lat, lon: p.lon, yaklasik: false } : null; })();
const km = (n, yaklasik) => `${yaklasik ? "yaklaşık " : ""}${n < 1 ? `${say(Math.max(50, Math.round(n * 20) * 50))} m` : `${say(Math.round(n * 10) / 10)} km`}`;
function yakinlar(ad) {
  const b = musteriYeri(musteri(ad));
  if (!b) return "";
  const H = acikAday(), L = H.map((k) => ({ k, y: yeri(k) })).filter((x) => x.y).map((x) => ({ ...x, u: uzaklik(b, x.y) })).filter((x) => x.u <= 10).sort((x, y) => x.u - y.u), yersiz = H.filter((k) => !yeri(k)).length;
  return `<h3>Yakındaki potansiyel müşteriler</h3>${L.length ? `<ul class="duz">${L.slice(0, 6).map((x) => `<li><span><button type="button" class="bag" data-a="${ka(x.k.id)}">${ka(x.k.ad)}</button><br><small>${adi(LASAMA, x.k.asama)}</small></span><span class="sol say">${km(x.u, x.y.yaklasik)}</span></li>`).join("")}</ul>` : `<p class="sol">10 km içinde haritada görünen aday yok.${yersiz ? ` ${yersiz} adayın yeri girilmedi.` : ""}</p>`}`;
}
function yersizler() {
  const L = acikAday().filter((k) => !yeri(k));
  return L.length ? `<h3>Haritada yeri olmayan adaylar</h3><ul class="duz">${L.slice(0, 8).map((k) => `<li><span>${ka(k.ad)}</span><button type="button" class="kucuk" data-y="${ka(k.id)}">${yerKimin === k.id ? "Haritaya dokun" : "Haritaya koy"}</button></li>`).join("")}</ul>${L.length > 8 ? `<p class="sol">ve ${L.length - 8} aday daha</p>` : ""}` : "";
}
function adayYan(k) {
  const b = yeri(k), L = b ? musteriler().map((m) => ({ m, y: musteriYeri(m) })).filter((x) => x.y).map((x) => ({ ...x, u: uzaklik(b, x.y) })).sort((x, y) => x.u - y.u).slice(0, 4) : [], no = waNo(k.tel);
  return `<button type="button" class="geri">Kapat</button><h2>${ka(k.ad)}</h2><p class="sol">Potansiyel müşteri · ${adi(LASAMA, k.asama)}${k.ilce ? ` · ${ka(k.ilce)}` : ""}</p>
  ${k.ilgi ? `<p style="margin-top:10px">${ka(k.ilgi)}</p>` : ""}${k.sonraki ? `<p class="sol">Aranacak: ${goreli(k.sonraki)}</p>` : ""}
  <p class="dugme2"><button type="button" class="dug" data-l="${ka(k.id)}">Kaydı aç</button><a class="dug" href="#takvim/l-${ka(k.id)}">Takvimi</a>${no ? `<a class="dug" href="https://wa.me/${no}" target="_blank" rel="noopener">WhatsApp</a>` : ""}<button type="button" class="dug" data-y="${ka(k.id)}">${yerKimin === k.id ? "Haritaya dokun" : b ? "Yerini düzelt" : "Haritaya koy"}</button></p>
  ${b?.yaklasik ? `<p class="sol">Yalnızca ilçesi belli, rozet ilçenin ortasında duruyor.</p>` : ""}
  ${L.length ? `<h3>En yakın müşterilerimiz</h3><ul class="duz">${L.map((x) => `<li><button type="button" class="bag" data-m="${ka(x.m.ad)}">${ka(x.m.ad)}</button><span class="sol say">${km(x.u, b.yaklasik || x.y.yaklasik)}</span></li>`).join("")}</ul>` : ""}`;
}
function yan() {
  const y = $("#yan"), k = aday && kayit(aday);
  if (k) { y.innerHTML = adayYan(k); return; }
  aday = null;
  if (!secili) {
    const L = isler();
    y.innerHTML = `<h2>Bugün ilgilen</h2><p class="sol">Birine dokun, müşterinin detayı açılsın.</p>
    ${degisim.length ? `<h3>Az önce</h3><ul class="duz">${degisim.slice(0, 5).map((d) => `<li><span><b>${ka(d.ad)}</b><br><small>${ka(d.ne)}</small></span><span class="sol">${d.s}</span></li>`).join("")}</ul><h3>Bekleyenler</h3>` : ""}
    <ul class="is">${L.map((x) => `<li class="${x.o < 2 ? "kotu" : x.o < 4 ? "uyr" : ""}"><button type="button" data-m="${ka(x.ad)}"><b>${ka(x.b)}</b><span>${ka(x.ad)} · ${ka(x.a)}</span></button></li>`).join("") || "<li>Bekleyen bir şey yok.</li>"}</ul>${yersizler()}`;
    return;
  }
  const v = V.get(secili), { h, ig, m } = v, sonraki = v.plan.filter((p) => an(p.t) > Date.now() - 6e4 * 60 * 24 && p.son !== "cikti").slice(0, 5), mm = maliyet(v.h7, v.c7);
  const D2 = { acik: "Reklam açık", kapali: "Reklam kapalı", borc: "Ödeme bekliyor", yok: "Reklam hesabı görünmüyor" };
  y.innerHTML = `<button type="button" class="geri">Kapat</button><h2>${ka(m.ad)}</h2>
  <p class="sol"><i class="${v.durum}"></i> ${D2[v.durum]} · ${ka(m.semt)}${m.yonetici ? ` · Yönetici: ${ka(m.yonetici)}` : ""}</p>
  <p style="margin-top:12px"><a class="dug" href="${kartAdresi(m.ad)}">Müşteri kartını aç</a></p>
  ${h ? `<div class="ikili"><div><small>Bugün harcanan</small><b class="say">${tl(h.bugun.h)}</b><small>${say(h.bugun.c)} kişi yazdı</small></div><div><small>Son 7 gün</small><b class="say">${tl(v.h7)}</b><small>${say(v.c7)} kişi${mm ? `, kişi başı ${tl(mm)}` : ""}</small></div></div>
  <p style="margin-top:10px" class="${v.durum === "borc" ? "kirmizi" : "sol"}">Reklam bakiyesi ${tl(h.bakiye, 2)}</p>` : ""}
  ${h?.saat.length ? `<h3>Bugün saat saat</h3>${sutun(Array.from({ length: 24 }, (_, i) => { const s = h.saat.find((x) => x.s === i); return { e: i % 6 ? "" : `${i}:00`, d: s?.h ?? 0, ip: `${String(i).padStart(2, "0")}:00<br>${tl(s?.h ?? 0)}, ${s?.c ?? 0} kişi yazdı` }; }), 340, 90)}` : ""}
  ${crmBekleyen(m.ad)}
  ${yakinlar(m.ad)}
  <h3>Sıradaki paylaşımlar</h3>${sonraki.length ? `<ul class="duz">${sonraki.map((p) => `<li><span>${TUR[p.tur]} ${ka(p.ad)}<br><small>${zaman(p.t)}</small></span><span><span class="ic ${p.son}">${DURUM[p.son].join(" ")}</span></span></li>`).join("")}</ul>` : `<p class="sol">Takvimde sırada bir şey yok.</p>`}
  ${h?.kampanya.length ? `<h3>Kampanyalar</h3><ul class="duz">${h.kampanya.map((k) => `<li><span>${ka(k.ad)}<br><small>günde ${tl(k.butce)}${k.bitis ? `, ${bitisGun(k.bitis)} biter` : ""}</small></span><span class="say">${tl(k.h)}<br><small>bugün, ${say(k.c)} kişi</small></span></li>`).join("")}</ul>` : ""}
  ${ig ? `<h3>Instagram</h3><p><a href="https://www.instagram.com/${ka(ig.kadi)}/" target="_blank" rel="noopener">@${ka(ig.kadi)}</a> · ${say(ig.takipci)} takipçi · ${ig.story.length ? `${ig.story.length} story yayında` : "yayında story yok"}</p><ul class="duz">${ig.medya.slice(0, 4).map((x) => `<li><span>${TUR[x.tur]} <a href="${ka(x.link)}" target="_blank" rel="noopener">${ka(x.ad || "Yazısız paylaşım")}</a><br><small>${zaman(x.t)}</small></span><span class="sol say">${say(x.b)} beğeni</span></li>`).join("")}</ul>` : ""}`;
  y.scrollTop = 0;
}
function secHarita(tur, id) {
  if (tur === "musteri") { if (V.has(id)) sec(id); else location.hash = kartAdresi(id).slice(1); return; }
  aday = id === aday ? null : id; secili = null;
  yan(); haritaTaze();
  if (aday && innerWidth < 1081) $("#yan").scrollIntoView({ behavior: "smooth", block: "start" });
}
function yerKoy(id) {
  if (yerKimin === id) { yerKimin = null; harita?.yerBitir(); yan(); return; }
  yerKimin = id; yan();
  $("#sahne").scrollIntoView({ behavior: "smooth", block: "start" });
  harita?.yerSec(([lat, lon]) => { yerKimin = null; aday = id; secili = null; kayitYaz({ ...kayit(id), konum: `${lat}, ${lon}` }); yan(); haritaTaze(); });
}
function sec(ad, kaydir) {
  aday = null;
  secili = ad === secili ? null : ad;
  yan(); haritaTaze();
  if (secili && $("#gsec").value !== secili && V.get(secili).h) { $("#gsec").value = secili; grafik(); }
  if ((kaydir || innerWidth < 1081) && secili) $(innerWidth < 1081 ? "#yan" : "#sahne").scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ---------- harita ---------- */
function haritaTaze() {
  const [, al, yaz] = OLCU[olcu];
  if (harita) {
    const kisalt = (ad) => ad.split(/\s+/).map((x) => x[0]).slice(0, 2).join("").toLocaleUpperCase("tr");
    const M = musteriler().filter((m) => m.asama !== "durdu").map((m) => {
      const v = V.get(m.ad), d = v ? al(v) : 0, y = musteriYeri(m);
      return { tur: "musteri", id: m.ad, ad: m.ad, alt: m.semt, logo: m.logo, zemin: m.zemin, kisa: kisalt(m.ad), ...y, disar: m.semt || "Yeri girilmedi", durum: v?.durum ?? "yok", yazi: d > 0 ? yaz(d) : "", canli: D.canli && v?.h?.bugun.h > 0 };
    });
    const A = acikAday().map((k) => ({ k, y: yeri(k) })).filter((x) => x.y).map(({ k, y }) => ({ tur: "aday", id: k.id, ad: k.ad, alt: `Aday · ${adi(LASAMA, k.asama)}${y.yaklasik ? " · yeri yaklaşık" : ""}`, kisa: kisalt(k.ad), ...y }));
    harita.guncelle([...M, ...A], aday ? `aday:${aday}` : secili ? `musteri:${secili}` : null);
  }
  $("#olcu").innerHTML = Object.entries(OLCU).map(([k, [ad]]) => `<button type="button" data-o="${k}" aria-pressed="${k === olcu}">${ad}</button>`).join("");
}

/* ---------- takvim ---------- */
function takvim() {
  const bugun = gunK(Date.now()), ilk = +an(`${bugun}T12:00`) - 2 * 864e5, gunler = Array.from({ length: aralik }, (_, i) => new Date(ilk + i * 864e5));
  $("#tfiltre").innerHTML = [[14, "2 hafta"], [35, "5 hafta"]].map(([n, a]) => `<button type="button" data-g="${n}" aria-pressed="${n === aralik}">${a}</button>`).join("");
  const kayan = $("#tgovde .kay")?.scrollLeft ?? 0;
  const parca = (d, tur, ad, ip, m, kisa) => `<button type="button" class="ic ${d}" data-m="${ka(m)}" data-ip="${ka(ip)}" aria-label="${ka(ip.replaceAll("<br>", ", ").replace(/<[^>]+>/g, ""))}">${DURUM[d][0]} ${kisa || `${TUR[tur]} ${tur}`}</button>`;
  $("#tgovde").innerHTML = `<div class="kay" tabindex="0" role="region" aria-label="Takvim tablosu"><table style="min-width:${180 + aralik * 92}px"><thead><tr><th></th>${gunler.map((g) => `<th class="${gunK(g) === bugun ? "bg" : ""}">${haftaB.format(g)}<br>${gunB.format(g)}</th>`).join("")}</tr></thead><tbody>${[...V.values()].map((v) => `<tr><th scope="row">${ka(v.m.ad)}</th>${gunler.map((g) => {
    const k = gunK(g), P = v.plan.filter((p) => p.t.startsWith(k)), G = (v.ig?.medya ?? []).filter((x) => gunK(an(x.t)) === k), S = (v.ig?.story ?? []).filter((t) => gunK(an(t)) === k).length;
    const cikan = { Reels: P.filter((p) => p.son === "cikti" && p.tur === "Reels").length, Post: P.filter((p) => p.son === "cikti" && p.tur === "Post").length };
    return `<td class="${k === bugun ? "bg" : ""}">${P.map((p) => parca(p.son, p.tur, p.ad, `<b>${ka(p.ad)}</b><br>${p.tur}, ${zaman(p.t)}<br>${DURUM[p.son][1]}${p.son === "kaydi" && p.durum === "onay" ? ", onay gelmedi" : ""}`, v.m.ad)).join("")}${G.filter((x) => cikan[x.tur]-- <= 0).map((x) => parca("cikti", x.tur, x.ad, `<b>${ka(x.ad || "Yazısız paylaşım")}</b><br>${x.tur}, ${zaman(x.t)}<br>Instagram'da yayında`, v.m.ad)).join("")}${S && !P.some((p) => p.tur === "Story" && p.son === "cikti") ? parca("cikti", "Story", "", `${S} story yayında`, v.m.ad, `${TUR.Story} ${S} story`) : ""}</td>`;
  }).join("")}</tr>`).join("")}</tbody></table></div>
  <div class="lej">${["cikti", "planli", "onayli", "onay", "kaydi", "bilinmez"].map((d) => `<span class="ic ${d}">${DURUM[d].join(" ")}</span>`).join("")}<small>Çıkanlar Instagram'dan okunur: aynı gün aynı türde paylaşım varsa çıktı sayılır.</small></div>`;
  $("#tgovde .kay").scrollLeft = kayan;
}

/* ---------- grafik ---------- */
function sutun(L, W, H, birim) {
  const enb = Math.max(...L.map((x) => x.d), 0), sol = birim ? 44 : 0, ust = 8, alt = 20, w = (W - sol) / L.length, boy = H - ust - alt;
  const ad = enb ? 10 ** Math.floor(Math.log10(enb)) : 1, ust2 = enb ? Math.ceil(enb / (ad / 2)) * (ad / 2) : 1;
  return `<svg viewBox="0 0 ${W} ${H}" role="group">${birim ? [0, 0.5, 1].map((f) => `<line x1="${sol}" x2="${W}" y1="${ust + boy * (1 - f)}" y2="${ust + boy * (1 - f)}"/><text x="${sol - 6}" y="${ust + boy * (1 - f) + 4}" text-anchor="end">${say(Math.round(ust2 * f * 10) / 10)}</text>`).join("") : `<line x1="0" x2="${W}" y1="${H - alt}" y2="${H - alt}"/>`}${L.map((x, i) => {
    const h = (x.d / ust2) * boy, X = sol + i * w, r = Math.min(3, h / 2, w / 3), b = w - 2;
    return `<g class="v" data-ip="${ka(x.ip)}"><rect x="${X}" y="${ust}" width="${w}" height="${boy}" fill="transparent"/>${h > 0 ? `<path class="bar${x.b ? " bugun" : ""}" d="M${X + 1},${H - alt}v${-(h - r)}q0,${-r} ${r},${-r}h${b - 2 * r}q${r},0 ${r},${r}v${h - r}z"/>` : ""}${x.e ? `<text x="${X + (birim ? w / 2 : 0)}" y="${H - 5}" text-anchor="${birim ? "middle" : "start"}">${x.e}</text>` : ""}</g>`;
  }).join("")}</svg>`;
}
function grafik() {
  const s = $("#gsec").value, L = [...V.values()].filter((v) => v.h && (!s || v.m.ad === s)), bugun = +an(`${gunK(Date.now())}T12:00`);
  const G = Array.from({ length: 31 }, (_, i) => {
    const d = new Date(bugun - (30 - i) * 864e5), k = gunK(d), t = (a) => L.reduce((x, v) => x + (i === 30 ? v.h.bugun[a] : v.h.gun.find((g) => g.t === k)?.[a] ?? 0), 0);
    return { d, h: t("h"), c: t("c"), i };
  });
  const top = (a) => G.reduce((x, g) => x + g[a], 0), ip = (g) => `<b>${gunB.format(g.d)}${g.i === 30 ? ", bugün" : ""}</b><br>${tl(g.h)}<br>${g.c} kişi yazdı`;
  const ciz = (a) => sutun(G.map((g) => ({ d: g[a], e: (30 - g.i) % 6 ? "" : gunB.format(g.d), ip: ip(g), b: g.i === 30 })), 640, 230, 1);
  $("#ggovde").innerHTML = `<div class="gr"><div><p><b class="say">${tl(top("h"))}</b><span class="sol">günlük harcama</span></p>${ciz("h")}</div><div><p><b class="say">${say(top("c"))} kişi</b><span class="sol">günlük yazan kişi</span></p>${ciz("c")}</div></div>`;
}

/* ---------- kampanyalar ve akış ---------- */
const KOL = { m: ["Müşteri", (k) => k.m], ad: ["Kampanya", (k) => k.ad], butce: ["Günlük bütçe", (k) => k.butce], h: ["Bugün", (k) => k.h], h7: ["7 gün harcama", (k) => k.h7], c7: ["7 gün yazan", (k) => k.c7], kb: ["Kişi başı", (k) => maliyet(k.h7, k.c7) ?? -1], bitis: ["Bitiş", (k) => k.bitis ?? "9"] };
function kampanya() {
  const L = [...V.values()].flatMap((v) => (v.h?.kampanya ?? []).map((k) => ({ ...k, m: v.m.ad, borc: v.durum === "borc" }))), f = KOL[sira[0]][1];
  L.sort((a, b) => (typeof f(a) === "string" ? f(a).localeCompare(f(b), "tr") : f(a) - f(b)) * sira[1]);
  $("#kgovde").innerHTML = `<div class="kay" tabindex="0" role="region" aria-label="Kampanya tablosu"><table><thead><tr>${Object.entries(KOL).map(([k, [ad]]) => `<th aria-sort="${k === sira[0] ? (sira[1] > 0 ? "ascending" : "descending") : "none"}"><button type="button" data-s="${k}">${ad}${k === sira[0] ? (sira[1] > 0 ? " ↑" : " ↓") : ""}</button></th>`).join("")}</tr></thead><tbody>${L.map((k) => `<tr><td>${ka(k.m)}</td><td>${ka(k.ad)}${k.borc ? ` <small class="kirmizi">ödeme yüzünden duruyor</small>` : ""}</td><td>${tl(k.butce)}</td><td>${tl(k.h)}</td><td>${tl(k.h7)}</td><td>${say(k.c7)}</td><td>${k.c7 ? tl(k.h7 / k.c7) : "–"}</td><td>${k.bitis ? bitisGun(k.bitis) : "Süresiz"}</td></tr>`).join("") || `<tr><td colspan="8">Açık kampanya yok.</td></tr>`}</tbody></table></div>`;
}
function akis() {
  const L = [...V.values()].flatMap((v) => (v.ig?.medya ?? []).map((x) => ({ ...x, m: v.m.ad }))).sort((a, b) => an(b.t) - an(a.t)).slice(0, 18);
  $("#agovde").innerHTML = L.map((x) => `<a href="${ka(x.link)}" target="_blank" rel="noopener"><b>${ka(x.m)}</b> <small>${zaman(x.t)}</small><span>${TUR[x.tur]} ${ka(x.ad || "Yazısız paylaşım")}</span><small class="say">${say(x.b)} beğeni, ${say(x.y)} yorum</small></a>`).join("");
}

/* ---------- döngü ---------- */
function ciz() {
  hesapla(); farklar(); crmCiz(D, V); ozet(); yan(); haritaTaze(); takvim(); grafik(); kampanya(); akis(); durumYaz();
  const hata = D.veri.hata ?? [], u = $("#uyari");
  u.textContent = !D.canli ? `Canlı bağlantı ${D.neden === "token-yok" ? "henüz açılmadı" : "kurulamadı, Meta erişim anahtarı yenilenmeli"}. Gördüğün rakamlar ${zaman(D.veri.zaman)} kaydından.` : hata.length ? `Şu an okunamayanlar: ${hata.map((h) => `${h.m} (${h.ne.split(":")[0]})`).join(", ")}. Bu müşterilerin rakamları eksik.` : "";
  u.hidden = !u.textContent;
}
function durumYaz() {
  if (!D) return;
  const s = Math.round((Date.now() - sonOkuma) / 1000), c = $("#canli");
  c.className = D.canli && s < 180 ? "ok" : "";
  const y = D.canli ? (s < 10 ? "Canlı, az önce güncellendi" : s < 60 ? `Canlı, ${Math.floor(s / 10) * 10} saniye önce` : `Son güncelleme ${Math.floor(s / 60)} dakika önce`) : `Kayıt: ${zaman(D.veri.zaman)}`;
  if (c.lastElementChild.textContent !== y) c.lastElementChild.textContent = y;
}
async function oku() {
  if (mesgul) return false;
  mesgul = true;
  $("#yenile").disabled = true;
  try {
    const r = await fetch("/api/panel", { headers: { Authorization: `Bearer ${anahtar}` }, cache: "no-store" });
    if (r.status === 401) return "sifre";
    if (!r.ok) throw 0;
    const y = await r.json();
    if (!y.veri) return "bos";
    onceki = D?.canli ? D : null; D = y; sonOkuma = +new Date(y.canli ? y.veri.zaman : Date.now());
    return true;
  } catch { return "ag"; } finally { mesgul = false; $("#yenile").disabled = false; }
}
async function taze() {
  const s = await oku();
  await esitle();
  if (s === true) ciz(); else if (s === "sifre") cik(); else if (s) durumYaz();
}
function cik() { history.replaceState(null, "", "/panel"); sessionStorage.removeItem("fp-panel"); localStorage.removeItem("fp-panel"); location.reload(); }

async function ac(k, hatirla) {
  anahtar = k;
  const s = await oku();
  if (s !== true) return s;
  sessionStorage.setItem("fp-panel", k);
  if (hatirla) localStorage.setItem("fp-panel", k);
  $("#giris").hidden = true; $("#uyg").hidden = false;
  await crmKur({ anahtar: k, D, isler, tazele: () => { ozet(); yan(); haritaTaze(); } });
  $("#gsec").innerHTML = `<option value="">Tüm müşteriler</option>${D.musteri.filter((m) => D.veri.hesap.some((h) => h.m === m.ad)).map((m) => `<option>${ka(m.ad)}</option>`).join("")}`;
  ciz();
  import("./harita.js").then((h) => h.haritaKur({ kap: $("#alan"), tuval: $("#tuval"), etiket: $("#etiket"), sec: secHarita })).then((h) => { harita = h; haritaTaze(); }).catch((e) => {
    console.error(e);
    $("#etiket").innerHTML = `<p style="padding:90px 20px">Bu tarayıcıda 3D harita açılamadı. Diğer bölümler çalışıyor.</p>`;
  });
  sifreVarMi().then((v) => $("#sifreb").classList.toggle("eksik", v === false));
  setInterval(() => { if (!document.hidden) { durumYaz(); if (Date.now() - sonDeneme > 60e3) { sonDeneme = Date.now(); taze(); } } }, 5e3);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && Date.now() - sonDeneme > 60e3) { sonDeneme = Date.now(); taze(); } });
  return true;
}
let sonDeneme = Date.now();

/* ---------- olaylar ---------- */
$("#gf").onsubmit = async (e) => {
  e.preventDefault();
  $("#ghata").textContent = "Açılıyor…";
  // Önce kişinin belirlediği şifre denenir. Bağlantıdaki uzun anahtar da yedek olarak çalışır.
  const g = $("#sifre").value.trim(), hatirla = $("#hatirla").checked, c = await sifreCoz(g).catch(() => ({ hata: "ag" }));
  const s = c.k ? await ac(c.k, hatirla) : /^[\w-]{20,64}$/.test(g) && (await ac(g, hatirla)) === true ? true : c.hata;
  if (s !== true) $("#ghata").textContent = { sifre: "Şifre yanlış. Büyük küçük harfe dikkat et.", yok: "Henüz şifre belirlenmedi. Panel bağlantını aç, üstteki Şifre düğmesinden belirle.", cok: "Çok fazla yanlış deneme oldu. 15 dakika sonra tekrar dene." }[s] ?? "Bağlanılamadı, birazdan tekrar dene.";
};
$("#yenile").onclick = () => { sonDeneme = Date.now(); taze(); };
$("#kilit").onclick = cik;
$("#sifreb").onclick = async () => sifreEkrani(anahtar, await sifreVarMi(), () => $("#sifreb").classList.remove("eksik"));
$("#gsec").onchange = grafik;
document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  // CRM'in düğmelerini crm.js dinler.
  if (!b || b.closest("#crm")) return;
  if (b.dataset.m) { secili = null; sec(b.dataset.m, b.classList.contains("ic")); }
  else if (b.classList.contains("geri")) { if (aday) secHarita("aday", aday); else sec(secili); }
  else if (b.dataset.a) secHarita("aday", b.dataset.a);
  else if (b.dataset.y) yerKoy(b.dataset.y);
  else if (b.dataset.l) potansiyel.eylem["lead-ac"]({ dataset: { id: b.dataset.l } });
  else if (b.dataset.o) { olcu = b.dataset.o; haritaTaze(); $(`[data-o=${olcu}]`).focus(); }
  else if (b.dataset.k) harita?.kamera(b.dataset.k);
  else if (b.dataset.g) { aralik = +b.dataset.g; takvim(); }
  else if (b.dataset.s) { sira = [b.dataset.s, sira[0] === b.dataset.s ? -sira[1] : -1]; kampanya(); }
});
const ip = $("#ipucu");
const ipAc = (e) => {
  const h = e.target.closest?.("[data-ip]");
  if (!h) { ip.hidden = true; return; }
  ip.innerHTML = h.dataset.ip; ip.hidden = false;
  const r = h.getBoundingClientRect(), x = e.clientX || r.left + r.width / 2;
  ip.style.left = `${Math.min(Math.max(x - ip.offsetWidth / 2, 8), innerWidth - ip.offsetWidth - 8)}px`;
  ip.style.top = `${r.top - ip.offsetHeight - 8 < 8 ? r.bottom + 8 : r.top - ip.offsetHeight - 8}px`;
};
document.addEventListener("pointermove", ipAc);
document.addEventListener("focusin", ipAc);
document.addEventListener("scroll", () => { ip.hidden = true; }, true);

// Bağlantıdaki anahtar # işaretinden sonradır, sunucuya ve kayıtlara gitmez. Okununca adresten silinir.
const kare = new URLSearchParams(location.hash.slice(1)).get("k");
if (kare) history.replaceState(null, "", "/panel");
const kayitli = kare || sessionStorage.getItem("fp-panel") || localStorage.getItem("fp-panel");
const sifreIste = location.hash === "#sifre", s = kayitli ? await ac(kayitli) : null;
if (s === true && sifreIste) { history.replaceState(null, "", "/panel"); $("#sifreb").click(); }
if (s !== true) {
  $("#giris").hidden = false;
  if (s) $("#ghata").textContent = s === "sifre" ? "Bu bağlantı artık geçerli değil." : "Bağlanılamadı, sayfayı yenile.";
  $("#sifre").focus();
}
