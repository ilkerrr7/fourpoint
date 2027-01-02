// BLAC stüdyo paneli: konuşmalar, fiyat ayarı, öğrendikleri, piyasa. Anahtar bağlantının # kısmındadır, sunucu denetler.
const $ = (s) => document.querySelector(s), S = "blac-studyo"; let an = location.hash.slice(1); try { an = an || localStorage.getItem(S) || ""; if (an) localStorage.setItem(S, an); } catch {} if (location.hash) history.replaceState(null, "", location.pathname);
const el = (ad, sinif, yazi) => { const e = document.createElement(ad); if (sinif) e.className = sinif; if (yazi != null) e.textContent = yazi; return e; }, para = (n) => Number(n).toLocaleString("tr-TR");
async function api(panel, g = {}) { const y = await fetch("/api/black-tattoo", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${an}` }, body: JSON.stringify({ panel, ...g }) }), v = await y.json(); if (!y.ok) throw new Error(v.hata); return v; }
let z; const de = (s) => { const d = $("#du"); d.textContent = s; d.hidden = false; clearTimeout(z); z = setTimeout(() => (d.hidden = true), 2600); };
const dugme = (ad, is, sinif = "d") => { const b = el("button", sinif, ad); b.type = "button"; b.onclick = async () => { b.disabled = true; try { await is(b); } catch { de("Kaydedilemedi, yeniden deneyin"); } b.disabled = false; }; return b; };
const gun = (t) => new Date(t).toLocaleString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
const AD = { on_kol: "ön kol", ust_kol: "üst kol", yarim_kol: "yarım kol", tam_kol: "tüm kol", gogus: "göğüs", tam_gogus: "tüm göğüs", sirt: "sırt", tam_sirt: "tüm sırt", karin: "karın", diger: "diğer", modern_siyah_gri: "modern siyah gri", cizgi: "çizgi", yazi: "yazı", gravur: "gravür", bilinmiyor: "" }, ad = (s) => AD[s] ?? s ?? "";
let V, sec = "k"; const SEK = { k: "Konuşmalar", f: "Fiyatlar", o: "Öğrendikleri", p: "Piyasa" };
const yenile = async () => { V = await api("ozet"); ciz(); };

const EK = {
  k(ic) {
    ic.append(el("h2", "", "Konuşmalar"), el("p", "ac", "İş bitince gerçekten aldığınız fiyatı yazın. Beş işten sonra asistan tahminini size göre düzeltmeyi önerir."));
    if (!V.oturum.length) ic.append(el("p", "", "Henüz konuşma yok."));
    for (const o of V.oturum) {
      const s = el("div", "sat"), u = el("div", "ust"), z = o.ozellik ?? {}, t = o.tahmin; u.append(el("b", "", [ad(z.bolge), z.cm ? `${z.cm} cm` : "", ad(z.stil)].filter(Boolean).join(", ") || "Bilgi alınıyor"), el("span", "sayi", t ? `${para(t.alt)}-${para(t.ust)} TL` : z.kapatma ? "Kapatma, stüdyoya aktarıldı" : "Fiyat çıkmadı"), el("span", "sol", `${gun(o.son)}, ${o.n} mesaj`)); s.append(u); if (z.tarif) s.append(el("p", "sol", z.tarif));
      const y = el("div", "yan"), g = el("input"), k = el("div", "kon"); g.type = "number"; g.min = 1; g.placeholder = "Gerçek fiyat, TL"; g.setAttribute("aria-label", "Gerçek fiyat"); if (o.gercek) g.value = o.gercek;
      y.append(dugme("Konuşmayı aç", async (b) => { if (k.childNodes.length) { k.replaceChildren(); b.textContent = "Konuşmayı aç"; return; } const v = await api("konusma", { id: o.id }); v.gorsel.forEach((r) => { const i = el("img"); i.src = "data:image/jpeg;base64," + r.veri; i.alt = "Müşterinin görseli"; k.append(i); }); v.mesaj.forEach((m) => { const p = el("p"); p.append(el("b", "", m.kim === "musteri" ? "Müşteri" : "Asistan"), m.metin || "görsel"); k.append(p); }); b.textContent = "Kapat"; }, "i"), g, dugme("Kaydet", async () => { await api("gercek", { id: o.id, tutar: g.value ? +g.value : null }); de("Kaydedildi"); await yenile(); }, "i")); s.append(y, k); ic.append(s);
    }
  },
  f(ic) {
    const f = V.fiyat, A = [["saat", "Saat ücreti, TL", 1], ["asgari", "En düşük fiyat, TL", 1], ["gunSaat", "Bir günde çalışılan saat", 1], ["bant", "Aralık genişliği, %", 100], ["renk", "Renkli işte çarpan", 1], ["eur", "1 euro kaç TL", 1]], G = {};
    ic.append(el("h2", "", "Fiyatlar"), el("p", "ac", "Asistan rakamı uydurmaz, bu ayarlardan hesaplar. Ölçüden süreyi çıkarır, saat ücretinizle çarpar, aralık verir. Değiştirdiğiniz an yeni konuşmalarda geçerli olur."));
    const a = el("div", "alan"); for (const [k, n, c] of A) { const l = el("label", "", n), i = (G[k] = el("input")); i.type = "number"; i.step = "any"; i.min = 0; i.value = +(f[k] * c).toFixed(2); l.append(i); a.append(l); } ic.append(a);
    const y = el("div", "yan"); y.style.marginTop = "16px"; y.append(dugme("Fiyatları kaydet", async () => { await api("ayar", { ad: "fiyat", deger: Object.fromEntries(A.map(([k, , c]) => [k, +G[k].value / c])) }); de("Kaydedildi"); await yenile(); })); ic.append(y);
    ic.append(el("h3", "", "Bu ayarla örnek fiyatlar")); const t = el("table"), b = el("tr"); ["İş", "Süre", "Aralık"].forEach((x) => b.append(el("th", "", x))); t.append(b);
    for (const [n, cm, bolge, stil, d] of [["Ön kola 5 cm minimal", 5, "on_kol", "minimal", 1], ["Ön kola 10 cm realizm", 10, "on_kol", "realizm", 4], ["Ön kola 20 cm realizm", 20, "on_kol", "realizm", 4], ["Tüm göğüs", 0, "tam_gogus", "realizm", 4], ["Yarım kol", 0, "yarim_kol", "realizm", 4], ["Tüm kol", 0, "tam_kol", "realizm", 4], ["Tüm sırt", 0, "tam_sirt", "realizm", 4]]) {
      const alan = f.alan[bolge] ?? cm * cm * f.oran, sa = Math.max(0.5, f.kat * alan ** f.us * f.detay[d] * (f.stil[stil] ?? 1) * (f.bolge[bolge] ?? 1)), o = Math.max(f.asgari, sa * f.saat * (f.kalibre ?? 1)), yu = (x) => { const a = x < 10000 ? 250 : x < 50000 ? 500 : 1000; return Math.round(x / a) * a; }, r = el("tr");
      r.append(el("td", "", n), el("td", "sayi", `${(Math.round(sa * 2) / 2).toLocaleString("tr-TR")} saat`), el("td", "sayi", `${para(Math.max(f.asgari, yu(o * (1 - f.bant))))}-${para(Math.max(yu(f.asgari * (1 + f.bant)), yu(o * (1 + f.bant))))} TL`)); t.append(r); }
    const w = el("div", "tab"); w.append(t); ic.append(w, el("h3", "", "Gerçek işlerden düzeltme"));
    if (V.oneri) ic.append(el("p", "ac", `${V.olcum} işte aldığınız fiyat, asistanın tahmininin ${V.oneri.toFixed(2).replace(".", ",")} katı.`), dugme("Tahminleri buna göre düzelt", async () => { await api("ayar", { ad: "fiyat", deger: { kalibre: V.oneri } }); de("Düzeltildi"); await yenile(); })); else ic.append(el("p", "ac", `Şimdiye kadar ${V.olcum} işin gerçek fiyatı yazıldı, öneri için 5 iş gerekiyor.`));
    ic.append(el("h3", "", "Müşteriye açma"), el("p", "ac", V.acik ? "Sayfa herkese açık." : "Sayfa yalnız deneme bağlantısıyla açılıyor ve üstünde deneme sürümü yazıyor. Fiyatlar size uyunca açın."), dugme(V.acik ? "Sayfayı kapat" : "Fiyatları onayla ve sayfayı aç", async (b) => { if (!b.dataset.e) { b.dataset.e = 1; b.textContent = "Emin misiniz? Yeniden dokunun"; return; } await api("ayar", { ad: "acik", deger: !V.acik }); await yenile(); }, V.acik ? "i" : "d"));
  },
  o(ic) {
    ic.append(el("h2", "", "Öğrendikleri"), el("p", "ac", "Müşterinin sorup asistanın bilmediği her şey buraya düşer. Cevabını yazıp onaylayınca asistan bir sonraki konuşmada bilir."));
    const B = V.bilgi.filter((b) => b.durum === "bekliyor"), O = V.bilgi.filter((b) => b.durum === "onayli");
    const sat = (b, yeni) => { const s = el("div", "sat"), q = el("input"), c = el("textarea"); q.value = b.soru ?? ""; q.setAttribute("aria-label", "Soru"); q.placeholder = "Soru"; c.value = b.cevap ?? ""; c.placeholder = "Stüdyonun cevabı"; c.setAttribute("aria-label", "Cevap"); const y = el("div", "yan"); y.append(dugme(b.durum === "onayli" ? "Kaydet" : "Onayla", async () => { if (!c.value.trim() || !q.value.trim()) return de("Soru ve cevap yazın"); await api("bilgi", { id: b.id, soru: q.value, cevap: c.value }); de("Asistan artık biliyor"); await yenile(); }, "d")); if (!yeni) y.append(dugme("Sil", async () => { await api("bilgi", { id: b.id, sil: true }); await yenile(); }, "i"), el("span", "sol", b.kaynak ?? "")); s.append(q, c, y); return s; };
    ic.append(el("h3", "", `Cevap bekleyenler (${B.length})`), ...B.map((b) => sat(b)), el("h3", "", "Yeni bilgi ekle"), sat({}, true), el("h3", "", `Bildikleri (${O.length})`), ...O.map((b) => sat(b)));
    ic.append(el("h3", "", "Stüdyonun kimliği ve dili")); const k = el("textarea"); k.style.minHeight = "260px"; k.value = V.kimlik ?? ""; k.setAttribute("aria-label", "Kimlik"); const y = el("div", "yan"); y.style.marginTop = "10px"; y.append(dugme("Kimliği kaydet", async () => { await api("ayar", { ad: "kimlik", deger: k.value }); de("Kaydedildi"); })); ic.append(k, y);
  },
  p(ic) {
    const p = V.piyasa ?? {}; ic.append(el("h2", "", "Piyasa"), el("p", "ac", p.giris ?? "")); const t = el("table"), b = el("tr"); ["Yer", "Ne", "Fiyat", "Yaklaşık TL"].forEach((x) => b.append(el("th", "", x))); t.append(b);
    for (const r of p.satir ?? []) { const s = el("tr"), h = el("td"), a = el("a", "", r.yer); a.href = r.link; a.target = "_blank"; a.rel = "noopener noreferrer"; h.append(a); s.append(h, el("td", "", r.ne), el("td", "sayi", r.fiyat), el("td", "sayi", r.tl)); t.append(s); } const w = el("div", "tab"); w.append(t); ic.append(w);
  },
};
function ciz() {
  const n = V.bilgi.filter((b) => b.durum === "bekliyor").length; $("#ust").textContent = `Stüdyo paneli, sayfa ${V.acik ? "herkese açık" : "deneme aşamasında"}`;
  $("#sek").replaceChildren(...Object.entries(SEK).map(([k, a]) => { const b = el("button", "", a + (k === "o" && n ? ` (${n})` : "")); b.type = "button"; b.role = "tab"; b.ariaSelected = String(k === sec); b.onclick = () => { sec = k; ciz(); }; return b; })); const ic = $("#ic"); ic.replaceChildren(); EK[sec](ic);
}
yenile().catch((e) => $("#ic").replaceChildren(el("p", "", e.message === "sifre" ? "Bu panel yalnız stüdyonun bağlantısıyla açılır." : "Panel açılamadı, sayfayı yenileyin.")));
