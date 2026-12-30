// Müşterinin gördüğü rapor sayfası: /rapor?k=<kod>. Veriyi kodla çözer, durakları kurar, yazıları yanındaki karta yazar.
// Derleme: npm i --no-save three@0.188.0 esbuild && npx esbuild araclar/rapor3b/sayfa.js --bundle --minify --format=esm --outfile=public/rapor/sayfa.js
import { coz, DURUM, ozet, PAKET, WA } from "../../public/rapor/veri.js";

const $ = (s) => document.querySelector(s);
const ka = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const kod = new URLSearchParams(location.search).get("k") ?? "";
const wa = (m) => `https://wa.me/${WA}?text=${encodeURIComponent(m)}`;
const tl = (n) => `${Math.round(n).toLocaleString("tr-TR")} TL`;

async function veriAl() {
  if (!/^[a-z0-9]{16,40}$/.test(kod)) throw new Error("kod");
  const h = await ozet(kod);
  // Önce Cloudflare'deki güncel kayıt, ulaşılamazsa sitedeki kopya (varsa).
  for (const is of [() => fetch("/api/rapor", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kod }) }), () => fetch(`/rapor/v/${h}.json`)]) {
    try { const y = await is(); if (y.ok) return JSON.parse(new TextDecoder().decode(await coz(kod, await y.json()))); } catch { /* sıradaki kaynak denenir */ }
  }
  throw new Error("yok");
}

/** Raporun bütün metni, durak durak. Üç boyutlu sahne, düz metin görünümü ve yazdırma aynı listeyi kullanır. */
function duraklar(v) {
  const D = [{ k: "karsilama", kisa: "Giriş", baslik: `${v.ad} marka itibar ve sağlık testi`, giris: v.giris, sec: [] }];
  if (v.sayi?.length) D.push({ k: "sayi", kisa: "Sayılar", baslik: "Bugünkü sayılarınız", giris: v.sayiGiris ?? "Müşterinizin sizi ararken gördükleri.", sec: v.sayi.map(([ad, t]) => ({ ad, metin: t })) });
  if (v.salon?.length) {
    const S = [...v.salon].sort((a, b) => b[2] - a[2]), en = S.map((s) => s[1]).sort().at(-1);
    D.push({ k: "cevre", kisa: "Çevreniz", baslik: v.cevre.baslik, giris: v.cevre.giris, bulgu: v.cevre.bulgu, enPuan: en, not: `Sütunların boyu Google yorum sayısıdır. Mavi sütun sizsiniz, açık mavi olanlar puanı ${en} olan diğer işletmeler.`, tablo: ["İşletme", "Yorum", "Puan"], sec: S.map(([ad, puan, n], i) => ({ ad, puan, n, biz: ad === v.ad, etiket: ad, ust: ad === v.ad ? "Sizin işletmeniz" : `Yorum sayısında ${i + 1}. sırada`, satir: [["Google yorumu", n], ["Google puanı", puan]] })) });
  }
  if (v.saglik?.length) D.push({ k: "saglik", kisa: "Dijital sağlık", baslik: "İşletmenizin dijital sağlığı", giris: `${v.saglik.length} konuya baktık. Açık mavi iyi giden, mavi takip edilen, lacivert büyüme fırsatı olan konular.`, sec: Object.keys(DURUM).flatMap((d) => v.saglik.filter((s) => s.d === d)).map((s) => ({ d: s.d, ad: s.ad, ust: DURUM[s.d][0], satir: [["Bugün", s.bugun], ["Hedef", s.hedef], ["Biz ne yaparız", s.isimiz], ["Sizden", s.siz], ["Hangi pakette", s.paket]] })) });
  if (v.plan?.length) D.push({ k: "plan", kisa: "İlk 2 ay", baslik: "İlk 2 ayda ne yaparız", giris: "Yapılacak işler seçtiğiniz pakete göre değişir. Onayınız olmadan hiçbir şey yayınlanmaz.", sec: v.plan.map(([ad, metin]) => ({ ad, metin })) });
  if (v.yol) {
    const { bugun, haftada, orta } = v.yol, ay = [0, 1, 2, 3, 4, 5, 6].map((i) => bugun + Math.round((haftada * 13) / 3) * i), gec = orta ? ay.findIndex((n) => n >= orta) : -1;
    D.push({ k: "yol", kisa: "Yorum hedefi", baslik: orta && gec > 0 ? `Haftada ${haftada} yorumla ${orta} yoruma giden yol` : `Haftada ${haftada} yeni yorum`, giris: `2. ayın sonunda hedef ${ay[2]} yorum.${gec > 0 ? ` Çevrenin orta değerine ${gec}. ayda ulaşılır.` : ""}`, not: `${orta ? `Gri çizgi çevrenin orta değeri, ${orta} yorum. ` : ""}Bu bir hedeftir, sonuç garantisi değildir. Yalnız gerçek müşterilerden, karşılığında bir şey vermeden yorum istenir.`, sec: ay.map((n, i) => ({ n, ust: i ? `${i}. ayın sonu, hedef` : "Bugün", ad: `${n} Google yorumu`, satir: orta ? [["Çevrenin orta değeri", n >= orta ? `${orta}, geçildi` : `${orta}, ${orta - n} yorum kaldı`]] : [] })) });
  }
  if (v.istek?.length) D.push({ k: "istek", kisa: "Sizden", baslik: "Sizden üç şey isteriz", giris: "Gerisini biz yaparız.", sec: v.istek.map(([ad, metin]) => ({ ad, metin })) });
  const o = v.fiyat?.oneri ?? 1;
  D.push({ k: "paket", kisa: v.fiyat ? "Teklifiniz" : "Paketler", baslik: v.fiyat ? "Size özel teklifimiz" : "Size uygun olanı seçin", giris: v.fiyat ? "" : "Bir pakete dokunun, süreyi seçin, fiyatı WhatsApp’tan yazalım. Hizmetleri tek tek de alabilirsiniz.", oneri: o, sec: PAKET.map(([ad, liste], i) => ({ ad, kisa: ["Reklam", "+ Çekim", "Hepsi"][i], ust: i === o ? "Size önerimiz" : "Paket", liste, paket: true })) });
  D.push({ k: "ozel", kisa: "Son söz", baslik: v.ozel?.baslik ?? "Konuşalım", giris: v.ozel?.metin ?? "Sorunuz varsa yazın ya da arayın.", ust: v.ozel ? `${v.ad} için` : "", not: v.ozel?.not, son: true, sec: [] });
  return D;
}

let sure = 2, tek = false, S = null, D = [], v = null;
const satirlar = (s) => `${s.metin ? `<p>${ka(s.metin)}</p>` : ""}${s.satir?.length ? `<dl>${s.satir.map(([a, b]) => `<dt>${ka(a)}</dt><dd>${ka(b)}</dd>`).join("")}</dl>` : ""}${s.liste ? `<ul>${s.liste.map((x) => `<li>${ka(x)}</li>`).join("")}</ul>` : ""}`;
const sureler = () => v.fiyat?.sure ?? [[1, 0], [2, 10], [3, 0], [6, 0]];
/** Seçimin hesabı. İndirimler liste fiyatından düşer, KDV sonradan eklenir. */
function hesap(j, ay = sure, tekCekim = tek) {
  const f = v.fiyat, liste = f.paket[j], ind = (f.sure.find(([a]) => a === ay)?.[1] ?? 0) + (tekCekim ? f.tek : 0), aylik = (liste * (100 - ind)) / 100;
  return { liste, ind, aylik, toplam: aylik * ay * 1.2 };
}
/** Paket kartı: fiyat varsa büyük yazılır, süre ve ödeme seçildikçe değişir. */
function paketKart(j) {
  const [ad, liste] = PAKET[j], f = v.fiyat, d = (k, deger, acik, yazi) => `<button type="button" data-${k}="${deger}" aria-pressed="${acik}">${yazi}</button>`;
  const h = f && hesap(j), sec = `${ad}, ${sure} ay${f ? `, ${tek ? "tek çekim" : "taksitli"}, toplam ${tl(h.toplam)} KDV dahil` : ""}`;
  return `<section><small>${j === (f?.oneri ?? 1) ? "Size önerimiz" : "Paket"}</small><h2>${ka(ad)}</h2>${f ? `<p class="fiyat">${h.ind ? `<s>${tl(h.liste)}</s>` : ""}<strong>${tl(h.aylik)}</strong><span>aylık, + KDV${h.ind ? `. %${h.ind} indirimli` : ""}</span></p>` : ""}
  <div class="c">${sureler().map(([a, i]) => d("sure", a, a === sure, `${a} ay${i ? `, %${i} indirim` : ""}`)).join("")}</div>${f ? `<div class="c">${d("tek", 0, !tek, "Karta taksit")}${d("tek", 1, tek, `Tek çekim, ek %${f.tek}`)}</div><p>${sure} ayın peşin toplamı <b>${tl(h.toplam)}</b>, KDV dahil. ${tek ? "Kartınızdan tek seferde çekilir." : "Kartınıza 3, 6, 9 veya 12 taksit yapılır."}</p><p class="k">İlk 90 günde bırakırsanız kullandığınız ayları ödersiniz, kalan tutarın %${f.cayma}’si cayma bedelidir. 90 günden sonra cayma bedeli yoktur. Reklam bütçesi ayrıdır, Meta’ya siz ödersiniz.</p>` : ""}
  <ul>${liste.map((x) => `<li>${ka(x)}</li>`).join("")}</ul><a class="ana" target="_blank" rel="noopener" href="${ka(wa(`Merhaba, ${v.ad} için yazıyorum. Seçimim: ${sec}.${f ? " Görüşebilir miyiz?" : " Fiyat alabilir miyim?"}`))}">${f ? "Bu teklifi WhatsApp’tan yazın" : "Fiyatı WhatsApp’tan isteyin"}</a></section>`;
}
/** İsteyen için geri kalan her şey: diğer paketler, tek tek hizmetler. */
const digerleri = (j) => (v.fiyat ? `<details><summary>Diğer paketler ve tek tek hizmetler</summary>${PAKET.map(([ad], i) => (i === j ? "" : `<button type="button" class="satir" data-paket="${i}"><span>${ka(ad)}</span><b>${tl(hesap(i).aylik)}</b></button>`)).join("")}${v.fiyat.tekil.map(([ad, n, don]) => `<p class="satir"><span>${ka(ad)}<small>${ka(don)}</small></span><b>${tl(n)}</b></p>`).join("")}<p class="k">Fiyatlar + KDV. Paket fiyatları seçtiğiniz süreye göre aylıktır.</p></details>` : "");
const pdfDugme = () => `<button type="button" data-is="pdf">Raporu PDF olarak indirin</button>`;

function kart(i, j) {
  const d = D[i], s = d.sec[j], n = d.sec.length;
  $("#kart").innerHTML = `${d.ust ? `<small>${ka(d.ust)}</small>` : ""}<h1>${ka(d.baslik)}</h1>${d.giris ? `<p>${ka(d.giris)}</p>` : ""}
  ${d.k === "paket" ? (s || v.fiyat ? paketKart(j < 0 ? d.oneri : j) + digerleri(j < 0 ? d.oneri : j) : "") : s ? `<section><small>${ka(s.ust ?? `${j + 1} / ${n}`)}</small><h2>${ka(s.ad)}</h2>${satirlar(s)}</section>` : (d.bulgu ?? d.sec.filter((x) => x.metin).map((x) => [x.ad, x.metin])).map(([a, b]) => `<h2>${ka(a)}</h2><p>${ka(b)}</p>`).join("")}
  ${n ? `<div class="gez">${s ? `<button type="button" data-is="onceki">Önceki</button>` : ""}<button type="button" data-is="sonraki">${s ? "Sonraki" : "Tek tek bakın"}</button></div>` : ""}
  ${i === 0 ? `<div class="c">${v.fiyat ? `<button type="button" class="ana" data-durak="${D.findIndex((x) => x.k === "paket")}">Teklifinizi görün</button>` : ""}${pdfDugme()}</div>` : ""}${d.son ? `<div class="c"><a class="ana" target="_blank" rel="noopener" href="${ka(wa(`Merhaba, ${v.ad} için hazırladığınız raporu inceledim. Görüşmek istiyorum.`))}">WhatsApp’tan yazın</a><a class="dg" href="tel:+${WA}">Arayın</a>${pdfDugme()}</div>` : ""}
  ${d.not && !s ? `<p class="k">${ka(d.not)}</p>` : ""}${d.son ? `<p class="k">${ka(v.kaynak ?? "")}</p><p class="k">Four Point Medya, 0543 308 28 59, info@fourpointmedya.com</p>` : ""}`;
  $("#kart").scrollTop = 0;
  $("#yol").innerHTML = D.map((x, a) => `<button type="button" data-durak="${a}"${a === i ? ' aria-current="step"' : ""}>${ka(x.kisa)}</button>`).join("");
  $("#yol [aria-current]")?.scrollIntoView({ block: "nearest", inline: "center" });
  $("#geri").disabled = i === 0; $("#ileri").disabled = i === D.length - 1;
}
const duzFiyat = () => `<table><tr><th>Aylık, + KDV</th>${v.fiyat.sure.map(([a, i]) => `<th>${a} ay${i ? `, %${i}` : ""}</th>`).join("")}</tr>${PAKET.map(([ad], j) => `<tr${j === v.fiyat.oneri ? ' class="biz"' : ""}><td>${ka(ad)}</td>${v.fiyat.sure.map(([a]) => `<td>${tl(hesap(j, a, false).aylik)}</td>`).join("")}</tr>`).join("")}</table><p>Peşin tutar kartınıza 3, 6, 9 veya 12 taksit yapılır. Tek çekimde ek %${v.fiyat.tek} indirim var. İlk 90 günde bırakırsanız kalan tutarın %${v.fiyat.cayma}’si cayma bedelidir, sonrasında cayma bedeli yoktur.</p><table><tr><th>Tek tek hizmetler, + KDV</th><th>Fiyat</th></tr>${v.fiyat.tekil.map(([ad, n, don]) => `<tr><td>${ka(ad)}, ${ka(don)}</td><td>${tl(n)}</td></tr>`).join("")}</table>`;
/** Yazdırma ve üç boyut açılmayan cihazlar için aynı içerik, düz sayfa. */
function duz() {
  $("#duz").innerHTML = D.map((d) => `<section>${d.ust ? `<small>${ka(d.ust)}</small>` : ""}<h1>${ka(d.baslik)}</h1><p>${ka(d.giris)}</p>${(d.bulgu ?? []).map(([a, b]) => `<p><b>${ka(a)}.</b> ${ka(b)}</p>`).join("")}${d.k === "karsilama" && v.foto?.length ? `<div class="ft">${v.foto.map((f) => `<img src="${ka(f)}" alt="${ka(v.ad)} işlerinden">`).join("")}</div>` : ""}
  ${d.tablo ? `<table><tr>${d.tablo.map((x) => `<th>${x}</th>`).join("")}</tr>${d.sec.map((s) => `<tr${s.biz ? ' class="biz"' : ""}><td>${ka(s.ad)}</td><td>${s.n}</td><td>${ka(s.puan)}</td></tr>`).join("")}</table>` : d.k === "yol" ? `<table><tr>${d.sec.map((_, i) => `<th>${i ? `${i}. ay` : "Bugün"}</th>`).join("")}</tr><tr>${d.sec.map((s) => `<td>${s.n}</td>`).join("")}</tr></table>` : `${d.k === "paket" && v.fiyat ? duzFiyat() : ""}<div class="iz">${d.sec.map((s) => `<article>${s.ust ? `<small>${ka(s.ust)}</small>` : ""}<h2>${ka(s.ad)}</h2>${satirlar(s)}</article>`).join("")}</div>`}
  ${d.not && !d.tablo ? `<p class="k">${ka(d.not)}</p>` : ""}${d.son ? `<p><a class="ana" href="${ka(wa(`Merhaba, ${v.ad} için hazırladığınız raporu inceledim. Görüşmek istiyorum.`))}">WhatsApp’tan yazın</a></p><p class="k">${ka(v.kaynak ?? "")}</p><p class="k">Four Point Medya, 0543 308 28 59, info@fourpointmedya.com</p>` : ""}</section>`).join("");
}
async function pdf() {
  if (!v.pdf) return print();
  try {
    const y = await fetch(v.pdf); if (!y.ok) throw 0;
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([await coz(kod, await y.json())], { type: "application/pdf" })); a.download = `${v.ad} marka itibar ve sağlık testi.pdf`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
  } catch { print(); }
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.durak) S?.git(+b.dataset.durak);
  if (b.id === "geri") S?.git(S.su - 1);
  if (b.id === "ileri") S?.git(S.su + 1);
  if (b.dataset.is === "onceki") S?.sec(S.secili < 0 ? -1 : S.secili - 1);
  if (b.dataset.is === "sonraki") S?.sec(S.secili + 1);
  if (b.dataset.is === "pdf") pdf();
  // Seçim değişince kart yerinde kalır, yalnızca rakamlar yenilenir.
  if (b.dataset.sure || b.dataset.tek) {
    if (b.dataset.sure) sure = +b.dataset.sure; else tek = b.dataset.tek === "1";
    const y = $("#kart").scrollTop; kart(S.su, S.secili); $("#kart").scrollTop = y; $(b.dataset.sure ? `[data-sure="${sure}"]` : `[data-tek="${+tek}"]`)?.focus({ preventScroll: true });
  }
  if (b.dataset.paket) S?.sec(+b.dataset.paket);
  if (b.id === "metin") { const a = document.body.classList.toggle("duz"); b.textContent = a ? "3D görünüm" : "Metin olarak oku"; b.setAttribute("aria-pressed", a); scrollTo(0, 0); }
});
addEventListener("keydown", (e) => { if (e.target.closest?.("input,textarea")) return; if (e.key === "ArrowRight") S?.git(S.su + 1); if (e.key === "ArrowLeft") S?.git(S.su - 1); });

try {
  v = await veriAl(); D = duraklar(v); document.title = `${v.ad} marka itibar ve sağlık testi | Four Point`; duz();
  document.body.classList.remove("bekle");
  try {
    await Promise.all([document.fonts.load("600 64px Poppins", "ağ1"), document.fonts.ready]);
    const { sahneKur } = await import("./sahne.js");
    S = sahneKur($("canvas"), $("#etiket"), v, D, kart);
  } catch (e) { console.warn("Üç boyutlu görünüm açılamadı:", e); document.body.classList.add("duz", "yalnizduz"); }
  if (location.hash === "#pdf") pdf();
} catch {
  document.body.classList.remove("bekle"); document.body.classList.add("yok");
}
