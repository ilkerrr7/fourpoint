// Aciller: müşterinin plan dışında sonradan istediği işler, ilk sekmenin en üstünde durur. Açık istek yoksa bölüm hiç görünmez, biten iş Kayıtlar'a geçer.
// İki kaynak birleşir: plan dosyası P.acil ve CRM'den yazılan { tur: "acil", id, durum, ad?, ne?, not? } kayıtları (aynı id aynı istektir, son adım geçerlidir).
// P.acil: [{ id, ad, ne, git?: "#icerik", adim: [["2027-01-01T18:02+03:00", "geldi"], [zaman, "yapiliyor" | "onayda" | "bitti", "kısa not"?]] }]
export const ACIL_DURUM = { geldi: "Geldi", yapiliyor: "Yapılıyor", onayda: "Onayınızda", bitti: "Bitti" };
const SIRA = Object.keys(ACIL_DURUM), ka = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), an = (t) => Date.parse(t.length === 10 ? `${t}T12:00+03:00` : t);

/** Bütün istekler, adımları zaman sırasında: [{ id, ad, ne, git, adim, durum, geldi, son, not }] */
export function acilOku(P, Y) {
  const M = new Map((P?.acil ?? []).map((x) => [x.id, { ...x, adim: [...x.adim] }]));
  for (const y of Y) if (y.tur === "acil" && ACIL_DURUM[y.durum]) { const k = M.get(y.id) ?? { id: y.id, ad: y.ad, ne: y.ne, adim: [] }; if (!k.ad) continue; k.adim.push([y.zaman, y.durum, y.not]); M.set(y.id, k); }
  return [...M.values()].map((k) => { const adim = k.adim.toSorted((a, b) => an(a[0]) - an(b[0])), s = adim.at(-1); return { ...k, adim, geldi: adim[0][0], durum: s[1], son: s[0], not: s[2] }; });
}
/** Onay bekleyen önce, sonra en yeni istek. */
export const acikAcil = (L) => L.filter((k) => k.durum !== "bitti").sort((a, b) => (b.durum === "onayda") - (a.durum === "onayda") || an(b.geldi) - an(a.geldi));
/** Kayıtlar sekmesinin satırları: isteğin geldiği ve bittiği an. */
export const acilKayit = (P, Y) => acilOku(P, Y).flatMap((k) => [{ t: k.geldi, kim: "siz", grup: "is", ad: k.ad, ne: "Acil isteğinizi aldık." }, ...(k.durum === "bitti" ? [{ t: k.son, kim: "biz", grup: "is", ad: k.ad, ne: k.not || "Acil isteğiniz tamamlandı." }] : [])]);

// Logodaki dört parça, isteğin dört adımıdır: geldikçe biri daha dolar.
const PARCA = ["M74.97 22.96A81 81 0 0 0 22.96 74.97A15 15 0 0 0 51.50 84.24A51 51 0 0 1 84.24 51.50A15 15 0 0 0 74.97 22.96Z", "M22.96 125.03A81 81 0 0 0 74.97 177.04A15 15 0 0 0 84.24 148.50A51 51 0 0 1 51.50 115.76A15 15 0 0 0 22.96 125.03Z", "M125.03 177.04A81 81 0 0 0 177.04 125.03A15 15 0 0 0 148.50 115.76A51 51 0 0 1 115.76 148.50A15 15 0 0 0 125.03 177.04Z"];
const halka = (n) => `<svg viewBox="15 15 170 170" aria-hidden="true">${PARCA.map((d, i) => `<path d="${d}" class="${i < n ? `d${i}` : ""}"/>`).join("")}<circle cx="152.3" cy="47.7" r="25.5" class="${n > 3 ? "d1" : ""}"/></svg>`;
const gun = (t) => new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "long", ...(t.length > 10 ? { hour: "2-digit", minute: "2-digit" } : {}) }).format(new Date(an(t)));

export function acilKur({ P, Y }) {
  const L = acikAcil(acilOku(P, Y)); if (!L.length) return;
  const k = document.createElement("section"); k.className = "acp"; k.id = "aciller"; k.setAttribute("aria-labelledby", "acb");
  k.innerHTML = `<div class="w"><div class="acu"><h2 id="acb">Aciller</h2><p>Bizden ayrıca istediğiniz işler. Biten iş <a href="#kayit">Kayıtlar</a> bölümüne geçer.</p></div><ul>${L.map((x) => `<li${x.durum === "onayda" ? ` class="on"` : ""}>${halka(SIRA.indexOf(x.durum) + 1)}<div><h3>${ka(x.ad)}</h3>${x.ne ? `<p>${ka(x.ne)}</p>` : ""}${x.not ? `<p class="acn">${ka(x.not)}</p>` : ""}<small>İstediğiniz tarih: ${gun(x.geldi)}</small></div><div class="acd"><b>${ACIL_DURUM[x.durum]}</b>${x.durum === "onayda" && x.git ? `<a class="btn" href="${ka(x.git)}">Bakıp karar verin</a>` : ""}</div></li>`).join("")}</ul></div>`;
  document.querySelector("#bugun>.w").after(k); // günün özetinin hemen altında
}
