// "Eklemek istedikleriniz": müşterinin aylık plana yazdığı serbest not. Cevap { tur: "aynot", not } olarak gider, CRM'de Müşteri cevapları'na düşer.
// Gönderilen not silinmez, müşteri yeni not ekler. Yazılmakta olan metin D.eknot'ta durur, sayfa kapansa da kaybolmaz.
const ka = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), EN_COK = 1500;
const zaman = (t) => new Date(t).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

/** sonra: bölümün ardına konacağı ilk var olan bölüm (seçici listesi). */
export function ekNotKur({ Y, D, sakla, gonder, bolum, deneme, sonra, sinif = "krem" }) {
  const yer = document.createElement("template"); yer.innerHTML = bolum("eknot", sinif, "Eklemek istedikleriniz", "Plana eklenmesini ya da değişmesini istediğiniz ne varsa buraya yazın.", "mesaj", `<form class="ekn"><label for="ekn-m">Notunuz</label><textarea id="ekn-m" rows="5" maxlength="${EN_COK}" placeholder="Örneğin: 20 Ocak’ta yeni hizmetimizi duyuralım"></textarea><button type="submit" class="birinci">Notu gönderin</button><p role="status"></p><div class="ekl"></div></form>`);
  sonra.map((s) => document.querySelector(s)).find(Boolean).after(yer.content);
  const f = document.querySelector(".ekn"), m = f.querySelector("textarea"), b = f.querySelector("button"), durum = f.querySelector("[role=status]"); let mesgul = false;
  const ciz = () => {
    b.disabled = mesgul || !m.value.trim(); b.textContent = mesgul ? "Gönderiliyor" : "Notu gönderin";
    const L = Y.filter((y) => y.tur === "aynot").reverse(); f.querySelector(".ekl").innerHTML = L.length ? `<h3>Gönderdiğiniz notlar</h3><ul>${L.map((y) => `<li><small>${zaman(y.zaman)}</small><p>${ka(y.not)}</p></li>`).join("")}</ul>` : "";
  };
  m.value = D.eknot ?? ""; m.oninput = () => { D.eknot = m.value; sakla(); durum.textContent = ""; ciz(); };
  f.onsubmit = async (e) => {
    e.preventDefault(); const not = m.value.trim(); if (!not || mesgul) return; mesgul = true; m.readOnly = true; ciz();
    try { if (!deneme) { await gonder({ tur: "aynot", not }); m.value = ""; delete D.eknot; sakla(); } durum.textContent = deneme ? "Ön izleme, not gönderilmedi." : "Notunuz bize ulaştı."; }
    catch { durum.textContent = "Notunuz bize ulaşmadı. Yazdığınız duruyor, bağlantınızı kontrol edip yeniden deneyin."; }
    mesgul = false; m.readOnly = false; ciz();
  };
  ciz();
}
