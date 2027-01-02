// Sözleşme sayfasında ayın planı: içerik takvimi, hafta hafta hedefler, sağlık durumu ve yazılı rapor. musteri.js yalnız planda `ay` varsa yükler.
// icerik (takvim.js), odak: { hafta: [başlık] }, saglik (saglik.js), rapor (rapor.js) haftalık plandakiyle aynıdır. Buraya özel alan:
// ay: { baslik, giris, hafta: [[ad, [iş]]], haftaNot, marka?: { id, ad, ne, gorsel: [], L: [[renk, ad, ne]] }, sizden?: { baslik, giris, L: [[ne zaman, [istek]]] } }
import { kaydirKur, medyaHtml, takvimKur } from "./takvim.js";
import { saglikKur } from "./saglik.js";
import { dahilHtml, raporCiz } from "./rapor.js";
const ka = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
const ekle = (t, n) => new Date(Date.parse(`${t}T12:00Z`) + n * 864e5).toISOString().slice(0, 10), pzt = (t) => ekle(t, -((new Date(`${t}T12:00Z`).getUTCDay() + 6) % 7));
const yaz = (t, o) => new Intl.DateTimeFormat("tr-TR", { timeZone: "UTC", ...o }).format(new Date(`${t}T12:00Z`)), gunAy = { day: "numeric", month: "long" };
const aralik = (a, b) => `${a.slice(0, 7) === b.slice(0, 7) ? +a.slice(8) : yaz(a, gunAy)}-${yaz(b, gunAy)}`, haftaAd = (t) => aralik(t, ekle(t, 6));

/** Sekmeler: [[ad, [bölüm id]]]. Planda olmayan bölümü sekmeKur kendisi atlar. */
export const AY_SEKME = [["Aylık plan", ["takvim", "haftalar", "marka", "eknot"]], ["Sağlık durumu", ["saglik"]], ["Rapor", ["raporlar"]]];

export function ayBolumleri(P, bolum) {
  const A = P.ay, gonderHtml = `<div class="ayg"><p role="status" data-ayd></p><button type="button" class="birinci" data-ayok></button></div>`;
  return (A.sizden ? bolum("sizden", "beyaz", ka(A.sizden.baslik), ka(A.sizden.giris), "mesaj", `${dahilHtml(A.sizden.L)}<label class="ayn">Cevaplarınızı buraya yazabilirsiniz<textarea id="ay-not" maxlength="900" rows="5"></textarea></label>${gonderHtml}`) : "")
    + bolum("takvim", "krem", ka(A.baslik), ka(A.giris), "kamera", `${gonderHtml}<div id="tkv"></div>`)
    + bolum("haftalar", "beyaz", "Hafta hafta ne yapacağız?", ka(A.haftaNot), "grafik", dahilHtml(A.hafta))
    + (A.marka ? bolum("marka", "krem", ka(A.marka.ad), ka(A.marka.ne), "canta", `<article class="ic"><div>${medyaHtml({ ad: A.marka.ad, gorsel: A.marka.gorsel })}</div><div><div class="aym">${A.marka.L.map(([renk, ad, ne]) => `<p>${renk ? `<i style="background:${ka(renk)}"></i>` : ""}<span><b>${ka(ad)}</b>${ka(ne)}</span></p>`).join("")}</div><div data-oyy="${ka(A.marka.id)}"></div></div></article>${gonderHtml}`) : "")
    + (P.saglik ? bolum("saglik", "beyaz", `${ka(P.ad)} ne durumda?`, ka(P.saglik.giris), "arama", `<div id="sgl"></div>`) : "")
    + (P.rapor?.length ? bolum("raporlar", "beyaz", "Raporlarınız", "En yenisi açık gelir. Yeni raporlar da burada birikir.", "grafik", `<div id="yzr"></div>`) : "");
}

export function ayKur({ cevap, P, Y, D, sakla, gonder, bugun, deneme, az }) {
  D.oy ??= {}; D.ayNot ??= ""; let mesgul = false, mesaj = "";
  const C = [...P.icerik, ...(P.ay.marka ? [P.ay.marka] : [])], sonNot = () => Y.findLast((y) => y.tur === "butce" && y.not)?.not ?? "";
  const oyYollandi = (id) => Y.findLast((y) => y.tur === "butce" && y.oy?.[id])?.oy[id];
  const oyHtml = (id) => { const o = D.oy[id] ?? {}; return `<div class="oy" data-oy="${id}">${["Beğendim", "Değişsin"].map((a) => `<button type="button" data-o="${a}" aria-pressed="${o.o === a}">${a}</button>`).join("")}</div><textarea data-not="${id}" maxlength="400" aria-label="Ne değişsin?" placeholder="Ne değişsin?"${o.o === "Değişsin" ? "" : " hidden"}>${ka(o.n)}</textarea>`; };
  const oylar = () => C.filter((c) => D.oy[c.id]?.o).map((c) => { const o = D.oy[c.id]; return [c.id, c.ad, [o.o, o.o === "Değişsin" && o.n?.trim()].filter(Boolean).join(": ")]; }).filter(([id, , c]) => oyYollandi(id) !== c);
  const not = () => (D.ayNot.trim() && D.ayNot.trim() !== sonNot() ? D.ayNot.trim() : "");
  function cubuk() {
    const n = oylar().length + (not() ? 1 : 0);
    $$("[data-ayok]").forEach((b) => { b.disabled = mesgul || !n; b.textContent = mesgul ? "Gönderiliyor" : n ? `${n} cevabı gönderin` : "Cevapları gönderin"; });
    $$("[data-ayd]").forEach((d) => { d.textContent = mesaj || (n ? "Cevaplarınız hazır, henüz bize ulaşmadı." : "Cevaplarınız burada birikir, hepsi birlikte gider."); });
  }
  const degisti = () => { mesaj = ""; sakla(); cubuk(); };
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-oy] button"), g = e.target.closest("[data-ayok]");
    if (b) {
      const k = b.parentNode, id = k.dataset.oy, y = D.oy[id]?.o === b.dataset.o ? "" : b.dataset.o; D.oy[id] = { ...D.oy[id], o: y };
      $$("button", k).forEach((x) => x.setAttribute("aria-pressed", x.dataset.o === y)); const n = k.nextElementSibling; n.hidden = y !== "Değişsin"; if (!n.hidden) n.focus(); degisti();
    }
    if (g) {
      const O = oylar(), yn = not(); mesgul = true; mesaj = ""; cubuk();
      try { if (!deneme) await gonder({ tur: "butce", donem: "hafta", tutar: null, soru: O.map(([, a, c]) => [a, c]), oy: Object.fromEntries(O.map(([id, , c]) => [id, c])), not: yn }); mesaj = deneme ? "Ön izleme: cevap gönderilmedi." : "Cevaplarınız bize ulaştı."; }
      catch { mesaj = "Cevaplarınız bize ulaşmadı. Bağlantınızı kontrol edip yeniden deneyin."; }
      mesgul = false; cubuk(); takvim.ciz();
    }
  });
  document.addEventListener("input", (e) => { const id = e.target.dataset?.not; if (id) D.oy[id] = { ...D.oy[id], n: e.target.value }; else if (e.target.id === "ay-not") D.ayNot = e.target.value; else return; degisti(); });
  if ($("#ay-not")) $("#ay-not").value = D.ayNot;
  $$("[data-oyy]").forEach((k) => { k.innerHTML = oyHtml(k.dataset.oyy); });
  const grafik = (e, v) => { let o; try { o = window.Grafik3B?.ciz(e, v); } catch (x) { console.error(x); } if (!o) e.innerHTML = `<ul>${v.s.map(([a, n]) => `<li>${ka(a)}: <b>${n == null ? "Ölçülmüyor" : n.toLocaleString("tr-TR")}</b></li>`).join("")}</ul>`; };
  const takvim = takvimKur({ P, D, H: Object.keys(P.odak), bugun, buHafta: pzt(bugun), icerik: (t) => P.icerik.filter((c) => c.t >= t && c.t <= ekle(t, 6)), odak: () => null, haftaAd, ekle, pzt, yaz, oyHtml, oyYollandi, az, cevap });
  const saglik = P.saglik && saglikKur({ P, aralik, grafik }), rapor = () => $("#yzr") && raporCiz($("#yzr"), [...Y.filter((y) => y.tur === "rapor").reverse(), ...P.rapor], grafik);
  if ($("#marka")) kaydirKur($("#marka"), az);
  cubuk();
  return { acilinca: (id) => { if (id === "saglik") saglik?.ciz(); if (id === "raporlar") rapor(); } };
}
