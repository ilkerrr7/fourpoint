// Şemadan form: bir modülün alan listesini kutu içinde forma çevirir. Yeni bir kayıt türü için ayrı ekran yazılmaz.
import { $, ka } from "../ortak.js";
import { sil, yaz } from "./depo.js";

/** Alan: { k, ad, tip: metin|uzun|sayi|tarih|tel|sec, sec: [[değer, ad]], zorunlu, ipucu, en, enc } */
export function alan(a, deger) {
  const v = deger ?? a.ilk ?? "", z = a.zorunlu ? " required" : "", n = `name="${a.k}" id="a-${a.k}"`;
  const giris =
    a.tip === "uzun" ? `<textarea ${n} rows="3"${z}>${ka(v)}</textarea>`
    : a.tip === "sec" ? `<select ${n}${z}>${a.sec.map(([d, ad]) => `<option value="${ka(d)}"${String(d) === String(v) ? " selected" : ""}>${ka(ad)}</option>`).join("")}</select>`
    : a.tip === "sayi" ? `<input ${n} type="number" inputmode="decimal" step="${a.adim ?? "any"}" min="${a.en ?? 0}"${a.enc ? ` max="${a.enc}"` : ""} value="${ka(v)}"${z}>`
    : `<input ${n} type="${a.tip === "tarih" ? "date" : a.tip === "tel" ? "tel" : "text"}" value="${ka(v)}"${z} autocomplete="off">`;
  return `<p class="al${a.tip === "uzun" || a.genis ? " genis" : ""}"><label for="a-${a.k}">${ka(a.ad)}</label>${giris}${a.ipucu ? `<small>${ka(a.ipucu)}</small>` : ""}</p>`;
}
export function formOku(f, alanlar) {
  const o = {};
  for (const a of alanlar) {
    const v = f.elements[a.k]?.value.trim();
    if (v !== undefined) o[a.k] = v === "" ? null : a.tip === "sayi" ? Number(v) : v;
  }
  return o;
}
/** Kaydı kutuda açar. Kaydedilirse `sonra(kayıt)` çalışır. */
export function formAc({ baslik, alanlar, kayit, sonra, silinmez }) {
  const d = $("#kutu"), eski = Boolean(kayit.id) && !silinmez;
  d.innerHTML = `<form method="dialog"><h2>${ka(baslik)}</h2><div class="alanlar">${alanlar.map((a) => alan(a, kayit[a.k])).join("")}</div>
  <div class="dugmeler">${eski ? `<button type="button" class="silen">Sil</button>` : ""}<span></span><button type="button" class="vazgec">Vazgeç</button><button class="ana" type="submit">Kaydet</button></div></form>`;
  const f = d.firstElementChild;
  f.onsubmit = (e) => { e.preventDefault(); d.close(); const y = yaz({ ...kayit, ...formOku(f, alanlar) }); sonra?.(y); };
  d.querySelector(".vazgec").onclick = () => d.close();
  const s = d.querySelector(".silen");
  // Tarayıcı kutusu açmadan onay: ilk dokunuş sorar, ikincisi siler.
  if (s) s.onclick = () => { if (s.dataset.emin) { d.close(); sil(kayit.id); } else { s.dataset.emin = 1; s.textContent = "Emin misin? Sil"; } };
  d.showModal();
  f.querySelector("input,select,textarea")?.focus();
}
