// Paketler: her müşterinin paketinde ne var, fiyatı ne, imzalandı mı, ödendi mi.
// İçerik ve fiyat müşterinin kendi sayfasındaki sözleşmeden okunur (yanit.js sayfaPlan), burada elle yazılmaz. İmza müşterinin cevabından, ödeme Tahsilat'tan gelir.
import { ka, tl } from "../ortak.js";
import { liste } from "./depo.js";
import { musteriler } from "./ortam.js";
import { acikMi } from "./hatirlat.js";
import { sayfaPlan } from "./yanit.js";
import { tahsilatOku } from "./tahsilat.js";
import { hesap } from "/hafta/sozlesme-metin.js";

const para = (n) => tl(n, Number.isInteger(n) ? 0 : 2), yuv = (n) => Math.round(n * 100) / 100, gun = (t) => new Date(t).toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "long" });
const planlar = (m) => sayfaPlan(m.ad).filter((P) => P.sozlesme);
/** İmza ve ödeme, yalnız kayıtta varsa. Sözleşmeye bağlı olmayan ödeme (30 Aralık tablosu) "Ödendi" sayılmaz, alınan tutar yazılır. */
function hal(m, S) {
  const no = (x) => x === S.no || x?.startsWith(`${S.no}-`), L = liste("yanit", (k) => k.m === m.ad && k.x.tur === "sozlesme" && no(k.x.v.no) && !k.ajans?.iptal), T = tahsilatOku(m.ad), O = (T?.odeme ?? []).filter((o) => no(o.sozlesme)), diger = (T?.odeme ?? []).filter((o) => !o.sozlesme && o.alinan > 0);
  const k = L.sort((a, b) => (a.zaman < b.zaman ? 1 : -1))[0], imza = k ? `Sayfasında imzaladı, ${gun(k.zaman)}${k.ajans?.imza ? "" : ", ajans imzası bekliyor"}` : S.isaret?.imza || T?.sozlesme === "imzalandi" ? "Biz işaretledik, sayfasında imza kaydı yok" : "";
  const bitti = O.length > 0 && !O.some(acikMi), alinan = yuv(O.reduce((a, o) => a + o.alinan, 0)), odendi = bitti || (!O.length && (k?.ajans?.odeme || S.isaret?.odeme));
  return { imza, odendi, odeme: odendi ? (bitti ? `${para(yuv(O.reduce((a, o) => a + o.tutar, 0)))} alındı` : "Biz işaretledik") : alinan ? `${para(alinan)} alındı, kalanı bekliyor` : "", diger, hazir: !!T };
}
const rozet = (h) => `<span class="rz ${h.imza ? "kabul" : ""}">${h.imza ? "İmzalandı" : "İmzalanmadı"}</span> <span class="rz ${h.odendi ? "kabul" : ""}">${h.odendi ? "Ödendi" : h.odeme ? "Kısmen ödendi" : h.hazir ? "Ödenmedi" : "Ödemeye bakılıyor"}</span>`;
function fiyat(P) {
  const S = P.sozlesme; if (S.liste == null) return "Fiyat belirlenmedi"; if (P.ucretsiz) return `${P.ucretsiz.sure ? `${P.ucretsiz.sure} güne kadar ücretsiz` : "Ücretsiz dönem"}`;
  const t = hesap({ ...S, pesin: 0, ekstra: [], sure: [[1, 0]], odeme: "havale", gun: "2027-01-02" }, 1).toplam;
  return `${para(t)}, ${S.is ? "tek seferlik" : S.tekAy ? "1 ay, en çok 1 ay uzar" : "ilk ay"}, KDV dahil`;
}
const uzatma = (S) => (S.devam?.L ?? []).filter((x) => x.teyit !== false).map((x) => `${x.ay} ay ${para(x.tutar)}`).join(", ");
const konular = (S) => S.dahil ?? [[S.is ? "Yapılacak iş" : "Pakete dahil", S.is ? S.kapsam : S.temel ?? S.kapsam ?? []]];
const satir = (L) => `<dl class="satirlar">${L.filter(([, b]) => b).map(([a, b]) => `<div><dt>${a}</dt><dd>${ka(b)}</dd></div>`).join("")}</dl>`;
function ust(m, P) { const S = P.sozlesme, h = hal(m, S); return `<p>${rozet(h)}</p>${satir([["Fiyat", fiyat(P)], ["Uzatma", uzatma(S)], ["İmza", h.imza], ["Ödeme", h.odeme], ["Önceki kayıt", h.diger.map((o) => `${para(o.alinan)}${o.alinan < o.tutar ? ` / ${para(o.tutar)}` : ""} alındı (${o.ad ?? "tahsilat"})`).join(", ")], ["Müşteriye açık mı?", S.acik ? "" : "Hayır, sözleşme müşteriye kapalı"]])}`; }
/** Müşteri sayfası olmayanın paketi: meta-pano/canli/paketler.json. */
const elden = (m) => { const h = hal(m, m.paket); return `<p>${rozet(h)}</p>${satir([["Fiyat", m.paket.fiyat], ["İmza", h.imza], ["Ödeme", h.odeme], ["Kaynak", m.paket.kaynak]])}`; };
const icerik = (S) => konular(S).map(([ad, L, amac]) => `<section class="pkk"><h4>${ka(ad)}</h4>${amac ? `<small>${ka(amac)}</small>` : ""}<ul>${L.map((x) => `<li>${ka(x)}</li>`).join("")}</ul></section>`).join("");
const yok = (m) => (m.link.some(([, u]) => u.includes("/hafta?k=")) ? "Sayfası okunuyor, birazdan görünür." : "Paketi burada kayıtlı değil. Müşteri sayfası hazırlanınca içerik kendiliğinden gelir.");

export default {
  k: "paket", ad: "Paket",
  ciz(m) { const L = planlar(m); return !L.length && m.paket ? `${elden(m)}<h3 style="margin-top:26px">Pakette neler var?</h3><div class="pkl">${icerik(m.paket)}</div>` : L.length ? L.map((P) => `${ust(m, P)}<h3 style="margin-top:26px">Pakette neler var?</h3><div class="pkl">${icerik(P.sozlesme)}</div>`).join("") : `<div class="bosluk"><p>${yok(m)}</p></div>`; },
  sayfa() {
    const L = musteriler().filter((m) => m.ad !== "Fourpoint" && m.asama !== "durdu").map((m) => { const P = planlar(m), S = P[0]?.sozlesme ?? m.paket, h = S && hal(m, S); return { m, P, s: h ? !!h.imza + !!h.odendi : -1 }; }).sort((a, b) => b.s - a.s || a.m.ad.localeCompare(b.m.ad, "tr")), H = L.flatMap(({ m, P }) => P.slice(0, 1).map((p) => hal(m, p.sozlesme)));
    return `<div class="bas"><div><h2>Paketler</h2><p class="sol">${L.length} müşteri, ${H.filter((h) => h.imza).length} imzalı, ${H.filter((h) => h.odendi).length} ödenmiş sözleşme. İçerik müşterinin gördüğü sayfadan okunur.</p></div></div>
    <ul class="pks">${L.map(({ m, P }) => `<li><div class="bas"><h3><a href="#musteri/${m.kisa}/paket">${ka(m.ad)}</a></h3></div>${P.length || m.paket ? (P.length ? P : [{ sozlesme: m.paket, elden: 1 }]).map((p) => `${p.elden ? elden(m) : ust(m, p)}<p class="pkc">${konular(p.sozlesme).map(([ad]) => `<span class="ic">${ka(ad)}</span>`).join("")}</p><details><summary>${ka(m.ad)}, pakettekileri tek tek aç</summary><div class="pkl">${icerik(p.sozlesme)}</div></details>`).join("") : `<p class="sol">${yok(m)}</p>`}</li>`).join("")}</ul>`;
  },
};
