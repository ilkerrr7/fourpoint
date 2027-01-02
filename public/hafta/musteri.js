// Yalnız sözleşme sayfası (plan dosyasında surum: 2, tur: "sozlesme"). Haftalık planı henüz hazırlanmamış müşteri içindir; sözleşme, liste, ekstralar ve kayıtlar takip.js ile ortaktır.
import { cevapCubugu, cevapKur } from "./cevapla.js";
import { medyaKur } from "./medya.js";
import { yardimKur } from "./yardim.js";
import { WA } from "/rapor/veri.js";
import { onizle, sozlesmeKur } from "./sozlesme.js";
import { odemeGunuBolumu } from "./odeme-gunu.js";
import { ekNotKur } from "./eknot.js";
import { acilKur } from "./aciller.js";
import { kayitKur, kayitlar } from "./kayit.js";
import { altLogo, sekmeKur } from "./sekme.js";
import { bugunKur, bugunYeri } from "./bugun.js";
import { donemYaz, haftaYaz, ucretsizBolumu, ucretsizKur } from "./ucretsiz.js";
const $ = (s) => document.querySelector(s), ka = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), az = matchMedia("(prefers-reduced-motion:reduce)");
const yukle = (u) => new Promise((ok, hata) => { const s = document.createElement("script"); s.src = u; s.onload = ok; s.onerror = hata; document.head.append(s); });
const stil = (u) => new Promise((ok) => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = u; l.onload = l.onerror = ok; document.head.append(l); });

export async function ac({ P, Y, G, kod, gonder: yolla, bugun }) {
  let kayitListe, bg; const gonder = async (x) => { await yolla(x); kayitListe?.ciz(); bg?.ciz(); }, S = P.sozlesme, eskiStil = [...document.querySelectorAll("link[rel=stylesheet]")];
  await Promise.all(["web/degiskenler.css", "takip.css", "web/rapor.css"].map((f) => stil(`/hafta/${f}`))); eskiStil.forEach((l) => l.remove());
  try { await yukle("/hafta/web/three.min.js"); await yukle("/hafta/web/fourpoint.js"); } catch { /* 3B yüklenmezse yazı, düğme ve form çalışır */ }
  const AY = P.ay && (await import("./ay-plani.js")); if (AY) { await stil("/hafta/web/grafik3b.css"); try { await yukle("/hafta/web/grafik3b.js"); } catch { /* grafik yerine liste görünür */ } }
  const FP = window.FourPoint, T = window.THREE, { sahne, parlak, isik } = await import("./sahne.js"), AN = `soz-${kod.slice(0, 6)}`;
  let D = {}; try { D = JSON.parse(localStorage.getItem(AN)) ?? {}; } catch { /* boş başlar */ }
  const sakla = () => { try { localStorage.setItem(AN, JSON.stringify(D)); } catch { /* gizli sekme */ } };
  const bolum = (id, sinif, b, a, bicim, ic) => `<section id="${id}" class="${sinif}"><div class="w"><div class="bb"><div><h2>${b}</h2><p class="bs">${a}</p></div><div class="bic" data-bic="${bicim}"></div></div>${ic}</div></section>`;
  const U = P.ucretsiz ? ucretsizBolumu(P, bolum) : null;
  document.body.innerHTML = `<header class="ust"><div class="w"><a class="logo" href="#kapak" aria-label="4point, başa dön"></a><nav></nav></div></header>
  <main><div class="kapak" id="kapak"><div class="w"><div><p class="kim">${ka(P.ad)}</p>${U ? U.kapak : `<h1>${S.is ? "Sözleşmeniz hazır" : "Birlikte çalışmaya hazırız"}</h1><p class="l">${S.is ? `Yapılacak iş, fiyatı ve sözleşmesi bu sayfada. Okuyup buradan imzalarsınız.` : "Neler yapacağımız, fiyatı ve sözleşmesi bu sayfada. Süreyi seçer, buradan imzalarsınız."}</p><div class="gec"><a class="btn" href="#sozlesme">Sözleşmeye geçin</a>${S.is ? "" : `<a class="btn beyz" href="#dahil">Pakette neler var?</a>`}</div>`}</div>
  <div class="sahne-b"><div data-sahne id="s-kapak"></div></div></div></div>
  ${U ? U.bolum : ""}${AY ? AY.ayBolumleri(P, bolum) : ""}${bolum("kayit", "beyaz", "Tarih tarih ne oldu?", "İmzalar, ödemeler ve yaptığımız işler burada sırayla durur.", "mesaj", `<div id="kyt"></div>`)}
  </main><footer class="alt"><div class="w"><div class="logo" id="alt-logo"></div><p>Four Point Medya, ${ka(P.ad)} için hazırladı. Sorunuz varsa <a href="https://wa.me/${WA}?text=${encodeURIComponent(`${P.ad}, sözleşme hakkında bir sorumuz var.`)}" target="_blank" rel="noopener">bize yazın</a>.</p></div></footer>`;
  bugunYeri(); document.body.className = "rapor takip"; document.title = `${P.ad}, sözleşme | Four Point`;
  const say = (t, n) => new Date(Date.parse(`${t}T12:00Z`) + n * 864e5).toISOString().slice(0, 10);
  const kayitVeri = () => kayitlar({ P, Y, aralik: (a, b) => `${a} ${b}`, haftaAd: (t) => (P.ucretsiz?.bas === t ? donemYaz(P.ucretsiz) : t), ekle: say });
  let cubuk = () => {}; const cevap = cevapKur({ P, Y, D, kod, gonder, degisti: () => { sakla(); cubuk(); }, deneme: onizle() }); cubuk = cevapCubugu({ P, cevap, sakla, deneme: onizle() });
  // Listede madde madde istenenlerin altına cevap kutusu
  document.querySelectorAll("#sizden .dhl li").forEach((li) => { const ad = li.textContent.trim(); li.insertAdjacentHTML("beforeend", cevap.html(`sz-${ad.toLocaleLowerCase("tr").replace(/[^a-zçğıöşü0-9]+/g, "-").slice(0, 60)}`, ad)); });
  bg = bugunKur({ cevap, P, Y, G, bugun, gonder, deneme: onizle(), icerik: P.icerik ?? [], oy: (id) => Y.findLast((y) => y.tur === "butce" && y.oy?.[id])?.oy[id], kayit: kayitVeri, isler: () => (P.ucretsiz?.sure ? [{ id: "ucretsiz", kim: "biz", ad: "Hizmetimizin tamamı sizin için açık", ne: `${P.ucretsiz.sure} güne kadar ücretsiz. Gelen mesajlarınıza da biz bakarız.` }] : []), butce: U ? { hafta: P.ucretsiz.sure ? "Haftalık" : haftaYaz(P.ucretsiz), get onayli() { return Y.some((y) => y.tur === "butce" && y.hafta === P.ucretsiz.bas && y.tutar); } } : null });
  sozlesmeKur({ P, Y, D, sakla, gonder, bugun, sahne, parlak, isik, T, az, bolum }); if (!(S.isaret?.odeme && S.tekAy)) odemeGunuBolumu({ P, Y, gonder, bugun, bolum, deneme: onizle() || !S.acik });
  medyaKur({ P, Y, kod, gonder, bolum, deneme: onizle() }); yardimKur({ P, bolum });
  ekNotKur({ Y, D, sakla, gonder, bolum, deneme: onizle(), sinif: "beyaz", sonra: AY ? ["#marka", "#haftalar", "#takvim"] : ["#odemegunu", "#sozlesme"] }); // aylık planı olmayan müşteride sözleşmenin altında durur
  if (U) ucretsizKur({ P, Y, gonder, deneme: onizle() || !S.acik });
  const ay = AY?.ayKur({ cevap, P, Y, D, sakla, gonder, bugun, deneme: onizle() || !S.acik, az });
  if (P.logo) { const { logoKur } = await import("./logo3b.js"), k = $("#s-kapak"); logoKur(k, P.logo, []); k.setAttribute("role", "img"); k.setAttribute("aria-label", `${P.ad} logosu`); }
  if (FP) { FP.mount($(".ust .logo"), { yazi: "yan", renk: "acik", golge: false }); altLogo(FP); if (!P.logo) FP.mount($("#s-kapak"), { bicim: "logo", boy: 0.78, y: 0.06, egim: [-0.14, 0.34] }); document.querySelectorAll(".bic").forEach((e) => FP.mount(e, { bicim: e.dataset.bic, renk: "acik", boy: 0.86, egim: [-0.12, 0.36] })); }
  acilKur({ P, Y }); kayitListe = kayitKur({ bugun, veri: kayitVeri });
  sekmeKur({ acilinca: ay?.acilinca, sekmeler: U ? [["Bugün", ["bugun"]], [P.ucretsiz.sure ? "Ücretsiz dönem" : "Bu hafta", ["kapak", "butce", "hizmet", "sizden"]], ...(AY?.AY_SEKME ?? []), ["Devam paketleri", ["sozlesme", "odemegunu"]], ["Medya havuzu", ["medya"]], ["Kayıtlar", ["kayit"]], ["Yardım", ["yardim"]]] : [["Bugün", ["bugun"]], ["Sözleşme", ["kapak", "sozlesme", "odemegunu", ...(AY ? [] : ["eknot"])]], ...(AY ? [["Sizden", ["sizden"]], ...AY.AY_SEKME] : []), ["Medya havuzu", ["medya"]], ["Kayıtlar", ["kayit"]], ["Yardım", ["yardim"]]], az });
}
