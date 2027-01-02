// "Sizden isteğimiz" maddelerinin cevap kutusu: müşteri yazar, görsel ya da video ekler, hepsi alttaki çubuktan tek WhatsApp mesajıyla gider.
// wa.me dosya taşımaz. Dosya şifrelenip yüklenir (dosya-sakla.js), mesaja açılır bağlantısı yazılır. 100 MB'tan büyük dosyayı müşteri WhatsApp sohbetine kendisi ekler (elden: true).
// Taslak: D.cevap = { <id>: { ad, n, dosya: [{ ad, tur, boyut, bag } | { ad, tur, elden }] } }. Kayıt: { tur: "cevap", L: [{ id, ad, not, dosya }] }.
import { WA } from "/rapor/veri.js";
import { EN_BUYUK, yukle } from "./dosya-sakla.js";
const ka = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), $$ = (s, k = document) => [...k.querySelectorAll(s)];
export const dosyaTur = (t) => (t?.startsWith("image/") ? "Görsel" : t?.startsWith("video/") ? "Video" : t?.startsWith("audio/") ? "Ses kaydı" : "Dosya"), dosyaBag = (d) => `${location.origin}/hafta/dosya.html#${d.bag}`;
const EN_COK = 8;

/** degisti(): taslak değişince çağrılır (sayfanın sakla'sı; çubuğu o yeniler). */
export function cevapKur({ P, Y, D, kod, gonder, degisti, deneme }) {
  D.cevap ??= {}; const yuk = new Map(), acik = new Set(); // yuk: id -> [{ ad, o }] yüklenenler
  const t = (id, ad) => { const c = (D.cevap[id] ??= { n: "", dosya: [] }); if (ad) c.ad = ad; return c; }, dolu = (c) => !!(c?.n?.trim() || c?.dosya?.length);
  const gitti = (id) => Y.filter((y) => y.tur === "cevap").flatMap((y) => y.L).filter((x) => x.id === id);
  const ozetle = (x) => [x.not, x.dosya?.length && `${x.dosya.length} dosya`].filter(Boolean).join(", ");

  function ic(id, ad) {
    const c = D.cevap[id], G = gitti(id), Yk = yuk.get(id) ?? [], ac = acik.has(id) || dolu(c) || Yk.length, k = `cv-${id.replace(/[^\w-]/g, "")}`;
    return `${G.length ? `<p class="cvg"><b>Gönderdiğiniz:</b> ${G.map((x) => ka(ozetle(x))).join(" / ")}</p>` : ""}${ac ? `<label>${id === "genel" ? "Ne göndermek istersiniz?" : "Cevabınız"}<textarea data-cvn rows="2" maxlength="900">${ka(c?.n)}</textarea></label>
      ${c?.dosya?.length || Yk.length ? `<ul class="cvd">${(c?.dosya ?? []).map((d, i) => `<li><span><b>${dosyaTur(d.tur)}</b> ${ka(d.ad)}${d.elden ? `<small>Bu dosya büyük. WhatsApp sohbeti açılınca oraya ekleyin.</small>` : ""}</span><button type="button" data-cvs="${i}" aria-label="${ka(d.ad)} dosyasını çıkarın">Çıkarın</button></li>`).join("")}${Yk.map((y) => `<li><span>${ka(y.ad)}<small>Yükleniyor, yüzde ${Math.round(y.o * 100)}</small></span></li>`).join("")}</ul>` : ""}
      <input type="file" id="${k}" data-cvf accept="image/*,video/*,application/pdf" multiple><label for="${k}" class="cve">Görsel ya da video ekleyin</label><p class="hatali" role="status"></p>` : `<button type="button" data-cva>${G.length ? "Yeni cevap ekleyin" : "Cevap yazın, görsel ekleyin"}</button>`}`;
  }
  const html = (id, ad) => `<div class="cvp" data-cvp="${ka(id)}" data-ad="${ka(ad)}">${ic(id, ad)}</div>`;
  const ciz = (id) => $$("[data-cvp]").filter((k) => !id || k.dataset.cvp === id).forEach((k) => { k.innerHTML = ic(k.dataset.cvp, k.dataset.ad); });
  const kutu = (e) => e.target.closest?.("[data-cvp]"), uyar = (id, m) => $$("[data-cvp]").filter((k) => k.dataset.cvp === id).forEach((k) => { const p = k.querySelector("[role=status]"); if (p) p.textContent = m; });

  document.addEventListener("click", (e) => {
    const k = kutu(e); if (!k) return; const id = k.dataset.cvp;
    if (e.target.closest("[data-cva]")) { acik.add(id); ciz(id); k.querySelector("textarea").focus(); }
    const s = e.target.closest("[data-cvs]"); if (s) { t(id).dosya.splice(+s.dataset.cvs, 1); acik.add(id); ciz(id); degisti(); }
  });
  document.addEventListener("input", (e) => { if (!e.target.matches?.("[data-cvn]")) return; const k = kutu(e), id = k.dataset.cvp; acik.add(id); t(id, k.dataset.ad).n = e.target.value; $$("[data-cvn]").forEach((x) => { if (x !== e.target && kutu({ target: x }).dataset.cvp === id) x.value = e.target.value; }); degisti(); });
  document.addEventListener("change", async (e) => {
    if (!e.target.matches?.("[data-cvf]")) return; const k = kutu(e), id = k.dataset.cvp, F = [...e.target.files], c = t(id, k.dataset.ad); acik.add(id); if (!F.length) return;
    if (deneme) return uyar(id, "Ön izlemede dosya yüklenmez.");
    const yer = EN_COK - c.dosya.length - (yuk.get(id)?.length ?? 0), S = F.slice(0, Math.max(0, yer)).map((f) => ({ f, ad: f.name, o: 0 })); let not = F.length > S.length ? `Bir cevaba en çok ${EN_COK} dosya eklenir.` : "";
    yuk.set(id, [...(yuk.get(id) ?? []), ...S]); ciz(id); degisti();
    for (const y of S) {
      try { const d = await yukle(kod, y.f, (o) => { y.o = o; const li = $$("[data-cvp]").filter((x) => x.dataset.cvp === id).flatMap((x) => $$(".cvd li", x)).filter((x) => x.textContent.startsWith(y.ad)); li.forEach((x) => { const m = x.querySelector("small"); if (m) m.textContent = `Yükleniyor, yüzde ${Math.round(o * 100)}`; }); }); t(id).dosya.push(d); }
      catch (h) { if (h.message === "buyuk" || h.message === "dolu") t(id).dosya.push({ ad: y.ad, tur: y.f.type, elden: true }); else not = `${y.ad} yüklenemedi. Bağlantınızı kontrol edip yeniden ekleyin.`; }
      yuk.set(id, yuk.get(id).filter((x) => x !== y)); ciz(id); degisti();
    }
    uyar(id, not);
  });
  // Yükleme sürerken sayfadan çıkılırsa dosya yarım kalır.
  addEventListener("beforeunload", (e) => { if (yukleniyor()) e.preventDefault(); });
  const yukleniyor = () => [...yuk.values()].some((L) => L.length), hazir = () => Object.entries(D.cevap).filter(([, c]) => dolu(c)).map(([id, c]) => ({ id, ad: c.ad, not: c.n.trim(), dosya: c.dosya }));
  return {
    html, ciz, yukleniyor, sayi: () => hazir().length, cevapli: (id) => gitti(id).length > 0,
    /** WhatsApp mesajının satırları */
    satirlar: () => hazir().map((x) => `${x.ad}${x.not ? `: ${x.not}` : ""}${x.dosya.map((d) => `\n${dosyaTur(d.tur)}: ${d.elden ? `${d.ad}, bu sohbete ekliyorum` : dosyaBag(d)}`).join("")}`),
    /** Panele yazar, yazılanı taslaktan çıkarır. */
    async yolla() { const L = hazir(); for (let i = 0; i < L.length; i += 3) { const p = L.slice(i, i + 3); await gonder({ tur: "cevap", L: p }); for (const x of p) { delete D.cevap[x.id]; acik.delete(x.id); } } ciz(); },
  };
}

/** Toplu cevap çubuğu olmayan sayfalara (musteri.js) aynı çubuğu kurar. */
export function cevapCubugu({ P, cevap, sakla, deneme }) {
  document.body.insertAdjacentHTML("beforeend", `<div class="top" role="region" aria-label="Toplu cevap"><div class="w"><p id="c-y" role="status"></p><a class="btn" id="c-g" target="_blank" rel="noopener" hidden>WhatsApp’tan gönderin</a></div></div>`);
  const y = document.querySelector("#c-y"), g = document.querySelector("#c-g"), c = y.closest(".top"); let son = "";
  function ciz() {
    const n = cevap.sayi(), yk = cevap.yukleniyor(); if (n || yk) son = ""; c.hidden = !n && !yk && !son; g.hidden = !n || yk;
    y.innerHTML = yk ? "<b>Dosyanız yükleniyor</b><small>Bitince gönderebilirsiniz.</small>" : n ? `<b>${n} cevabınız hazır</b><small>Hepsi tek mesajda gider.</small>` : son;
    if (n) g.href = `https://wa.me/${WA}?text=${encodeURIComponent([`${P.ad}, cevaplarımız`, ...cevap.satirlar()].join("\n\n"))}`;
  }
  g.addEventListener("click", async (e) => {
    if (deneme) { e.preventDefault(); y.innerHTML = "<b>Ön izleme</b><small>Cevap gönderilmedi.</small>"; return; }
    try { await cevap.yolla(); son = "<b>Cevabınız bize ulaştı</b><small>WhatsApp mesajını da gönderirseniz hemen görürüz.</small>"; sakla(); }
    catch { y.innerHTML = "<b>Mesajı WhatsApp’tan gönderin</b><small>Panelimize yazılamadı, WhatsApp mesajınız yeter.</small>"; }
  });
  ciz(); return ciz;
}
