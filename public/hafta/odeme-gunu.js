// Müşterinin ödeme günü seçimi. Cevap { tur: "odemegunu", gun: 1-31 } olarak gider, CRM'de Tahsilat'a düşer (panel/crm/tahsilat.js).
// Sayfaya bağlı değildir: odemeGunuKur({ P, Y, gonder, bugun, yer, deneme }) `yer` kutusunun içine çizer.
const ka = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
/** Tavsiye edilen on gün: ayın son haftası ve sonraki ayın ilk haftası. 31 her ayda olmadığı için yok. */
export const TAVSIYE = [26, 27, 28, 29, 30, 1, 2, 3, 4, 5];
const sonu = (y, a) => new Date(Date.UTC(y, a + 1, 0)).getUTCDate();
/** `bugun`den başlayarak seçilen günün n tarihi (bugün dahil). Ayda o gün yoksa ayın son günü. */
export function gunler(gun, bugun, n = 1) {
  let [y, a] = bugun.split("-").map(Number); a--; const L = [];
  while (L.length < n) { const t = new Date(Date.UTC(y, a, Math.min(gun, sonu(y, a)))).toISOString().slice(0, 10); if (t >= bugun) L.push(t); if (++a > 11) { a = 0; y++; } }
  return L;
}
/** Müşterinin son gönderdiği ödeme günü ya da null. */
export const seciliGun = (Y) => { const g = Y.findLast((y) => y.tur === "odemegunu")?.gun; return Number.isInteger(g) && g > 0 && g < 32 ? g : null; };
const uzun = (t, o = {}) => new Intl.DateTimeFormat("tr-TR", { timeZone: "UTC", day: "numeric", month: "long", ...o }).format(new Date(`${t}T12:00Z`));
const STIL = `.odg{display:grid;gap:22px}.odg .hf{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:28px}.odg .hf p{font-weight:600;margin:0 0 10px}.odg .gl{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}.odg .gl button{aspect-ratio:1;max-height:92px;width:100%;padding:0;border-radius:20px;background:#fff;color:#0B1424;font-size:clamp(20px,2.6vw,28px);font-weight:600;display:grid;place-items:center}.odg .gl button[aria-pressed=true]{background:#1F63E6;color:#fff}.odg label{display:flex;flex-wrap:wrap;align-items:center;gap:12px}.odg select{font:inherit;min-height:48px;padding:10px 14px;border-radius:14px;border:1px solid #C5CCD6;background:#fff;color:#0B1424}.odg .oz{background:#fff;border-radius:28px;padding:26px 30px;display:grid;gap:14px;justify-items:start}.odg .oz b{font-size:24px;line-height:1.25}.odg .oz p{margin:0}@media(max-width:860px){.odg .hf{grid-template-columns:minmax(0,1fr);gap:20px}.odg .oz{padding:22px 20px}}`;

export function odemeGunuKur({ P, Y, gonder, bugun, yer, deneme = false }) {
  if (!document.getElementById("odg-stil")) { const s = document.createElement("style"); s.id = "odg-stil"; s.textContent = STIL; document.head.append(s); }
  let kayitli = seciliGun(Y), gun = kayitli, durum = "";
  const dugme = (g) => `<button type="button" data-g="${g}" aria-pressed="${g === gun}" aria-label="Ayın ${g}. günü">${g}</button>`;
  function ciz() {
    const t = gun && gunler(gun, bugun)[0], digeri = gun && !TAVSIYE.includes(gun);
    yer.innerHTML = `<div class="odg"><div class="hf"><div><p>Ayın son haftası</p><div class="gl">${TAVSIYE.slice(0, 5).map(dugme).join("")}</div></div><div><p>Ayın ilk haftası</p><div class="gl">${TAVSIYE.slice(5).map(dugme).join("")}</div></div></div>
    <label>Başka bir gün size daha uygunsa <select><option value="">Gün seçin</option>${Array.from({ length: 31 }, (_, i) => i + 1).filter((g) => !TAVSIYE.includes(g)).map((g) => `<option value="${g}"${digeri && g === gun ? " selected" : ""}>${g}</option>`).join("")}</select></label>
    <div class="oz" aria-live="polite">${gun ? `<b>Ödeme gününüz ayın ${gun}. günü</b><p>Sıradaki ${gun}. gün ${ka(uzun(t, { weekday: "long" }))}.${gun > 28 ? " O gün olmayan ayda ayın son günü geçerlidir." : ""} Ödeme gecikirse WhatsApp’tan hatırlatırız.</p>` : `<b>Size uyan günü seçin</b><p>Tavsiyemiz ayın son haftası ile ilk haftası arası.</p>`}
    <button type="button" class="birinci" data-onay${!gun || gun === kayitli ? " disabled" : ""}>${gun && gun === kayitli ? "Ödeme gününüz kayıtlı" : "Ödeme gününü onaylayın"}</button><p role="status">${ka(durum)}</p></div></div>`;
  }
  const sec = (g) => { gun = g; durum = ""; ciz(); };
  yer.onclick = async (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.g) { sec(+b.dataset.g); yer.querySelector(`[data-g="${gun}"]`)?.focus(); return; }
    if (b.dataset.onay == null || b.disabled) return; b.disabled = true;
    try { if (!deneme) await gonder({ tur: "odemegunu", gun }); kayitli = gun; durum = deneme ? "Ön izleme, kaydedilmedi." : "Bize ulaştı. Değiştirmek isterseniz başka bir gün seçip yeniden onaylayın."; } catch { durum = "Seçiminiz bize ulaşmadı. Bağlantınızı kontrol edip yeniden deneyin."; }
    ciz();
  };
  yer.onchange = (e) => { if (e.target.matches("select") && e.target.value) { sec(+e.target.value); yer.querySelector("select").focus(); } };
  ciz();
}
/** Haftalık plan sayfasında sözleşmenin hemen altındaki bölüm. */
export function odemeGunuBolumu({ bolum, ...o }) {
  const t = document.createElement("template"); t.innerHTML = bolum("odemegunu", "krem", "Ödeme gününüzü seçin", "Size en uygun günü işaretleyin. Tavsiyemiz ayın son haftası ile ilk haftası arasındaki on gün.", "grafik", `<div id="odg"></div>`);
  document.querySelector("#sozlesme").after(t.content); odemeGunuKur({ ...o, yer: document.querySelector("#odg") });
}
