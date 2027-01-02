// BLAC Tattoo fiyat asistanı, müşteri sayfası. Fiyat burada hesaplanmaz; /api/black-tattoo (araclar/blac/worker.js) döner.
const $ = (s) => document.querySelector(s), K = "blac-oturum", param = new URLSearchParams(location.search);
const TEL = "905350553226", FORM = "https://tinyurl.com/bookingcem";
let k = param.get("k") || ""; try { k = k || localStorage.getItem("blac-k") || ""; if (k) localStorage.setItem("blac-k", k); } catch {}
let dil = param.get("dil") || (/^tr/i.test(navigator.language) ? "tr" : "en"), mesgul = false, ekli = [], son = null, acik = true, kucuk = "";

const Y = {
  tr: { alt: "Fiyat asistanı", dil: "English", sil: "Konuşmayı sil", silSor: "Silinsin mi?", deneme: "Deneme sürümü, fiyatlar onay bekliyor",
    b: "Aklındaki dövmeyi göster.", p: "Görseli yükle, yerini ve boyunu söyle. Yaklaşık fiyatı hemen çıkarayım.", yukle: "Görsel yükle", hazir: ["Görselim yok, anlatayım", "Ön koluma 15 cm siyah gri portre", "Tüm kol ne kadar sürer?"],
    ph: "Mesajını yaz", ekle: "Görsel ekle", gonder: "Gönder", not: "Yapay zekâ yanıtlar. Görseller 30 gün sonra, yazışma 6 ay sonra silinir. 18 yaşından büyükler içindir.", bek: "Bakıyorum",
    yak: "Yaklaşık fiyat", gun: (n) => (n === 1 ? "1 günde biter" : `yaklaşık ${n} gün`), saat: (n) => (n < 1 ? "1 saatten kısa" : `yaklaşık ${String(n).replace(".", ",")} saat`), olcu: "Uzun kenar", uyari: "Kesin fiyat, tasarım görüşmesinde Cem Şafak Ercan tarafından verilir.", randevu: "WhatsApp’tan devam et", form: "Randevu formu",
    bolge: { on_kol: "Ön kol", ust_kol: "Üst kol", yarim_kol: "Yarım kol", tam_kol: "Tüm kol", omuz: "Omuz", gogus: "Göğüs", tam_gogus: "Tüm göğüs", sirt: "Sırt", tam_sirt: "Tüm sırt", kaburga: "Kaburga", karin: "Karın", bacak: "Bacak", bilek: "Bilek", ayak: "Ayak", boyun: "Boyun", el: "El", parmak: "Parmak", diger: "Diğer bölge" },
    stil: { realizm: "Realizm", modern_siyah_gri: "Modern siyah gri", cizgi: "Çizgi", minimal: "Minimal", yazi: "Yazı", geometrik: "Geometrik", gravur: "Gravür", japon: "Japon", diger: "Özel tasarım" },
    hata: { yogun: "Bugün çok konuştuk. Yarın yeniden yazabilir ya da WhatsApp’tan sorabilirsin.", sinir: "Bu konuşma uzadı. Devamını WhatsApp’tan konuşalım.", gorsel: "Bu görseli açamadım. JPG ya da PNG olarak dene.", genel: "Cevap gelmedi.", tekrar: "Yeniden dene" },
    kapali: ["Bu sayfa henüz açılmadı.", "BLAC Tattoo’ya WhatsApp’tan yazabilirsin: +90 535 055 32 26"], ozet: "Merhaba, fiyat asistanıyla konuştum." },
  en: { alt: "Price assistant", dil: "Türkçe", sil: "Delete chat", silSor: "Delete it?", deneme: "Test version, prices not approved yet",
    b: "Show me the tattoo you have in mind.", p: "Upload a picture, tell me where and how big. I’ll work out an approximate price.", yukle: "Upload a picture", hazir: ["No picture, let me describe it", "15 cm black and grey portrait on my forearm", "How long does a full sleeve take?"],
    ph: "Write a message", ekle: "Add picture", gonder: "Send", not: "Answers come from an AI. Pictures are deleted after 30 days, messages after 6 months. For adults over 18.", bek: "Taking a look",
    yak: "Approximate price", gun: (n) => (n === 1 ? "done in 1 day" : `about ${n} days`), saat: (n) => (n < 1 ? "under 1 hour" : `about ${n} hours`), olcu: "Longest side", uyari: "Cem Şafak Ercan gives the final price at the design consultation.", randevu: "Continue on WhatsApp", form: "Booking form",
    bolge: { on_kol: "Forearm", ust_kol: "Upper arm", yarim_kol: "Half sleeve", tam_kol: "Full sleeve", omuz: "Shoulder", gogus: "Chest", tam_gogus: "Full chest", sirt: "Back", tam_sirt: "Full back", kaburga: "Ribs", karin: "Stomach", bacak: "Leg", bilek: "Wrist", ayak: "Foot", boyun: "Neck", el: "Hand", parmak: "Finger", diger: "Other area" },
    stil: { realizm: "Realism", modern_siyah_gri: "Modern black and grey", cizgi: "Linework", minimal: "Minimal", yazi: "Lettering", geometrik: "Geometric", gravur: "Engraving", japon: "Japanese", diger: "Custom design" },
    hata: { yogun: "I’ve reached today’s limit. Write again tomorrow or ask on WhatsApp.", sinir: "This chat got long. Let’s continue on WhatsApp.", gorsel: "I couldn’t open that picture. Try a JPG or PNG.", genel: "No answer came back.", tekrar: "Try again" },
    kapali: ["This page isn’t open yet.", "You can message BLAC Tattoo on WhatsApp: +90 535 055 32 26"], ozet: "Hi, I talked to the price assistant." },
};
const T = () => Y[dil === "tr" ? "tr" : "en"];
const el = (ad, sinif, yazi) => { const e = document.createElement(ad); if (sinif) e.className = sinif; if (yazi != null) e.textContent = yazi; return e; };
const yeniNo = () => [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
let oturum = ""; try { oturum = localStorage.getItem(K) || ""; } catch {} if (!/^[0-9a-f]{32}$/.test(oturum)) oturum = "";
const sakla = () => { oturum = oturum || yeniNo(); try { localStorage.setItem(K, oturum); } catch {} };
async function api(is, g = {}) {
  const y = await fetch("/api/black-tattoo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ is, oturum, k, ...g }) }), v = await y.json().catch(() => ({}));
  if (!y.ok) throw Object.assign(new Error(v.hata), { ad: v.hata }); return v;
}

function yazilar() {
  const t = T(); document.documentElement.lang = dil === "tr" ? "tr" : "en";
  $("#alt").textContent = t.alt; $("#dil").textContent = t.dil; $("#sil").textContent = t.sil; $("#deneme").textContent = t.deneme; $("#giris h1").textContent = t.b; $("#giris p").textContent = t.p; $("#buyuk span").textContent = t.yukle;
  $("#metin").placeholder = t.ph; $("#metin").setAttribute("aria-label", t.ph); $("#ekle").setAttribute("aria-label", t.ekle); $("#gonder").textContent = t.gonder; $("#not").textContent = t.not; $("#kapali h1").textContent = t.kapali[0]; $("#kapali p").textContent = t.kapali[1];
  $("#hazir").replaceChildren(...t.hazir.map((s, i) => { const b = el("button", "sec", s); b.type = "button"; b.onclick = () => (i ? yolla(s) : $("#metin").focus()); return b; }));
}
const asagi = () => requestAnimationFrame(() => $("#ic").scrollTo({ top: 1e9, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }));
const para = (n) => n.toLocaleString("tr-TR");

/** Görseli 1024 px JPEG'e küçültür (base64, öneksiz). */
async function kucult(dosya) {
  const b = await createImageBitmap(dosya, { imageOrientation: "from-image" }), o = Math.min(1, 1024 / Math.max(b.width, b.height)), c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(b.width * o)); c.height = Math.max(1, Math.round(b.height * o)); const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height); b.close?.();
  for (const q of [0.82, 0.65, 0.45]) { const v = c.toDataURL("image/jpeg", q).split(",")[1]; if (v.length < 850000) return v; } throw new Error("buyuk");
}
/** Görseli dövme kopya kâğıdı gibi çizer: açık mor kâğıda mor mürekkep. */
function kopya(veri) {
  const c = el("canvas"), i = new Image();
  i.onload = () => { const o = Math.min(1, 420 / Math.max(i.width, i.height)); c.width = i.width * o; c.height = i.height * o; const x = c.getContext("2d"); x.drawImage(i, 0, 0, c.width, c.height);
    const d = x.getImageData(0, 0, c.width, c.height), p = d.data, L = []; for (let n = 0; n < p.length; n += 4) L.push(p[n] * 0.3 + p[n + 1] * 0.59 + p[n + 2] * 0.11);
    const s = [...L].sort((a, b) => a - b), a = s[Math.floor(s.length * 0.04)], b = Math.max(a + 30, s[Math.floor(s.length * 0.9)]);
    L.forEach((l, n) => { const t = Math.min(1, Math.max(0, (l - a) / (b - a))) ** 0.8; p[n * 4] = 58 + 159 * t; p[n * 4 + 1] = 31 + 177 * t; p[n * 4 + 2] = 166 + 76 * t; }); x.putImageData(d, 0, 0); };
  i.src = "data:image/jpeg;base64," + veri; c.setAttribute("aria-hidden", "true"); return c;
}
function wa(t, h) {
  const y = T(), s = [y.ozet]; if (t) s.push([y.bolge[t.bolge], t.cm ? `${t.cm} cm` : "", y.stil[t.stil]].filter(Boolean).join(", "), `${y.yak}: ${para(t.alt)}-${para(t.ust)} TL`); if (h) s.push(h);
  const a = el("a", "git", y.randevu); a.href = `https://wa.me/${TEL}?text=${encodeURIComponent(s.join("\n"))}`; a.target = "_blank"; a.rel = "noopener"; return a;
}
function kart(t, gorsel) {
  const y = T(), k1 = el("div", "kart" + (gorsel ? " r" : "")), ic = el("div", "ic"), f = el("div", "fiyat sayi"), e = el("div", "eur sayi"), o = el("ul", "ozet"), c = el("div", "cetvel");
  if (gorsel) { const r = el("div", "kopya"); r.append(c, kopya(gorsel)); k1.append(r); }
  const git = el("span"), ciz = (t) => { f.textContent = `${para(t.alt)}-${para(t.ust)} TL`; e.textContent = `≈ ${para(t.eurAlt)}-${para(t.eurUst)} €`; c.style.setProperty("--adim", `${100 / Math.max(3, Math.min(40, t.cm || 20))}%`);
    o.replaceChildren(...[y.bolge[t.bolge], y.stil[t.stil], y.saat(t.saat), y.gun(t.gun)].map((s) => el("li", "sayi", s))); git.replaceChildren(wa(t)); };
  ic.append(el("small", "", y.yak), f, e, o); ciz(t);
  if (t.cm >= 3 && t.cm <= 60) {
    const l = el("label"), s = el("span", "sayi"), i = el("input"); i.type = "range"; i.min = 3; i.max = Math.max(40, Math.round(t.cm)); i.value = Math.round(t.cm); const yaz = () => (s.textContent = `${y.olcu}: ${i.value} cm`); yaz(); l.append(s, i); ic.append(l);
    let z; i.oninput = () => { yaz(); clearTimeout(z); z = setTimeout(async () => { const n = i.value; try { const v = await api("olcu", { cm: +n }); if (n === i.value) ciz(v.tahmin); } catch {} }, 220); };
  }
  ic.append(el("p", "uyari", y.uyari), git); k1.append(ic); return k1;
}
const sonResim = () => son;
function asistan(metin, ek = {}, taze = true) {
  const l = el("li", "a" + (ek.tahmin ? " genis" : "")); l.append(el("p", "", metin)); if (ek.tahmin) l.append(kart(ek.tahmin, sonResim()));
  if (ek.aktar) { const d = el("div"); if (ek.aktar === "randevu") { const a = el("a", "git acik", T().form); a.href = FORM; a.target = "_blank"; a.rel = "noopener"; d.append(a); } const w = wa(null, kucuk); w.classList.add("acik"); d.append(w); l.append(d); }
  if (taze && ek.secenek?.length) { const d = el("div", "secler"); ek.secenek.forEach((s) => { const b = el("button", "sec", s); b.type = "button"; b.onclick = () => yolla(s); d.append(b); }); l.append(d); }
  $("#akis").append(l); return l;
}
function musteri(metin, G = []) {
  const l = el("li", "m"); if (G.length) { const r = el("div", "res"); G.forEach((v) => { const i = el("img"); i.src = "data:image/jpeg;base64," + v; i.alt = ""; r.append(i); }); l.append(r); } if (metin) l.append(el("p", "", metin)); $("#akis").append(l);
}
const basladi = () => { $("#giris").hidden = true; $("#sil").hidden = false; };
function ekliCiz() { $("#ekli").replaceChildren(...ekli.map((v, n) => { const s = el("span"), i = el("img"), b = el("button", "", "×"); i.src = "data:image/jpeg;base64," + v; i.alt = ""; b.type = "button"; b.setAttribute("aria-label", T().sil); b.onclick = () => { ekli.splice(n, 1); ekliCiz(); }; s.append(i, b); return s; })); dugme(); }
const dugme = () => ($("#gonder").disabled = mesgul || (!$("#metin").value.trim() && !ekli.length));

async function yolla(metin, G = ekli, yeniden) {
  metin = metin.trim(); if (mesgul || (!metin && !G.length)) return;
  mesgul = true; sakla(); basladi(); document.querySelectorAll(".secler").forEach((s) => s.remove());
  if (!yeniden) { musteri(metin, G); $("#metin").value = ""; boy(); ekli = []; ekliCiz(); } if (G.length) son = G[G.length - 1]; if (metin) kucuk = metin.slice(0, 200);
  const b = el("li", "a bek", T().bek + "…"); $("#akis").append(b); dugme(); asagi();
  try { const v = await api("mesaj", { dil, metin, gorsel: G }); b.remove(); asistan(v.cevap, v); }
  catch (e) { b.remove(); const t = T().hata, kesin = t[e.ad] && e.ad !== "genel", l = el("li", "a hata", kesin ? t[e.ad] : t.genel); if (!kesin) { const r = el("button", "", t.tekrar); r.type = "button"; r.onclick = () => { l.remove(); yolla(metin, G, true); }; l.append(r); } else l.append(el("br"), wa()); $("#akis").append(l); }
  mesgul = false; dugme(); asagi();
}
const boy = () => { const m = $("#metin"); m.style.height = "auto"; m.style.height = m.scrollHeight + "px"; };
async function al(L) { for (const d of [...L].filter((d) => d.type.startsWith("image/")).slice(0, 3 - ekli.length)) try { ekli.push(await kucult(d)); } catch { basladi(); $("#akis").append(el("li", "a hata", T().hata.gorsel)); asagi(); } ekliCiz(); if (ekli.length) $("#metin").focus(); }

$("#yaz").onsubmit = (e) => { e.preventDefault(); yolla($("#metin").value); };
$("#metin").oninput = () => { boy(); dugme(); };
$("#metin").onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing && matchMedia("(pointer:fine)").matches) { e.preventDefault(); yolla($("#metin").value); } };
$("#metin").onpaste = (e) => { if (e.clipboardData?.files.length) al(e.clipboardData.files); };
$("#ekle").onclick = $("#buyuk").onclick = () => $("#dosya").click();
$("#dosya").onchange = (e) => { al(e.target.files); e.target.value = ""; };
addEventListener("dragover", (e) => e.preventDefault()); addEventListener("drop", (e) => { e.preventDefault(); al(e.dataTransfer.files); });
$("#dil").onclick = () => { dil = dil === "tr" ? "en" : "tr"; yazilar(); };
$("#sil").onclick = async (e) => { const b = e.currentTarget; if (!b.dataset.emin) { b.dataset.emin = 1; b.textContent = T().silSor; setTimeout(() => { delete b.dataset.emin; b.textContent = T().sil; }, 4000); return; } try { await api("sil"); } catch { return; } try { localStorage.removeItem(K); } catch {} oturum = ""; son = null; kucuk = ""; $("#akis").replaceChildren(); $("#giris").hidden = false; b.hidden = true; };

yazilar(); dugme();
try {
  acik = (await api("durum")).acik; $("#deneme").hidden = acik;
  if (oturum) { const v = await api("gecmis"); if (v.mesaj.length) { basladi(); v.mesaj.forEach((m, n) => (m.kim === "musteri" ? musteri(m.metin || (dil === "tr" ? "Görsel" : "Picture")) : asistan(m.metin, m.ek ?? {}, n === v.mesaj.length - 1))); asagi(); } }
} catch (e) { if (e.ad === "kapali") { for (const s of ["#ic", "#yaz"]) $(s).hidden = true; $("#kapali").hidden = false; } }
