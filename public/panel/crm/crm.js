// CRM kabuğu: bölümler, müşteri kartı, yönlendirme.
//
// Yeni bir bölüm eklemek için: { k, ad, ciz(m), sayfa?, eylem?, degis?, form?, uyari?, say? } veren bir modül yaz, MODUL listesine koy.
//   ciz(m)   müşteri kartındaki sekme     sayfa()  üst menüdeki kendi sayfası (MENU'ye de ekle)
//   eylem    data-is düğmeleri            degis    data-degis seçimleri         form  data-form gönderimleri
//   uyari()  "Bugün ilgilen" satırları    say(m)   sekmedeki sayı
// Kayıtlar depo.js'ten okunur ve oraya yazılır; yeni bir `tur` için başka yerde değişiklik gerekmez.
import { $, ka, tl, waNo, kopyala } from "../ortak.js";
import * as depo from "./depo.js";
import { formAc } from "./form.js";
import { ASAMA, O, adi, musteri, musteriler } from "./ortam.js";
import durum, { acik, gecti } from "./durum.js";
import potansiyel from "./potansiyel.js";
import itibar, { google, puanYaz } from "./itibar.js";
import rakip from "./rakip.js";
import teklif from "./teklif.js";
import marka from "./marka.js";
import saglik from "./saglik.js";
import analiz from "./analiz.js";
import takvim from "./takvim.js";
import gunluk from "./gunluk.js";
import { YER_ALAN } from "./yer.js";
import yanit, { yanitKur } from "./yanit.js";
import talep from "./talep.js";
import tahsilat from "./tahsilat.js";
import pano from "./pano.js";
import paket from "./paket.js";
import yapilacak, { yapilacakCiz } from "./yapilacak.js";

const MODUL = [durum, yanit, paket, tahsilat, takvim, analiz, potansiyel, itibar, rakip, teklif, marka, saglik];
const MENU = [["", "Genel bakış"], ["takip", "Müşteri takibi"], ["bugun", "Bugünün raporu"], ["takvim", "Takvim"], ["analiz", "Analiz"], ["musteriler", "Müşteriler"], ["paketler", "Paketler"], ["potansiyel", "Potansiyel"], ["teklifler", "Teklifler"], ["tahsilat", "Tahsilat"]];
const REKLAM = { acik: "Reklam açık", kapali: "Reklam kapalı", borc: "Ödeme bekliyor", yok: "Reklam hesabı görünmüyor" };
let anahtar = "", tazele = () => {};

const KART = () => [
  { k: "asama", ad: "Durumu", tip: "sec", sec: ASAMA }, { k: "yetkili", ad: "Yetkili kişi" }, { k: "tel", ad: "Telefon", tip: "tel" }, { k: "adres", ad: "Adres" }, ...YER_ALAN,
  { k: "yonetici", ad: "Proje yöneticisi" }, { k: "ucret", ad: "Aylık ajans ücreti (TL)", tip: "sayi" }, { k: "baslangic", ad: "Başlangıç", tip: "tarih" }, { k: "bitis", ad: "Sözleşme bitişi", tip: "tarih" }, { k: "ozet", ad: "Kısaca", tip: "uzun" },
];
export const kartAdresi = (ad) => `#musteri/${ka(musteri(ad).kisa)}`;
export const crmIsler = () => (O.D ? [talep, ...MODUL, yapilacak].flatMap((x) => x.uyari?.() ?? []) : []);
/** Genel bakıştaki yan panel için kısa liste. */
export const crmBekleyen = (ad) => {
  const L = acik(ad).filter((k) => k.son !== "surekli");
  return L.length ? `<h3>Bekleyenler</h3><ul class="duz">${L.slice(0, 5).map((k) => `<li><span class="${gecti(k) ? "kirmizi" : ""}">${ka(k.ne)}</span><span class="sol">${k.kim === "biz" ? "bizden" : k.kim === "meta" ? "Meta'dan" : "müşteriden"}</span></li>`).join("")}</ul>${L.length > 5 ? `<p class="sol">ve ${L.length - 5} iş daha</p>` : ""}` : "";
};

const logo = (m, s = "") => `<span class="logo ${m.zemin ?? ""} ${s}">${m.logo ? `<img src="${ka(m.logo)}" alt="">` : ka(m.ad.split(" ").map((x) => x[0]).slice(0, 2).join(""))}</span>`;
function musterilerSayfasi() {
  const L = musteriler();
  return `<div class="bas"><h2>Müşteriler</h2><button type="button" class="ana" data-is="musteri-yeni">Müşteri ekle</button></div>
  <ul class="kartlar">${L.map((m) => { const mus = acik(m.ad, "musteri").filter((k) => k.son !== "surekli"), biz = acik(m.ad, "biz"), g = google(m.ad), gc = [...mus, ...biz].filter(gecti).length, ad = potansiyel.say(m); return `<li><a href="#musteri/${m.kisa}">${logo(m)}<div><b>${ka(m.ad)}</b><small>${ka([m.semt, m.yonetici && `Yönetici ${m.yonetici}`].filter(Boolean).join(" · "))}</small></div>${m.asama !== "aktif" ? `<span class="rz ${m.asama}">${adi(ASAMA, m.asama)}</span>` : ""}
  <dl><div><dt>Müşteriden</dt><dd>${mus.length}</dd></div><div><dt>Bizden</dt><dd>${biz.length}</dd></div><div><dt>Aday</dt><dd>${ad}</dd></div><div><dt>Google</dt><dd>${g ? puanYaz(g).split(" · ")[0] : "–"}</dd></div></dl>
  <p>${m.v ? `<i class="${m.v.durum}"></i> ${REKLAM[m.v.durum]}` : ""}${gc ? `<span class="kirmizi">${gc} işin günü geldi</span>` : ""}</p></a></li>`; }).join("")}</ul>`;
}
function kart(m, sekme) {
  const s = MODUL.find((x) => x.k === sekme) ?? MODUL[0], v = m.v;
  return `<div class="kartb">${logo(m, "iri")}<div><a href="#musteriler">Müşteriler</a><h2>${ka(m.ad)} ${m.asama !== "aktif" ? `<span class="rz ${m.asama}">${adi(ASAMA, m.asama)}</span>` : ""}</h2><p class="sol">${[m.kart.yetkili && ka(m.kart.yetkili), ka(m.adres || m.semt), m.yonetici && `Yönetici ${ka(m.yonetici)}`, v && `<i class="${v.durum}"></i> ${REKLAM[v.durum]}`, m.kart.ucret && `Ajans ücreti ${tl(m.kart.ucret)}/ay`].filter(Boolean).join(" · ")}</p>${m.kart.ozet ? `<p>${ka(m.kart.ozet)}</p>` : ""}</div>
  <div class="dugmeler">${waNo(m.tel) ? `<a class="dug" href="https://wa.me/${waNo(m.tel)}" target="_blank" rel="noopener">WhatsApp ${ka(m.tel)}</a>` : ""}${v?.ig ? `<a class="dug" href="https://www.instagram.com/${ka(v.ig.kadi)}/" target="_blank" rel="noopener">Instagram</a>` : ""}<button type="button" data-is="kart-duzenle" data-m="${ka(m.ad)}">Kartı düzenle</button></div></div>
  <nav class="sekme" aria-label="Müşteri kartı">${MODUL.map((x) => { const n = x.say?.(m); return `<a href="#musteri/${m.kisa}/${x.k}"${x === s ? ' aria-current="page"' : ""}>${x.ad}${n ? ` <span>${n}</span>` : ""}</a>`; }).join("")}</nav>
  <div class="sek">${s.ciz(m, { anahtar, yenile: ciz })}</div>`;
}
const depoNotu = () => ({
  yerel: depo.klasorOlur
    ? `<span>Yazdıkların şimdilik yalnızca bu tarayıcıda. Bilgisayarında bir klasör seç, kayıtlar orada dosya olarak dursun.</span><button type="button" class="ana" data-is="klasor-sec">Klasör seç</button>`
    : `<span>Yazdıkların yalnızca bu cihazda duruyor. Ana kayıt bilgisayarındaki Chrome ya da Edge'de.</span>`,
  izin: `<span>“${ka(depo.klasorAdi())}” klasörü için tarayıcı yeniden izin istiyor. İzin verene kadar yazdıkların bu tarayıcıda bekler.</span><button type="button" class="ana" data-is="klasor-izin">İzin ver</button>`,
  hata: `<span>“${ka(depo.klasorAdi())}” klasörüne yazılamadı. Yazdıkların bu tarayıcıda duruyor.</span><button type="button" data-is="klasor-sec">Klasörü yeniden seç</button>`,
})[depo.durum];

let sonYol = null;
function ciz() {
  const [bolum, id, sekme] = decodeURIComponent(location.hash.slice(1)).split("/"), crm = $("#crm");
  $("#menu").innerHTML = MENU.map(([k, ad]) => `<a href="#${k}"${k === bolum || (k === "musteriler" && bolum === "musteri") || (k === "teklifler" && bolum === "teklif") ? ' aria-current="page"' : ""}>${ad}</a>`).join("");
  const m = bolum === "musteri" && musteriler().find((x) => x.kisa === id);
  const ic = bolum === "musteriler" ? musterilerSayfasi() : m ? kart(m, sekme) : bolum === "takip" ? pano.sayfa(id) : bolum === "bugun" ? gunluk.sayfa({ anahtar, yenile: ciz }) : bolum === "takvim" ? takvim.sayfa(id) : bolum === "tahsilat" ? tahsilat.sayfa() : bolum === "paketler" ? paket.sayfa() : bolum === "analiz" ? analiz.sayfa() : bolum === "potansiyel" ? potansiyel.sayfa({ anahtar, yenile: ciz }) : bolum === "teklifler" ? teklif.sayfa() : bolum === "teklif" ? teklif.duzen(id) : "";
  $("#genel").hidden = Boolean(ic); crm.hidden = !ic;
  if (!ic) yapilacakCiz();
  const kaymis = crm.querySelector(".tahta,.kay")?.scrollLeft ?? 0, acikD = new Set([...crm.querySelectorAll("details[open] > summary")].map((x) => x.textContent)), odak = crm.contains(document.activeElement) ? document.activeElement : null;
  const yeri = odak && [odak.id && `#${CSS.escape(odak.id)}`, odak.dataset.is && `[data-is="${odak.dataset.is}"]${odak.dataset.id ? `[data-id="${odak.dataset.id}"]` : ""}`].find(Boolean);
  crm.innerHTML = ic ? `${depoNotu() ? `<div class="depo">${depoNotu()}</div>` : ""}${ic}${bolum === "musteriler" ? `<p class="dugmeler alt2">${depo.durum === "pc" ? `<span class="sol">Kayıtlar bu bilgisayarda, “${ka(depo.klasorAdi())}” klasöründe.</span><button type="button" class="sade" data-is="klasor-sec">Klasörü değiştir</button>` : ""}<button type="button" class="sade" data-is="yedek">CRM kayıtlarını indir</button><label class="sade">Yedekten geri yükle<input type="file" accept=".json" data-degis="yedek-al" class="gizli"></label></p>` : ""}` : "";
  const yol = location.hash;
  if (yol === sonYol) {
    for (const x of crm.querySelectorAll("details > summary")) if (acikD.has(x.textContent)) x.parentElement.open = true;
    const k = crm.querySelector(".tahta,.kay"); if (k) k.scrollLeft = kaymis;
    if (yeri) crm.querySelector(yeri)?.focus();
  } else { if (sonYol !== null && !(m && sonYol.startsWith(`#musteri/${id}`))) scrollTo(0, 0); crm.querySelector('.sekme [aria-current]')?.scrollIntoView({ block: "nearest", inline: "center" }); }
  sonYol = yol;
}
/** Panel yeni veri aldığında. Yazı yazılırken ekran değişmez. */
export function crmCiz(D, V) {
  O.D = D; O.V = V;
  if (!document.activeElement?.closest("#crm,#gunun") || !document.activeElement.matches("input,textarea,select")) ciz();
}

const EYLEM = Object.assign({
  "klasor-sec": () => depo.klasorSec().catch((e) => console.error(e)),
  "klasor-izin": () => depo.izinAl().catch((e) => console.error(e)),
  kopya: (b) => kopyala(b.dataset.metin, b.querySelector("span") ?? b),
  "kart-duzenle": (b) => { const m = musteri(b.dataset.m); formAc({ baslik: m.ad, alanlar: KART(), silinmez: m.paketli, kayit: { id: m.id, tur: "musteri", ad: m.ad, tel: m.tel, adres: m.adres, yonetici: m.yonetici, ...m.kart } }); },
  "musteri-yeni": () => formAc({ baslik: "Yeni müşteri", alanlar: [{ k: "ad", ad: "Müşteri adı", zorunlu: 1 }, { k: "semt", ad: "Semt" }, ...KART()], kayit: { tur: "musteri", asama: "baslangic" }, sonra: (k) => { location.hash = `musteri/${musteri(k.ad).kisa}`; } }),
  yedek: () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([depo.yedek()], { type: "application/json" })); a.download = "fourpoint-crm-yedek.json"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); },
}, gunluk.eylem, yapilacak.eylem, talep.eylem, ...MODUL.map((x) => x.eylem));
const DEGIS = Object.assign({ "yedek-al": async (s) => { try { depo.yedektenAl(await s.files[0].text()); } catch (e) { s.closest("p").append(` ${e.message}`); } } }, yapilacak.degis, ...MODUL.map((x) => x.degis));
const FORM = Object.assign({}, yapilacak.form, ...MODUL.map((x) => x.form));

export async function crmKur({ anahtar: k, D, isler, tazele: t }) {
  anahtar = k; tazele = t; O.D = D; O.isler = isler;
  await depo.depoKur(k, D.kayit);
  talep.kur(k);
  yanitKur(k, () => { if (!document.activeElement?.matches("#crm input,#crm textarea,#crm select")) ciz(); });
  tahsilat.kur(k, () => { if (!document.activeElement?.matches("#crm input,#crm textarea,#crm select")) ciz(); tazele(); });
  depo.degisince(() => { ciz(); tazele(); });
  addEventListener("hashchange", ciz);
  const crm = $("#crm");
  for (const kok of [crm, $("#gunun")]) {
  kok.addEventListener("click", (e) => { const b = e.target.closest("[data-is]"); if (b) EYLEM[b.dataset.is]?.(b, { kopyala, yenile: ciz }); });
  kok.addEventListener("change", (e) => { const s = e.target.closest("[data-degis]"); if (s && DEGIS[s.dataset.degis]?.(s) === "ciz") ciz(); });
  kok.addEventListener("submit", (e) => { e.preventDefault(); FORM[e.target.dataset.form]?.(e.target); });
  }
  let z = 0;
  crm.addEventListener("input", (e) => { const f = e.target.closest("[data-yaz]"); if (f) { clearTimeout(z); z = setTimeout(() => { if (f.isConnected) teklif.yazarken(f); }, 250); } });
  crm.addEventListener("dragstart", (e) => { const a = e.target.closest?.("article[data-id]"); if (a) e.dataTransfer.setData("text/fp", a.dataset.id); });
  crm.addEventListener("dragover", (e) => { if (e.target.closest("[data-asama]") && e.dataTransfer.types.includes("text/fp")) e.preventDefault(); });
  crm.addEventListener("drop", (e) => { const s = e.target.closest("[data-asama]"), kayit = depo.al(e.dataTransfer.getData("text/fp")); if (s && kayit) { e.preventDefault(); depo.yaz({ ...kayit, asama: s.dataset.asama }); } });
}
