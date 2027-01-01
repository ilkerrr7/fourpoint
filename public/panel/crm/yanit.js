// Müşteri cevapları: müşterinin haftalık plan sayfasında (/hafta?k=…) seçtiği bütçe, notu, işaretlediği işler ve haftalık sonucu buraya düşer.
// Sayfanın kodu müşterinin bağlantılarından bulunur (baglantilar.json). Cevaplar o kodla şifreli gelir, burada açılıp `yanit` kaydı olur.
// Rapor da buradan müşterinin sayfasına konur (`haftarapor` kaydı). Müşteri bir işi işaretlerse takvimdeki aynı iş (`etkinlik.isid`) yapıldı olur.
import { ka, tl, say, goreli, zaman } from "../ortak.js";
import { al, liste, yaz } from "./depo.js";
import { formAc } from "./form.js";
import { O, bugun, musteri, musteriler } from "./ortam.js";
import { coz, sifrele } from "/rapor/veri.js";

const LINK = /\/hafta\?k=([a-z0-9]{16,40})/, ARA = 60_000;
const kodu = (m) => m.link.map(([, a]) => a.match(LINK)?.[1]).find(Boolean) ?? null;
const cevaplar = (ad) => liste("yanit", (k) => k.m === ad).sort((a, b) => (a.zaman < b.zaman ? 1 : -1));
const yeni = (ad) => cevaplar(ad).filter((k) => !k.goruldu);
const post = async (g) => { const r = await fetch("/api/yanit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(g), cache: "no-store" }); if (!r.ok) throw new Error(r.status); return r.json(); };
const TUR = { butce: "Bütçe ve cevaplar", sonuc: "Haftanın sonucu", is: "İş işaretledi" };
const SONUC = [["yazan", "yazan"], ["randevu", "randevu"], ["gelen", "gelen"], ["satis", "paket"]];
// Yeni plan sayfası haftalık bütçe gönderir (donem: "hafta", hafta: pazartesi), eskisi aylık.
const haftalik = (x) => x.donem === "hafta";
const donemAd = (x) => haftalik(x) ? `${new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(x.hafta))} haftası` : "Ocak";
const kisaca = (y) => y.x.tur === "butce" ? [y.x.tutar ? `${donemAd(y.x)} bütçesi ${tl(y.x.tutar)}` : (y.x.soru?.length ? y.x.soru.map(([a, c]) => `${a}: ${c}`).join(", ").slice(0, 120) : "Tutar seçmedi"), y.x.not && `“${y.x.not.slice(0, 90)}”`].filter(Boolean).join(", ")
  : y.x.tur === "sonuc" ? SONUC.filter(([k]) => y.x[k] != null).map(([k, ad]) => `${say(y.x[k])} ${ad}`).join(", ") : `${y.x.yapildi ? "Yaptı" : "İşareti kaldırdı"}: ${y.x.ad}`;

/* ---------- sunucudan alma ---------- */
let sonBakis = 0, sorun = false;
async function bak() {
  if (!O.D) return;
  // Kullanıcı yazarken ekran yenilenmesin.
  if (document.activeElement?.matches("#crm input,#crm textarea")) return;
  const K = new Map(musteriler().map((m) => [kodu(m), m.ad]).filter(([k]) => k));
  if (!K.size) return;
  try {
    const S = await post({ kodlar: [...K.keys()] }), gelen = [];
    for (const [kod, ad] of K) for (const r of S[kod] ?? []) {
      const id = `y-${musteri(ad).kisa}-${r.id}`;
      if (al(id)) continue;
      const x = await coz(kod, r).then((b) => JSON.parse(new TextDecoder().decode(b))).catch(() => null);
      if (x && TUR[x.tur]) gelen.push({ id, tur: "yanit", m: ad, zaman: r.zaman, x, goruldu: false });
    }
    sorun = false; sonBakis = Date.now();
    for (const [i, y] of gelen.entries()) {
      if (y.x.tur === "is") for (const e of liste("etkinlik", (k) => k.kime === `m:${y.m}` && k.isid === y.x.id)) yaz({ ...e, durum: y.x.yapildi ? "yapildi" : "plan" }, true);
      yaz(y, i < gelen.length - 1);
    }
    if (gelen.length && "Notification" in window && Notification.permission === "granted") {
      const y = gelen.find((k) => k.x.tur !== "is") ?? gelen[0], n = new Notification(`${y.m} cevap verdi`, { body: kisaca(y), icon: "/panel/logo.svg", tag: "fp-yanit" });
      n.onclick = () => { focus(); location.hash = `musteri/${musteri(y.m).kisa}/yanit`; n.close(); };
    }
  } catch (e) { sorun = true; console.warn("Müşteri cevapları:", e); }
}
const bekle = setInterval(() => { if (O.D) { clearInterval(bekle); bak(); setInterval(bak, ARA); addEventListener("focus", () => { if (Date.now() - sonBakis > 15_000) bak(); }); } }, 1000);

/* ---------- ekran ---------- */
/** Bir ayın toplamı: her haftanın son gönderilen sonucu bir kez sayılır. Hafta, bittiği aya yazılır. */
const ayi = (x) => new Date(+new Date(`${x.hafta}T12:00Z`) + 6 * 864e5).toISOString().slice(0, 7);
function ayTopla(ad, ay) {
  const H = new Map(), t = {};
  for (const y of cevaplar(ad)) if (y.x.tur === "sonuc" && ayi(y.x) === ay && !H.has(y.x.hafta)) H.set(y.x.hafta, y.x);
  for (const x of H.values()) for (const k of ["randevu", "satis", "ciro"]) if (x[k] != null) t[k] = (t[k] ?? 0) + x[k];
  return t;
}
function kart(m, y, son) {
  const x = y.x, h = al(`hedef-${m.kisa}`);
  return `<li><div class="bas"><h3>${TUR[x.tur]}${y.goruldu ? "" : ` <span class="rz baslangic">Yeni</span>`}</h3><small>${zaman(y.zaman)}</small></div>
  ${x.tur === "butce" ? `<p class="ytut">${x.tutar ? tl(x.tutar) : "Tutar seçmedi"}</p>${x.tutar && haftalik(x) ? `<p class="ynot">${donemAd(x)}</p>` : ""}${x.soru.length ? `<dl class="satirlar">${x.soru.map(([s, c]) => `<div><dt>${ka(s)}</dt><dd>${ka(c)}</dd></div>`).join("")}</dl>` : ""}${x.not ? `<p class="ynot">${ka(x.not)}</p>` : ""}`
    : `<p class="ytut">${ka(SONUC.filter(([k]) => x[k] != null).map(([k, ad]) => `${say(x[k])} ${ad}`).join(", "))}</p>${x.ciro != null ? `<p>Toplam ${tl(x.ciro)}</p>` : ""}`}
  ${son ? `<div class="dugmeler">${x.tur === "butce" && x.tutar ? (h?.sinir === x.tutar && h.donem === (haftalik(x) ? "hafta" : "ay") ? `<span class="sol">${haftalik(x) ? "Haftalık" : "Aylık"} harcama sınırı olarak kayıtlı.</span>` : `<button type="button" class="ana" data-is="yanit-sinir" data-id="${y.id}">${haftalik(x) ? "Haftalık" : "Aylık"} harcama sınırı yap</button>`) : ""}${x.tur === "sonuc" ? (y.islendi ? `<span class="sol">Analize işlendi.</span>` : `<button type="button" class="ana" data-is="yanit-sonuc" data-id="${y.id}">Analize işle</button>`) : ""}</div>` : ""}</li>`;
}
const raporlar = (ad) => liste("haftarapor", (k) => k.m === ad).sort((a, b) => b.g - a.g);
const raporSayi = (r) => [["Harcanan", r.harcanan != null && tl(r.harcanan)], ["Yazan kişi", r.yazan], ["Randevu", r.randevu], ["Paket satışı", r.satis]].filter(([, d]) => d != null && d !== false).map(([a, d]) => [a, typeof d === "number" ? say(d) : d]);
const raporMetin = (r) => [["Ne yaptık?", r.yaptik], ["Ne gördük?", r.gorduk], ["Önümüzdeki hafta", r.sirada], ["Sizden beklediğimiz", r.sizden]].filter(([, x]) => x);
const raporYazi = (m, r) => [`${m.ad}, ${r.baslik}`, raporSayi(r).map(([a, d]) => `${a}: ${d}`).join("\n"), ...raporMetin(r).map(([a, x]) => `${a}\n${x}`)].filter(Boolean).join("\n\n");
const RAPOR = [
  { k: "baslik", ad: "Başlık", zorunlu: 1, genis: 1 },
  { k: "harcanan", ad: "Harcanan (TL)", tip: "sayi" }, { k: "yazan", ad: "Yazan kişi", tip: "sayi", adim: 1 }, { k: "randevu", ad: "Randevu", tip: "sayi", adim: 1 }, { k: "satis", ad: "Paket satışı", tip: "sayi", adim: 1 },
  { k: "yaptik", ad: "Ne yaptık?", tip: "uzun" }, { k: "gorduk", ad: "Ne gördük?", tip: "uzun" }, { k: "sirada", ad: "Önümüzdeki hafta", tip: "uzun" }, { k: "sizden", ad: "Müşteriden beklediğimiz", tip: "uzun" },
];

export default {
  k: "yanit", ad: "Müşteri cevapları",
  say: (m) => yeni(m.ad).length,
  ciz(m) {
    const kod = kodu(m);
    if (!kod) return `<div class="bosluk"><p>${ka(m.ad)} için dolduracağı bir haftalık plan sayfası henüz yok. Sayfa hazırlanıp bağlantılara eklenince cevapları burada görünür.</p></div>`;
    const C = cevaplar(m.ad), A = C.filter((y) => y.x.tur !== "is"), isler = new Map(), R = raporlar(m.ad), link = `https://fourpointmedya.com/hafta?k=${kod}`, ilk = (t) => A.find((y) => y.x.tur === t);
    for (const y of C) if (y.x.tur === "is" && !isler.has(y.x.id)) isler.set(y.x.id, y);
    const yapilan = [...isler.values()].filter((y) => y.x.yapildi);
    return `<div class="dugmeler yust"><button type="button" class="ana" data-is="kopya" data-metin="${ka(link)}">Müşteri linkini kopyala</button><a class="dug" href="${link}" target="_blank" rel="noopener">Sayfayı aç</a>${yeni(m.ad).length ? `<button type="button" data-is="yanit-gor" data-m="${ka(m.ad)}">Hepsini gördüm</button>` : ""}${"Notification" in window && Notification.permission === "default" ? `<button type="button" data-is="yanit-izin">Bilgisayara bildirim gelsin</button>` : ""}<span class="sol">${sorun ? `<span class="kirmizi">Cevaplara ulaşılamadı, bir dakikaya yeniden bakılacak.</span>` : sonBakis ? "Panel açıkken dakikada bir bakılır." : "Cevaplara bakılıyor."}</span></div>
    <div class="ikilik"><section><h3>Gelen cevaplar</h3>${A.length ? `<ul class="ylis">${A.map((y) => kart(m, y, y === ilk(y.x.tur))).join("")}</ul>` : `<p class="bos">Müşteri henüz cevap vermedi. Linki gönderdikten sonra seçtiği bütçe ve notu burada olur.</p>`}
    ${yapilan.length ? `<h3>Tamamladığı işler</h3><ul class="duz2">${yapilan.map((y) => `<li><span>${ka(y.x.ad)}</span><small>${goreli(y.zaman)}</small></li>`).join("")}</ul>` : ""}</section>
    <section><div class="bas"><h3>Müşteriye rapor</h3><button type="button" data-is="rapor-yeni" data-m="${ka(m.ad)}">Rapor yaz</button></div>${R.length ? `<ul class="ylis">${R.map((r) => `<li><div class="bas"><h3>${ka(r.baslik)}</h3><small>${r.gitti ? `Sayfasında, ${zaman(r.gitti)}` : r.onceki ? "Değişti, müşteride önceki hali var" : "Taslak, müşteri görmüyor"}</small></div><p>${ka(raporSayi(r).map(([a, d]) => `${a} ${d}`).join(", "))}</p><div class="dugmeler">${r.gitti ? "" : `<button type="button" class="ana" data-is="rapor-koy" data-id="${r.id}">Müşterinin sayfasına koy</button>`}<button type="button" data-is="kopya" data-metin="${ka(raporYazi(m, r))}">Metni kopyala</button><button type="button" data-is="rapor-duzenle" data-id="${r.id}">Düzenle</button></div></li>`).join("")}</ul>` : `<p class="bos">Reklam sayıları hazır gelir, sen ne yapıldığını yazarsın. Sayfasına koymadan müşteri görmez.</p>`}</section></div>`;
  },
  eylem: {
    "yanit-gor": (b) => { const L = yeni(b.dataset.m); L.forEach((y, i) => yaz({ ...y, goruldu: true }, i < L.length - 1)); },
    "yanit-izin": async (_, { yenile }) => { await Notification.requestPermission(); yenile(); },
    "yanit-sinir": (b) => { const y = al(b.dataset.id), m = musteri(y.m), id = `hedef-${m.kisa}`; yaz({ ...y, goruldu: true }, true); yaz({ kisi: null, ...al(id), id, tur: "hedef", m: m.ad, donem: haftalik(y.x) ? "hafta" : "ay", sinir: y.x.tutar, not: `Müşteri ${zaman(y.zaman)} haftalık plan sayfasından seçti. Onaysız artırılmaz.` }); },
    "yanit-sonuc": (b) => { const y = al(b.dataset.id), m = musteri(y.m), ay = ayi(y.x), id = `sonuc-${m.kisa}-${ay}`; yaz({ ...y, goruldu: true, islendi: true }, true); yaz({ ...al(id), id, tur: "sonuc", m: m.ad, ay, ...ayTopla(m.ad, ay) }); },
    "rapor-yeni": (b) => {
      const m = musteri(b.dataset.m), s = cevaplar(m.ad).find((y) => y.x.tur === "sonuc")?.x ?? {}, gun = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${bugun()}T12:00Z`));
      formAc({ baslik: `${m.ad}, haftalık rapor`, alanlar: RAPOR, kayit: { tur: "haftarapor", m: m.ad, baslik: `${gun} haftalık raporu`, harcanan: m.v?.h7 != null ? Math.round(m.v.h7) : null, yazan: m.v?.c7 ?? s.yazan ?? null, randevu: s.randevu ?? null, satis: s.satis ?? null } });
    },
    "rapor-duzenle": (b) => formAc({ baslik: "Raporu düzenle", alanlar: RAPOR, kayit: { ...al(b.dataset.id), onceki: al(b.dataset.id).gitti ?? al(b.dataset.id).onceki, gitti: null } }),
    "rapor-koy": async (b) => {
      const r = al(b.dataset.id), kod = kodu(musteri(r.m));
      b.disabled = true; b.textContent = "Konuyor";
      try { const { zaman: z } = await post({ kod, ...(await sifrele(kod, { tur: "rapor", baslik: r.baslik, sayi: raporSayi(r), metin: raporMetin(r) })) }); yaz({ ...r, gitti: z }); }
      catch { b.disabled = false; b.textContent = "Konamadı, yeniden dene"; }
    },
  },
  uyari: () => musteriler().flatMap((m) => {
    const Y = yeni(m.ad), A = Y.filter((y) => y.x.tur !== "is"), I = Y.filter((y) => y.x.tur === "is" && y.x.yapildi);
    return [...A.map((y) => ({ o: 1.9, ad: m.ad, b: y.x.tur === "butce" ? "Müşteri bütçe cevabı verdi" : "Müşteri haftanın sonucunu yazdı", a: kisaca(y), crm: 1 })), ...(I.length ? [{ o: 3, ad: m.ad, b: `Müşteri ${I.length} işi tamamladı`, a: I.map((y) => y.x.ad).join(", "), crm: 1 }] : [])];
  }),
};
