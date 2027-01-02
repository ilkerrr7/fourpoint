// Analiz: ajansın iç raporu. Plan nasıl gidiyor, reklam sınırın neresinde, yazan kişi satışa dönüyor mu.
// `hedef` kaydı müşterinin harcama sınırını, `sonuc` kaydı bir ayın randevu ve satışını tutar; ikisi de elle girilir.
import { ka, tl, say, an, zaman, goreli, gunK } from "../ortak.js";
import { al, liste } from "./depo.js";
import { formAc } from "./form.js";
import { O, bugun, musteri, musteriler } from "./ortam.js";
import { cubuklar } from "./cizim.js";

const AY = new Intl.DateTimeFormat("tr-TR", { month: "long", year: "numeric", timeZone: "UTC" }), ayAd = (t) => AY.format(new Date(`${t}-15T12:00Z`));
const yuzde = (a, b) => (b ? Math.round((a / b) * 100) : null), yz = (n) => (n == null ? "–" : `%${say(n)}`), bol = (a, b) => (b ? a / b : null), para = (n) => (n == null ? "–" : tl(n));
const PLAN = [["cikti", "Çıktı"], ["planli", "Planlandı"], ["onayli", "Onaylı, kurulmadı"], ["onay", "Onay bekliyor"], ["kaydi", "Kaydı"], ["bilinmez", "Doğrulanamıyor"]];

const hedefId = (m) => `hedef-${m.kisa}`, sonucId = (m, ay) => `sonuc-${m.kisa}-${ay}`;
const hedefAl = (m) => al(hedefId(m)) ?? null, sonucAl = (m, ay) => al(sonucId(m, ay)) ?? null;
const HEDEF = [
  { k: "sinir", ad: "Reklam harcama sınırı (TL)", tip: "sayi", ipucu: "Bu tutar aşılınca ya da aşılacak gibi olunca uyarı düşer. Meta'daki reklamı durdurmaz." },
  { k: "donem", ad: "Sınır ne için", tip: "sec", sec: [["ay", "Aylık"], ["hafta", "Haftalık"]] },
  { k: "kisi", ad: "Yazan kişi başına en çok (TL)", tip: "sayi" },
  { k: "not", ad: "Not", tip: "uzun" },
];
const SONUC = [
  { k: "randevu", ad: "Reklamdan gelen randevu", tip: "sayi", adim: 1 },
  { k: "satis", ad: "Reklamdan gelen satış", tip: "sayi", adim: 1 },
  { k: "ciro", ad: "Bu satışların tutarı (TL)", tip: "sayi" },
  { k: "not", ad: "Not", tip: "uzun" },
];

/** Dönemin başından bugüne harcama ve bu hızla dönem sonu. Hız, son 7 tam günün ortalamasıdır. */
function harcama(m) {
  const h = m.v?.h;
  if (!h) return null;
  const hd = hedefAl(m), donem = hd?.donem === "hafta" ? "hafta" : "ay", b = bugun(), g = new Date(`${b}T12:00Z`);
  const bas = donem === "ay" ? `${b.slice(0, 7)}-01` : gunK(+g - ((g.getUTCDay() + 6) % 7) * 864e5);
  const kalan = donem === "ay" ? new Date(Date.UTC(g.getUTCFullYear(), g.getUTCMonth() + 1, 0)).getUTCDate() - g.getUTCDate() : 6 - ((g.getUTCDay() + 6) % 7);
  const oldu = h.gun.reduce((t, x) => (x.t >= bas && x.t < b ? t + x.h : t), 0) + h.bugun.h;
  const hiz = m.v.durum === "acik" ? m.v.h7 / 7 : 0, sinir = hd?.sinir || null;
  return { donem, oldu, sonunda: oldu + hiz * kalan, kalan, sinir, oran: yuzde(oldu, sinir), hedefKisi: hd?.kisi || null, not: hd?.not, butce: h.kampanya.reduce((t, k) => t + k.butce, 0), ileri: h.kampanya.reduce((t, k) => t + (k.ileri ?? 0), 0) };
}
/** Satış sonucu girilmiş ayların toplamı. Yalnızca o ayların harcaması ve yazanı sayılır. */
function satis(m) {
  const t = { ay: 0, h: 0, c: 0, randevu: 0, satis: 0, ciro: 0 };
  for (const a of m.v?.h?.derin?.ay ?? []) { const s = sonucAl(m, a.t); if (s?.satis != null) { t.ay++; t.h += a.h; t.c += a.c; t.randevu += s.randevu ?? 0; t.satis += s.satis; t.ciro += s.ciro ?? 0; } }
  return t.ay ? t : null;
}
const planSay = (P) => Object.fromEntries(PLAN.map(([k]) => [k, P.filter((p) => p.son === k).length]));
const reklamli = () => musteriler().filter((m) => m.v?.h);

function sinirUyari(m) {
  const x = harcama(m);
  if (!x?.sinir) return null;
  const d = x.donem === "ay" ? "Aylık" : "Haftalık";
  if (x.oldu >= x.sinir) return { o: 1, b: `${d} reklam sınırı aşıldı`, a: `${tl(x.oldu)} harcandı, sınır ${tl(x.sinir)}` };
  if (x.sonunda > x.sinir) return { o: 2, b: `${d} reklam sınırı aşılacak`, a: `Bu hızla ${tl(x.sonunda)}, sınır ${tl(x.sinir)}` };
  return null;
}
function bulgular(m) {
  const L = O.isler().filter((x) => x.ad === m.ad && !x.crm).map(({ o, b, a }) => ({ o, b, a })), d = m.v?.h?.derin, x = harcama(m), s = sinirUyari(m);
  if (s) L.push(s);
  if (x && !x.sinir) L.push({ o: 4, b: "Harcama sınırı belirlenmemiş", a: m.v.h.ust ? `Meta'da kurulu sınır ${tl(m.v.h.ust)}` : "Meta'da da üst sınır yok, bütçe açık kaldıkça harcar" });
  const m7 = bol(m.v?.h7, m.v?.c7);
  if (x?.hedefKisi && m7 > x.hedefKisi) L.push({ o: 2, b: "Yazan kişi hedeften pahalı", a: `Son 7 gün ${tl(m7)}, hedef ${tl(x.hedefKisi)}` });
  if (d) {
    const ort = bol(d.toplam.h, d.toplam.c), acik = new Set(m.v.h.kampanya.map((k) => k.id)), kotu = d.kamp.filter((k) => acik.has(k.id) && k.h > 500 && ort && (k.c ? k.h / k.c > ort * 1.6 : k.h > ort * 2)).sort((a, b) => b.h - a.h)[0];
    if (kotu) L.push({ o: 3, b: "Pahalı çalışan reklam", a: `“${kotu.ad}”: ${kotu.c ? `kişi başı ${tl(kotu.h / kotu.c)}` : `${tl(kotu.h)} harcadı, kimse yazmadı`}, hesap ortalaması ${tl(ort)}` });
    if (d.toplam.c >= 20 && d.toplam.uc / d.toplam.c < 0.3) L.push({ o: 3, b: "Yazanların çoğu konuşmayı bırakıyor", a: `Üç mesaja ulaşan ${yz(yuzde(d.toplam.uc, d.toplam.c))}. İlk cevabın hızına ve metnine bakılmalı` });
    if (!satis(m)) L.push({ o: 4, b: "Satış sonucu girilmemiş", a: "Müşteriden kaç kişinin geldiği öğrenilmeden satışa dönme hesaplanamaz" });
  }
  return L.sort((a, b) => a.o - b.o);
}

/** Tek değerli gösterge: dolu kısım harcanan, çizgi dönem sonu tahmini. */
function olcek(x) {
  const enb = Math.max(x.sinir, x.sonunda, x.oldu), p = (n) => `${Math.min(100, (n / enb) * 100)}%`, d = x.oldu >= x.sinir ? "asti" : x.sonunda > x.sinir ? "yakin" : "";
  return `<div class="olcek ${d}" role="img" aria-label="${ka(`${tl(x.oldu)} harcandı, sınır ${tl(x.sinir)}`)}"><i style="width:${p(x.oldu)}"></i><b style="left:${p(x.sinir)}"></b></div><p class="olceky"><span>${yz(x.oran)} kullanıldı</span><span>Sınır ${tl(x.sinir)}</span></p>`;
}
const planCubuk = (P, kisa) => { const n = planSay(P); return P.length ? `<div class="planc" role="img" aria-label="${PLAN.filter(([k]) => n[k]).map(([k, ad]) => `${n[k]} ${ad.toLocaleLowerCase("tr")}`).join(", ")}">${PLAN.filter(([k]) => n[k]).map(([k, ad]) => `<i class="${k}" style="flex:${n[k]}" data-ip="${n[k]} ${ad}"></i>`).join("")}</div>${kisa ? "" : `<p class="planl">${PLAN.filter(([k]) => n[k]).map(([k, ad]) => `<span><i class="${k}"></i>${n[k]} ${ad}</span>`).join("")}</p>`}` : ""; };
const kutu = (ad, b, alt = "") => `<div><span class="sol">${ad}</span><b class="say">${b}</b><small>${alt}</small></div>`;
const kaydir = (ad, ic) => `<div class="kay" tabindex="0" role="region" aria-label="${ad}">${ic}</div>`;

function reklamBolumu(m) {
  const h = m.v.h, x = harcama(m), ay = x.donem === "ay";
  return `<section><div class="bas"><h3>Harcama ve sınır</h3><button type="button" data-is="hedef-ac" data-m="${ka(m.ad)}">${x.sinir ? "Sınırı değiştir" : "Sınır belirle"}</button></div>
  <p class="buyuk kb"><b class="say">${tl(x.oldu)}</b><span>${ay ? "bu ay harcandı" : "bu hafta harcandı"}${x.kalan && x.sonunda > x.oldu ? `<br><small>bu hızla ${ay ? "ay" : "hafta"} sonunda ${tl(x.sonunda)}</small>` : ""}</span></p>
  ${x.sinir ? olcek(x) : ""}
  <dl class="satirlar"><div><dt>Açık reklamların günlük bütçesi</dt><dd>${tl(x.butce)}</dd></div><div><dt>Bugün harcanan</dt><dd>${tl(h.bugun.h)}</dd></div><div><dt>Önümüzdeki 30 gün, bu ayarlarla en çok</dt><dd>${tl(x.ileri)}</dd></div><div><dt>Ödenecek reklam bakiyesi</dt><dd class="${m.v.durum === "borc" ? "kirmizi" : ""}">${tl(h.bakiye, 2)}</dd></div><div><dt>Meta'da kurulu üst sınır</dt><dd>${h.ust ? tl(h.ust) : "Yok"}</dd></div>${x.hedefKisi ? `<div><dt>Yazan kişi başına hedef</dt><dd>${tl(x.hedefKisi)}</dd></div>` : ""}</dl>
  ${m.v.durum === "borc" ? `<p class="sol">Reklam ödeme yüzünden duruyor. Ödeme gelince bu bütçelerle yeniden harcamaya başlar.</p>` : ""}${x.not ? `<p class="sol">${ka(x.not)}</p>` : ""}</section>`;
}
function huniBolumu(m) {
  const d = m.v.h.derin;
  if (!d) return `<section><h3>Mesajdan satışa</h3><p class="bos">Bu bölümün verisi şu an okunamadı.</p></section>`;
  const t = d.toplam, s = satis(m);
  return `<section><h3>Mesajdan satışa, son 30 gün</h3><p>${say(t.gor)} kişi reklamı gördü, ${say(t.c)} kişi yazdı.</p>
  ${cubuklar([["Yazan", t.c], ["2+ mesaj yazan", t.iki], ["3+ mesaj yazan", t.uc]].map(([ad, n], i) => ({ ad, n, yaz: i ? `${say(n)} · ${yz(yuzde(n, t.c))}` : say(n), biz: 1 })))}
  <dl class="satirlar"><div><dt>Yazan kişi başına</dt><dd>${para(bol(t.h, t.c))}</dd></div><div><dt>3+ mesaj yazan başına</dt><dd>${para(bol(t.h, t.uc))}</dd></div>
  <div><dt>Satışa dönme${s ? `, sonucu girilen ${s.ay} ay` : ""}</dt><dd>${s ? yz(yuzde(s.satis, s.c)) : "Bilinmiyor"}</dd></div>${s ? `<div><dt>Bir satışın reklam maliyeti</dt><dd>${para(bol(s.h, s.satis))}</dd></div>${s.ciro ? `<div><dt>1 TL reklama karşı ciro</dt><dd>${tl(bol(s.ciro, s.h) ?? 0, 1)}</dd></div>` : ""}` : ""}</dl>
  ${s ? "" : `<p class="sol">Meta yazan kişiyi görür, salonda ödeme yapanı görmez. Müşteriden ay sonunda kaç randevu ve satış geldiğini öğrenip aşağıdaki tabloya gir.</p>`}</section>`;
}
function aylar(m) {
  const L = [...(m.v.h.derin?.ay ?? [])].reverse();
  if (!L.length) return "";
  return `<h3>Aylara göre</h3>${kaydir("Aylara göre tablo", `<table class="tablo ayt"><thead><tr><th>Ay</th><th>Harcama</th><th>Yazan</th><th>Kişi başı</th><th>3+ mesaj</th><th>Randevu</th><th>Satış</th><th>Satışa dönme</th><th>Satış başı reklam</th><th></th></tr></thead><tbody>${L.map((a) => { const s = sonucAl(m, a.t); return `<tr><th scope="row">${ayAd(a.t)}${a.t === bugun().slice(0, 7) ? `<small>sürüyor</small>` : ""}</th><td>${tl(a.h)}</td><td>${say(a.c)}</td><td>${para(bol(a.h, a.c))}</td><td>${say(a.uc)}<small> ${yz(yuzde(a.uc, a.c))}</small></td><td>${s?.randevu != null ? say(s.randevu) : "–"}</td><td>${s?.satis != null ? say(s.satis) : "–"}</td><td>${s?.satis != null ? yz(yuzde(s.satis, a.c)) : "–"}</td><td>${s?.satis ? tl(a.h / s.satis) : "–"}</td><td><button type="button" class="sade" data-is="sonuc-ac" data-m="${ka(m.ad)}" data-ay="${a.t}" data-id="${a.t}">${s ? "Düzelt" : "Sonuç gir"}</button></td></tr>`; }).join("")}</tbody></table>`)}`;
}
function kampanyalar(m) {
  const d = m.v.h.derin, L = [...(d?.kamp ?? [])].filter((k) => k.h > 0).sort((a, b) => b.h - a.h), acik = new Map(m.v.h.kampanya.map((k) => [k.id, k])), satir = (k) => { const a = acik.get(k.id); return `<tr><th scope="row">${ka(k.ad)}<small>${a ? `${m.v.durum === "borc" ? "Ödeme bekliyor" : "Açık"}, günde ${tl(a.butce)}` : "Kapalı"}</small></th><td>${tl(k.h)}</td><td>${say(k.c)}</td><td>${para(bol(k.h, k.c))}</td><td>${say(k.uc)}<small> ${yz(yuzde(k.uc, k.c))}</small></td><td>${para(bol(k.h, k.uc))}</td></tr>`; };
  if (!L.length) return "";
  const tablo = (S) => kaydir("Reklam tablosu", `<table class="tablo kmt"><thead><tr><th>Reklam</th><th>Harcama</th><th>Yazan</th><th>Kişi başı</th><th>3+ mesaj</th><th>3+ mesaj başı</th></tr></thead><tbody>${S.map(satir).join("")}</tbody></table>`);
  return `<h3>Hangi reklam işe yarıyor, son 30 gün</h3>${tablo(L.slice(0, 8))}${L.length > 8 ? `<details><summary>Az harcayan ${L.length - 8} reklam daha</summary>${tablo(L.slice(8))}</details>` : ""}`;
}
function planBolumu(m) {
  const P = m.v?.plan ?? [], ig = m.v?.ig, simdi = Date.now(), sira = P.filter((p) => +an(p.t) > simdi && p.son !== "cikti").slice(0, 5), kay = P.filter((p) => p.son === "kaydi"), n = planSay(P), hafta = P.filter((p) => +an(p.t) > simdi && +an(p.t) < simdi + 7 * 864e5), ad = Object.fromEntries(PLAN);
  const ort = ig?.medya.length ? ig.medya.reduce((t, x) => t + x.b + x.y, 0) / ig.medya.length : null, tur = (t) => ig.medya.filter((x) => x.tur === t).length;
  return `<div class="ikilik"><section><h3>Plan ve takvim</h3>${P.length ? `<p>${P.length} içerikten ${n.cikti} tanesi çıktı. ${n.onay ? `${n.onay} tanesi müşteriden onay bekliyor.` : "Onay bekleyen yok."} Önümüzdeki 7 günde ${hafta.length} içerik var${hafta.some((p) => p.son === "onay") ? `, ${hafta.filter((p) => p.son === "onay").length} tanesi onaysız` : ""}.</p>${planCubuk(P)}
  <ul class="duz2">${[...kay.slice(0, 4), ...sira].map((p) => `<li><span>${ka(p.ad)}<small>${p.tur}, ${zaman(p.t)}</small></span><span class="ic ${p.son}">${ad[p.son]}</span></li>`).join("")}</ul>` : `<p class="bos">Bu müşterinin takvimi yok.</p>`}</section>
  <section><h3>Instagram, son 30 gün</h3>${ig ? `<dl class="satirlar"><div><dt>Takipçi</dt><dd>${say(ig.takipci)}</dd></div><div><dt>Reels</dt><dd>${tur("Reels")}</dd></div><div><dt>Post</dt><dd>${tur("Post")}</dd></div><div><dt>Paylaşım başına beğeni ve yorum</dt><dd>${ort == null ? "–" : say(Math.round(ort))}</dd></div><div><dt>Son paylaşım</dt><dd>${ig.son ? goreli(ig.son) : "–"}</dd></div></dl>` : `<p class="bos">Instagram hesabı okunamadı.</p>`}</section></div>`;
}

const bulguListe = (L, adli) => `<ul class="canliuy">${L.map((x) => `<li class="${x.o < 2 ? "kotu" : x.o > 3 ? "bilgi" : ""}">${adli ? `<a href="#musteri/${x.kisa}/analiz">${ka(x.ad)}</a> ` : ""}<b>${ka(x.b)}</b> ${ka(x.a)}</li>`).join("")}</ul>`;

const modul = {
  k: "analiz", ad: "Analiz",
  ciz(m) {
    const B = bulgular(m);
    return `${B.length ? bulguListe(B) : m.v ? `<p class="sol">Acil bakılacak bir şey görünmüyor.</p>` : ""}
    ${m.v?.h ? `<div class="ikilik">${reklamBolumu(m)}${huniBolumu(m)}</div>${aylar(m)}${kampanyalar(m)}` : `<div class="bosluk"><p>${ka(m.ad)} için bağlı reklam hesabı yok, harcama ve satış analizi yapılamıyor.</p></div>`}
    ${m.v ? planBolumu(m) : ""}`;
  },
  sayfa() {
    const R = reklamli(), H = musteriler().filter((m) => m.v && m.ad !== "Fourpoint"), T = R.map((m) => m.v.h.derin?.toplam).filter(Boolean), t = (k) => T.reduce((a, x) => a + x[k], 0), sinirli = R.filter((m) => hedefAl(m)?.sinir).length, sonuclu = R.filter(satis).length;
    const plan = H.flatMap((m) => m.v.plan), n = planSay(plan), enb = Math.max(...R.map((m) => bol(m.v.h.derin?.toplam.h, m.v.h.derin?.toplam.c) ?? 0), 1);
    const B = H.flatMap((m) => bulgular(m).filter((x) => x.o < 4).map((x) => ({ ...x, ad: m.ad, kisa: m.kisa }))).sort((a, b) => a.o - b.o);
    return `<div class="bas"><h2>Analiz</h2><p class="sol">Yalnızca Fourpoint görür. Reklam sayıları son 30 günün.</p></div>
    <div class="ozet5">${kutu("Reklam harcaması", tl(t("h")), `${R.length} reklam hesabı`)}${kutu("Yazan", `${say(t("c"))} kişi`, `kişi başı ${para(bol(t("h"), t("c")))}`)}${kutu("3+ mesaj yazan", yz(yuzde(t("uc"), t("c"))), `${say(t("uc"))} kişi, kişi başı ${para(bol(t("h"), t("uc")))}`)}${kutu("Takvim", `${n.cikti}/${plan.length} çıktı`, `${n.onay} onay bekliyor, ${n.kaydi} kaydı`)}${kutu("Eksik bilgi", `${R.length - sonuclu} müşteri`, `satış sonucu yok, ${R.length - sinirli} tanesinde sınır yok`)}</div>
    ${kaydir("Müşteri karşılaştırması", `<table class="tablo ant"><thead><tr><th>Müşteri</th><th>Takvim</th><th>Harcama ve sınır</th><th>Günlük bütçe</th><th>Yazan</th><th>Kişi başı</th><th>3+ mesaj</th><th>Satışa dönme</th></tr></thead><tbody>${H.map((m) => {
      const x = harcama(m), d = m.v.h?.derin?.toplam, s = satis(m), P = m.v.plan, c = planSay(P), kb = d && bol(d.h, d.c);
      return `<tr><th scope="row"><a href="#musteri/${m.kisa}/analiz">${ka(m.ad)}</a><small><i class="${m.v.durum}"></i> ${{ acik: "Reklam açık", kapali: "Reklam kapalı", borc: "Ödeme bekliyor", yok: "Reklam hesabı yok" }[m.v.durum]}</small></th>
      <td class="pl">${P.length ? `${planCubuk(P, 1)}<small>${P.length} içerik, ${c.onay} onay bekliyor</small>` : "–"}</td>
      <td class="pl">${x ? `${tl(x.oldu)}<small>${x.donem === "ay" ? "bu ay" : "bu hafta"}${x.sinir ? `, sınır ${tl(x.sinir)}` : ", sınır yok"}</small>` : "–"}</td><td>${x ? tl(x.butce) : "–"}</td><td>${d ? say(d.c) : "–"}</td>
      <td class="olc">${kb ? `<i style="width:${(kb / enb) * 100}%"></i>${tl(kb)}` : "–"}</td><td>${d ? yz(yuzde(d.uc, d.c)) : "–"}</td><td>${s ? yz(yuzde(s.satis, s.c)) : d ? `<a href="#musteri/${m.kisa}/analiz">Sonuç gir</a>` : "–"}</td></tr>`;
    }).join("")}</tbody></table>`)}
    ${B.length ? `<h3>Dikkat edilecekler</h3>${bulguListe(B, 1)}` : ""}`;
  },
  eylem: {
    "hedef-ac": (b) => { const m = musteri(b.dataset.m); formAc({ baslik: `${m.ad}, harcama sınırı`, alanlar: HEDEF, silinmez: !hedefAl(m), kayit: { tur: "hedef", m: m.ad, donem: "ay", ...hedefAl(m), id: hedefId(m) } }); },
    "sonuc-ac": (b) => { const m = musteri(b.dataset.m), ay = b.dataset.ay, s = sonucAl(m, ay); formAc({ baslik: `${m.ad}, ${ayAd(ay)} sonucu`, alanlar: SONUC, silinmez: !s, kayit: { tur: "sonuc", m: m.ad, ay, ...s, id: sonucId(m, ay) } }); },
  },
  uyari: () => reklamli().flatMap((m) => { const s = sinirUyari(m); return s ? [{ ...s, ad: m.ad, crm: 1 }] : []; }),
};
export default modul;
