// Ücretsiz hafta: müşteriden ücret ve imza istenmez, yalnız haftanın reklam bütçesi onaylanır. Planda `ucretsiz` varsa musteri.js çizer.
// ucretsiz: { bas, bit, secenek: [TL], oneri, not }. Cevap haftalık plandakiyle aynıdır: { tur: "butce", donem: "hafta", hafta, tutar }.
const ka = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), tl = (n) => `${n.toLocaleString("tr-TR")} TL`, EN_AZ = 500, EN_COK = 50000;
const gun = (t, o) => new Intl.DateTimeFormat("tr-TR", { timeZone: "UTC", ...o }).format(new Date(`${t}T12:00Z`));
/** "4-10 Ocak" ya da ay değişiyorsa "28 Ocak-3 Şubat" */
export const haftaYaz = ({ bas, bit }) => `${bas.slice(0, 7) === bit.slice(0, 7) ? Number(bas.slice(8)) : gun(bas, { day: "numeric", month: "long" })}-${gun(bit, { day: "numeric", month: "long" })}`;

export function ucretsizBolumu(P, bolum) {
  const U = P.ucretsiz, h = haftaYaz(U);
  return {
    kapak: `<h1>${h} haftası ücretsiz</h1><p class="l">Bu hafta hizmet ücreti ödemezsiniz, sözleşme de imzalamazsınız. Ödeme olarak yalnız reklam bütçesini onaylarsınız.${P.ay ? " Aylık planınız, sağlık durumunuz ve raporunuz da bu sayfada." : ""}</p><div class="gec"><a class="btn" href="#butce">Reklam bütçesini onaylayın</a><a class="btn beyz" href="#sozlesme">Devam paketlerine bakın</a></div>`,
    bolum: bolum("butce", "krem", "Haftanın reklam bütçesi", `${h} için toplam tutar. Doğrudan Meta’ya ödersiniz. Onayladığınız tutarı aşmayız.`, "grafik", `<div class="ucr"><dl class="acl"><div><dt>Hizmet ücretimiz, ${h}</dt><dd>0 TL</dd></div><div><dt>Reklam bütçesi</dt><dd id="u-t"></dd></div></dl><div class="szs" role="group" aria-label="Reklam bütçesi" id="u-s"></div><label>Başka bir tutar yazın (TL)<input id="u-b" type="number" inputmode="numeric" min="${EN_AZ}" max="${EN_COK}" step="1"></label><button type="button" class="birinci" id="u-ok"></button><p role="status" id="u-d"></p>${U.not ? `<p class="not">${ka(U.not)}</p>` : ""}</div>`),
  };
}

export function ucretsizKur({ P, Y, gonder, deneme }) {
  const U = P.ucretsiz, $ = (s) => document.querySelector(s), b = $("#u-b"), ok = $("#u-ok"), durum = $("#u-d");
  let onayli = Y.findLast((y) => y.tur === "butce" && y.hafta === U.bas && y.tutar)?.tutar ?? null, secili = onayli ?? U.oneri, mesgul = false;
  const gecerli = () => Number.isInteger(secili) && secili >= EN_AZ && secili <= EN_COK;
  function ciz() {
    $("#u-s").innerHTML = U.secenek.map((n) => `<button type="button" data-u="${n}" aria-pressed="${n === secili}"><b>${tl(n)}</b><small>${n === U.oneri ? "Önerimiz" : n < U.oneri ? "Daha küçük başlangıç" : "Daha çok kişiye ulaşır"}</small></button>`).join("");
    $("#u-t").textContent = gecerli() ? tl(secili) : "Tutar yazın"; ok.disabled = mesgul || !gecerli() || secili === onayli; ok.textContent = mesgul ? "Gönderiliyor" : onayli && secili === onayli ? "Bütçe onayınız bizde" : gecerli() ? `${tl(secili)} bütçeyi onaylayın` : "Bütçeyi onaylayın";
  }
  if (!U.secenek.includes(secili)) b.value = secili;
  $("#u-s").onclick = (e) => { const x = e.target.closest("[data-u]"); if (!x) return; secili = +x.dataset.u; b.value = ""; durum.textContent = ""; ciz(); $(`[data-u="${secili}"]`).focus(); };
  b.oninput = () => { secili = b.value === "" ? (onayli ?? U.oneri) : Number(b.value); durum.textContent = gecerli() ? "" : `${tl(EN_AZ)} ile ${tl(EN_COK)} arasında tam sayı yazın.`; ciz(); };
  ok.onclick = async () => {
    const n = secili; mesgul = true; ciz();
    try { if (!deneme) await gonder({ tur: "butce", donem: "hafta", hafta: U.bas, tutar: n, soru: [], not: "" }); onayli = n; durum.textContent = deneme ? "Ön izleme: onay gönderilmedi." : "Onayınız bize ulaştı. Değiştirmek isterseniz yeni tutarı seçip yeniden onaylayın."; }
    catch { durum.textContent = "Onayınız bize ulaşmadı. Bağlantınızı kontrol edip yeniden deneyin."; }
    mesgul = false; ciz();
  };
  ciz();
}
