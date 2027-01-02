// Tahsilat: müşteri başına sözleşme durumu, ödeme günü, ödemeler ve hatırlatmalar.
// Kayıtlar bu bilgisayarda değil Cloudflare'de durur (araclar/tahsilat), çünkü hatırlatma panel kapalıyken de gider.
// Müşterinin sayfasından gelen imza ve ödeme günü (`yanit` kayıtları) burada ödemeye çevrilir: esle().
import { $, ka, tl, goreli, kisa, waNo, zaman } from "../ortak.js";
import { degisince, liste } from "./depo.js";
import { alan, formOku } from "./form.js";
import { O, bugun, musteriler } from "./ortam.js";
import { odemeYaz } from "./yanit.js";
import { GUNLER, acikMi, bugunTr, gecen, kalan, metin, sira } from "./hatirlat.js";
import { hesap } from "/hafta/sozlesme-metin.js";
import { TAVSIYE, gunler } from "/hafta/odeme-gunu.js";

const SOZ = [["imzalanmadi", "İmzalanmadı"], ["imzalandi", "İmzalandı"], ["bitti", "Süresi bitti"]], ARA = 120_000;
let sifre = "", S = null, sorun = false, yenile = () => {}, suruyor = false;

async function sor(yaz = []) {
  const r = await fetch("/api/panel/tahsilat", { method: "POST", headers: { Authorization: `Bearer ${sifre}`, "Content-Type": "application/json" }, body: JSON.stringify({ yaz }), cache: "no-store" });
  if (!r.ok) throw new Error(r.status);
  S = await r.json(); sorun = false;
}
const mus = (f) => S.musteri.find((x) => x.firma === f) ?? { firma: f, tel: null, gun: null, sozlesme: "imzalanmadi", zaman: "" };
const odemeler = (f) => S.odeme.filter((o) => o.firma === f && !o.iptal);
const bagli = (no) => S.odeme.filter((o) => o.sozlesme === no && !o.iptal);
const gonderilen = (o) => S.gonderim.filter((g) => g.odeme === o.id && g.vade === o.vade).sort((a, b) => b.gun - a.gun);
/** Aynı gün, n ay sonra; ayda o gün yoksa ayın son günü. */
const ayEkle = (t, n) => { const [y, a, g] = t.split("-").map(Number), son = new Date(Date.UTC(y, a - 1 + n + 1, 0)).getUTCDate(); return new Date(Date.UTC(y, a - 1 + n, Math.min(g, son))).toISOString().slice(0, 10); };
const isGunu = (t, n) => { let d = new Date(`${t}T12:00Z`); while (n) { d = new Date(+d + 864e5); if (d.getUTCDay() % 6) n--; } return d.toISOString().slice(0, 10); };

/** Müşterinin sayfasındaki imza ve ödeme gününü sunucudaki kayıtlarla eşitler. Yalnız farkı döner. */
function farklar() {
  const Y = [];
  for (const { ad } of musteriler()) {
    const C = liste("yanit", (k) => k.m === ad).sort((a, b) => (a.zaman < b.zaman ? 1 : -1)), g = C.find((y) => y.x.tur === "odemegunu"), m = mus(ad), y = {};
    // Panelde sonradan elle değiştirilen gün ya da durum, müşterinin eski cevabıyla ezilmez.
    const yeniGun = g && g.x.gun !== m.gun && (m.gun == null || g.zaman > m.zaman) ? g.x.gun : null;
    if (yeniGun) y.gun = yeniGun;
    // Her sözleşme numarasının son imzası, eskiden yeniye. Devam sözleşmesinin numarası -D2 ya da -D3 ile biter, ikisi birden geçerli olabilir.
    const Z = C.filter((k, i) => k.x.tur === "sozlesme" && C.findIndex((x) => x.x.tur === "sozlesme" && x.x.v.no === k.x.v.no) === i).reverse(), gecerli = Z.filter((s) => !s.ajans?.iptal);
    let bitis = null;
    for (const s of Z) {
      const v = s.x.v, no = v.no, imza = Date.parse(s.zaman), gunu = bugunTr(imza), gun = yeniGun ?? m.gun ?? v.odemeGunu;
      if (s.ajans?.iptal) { for (const o of bagli(no)) if (acikMi(o) && o.id.startsWith(`s-${no}-${imza}-`)) Y.push({ is: "odeme", id: o.id, iptal: true }); continue; }
      // Devam sözleşmesinin hizmeti öncekinin bittiği gün başlar; seçilen ödeme günü de o günden sonra aranır.
      const bas = v.paket && bitis > gunu ? bitis : gunu, h = hesap(v, v.ay), L = h.odemeler ?? [{ ay: 1, tutar: h.toplam }], T = gun ? gunler(gun, bas, L.length) : null;
      const gunleri = L.map((_, i) => T?.[i] ?? (v.hizli && !i ? gunu : isGunu(gunu, 3 + i * 21)));
      L.forEach((o, i) => {
        // Kimlikte imza zamanı da var: iptal edilip yeniden imzalanan sözleşme yeni ödeme açar.
        const id = `s-${no}-${imza}-${i + 1}`, e = S.odeme.find((x) => x.id === id), vade = gunleri[i];
        if (!e) Y.push({ is: "odeme", yeni: true, id, firma: ad, ad: L.length > 1 ? `Sözleşme ${no}, ${i + 1}. ödeme` : `Sözleşme ${no}, ${v.ay} ay`, tutar: o.tutar, alinan: 0, vade, hatirlat: 1, sozlesme: no });
        else if (yeniGun && acikMi(e) && e.vade !== vade) Y.push({ is: "odeme", id, vade });
        if (!i && e && !e.iptal && s.ajans?.odeme && acikMi(e)) Y.push({ is: "odeme", id, alinan: e.tutar, odendi: s.ajans.odeme.zaman });
      });
      bitis = ayEkle(gunleri[0], v.ay);
    }
    if (gecerli.length && m.sozlesme === "imzalanmadi") y.sozlesme = "imzalandi";
    else if (Z.length && !gecerli.length && m.sozlesme === "imzalandi" && Z.some((s) => m.zaman < (s.ajans.iptal.zaman ?? ""))) y.sozlesme = "imzalanmadi";
    if (Object.keys(y).length) Y.unshift({ is: "musteri", firma: ad, ...y });
  }
  return Y;
}
async function bak() {
  if (!sifre || !O.D || suruyor) return;
  suruyor = true;
  try { await sor(); const F = farklar(); if (F.length) await sor(F.slice(0, 60)); } catch (e) { sorun = true; console.warn("Tahsilat:", e); } finally { suruyor = false; }
  yenile();
}
let bekle = 0;
const yakinda = () => { if (S && !suruyor && !bekle) bekle = setTimeout(() => { bekle = 0; if (!suruyor && farklar().length) bak(); }, 1500); };

/* ---------- ekran ---------- */
const DUR = { gitti: "WhatsApp’a verildi", elle: "elle gönderildi", gidiyor: "sonucu belli değil", hata: "gönderilemedi" };
function hal(o) {
  if (!acikMi(o)) return ["iyi", `Alındı${o.odendi ? `, ${goreli(o.odendi)}` : ""}`];
  if (!o.vade) return ["takip", "Ödeme günü belli değil"];
  const n = gecen(o.vade, bugun());
  if (n < 0) return ["iyi", `${goreli(o.vade)}, ${-n} gün var`];
  if (!n) return ["takip", "Ödeme günü bugün"];
  const s = GUNLER.find((g) => g > n);
  return ["acil", `${n} gün gecikti${!o.hatirlat ? ", hatırlatma kapalı" : n >= 10 ? ", hatırlatmalar bitti" : `, ${sira(o, bugun()) != null ? "bugün hatırlatma günü" : `sıradaki hatırlatma ${s}. gün`}`}`];
}
const mesaj = (o) => metin(o, Math.max(0, gecen(o.vade, bugun())));
function odemeSatiri(o) {
  const [r, d] = hal(o), G = gonderilen(o), tel = mus(o.firma).tel, gec = acikMi(o) && o.vade && gecen(o.vade, bugun()) > 0;
  return `<li><div class="bas"><h3>${ka(o.ad || "Ödeme")}</h3><span class="hal ${r}">${r === "acil" ? "Gecikti" : acikMi(o) ? "Bekliyor" : "Alındı"}</span></div>
  <p class="ytut">${tl(acikMi(o) ? kalan(o) : o.tutar, Number.isInteger(acikMi(o) ? kalan(o) : o.tutar) ? 0 : 2)}</p><p>${ka(d)}${o.alinan && acikMi(o) ? `. Toplam ${tl(o.tutar)}, alınan ${tl(o.alinan)}` : ""}</p>
  ${G.length ? `<p class="sol">${G.map((g) => `${g.gun}. gün ${DUR[g.durum]} (${zaman(g.zaman)})${g.durum === "hata" ? `: ${ka(g.ayrinti)}` : ""}`).join(", ")}</p>` : ""}
  <div class="dugmeler">${acikMi(o) ? `<button type="button" class="ana" data-is="th-alindi" data-id="${ka(o.id)}">Ödeme alındı</button>` : ""}${gec ? `<a class="dug" data-is="th-elle" data-id="${ka(o.id)}" href="https://wa.me/${tel ?? ""}?text=${encodeURIComponent(mesaj(o))}" target="_blank" rel="noopener">WhatsApp’tan hatırlat</a>` : ""}<button type="button" data-is="th-duzenle" data-id="${ka(o.id)}">Düzenle</button></div></li>`;
}
function bilgi(f) {
  const m = mus(f);
  return `<dl class="satirlar">${[["Sözleşme", SOZ.find(([k]) => k === m.sozlesme)[1]], ["Ödeme günü", m.gun ? `Ayın ${m.gun}. günü` : "Müşteri henüz seçmedi"], ["Hatırlatma numarası", m.tel ? `+${m.tel}` : "Yazılmadı"], ...(m.aciklama ? [["Not", m.aciklama]] : [])].map(([a, b]) => `<div><dt>${a}</dt><dd>${ka(b)}</dd></div>`).join("")}</dl><div class="dugmeler"><button type="button" data-is="th-musteri" data-m="${ka(f)}">Bilgileri düzenle</button><button type="button" data-is="th-yeni" data-m="${ka(f)}">Ödeme ekle</button></div>`;
}
const beklet = () => `<div class="bosluk"><p>${sorun ? "Ödeme kayıtlarına ulaşılamadı, iki dakikaya yeniden bakılacak." : "Ödeme kayıtlarına bakılıyor."}</p></div>`;
const oto = () => `<p class="sol">${S.otomatik ? "Otomatik WhatsApp hatırlatması açık. Ödeme gününden sonra 3, 5, 7, 8, 9 ve 10. gün saat 11.00’de gider, ödeme alınınca durur." : "Otomatik WhatsApp gönderimi henüz kapalı. Hatırlatma günü gelince burada ve genel bakışta uyarı çıkar, mesajı düğmeyle kendin gönderirsin."}</p>`;
function firmalar() {
  const L = [...new Set([...musteriler().filter((m) => m.ad !== "Fourpoint" && m.asama !== "durdu").map((m) => m.ad), ...S.musteri.map((m) => m.firma)])];
  const agir = (f) => Math.max(-999, ...odemeler(f).filter((o) => acikMi(o)).map((o) => (o.vade ? gecen(o.vade, bugun()) : -500)));
  return L.sort((a, b) => agir(b) - agir(a) || a.localeCompare(b, "tr"));
}
const kutu = (ad, b, alt) => `<div><span class="sol">${ad}</span><b class="say">${b}</b><small>${alt}</small></div>`;
const top = (L) => L.reduce((t, o) => t + kalan(o), 0);

/* ---------- formlar: kayıt sunucuya gider ---------- */
function kutuAc(baslik, alanlar, k, gonder) {
  const d = $("#kutu"); d.innerHTML = `<form method="dialog"><h2>${ka(baslik)}</h2><div class="alanlar">${alanlar.map((a) => alan(a, k[a.k])).join("")}</div><p role="status" class="kirmizi"></p><div class="dugmeler">${k.id ? `<button type="button" class="silen">Ödemeyi iptal et</button>` : ""}<span></span><button type="button" class="vazgec">Vazgeç</button><button class="ana" type="submit">Kaydet</button></div></form>`;
  const f = d.firstElementChild, s = f.querySelector("[role=status]"), yolla = async (x) => { try { await sor([x]); d.close(); yenile(); } catch { s.textContent = "Kaydedilemedi. Yazdıklarını kontrol edip yeniden dene."; } };
  f.onsubmit = (e) => { e.preventDefault(); const r = gonder(formOku(f, alanlar)); if (typeof r === "string") s.textContent = r; else yolla(r); };
  f.querySelector(".vazgec").onclick = () => d.close();
  const x = f.querySelector(".silen"); if (x) x.onclick = () => { if (x.dataset.emin) yolla({ is: "odeme", id: k.id, iptal: true }); else { x.dataset.emin = 1; x.textContent = "Emin misin? İptal et"; } };
  d.showModal();
}
const ODEME = [{ k: "ad", ad: "Ne için", genis: 1 }, { k: "tutar", ad: "Tutar (TL)", tip: "sayi", zorunlu: 1 }, { k: "alinan", ad: "Şimdiye kadar alınan (TL)", tip: "sayi" }, { k: "vade", ad: "Ödeme günü", tip: "tarih" }, { k: "hatirlat", ad: "Gecikirse hatırlat", tip: "sec", sec: [["1", "Evet"], ["0", "Hayır"]] }];
const odemeForm = (b, k) => kutuAc(b, ODEME, k, (x) => ({ is: "odeme", id: k.id ?? `e-${crypto.randomUUID().slice(0, 18)}`, firma: k.firma, ...x, alinan: x.alinan ?? 0, hatirlat: x.hatirlat === "1" }));
const bul = (b) => S.odeme.find((o) => o.id === b.dataset.id);

/** Paketler ekranı için: müşterinin elle yazılan sözleşme durumu ve iptal edilmemiş ödemeleri. Kayıtlar henüz gelmediyse null. */
export const tahsilatOku = (f) => (S ? { sozlesme: mus(f).sozlesme, odeme: odemeler(f) } : null);

export default {
  k: "tahsilat", ad: "Tahsilat",
  kur(k, f) { sifre = k; yenile = f; bak(); setInterval(bak, ARA); degisince(yakinda); },
  say: (m) => (S ? odemeler(m.ad).filter((o) => hal(o)[0] === "acil").length : 0),
  ciz(m) {
    if (!S) return beklet();
    const L = odemeler(m.ad);
    return `<div class="ikilik"><section><h3>Ödemeler</h3>${L.length ? `<ul class="ylis">${L.map(odemeSatiri).join("")}</ul>` : `<p class="bos">Henüz ödeme kaydı yok. Müşteri sözleşmeyi imzalayınca kendiliğinden gelir.</p>`}</section><section><h3>Sözleşme ve ödeme günü</h3>${bilgi(m.ad)}${oto()}</section></div>`;
  },
  sayfa() {
    if (!S) return `<h2>Tahsilat</h2>${beklet()}`;
    const A = S.odeme.filter(acikMi), G = A.filter((o) => hal(o)[0] === "acil"), F = firmalar(), ay = bugun().slice(0, 7), B = S.odeme.filter((o) => !o.iptal && o.odendi?.startsWith(ay)), imzasiz = F.filter((f) => mus(f).sozlesme !== "imzalandi").length;
    return `<div class="bas"><div><h2>Tahsilat</h2>${oto()}</div><button type="button" class="ana" data-is="th-firma">Listede olmayan müşteri ekle</button></div>${sorun ? `<p class="kirmizi">Son kayıtlara ulaşılamadı, gördüğün liste eski olabilir.</p>` : ""}
    <div class="ozet5">${kutu("Alınacak", tl(top(A)), `${A.length} ödeme`)}${kutu("Geciken", tl(top(G)), `${G.length} ödeme`)}${kutu("Bu ay tamamlanan", tl(B.reduce((t, o) => t + o.tutar, 0)), `${B.length} ödeme`)}${kutu("İmzalı sözleşmesi yok", imzasiz, `${F.length} müşteriden`)}${kutu("Ödeme gününü seçen", F.filter((f) => mus(f).gun).length, `tavsiye: ${TAVSIYE[0]} ile ${TAVSIYE.at(-1)} arası`)}</div>
    <ul class="hlis genis">${F.map((f) => { const m = mus(f), L = odemeler(f).filter(acikMi), e = L.map(hal), r = e.some(([x]) => x === "acil") ? "acil" : L.length ? "takip" : "iyi", kart = musteriler().some((x) => x.ad === f); return `<li><span class="hal ${r}">${r === "acil" ? "Gecikti" : L.length ? "Bekliyor" : "Açık ödeme yok"}</span><div><b>${kart ? `<a href="#musteri/${kisa(f)}/tahsilat">${ka(f)}</a>` : ka(f)}</b><p>Sözleşme: ${SOZ.find(([k]) => k === m.sozlesme)[1].toLocaleLowerCase("tr")}</p><p class="sol">${m.gun ? `Ödeme günü ayın ${m.gun}. günü` : "Ödeme günü seçilmedi"}${m.tel ? "" : ", hatırlatma numarası yok"}</p></div><div>${L.map((o, i) => `<p><b>${tl(kalan(o))}</b> ${ka(o.ad ?? "")}<br><span class="${e[i][0] === "acil" ? "kirmizi" : "sol"}">${ka(e[i][1])}</span></p>`).join("") || `<p class="sol">${m.aciklama ? ka(m.aciklama) : "Kayıtlı ödeme yok."}</p>`}</div><div class="dugmeler">${L[0] ? `<button type="button" data-is="th-duzenle" data-id="${ka(L[0].id)}">Ödemeyi aç</button>` : ""}<button type="button" data-is="th-musteri" data-m="${ka(f)}">Bilgiler</button><button type="button" data-is="th-yeni" data-m="${ka(f)}">Ödeme ekle</button></div></li>`; }).join("")}</ul>`;
  },
  eylem: {
    "th-yeni": (b) => { const f = b.dataset.m, g = mus(f).gun; odemeForm(`${f}, yeni ödeme`, { firma: f, vade: g ? gunler(g, bugun())[0] : null, hatirlat: 1 }); },
    "th-duzenle": (b) => { const o = bul(b); odemeForm(`${o.firma}, ödeme`, o); },
    "th-musteri": (b) => {
      const m = mus(b.dataset.m), A = [{ k: "sozlesme", ad: "Sözleşme", tip: "sec", sec: SOZ }, { k: "gun", ad: "Ödeme günü (ayın kaçı)", tip: "sayi", adim: 1, en: 1, enc: 31 }, { k: "tel", ad: "Hatırlatma numarası", tip: "tel", ipucu: "Mesaj bu numaraya gider. Ödemeyi yapan kişinin cebini yaz." }, { k: "aciklama", ad: "Not", tip: "uzun" }];
      kutuAc(m.firma, A, { ...m, tel: m.tel ? `+${m.tel}` : null }, (x) => (x.tel && !waNo(x.tel) ? "Numara cep telefonu olmalı: 05xx xxx xx xx" : { is: "musteri", firma: m.firma, ...x, tel: waNo(x.tel) || null }));
    },
    "th-firma": () => kutuAc("Müşteri ekle", [{ k: "firma", ad: "Müşteri adı", zorunlu: 1, genis: 1 }], {}, (x) => ({ is: "musteri", ...x })),
    // Tarayıcı kutusu açmadan onay: ilk dokunuş sorar, ikincisi yazar. Sözleşme ödemesiyse müşterinin sayfasına da yazılır.
    "th-alindi": async (b) => {
      if (!b.dataset.emin) { b.dataset.emin = 1; b.textContent = "Para hesapta mı? Evet"; return; }
      const o = bul(b); b.disabled = true;
      try { await sor([{ is: "odeme", id: o.id, alinan: o.tutar }]); if (o.sozlesme && o.id.endsWith("-1")) await odemeYaz(o.sozlesme, Number(o.id.split("-").at(-2))); yenile(); } catch { b.disabled = false; b.textContent = "Yazılamadı, yeniden dene"; }
    },
    "th-elle": (b) => { const o = bul(b), g = sira(o, bugun()); if (g != null) sor([{ is: "elle", odeme: o.id, gun: g, vade: o.vade }]).then(yenile, () => {}); },
  },
  uyari: () => (S ? S.odeme.filter((o) => acikMi(o) && o.vade).flatMap((o) => {
    const n = gecen(o.vade, bugun()), g = sira(o, bugun()), G = gonderilen(o), t = `${tl(kalan(o))}, ödeme günü ${goreli(o.vade)}`, x = { ad: o.firma, crm: 1 };
    if (n > 10) return [{ o: 1, ...x, b: `Ödeme ${n} gündür gecikti, arayın`, a: t }];
    const y = G.find((k) => k.gun === g);
    if (g != null && y?.durum !== "gitti" && y?.durum !== "elle") return [{ o: 1.2, ...x, b: y ? (y.durum === "gidiyor" ? "Hatırlatmanın gidip gitmediği belli değil" : "Hatırlatma gönderilemedi, elle gönder") : !mus(o.firma).tel ? `${g}. gün hatırlatması, numara yazılmamış` : S.otomatik ? `${g}. gün hatırlatması bugün gidiyor` : `${g}. gün hatırlatmasını gönder`, a: t }];
    return n === 0 ? [{ o: 2, ...x, b: "Ödeme günü bugün", a: tl(kalan(o)) }] : [];
  }) : []),
};
