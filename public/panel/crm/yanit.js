// Müşteri cevapları: müşterinin haftalık plan sayfasında (/hafta?k=…) seçtiği bütçe, notu, işaretlediği işler ve haftalık sonucu buraya düşer.
// Sayfanın kodu müşterinin bağlantılarından bulunur (baglantilar.json). Cevaplar o kodla şifreli gelir, burada açılıp `yanit` kaydı olur.
// Rapor da buradan müşterinin sayfasına konur (`haftarapor` kaydı). Müşteri bir işi işaretlerse takvimdeki aynı iş (`etkinlik.isid`) yapıldı olur.
import { ka, tl, say, goreli, zaman } from "../ortak.js";
import { al, liste, yaz } from "./depo.js";
import { formAc } from "./form.js";
import { O, bugun, musteri, musteriler } from "./ortam.js";
import { coz, ozet, sifrele } from "/rapor/veri.js";
import { linkDurum, linkEylem, linkIste, linkKur, linkKodu } from "./baglanti.js";
import { ODEME, belge, hesap, imzaAlani, kur, metinOzet, yazdir } from "/hafta/sozlesme-metin.js";

import { ACIL_DURUM, acikAcil, acilOku } from "/hafta/aciller.js";

const LINK = /\/hafta\?k=([a-z0-9]{16,40})/, ARA = 60_000;
/** Müşterinin bütün sayfaları: [[bağlantının adı, kod]]. Haftalık planın yanında ayrı bir sözleşme sayfası olabilir; cevaplar hepsinden okunur. */
const sayfalari = (m) => m.link.map(([ad, a]) => [ad, a.match(LINK)?.[1]]).filter(([, k], i, L) => k && L.findIndex(([, x]) => x === k) === i);
/** Rapor ve kayıtların yazıldığı ilk sayfa. */
const kodu = (m) => sayfalari(m)[0]?.[1] ?? null;
const cevaplar = (ad) => liste("yanit", (k) => k.m === ad).sort((a, b) => (a.zaman < b.zaman ? 1 : -1));
const yeni = (ad) => cevaplar(ad).filter((k) => !k.goruldu);
const post = async (g) => { const r = await fetch("/api/yanit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(g), cache: "no-store" }); if (!r.ok) throw new Error(r.status); return r.json(); };
const TUR = { butce: "Bütçe ve cevaplar", sonuc: "Haftanın sonucu", is: "İş işaretledi", sozlesme: "Sözleşmeyi imzaladı", odemegunu: "Ödeme gününü seçti", aynot: "Aylık plana not yazdı", cevap: "İsteklerimize cevap verdi", medya: "Medya havuzuna ekledi" };
// Müşterinin eklediği dosya (hafta/cevapla.js): `bag` açılır bağlantıdır, `elden` ise dosya büyük olduğu için WhatsApp sohbetindedir. Müşteriden geldiği için biçimi denetlenir.
const dosyaYaz = (d) => { const t = d.tur?.startsWith("image/") ? "Görsel" : d.tur?.startsWith("video/") ? "Video" : d.tur?.startsWith("audio/") ? "Ses kaydı" : "Dosya"; return d.elden || !/^[0-9a-f]{32}[\w-]{22}$/.test(d.bag ?? "") ? `<li>${t}: ${ka(d.ad)}, WhatsApp sohbetinde</li>` : `<li><a href="/hafta/dosya.html#${d.bag}" target="_blank" rel="noopener">${t}: ${ka(d.ad)}</a></li>`; };
// Sözleşmenin ajans tarafı: imza ve ödeme, müşterinin sayfasına { tur: "ajans", no, olay } olarak yazılır, burada `y.ajans` içinde durur.
// Sayfanın anahtarı müşteride de olduğu için sunucudan gelen `ajans` kaydına burada güvenilmez, okunmaz.
const sozTutar = (x) => kur(hesap(x.v, x.v.ay).toplam);
const ajansYaz = async (y, k) => { const kod = y.kod ?? kodu(musteri(y.m)), { zaman: z } = await post({ kod, ...(await sifrele(kod, { tur: "ajans", no: y.x.v.no, ...k })) }); yaz({ ...al(y.id), goruldu: true, ajans: { ...al(y.id).ajans, [k.olay]: { ...k, zaman: z } } }); };
/** Tahsilat bölümünde "alındı" denen sözleşme ödemesini müşterinin sayfasına da yazar. `an`: imza zamanı (ms). */
export const odemeYaz = async (no, an) => { const y = liste("yanit", (k) => k.x.tur === "sozlesme" && k.x.v.no === no && Date.parse(k.zaman) === an)[0]; if (y?.ajans?.imza && !y.ajans.odeme && !y.ajans.iptal) await ajansYaz(y, { olay: "odeme" }); };
const SONUC = [["yazan", "yazan"], ["randevu", "randevu"], ["gelen", "gelen"], ["satis", "paket"]];
// Yeni plan sayfası haftalık bütçe gönderir (donem: "hafta", hafta: pazartesi), eskisi aylık.
const haftalik = (x) => x.donem === "hafta";
const donemAd = (x) => haftalik(x) ? `${new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(x.hafta))} haftası` : "Ocak";
const kisaca = (y) => y.x.tur === "medya" ? y.x.L.map((d) => d.not || d.ad).join(", ").slice(0, 140) : y.x.tur === "cevap" ? y.x.L.map((k) => `${k.ad}: ${[k.not, k.dosya?.length && `${k.dosya.length} dosya`].filter(Boolean).join(", ")}`).join(". ").slice(0, 140) : y.x.tur === "aynot" ? `“${y.x.not.slice(0, 120)}${y.x.not.length > 120 ? "…" : ""}”` : y.x.tur === "odemegunu" ? `Ayın ${Number(y.x.gun)}. günü` : y.x.tur === "sozlesme" ? `${y.x.v.ay} ay, ${sozTutar(y.x)}, ${ODEME[y.x.v.odeme]}` : y.x.tur === "butce" ? [y.x.tutar ? `${donemAd(y.x)} bütçesi ${tl(y.x.tutar)}` : (y.x.soru?.length ? y.x.soru.map(([a, c]) => `${a}: ${c}`).join(", ").slice(0, 120) : "Tutar seçmedi"), y.x.not && `“${y.x.not.slice(0, 90)}”`].filter(Boolean).join(", ")
  : y.x.tur === "sonuc" ? SONUC.filter(([k]) => y.x[k] != null).map(([k, ad]) => `${say(y.x[k])} ${ad}`).join(", ") : `${y.x.yapildi ? "Yaptı" : "İşareti kaldırdı"}: ${y.x.ad}`;

/* ---------- sunucudan alma ---------- */
let sonBakis = 0, sorun = false, yenile = () => {}, plan0 = 0;
// Aciller: müşterinin ayrıca istediği işler. Plan dosyasındakiler ve buradan yazılanlar birleşir (hafta/aciller.js); deftere yazılmaz, her bakışta sayfalardan okunur.
const PLAN = new Map(), ACIL = new Map(), acilAd = { ...ACIL_DURUM, onayda: "Müşterinin onayında" }, acikL = (ad) => acikAcil(ACIL.get(ad) ?? []);
async function acilBak(K, AY) {
  let yeniPlan = false; if (Date.now() - plan0 > 600_000) { yeniPlan = true; plan0 = Date.now(); await Promise.all([...K.keys()].map(async (k) => { try { const r = await fetch(`/hafta/v/${await ozet(k)}.json`, { cache: "no-store" }); if (r.ok) PLAN.set(k, JSON.parse(new TextDecoder().decode(await coz(k, await r.json())))); } catch { /* sonraki bakışta */ } })); }
  const once = JSON.stringify([...ACIL]), M = new Map();
  for (const [k, ad] of K) M.set(ad, [...(M.get(ad) ?? []), ...acilOku(PLAN.get(k), AY.get(k) ?? []).map((x) => ({ ...x, kod: k }))]);
  ACIL.clear(); for (const [ad, L] of M) ACIL.set(ad, L);
  if (yeniPlan || once !== JSON.stringify([...ACIL])) yenile();
}
/** Müşterinin sayfalarındaki plan dosyaları (ana sayfa önce). Panel açıkken on dakikada bir yenilenir. */
export const sayfaPlan = (ad) => sayfalari(musteri(ad)).map(([, k]) => PLAN.get(k)).filter(Boolean);
export const acikIstek = acikL;
const acilYaz = async (kod, k) => { await post({ kod, ...(await sifrele(kod, { tur: "acil", ...k })) }); await bak(true); };
async function bak(zorla) {
  if (!O.D) return;
  linkIste(musteriler().flatMap((m) => sayfalari(m).map(([, k]) => k)));
  // Kullanıcı yazarken ekran yenilenmesin.
  if (!zorla && document.activeElement?.matches("#crm input,#crm textarea")) return;
  const K = new Map(musteriler().flatMap((m) => sayfalari(m).map(([, k]) => [k, m.ad])));
  if (!K.size) return;
  try {
    // Sunucu bir istekte en çok 40 sayfa okur.
    const H = [...K.keys()], S = {}, gelen = [], AY = new Map(); for (let i = 0; i < H.length; i += 40) Object.assign(S, await post({ kodlar: H.slice(i, i + 40) }));
    for (const [kod, ad] of K) for (const r of S[kod] ?? []) {
      const id = `y-${musteri(ad).kisa}-${r.id}`;
      if (al(id)) continue;
      const x = await coz(kod, r).then((b) => JSON.parse(new TextDecoder().decode(b))).catch(() => null);
      if (x?.tur === "acil") AY.set(kod, [...(AY.get(kod) ?? []), { ...x, zaman: r.zaman }]);
      if (x && TUR[x.tur]) gelen.push({ id, tur: "yanit", m: ad, kod, zaman: r.zaman, x, goruldu: false });
    }
    sorun = false; sonBakis = Date.now(); await acilBak(K, AY);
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
function sozKart(y, son) {
  const x = y.x, a = y.ajans ?? {}, N = x.v.aylar.flatMap((k, i) => (k.not ? [[`${i + 1}. ay için not`, k.not]] : []));
  return `<li><div class="bas"><h3>${TUR.sozlesme}${y.goruldu ? "" : ` <span class="rz baslangic">Yeni</span>`}</h3><small>${zaman(y.zaman)}</small></div><p class="ytut">${sozTutar(x)}</p><p class="ynot">${x.v.ay} ay, KDV dahil, ${ODEME[x.v.odeme]}. Sözleşme no ${ka(x.v.no)}</p>
  <dl class="satirlar">${[["İmzalayan", `${x.v.musteri.yetkili}, ${x.v.musteri.unvan}`], ["Fatura", `${x.v.musteri.vergi}, ${x.v.musteri.adres}`], ["İletişim", x.v.musteri.iletisim], ...N, ...(x.v.ses ? [["Yapay zekâyla ses", x.v.ses.onay ? `${x.v.musteri.yetkili} kendi sesi için onay verdi` : "İmzalayan onay vermedi"]] : []), ...(a.iptal ? [["Durum", "Geçersiz, müşteri yeniden imzalayacak"]] : []), ["Ajans imzası", a.imza ? zaman(a.imza.zaman) : "Bekliyor"], ["Ödeme", a.odeme ? `Alındı, ${zaman(a.odeme.zaman)}` : "Bekliyor"]].map(([s, c]) => `<div><dt>${ka(s)}</dt><dd>${ka(c)}</dd></div>`).join("")}</dl>
  <div class="dugmeler">${son && !a.imza && !a.iptal ? `<button type="button" class="ana" data-is="soz-imza" data-id="${y.id}">Ajans adına imzala</button>` : ""}${son && a.imza && !a.odeme && !a.iptal ? `<button type="button" class="ana" data-is="soz-odeme" data-id="${y.id}">Ödeme alındı</button>` : ""}<button type="button" data-is="soz-oku" data-id="${y.id}">Sözleşmeyi aç</button>${son && !a.odeme && !a.iptal ? `<button type="button" data-is="soz-iptal" data-id="${y.id}">Yeniden imzaya aç</button>` : ""}</div></li>`;
}
function kart(m, y, son) {
  if (y.x.tur === "sozlesme") return sozKart(y, son);
  if (y.x.tur === "odemegunu") return `<li><div class="bas"><h3>${TUR.odemegunu}${y.goruldu ? "" : ` <span class="rz baslangic">Yeni</span>`}</h3><small>${zaman(y.zaman)}</small></div><p class="ytut">${kisaca(y)}</p>${son ? `<p class="ynot">Tahsilat bölümüne işlenir.</p>` : ""}</li>`;
  if (y.x.tur === "medya") return `<li><div class="bas"><h3>${TUR.medya}${y.goruldu ? "" : ` <span class="rz baslangic">Yeni</span>`}</h3><small>${zaman(y.zaman)}</small></div><ul style="overflow-wrap:anywhere">${y.x.L.map((d) => `${dosyaYaz(d).replace(/<\/li>$/, "")}${d.not || (d.konu && d.konu !== "Genel") ? `<br><small>${ka([d.konu !== "Genel" && d.konu, d.not].filter(Boolean).join(": "))}</small>` : ""}</li>`).join("")}</ul><small>Dosyalar 72 saat sonra buradan silinir. Günlük kopyası arşive alınır.</small></li>`;
  if (y.x.tur === "cevap") return `<li><div class="bas"><h3>${TUR.cevap}${y.goruldu ? "" : ` <span class="rz baslangic">Yeni</span>`}</h3><small>${zaman(y.zaman)}</small></div><dl class="satirlar">${y.x.L.map((k) => `<div><dt>${ka(k.ad)}</dt><dd style="white-space:pre-line;overflow-wrap:anywhere">${ka(k.not)}${k.dosya?.length ? `<ul>${k.dosya.map(dosyaYaz).join("")}</ul>` : ""}</dd></div>`).join("")}</dl></li>`;
  if (y.x.tur === "aynot") return `<li><div class="bas"><h3>${TUR.aynot}${y.goruldu ? "" : ` <span class="rz baslangic">Yeni</span>`}</h3><small>${zaman(y.zaman)}</small></div><p class="ynot" style="white-space:pre-line;overflow-wrap:anywhere">${ka(y.x.not)}</p></li>`;
  const x = y.x, h = al(`hedef-${m.kisa}`);
  return `<li><div class="bas"><h3>${TUR[x.tur]}${y.goruldu ? "" : ` <span class="rz baslangic">Yeni</span>`}</h3><small>${zaman(y.zaman)}</small></div>
  ${x.tur === "butce" ? `<p class="ytut">${x.tutar ? tl(x.tutar) : "Tutar seçmedi"}</p>${x.tutar && haftalik(x) ? `<p class="ynot">${donemAd(x)}</p>` : ""}${x.soru.length ? `<dl class="satirlar">${x.soru.map(([s, c]) => `<div><dt>${ka(s)}</dt><dd>${ka(c)}</dd></div>`).join("")}</dl>` : ""}${x.not ? `<p class="ynot">${ka(x.not)}</p>` : ""}`
    : `<p class="ytut">${ka(SONUC.filter(([k]) => x[k] != null).map(([k, ad]) => `${say(x[k])} ${ad}`).join(", "))}</p>${x.ciro != null ? `<p>Toplam ${tl(x.ciro)}</p>` : ""}`}
  ${son ? `<div class="dugmeler">${x.tur === "butce" && x.tutar ? (h?.sinir === x.tutar && h.donem === (haftalik(x) ? "hafta" : "ay") ? `<span class="sol">${haftalik(x) ? "Haftalık" : "Aylık"} harcama sınırı olarak kayıtlı.</span>` : `<button type="button" class="ana" data-is="yanit-sinir" data-id="${y.id}">${haftalik(x) ? "Haftalık" : "Aylık"} harcama sınırı yap</button>`) : ""}${x.tur === "sonuc" ? (y.islendi ? `<span class="sol">Analize işlendi.</span>` : `<button type="button" class="ana" data-is="yanit-sonuc" data-id="${y.id}">Analize işle</button>`) : ""}</div>` : ""}</li>`;
}
// Müşterinin sayfasındaki Kayıtlar sekmesine elle yazılan iş: { tur: "kayit", ad, ne }. Gönderilince hemen görünür, geri alınamaz.
const kayitlari = (ad) => liste("musterikayit", (k) => k.m === ad).sort((a, b) => (a.zaman < b.zaman ? 1 : -1));
const raporlar = (ad) => liste("haftarapor", (k) => k.m === ad).sort((a, b) => b.g - a.g);
const raporSayi = (r) => [["Harcanan", r.harcanan != null && tl(r.harcanan)], ["Yazan kişi", r.yazan], ["Randevu", r.randevu], ["Paket satışı", r.satis]].filter(([, d]) => d != null && d !== false).map(([a, d]) => [a, typeof d === "number" ? say(d) : d]);
const raporMetin = (r) => [["Ne yaptık?", r.yaptik], ["Ne gördük?", r.gorduk], ["Önümüzdeki hafta", r.sirada], ["Sizden beklediğimiz", r.sizden]].filter(([, x]) => x);
const raporYazi = (m, r) => [`${m.ad}, ${r.baslik}`, raporSayi(r).map(([a, d]) => `${a}: ${d}`).join("\n"), ...raporMetin(r).map(([a, x]) => `${a}\n${x}`)].filter(Boolean).join("\n\n");
const RAPOR = [
  { k: "baslik", ad: "Başlık", zorunlu: 1, genis: 1 },
  { k: "harcanan", ad: "Harcanan (TL)", tip: "sayi" }, { k: "yazan", ad: "Yazan kişi", tip: "sayi", adim: 1 }, { k: "randevu", ad: "Randevu", tip: "sayi", adim: 1 }, { k: "satis", ad: "Paket satışı", tip: "sayi", adim: 1 },
  { k: "yaptik", ad: "Ne yaptık?", tip: "uzun" }, { k: "gorduk", ad: "Ne gördük?", tip: "uzun" }, { k: "sirada", ad: "Önümüzdeki hafta", tip: "uzun" }, { k: "sizden", ad: "Müşteriden beklediğimiz", tip: "uzun" },
];

export const yanitKur = (k, ciz) => { yenile = ciz; linkKur(k, ciz); };

export default {
  k: "yanit", ad: "Müşteri cevapları",
  say: (m) => yeni(m.ad).length,
  ciz(m) {
    const kod = kodu(m);
    if (!kod) return `<div class="bosluk"><p>${ka(m.ad)} için dolduracağı bir haftalık plan sayfası henüz yok. Sayfa hazırlanıp bağlantılara eklenince cevapları burada görünür.</p></div>`;
    const C = cevaplar(m.ad), A = C.filter((y) => y.x.tur !== "is"), isler = new Map(), R = raporlar(m.ad), sayfa = (k) => `https://fourpointmedya.com/hafta?k=${k}`, tek = (x) => (x.tur === "sozlesme" ? `s${x.v.no}` : x.tur), ilk = (x) => A.find((y) => tek(y.x) === tek(x));
    for (const y of C) if (y.x.tur === "is" && !isler.has(y.x.id)) isler.set(y.x.id, y);
    const yapilan = [...isler.values()].filter((y) => y.x.yapildi);
    return `<div class="dugmeler yust">${yeni(m.ad).length ? `<button type="button" data-is="yanit-gor" data-m="${ka(m.ad)}">Hepsini gördüm</button>` : ""}${"Notification" in window && Notification.permission === "default" ? `<button type="button" data-is="yanit-izin">Bilgisayara bildirim gelsin</button>` : ""}<span class="sol">${sorun ? `<span class="kirmizi">Cevaplara ulaşılamadı, bir dakikaya yeniden bakılacak.</span>` : sonBakis ? "Panel açıkken dakikada bir bakılır." : "Cevaplara bakılıyor."}</span></div>
    ${linkDurum(sayfalari(m), sayfa)}
    <section><div class="bas"><h3>Aciller</h3><button type="button" data-is="acil-yeni" data-m="${ka(m.ad)}">İstek ekle</button></div>${acikL(m.ad).length ? `<ul class="ylis">${acikL(m.ad).map((k) => `<li><div class="bas"><h3>${ka(k.ad)}</h3><small>${k.geldi.length > 10 ? zaman(k.geldi) : goreli(k.geldi)}</small></div>${k.ne ? `<p>${ka(k.ne)}</p>` : ""}<p class="ynot">${acilAd[k.durum]}${k.not ? `. ${ka(k.not)}` : ""}</p><div class="dugmeler">${Object.keys(acilAd).slice(1).filter((d) => d !== k.durum).map((d) => `<button type="button"${d === "bitti" ? ` class="ana"` : ""} data-is="acil-durum" data-m="${ka(m.ad)}" data-id="${ka(k.id)}" data-durum="${d}">${{ yapiliyor: "Yapılıyor", onayda: "Onaya sunuldu", bitti: "Bitti" }[d]}</button>`).join("")}</div></li>`).join("")}</ul>` : `<p class="bos">Açık acil istek yok. Eklediğin istek müşterinin sayfasında en üstte görünür, bitince Kayıtlar’a geçer.</p>`}</section>
    <div class="ikilik"><section><h3>Gelen cevaplar</h3>${A.length ? `<ul class="ylis">${A.map((y) => kart(m, y, y === ilk(y.x))).join("")}</ul>` : `<p class="bos">Müşteri henüz cevap vermedi. Linki gönderdikten sonra seçtiği bütçe ve notu burada olur.</p>`}
    ${yapilan.length ? `<h3>Tamamladığı işler</h3><ul class="duz2">${yapilan.map((y) => `<li><span>${ka(y.x.ad)}</span><small>${goreli(y.zaman)}</small></li>`).join("")}</ul>` : ""}</section>
    <section><div class="bas"><h3>Müşteriye rapor</h3><button type="button" data-is="rapor-yeni" data-m="${ka(m.ad)}">Rapor yaz</button></div>${R.length ? `<ul class="ylis">${R.map((r) => `<li><div class="bas"><h3>${ka(r.baslik)}</h3><small>${r.gitti ? `Sayfasında, ${zaman(r.gitti)}` : r.onceki ? "Değişti, müşteride önceki hali var" : "Taslak, müşteri görmüyor"}</small></div><p>${ka(raporSayi(r).map(([a, d]) => `${a} ${d}`).join(", "))}</p><div class="dugmeler">${r.gitti ? "" : `<button type="button" class="ana" data-is="rapor-koy" data-id="${r.id}">Müşterinin sayfasına koy</button>`}<button type="button" data-is="kopya" data-metin="${ka(raporYazi(m, r))}">Metni kopyala</button><button type="button" data-is="rapor-duzenle" data-id="${r.id}">Düzenle</button></div></li>`).join("")}</ul>` : `<p class="bos">Reklam sayıları hazır gelir, sen ne yapıldığını yazarsın. Sayfasına koymadan müşteri görmez.</p>`}
    <div class="bas"><h3>Müşterinin kayıtları</h3><button type="button" data-is="kayit-yeni" data-m="${ka(m.ad)}">Yaptığımız işi yaz</button></div>${kayitlari(m.ad).length ? `<ul class="duz2">${kayitlari(m.ad).slice(0, 12).map((k) => `<li><span>${ka(k.ad)}</span><small>${zaman(k.zaman)}</small></li>`).join("")}</ul>` : `<p class="bos">Yazdığın iş, müşterinin sayfasındaki Kayıtlar sekmesine tarih ve saatiyle düşer. Cevaplar, imza ve ödeme kendiliğinden yazılır.</p>`}</section></div>`;
  },
  eylem: {
    ...linkEylem,
    "yanit-gor": (b) => { const L = yeni(b.dataset.m); L.forEach((y, i) => yaz({ ...y, goruldu: true }, i < L.length - 1)); },
    "soz-oku": async (b) => {
      const y = al(b.dataset.id), d = document.querySelector("#kutu"), saglam = (await metinOzet(y.x.v)) === y.x.ozet, B = belge(y.x.v, { musteri: { imza: y.x.imza, zaman: y.zaman }, ajans: y.ajans?.imza, kod: linkKodu(y.kod) }, y.x.ozet);
      d.innerHTML = `<div style="background:#fff;padding:20px">${saglam ? "" : `<p class="kirmizi">Metin, müşterinin imzaladığı özetle uyuşmuyor. Kullanmadan önce kontrol edin.</p>`}<div class="dugmeler"><button type="button" class="ana" data-y>Yazdır ya da PDF kaydet</button><button type="button" data-k>Kapat</button></div>${B}</div>`;
      d.querySelector("[data-y]").onclick = () => { d.close(); yazdir(B); }; d.querySelector("[data-k]").onclick = () => d.close(); d.showModal();
    },
    "soz-imza": async (b) => {
      const y = al(b.dataset.id), d = document.querySelector("#kutu"); if ((await metinOzet(y.x.v)) !== y.x.ozet) { b.textContent = "Metin özeti uyuşmuyor, imzalanmadı"; b.disabled = true; return; }
      d.innerHTML = `<form method="dialog"><h2>Ajans adına imza</h2><p>${ka(y.x.v.no)}, ${ka(y.x.v.musteri.unvan)}, ${y.x.v.ay} ay, ${sozTutar(y.x)}. İmza yetkilisi ${ka(y.x.v.ajans.yetkili)}. İmza yetkilinin kendisi tarafından çizilir ve müşterinin sayfasında görünür.</p><div data-pad style="aspect-ratio:3;border:2px solid #1F63E6;border-radius:14px;background:#fff;touch-action:none;cursor:crosshair;margin:14px 0"></div><p role="status"></p><div class="dugmeler"><button type="button" data-sil>İmzayı sil</button><span></span><button type="button" class="vazgec">Vazgeç</button><button class="ana" type="submit">İmzala</button></div></form>`;
      const P = imzaAlani(d.querySelector("[data-pad]")), f = d.firstElementChild, s = d.querySelector("[role=status]"); d.querySelector("[data-sil]").onclick = () => P.sil(); d.querySelector(".vazgec").onclick = () => d.close();
      f.onsubmit = async (e) => { e.preventDefault(); if (!P.dolu()) { s.textContent = "İmzayı kutunun içine çizin."; return; } const g = f.querySelector("[type=submit]"); g.disabled = true; try { await ajansYaz(y, { olay: "imza", imza: P.al() }); d.close(); } catch { g.disabled = false; s.textContent = "Kaydedilemedi, yeniden deneyin."; } };
      d.showModal();
    },
    // Tarayıcı kutusu açmadan onay: ilk dokunuş sorar, ikincisi yazar.
    "soz-odeme": async (b) => { if (!b.dataset.emin) { b.dataset.emin = 1; b.textContent = "Para hesapta mı? Evet, müşteriye bildir"; return; } b.disabled = true; try { await ajansYaz(al(b.dataset.id), { olay: "odeme" }); } catch { b.disabled = false; b.textContent = "Yazılamadı, yeniden dene"; } },
    "soz-iptal": async (b) => { if (!b.dataset.emin) { b.dataset.emin = 1; b.textContent = "Bu imza geçersiz olsun mu? Evet"; return; } b.disabled = true; try { await ajansYaz(al(b.dataset.id), { olay: "iptal" }); } catch { b.disabled = false; b.textContent = "Yazılamadı, yeniden dene"; } },
    "yanit-izin": async (_, { yenile }) => { await Notification.requestPermission(); yenile(); },
    "yanit-sinir": (b) => { const y = al(b.dataset.id), m = musteri(y.m), id = `hedef-${m.kisa}`; yaz({ ...y, goruldu: true }, true); yaz({ kisi: null, ...al(id), id, tur: "hedef", m: m.ad, donem: haftalik(y.x) ? "hafta" : "ay", sinir: y.x.tutar, not: `Müşteri ${zaman(y.zaman)} haftalık plan sayfasından seçti. Onaysız artırılmaz.` }); },
    "yanit-sonuc": (b) => { const y = al(b.dataset.id), m = musteri(y.m), ay = ayi(y.x), id = `sonuc-${m.kisa}-${ay}`; yaz({ ...y, goruldu: true, islendi: true }, true); yaz({ ...al(id), id, tur: "sonuc", m: m.ad, ay, ...ayTopla(m.ad, ay) }); },
    "acil-durum": async (b) => {
      if (b.dataset.durum === "bitti" && !b.dataset.emin) { b.dataset.emin = 1; b.textContent = "Bitti, müşteri de görsün"; return; }
      const k = acikL(b.dataset.m).find((x) => x.id === b.dataset.id); b.disabled = true; try { await acilYaz(k.kod, { id: k.id, ad: k.ad, ne: k.ne, durum: b.dataset.durum }); } catch { b.disabled = false; b.textContent = "Yazılamadı, yeniden dene"; }
    },
    "acil-yeni": (b) => {
      const m = musteri(b.dataset.m), d = document.querySelector("#kutu"), kod = kodu(m);
      d.innerHTML = `<form method="dialog"><h2>${ka(m.ad)}, acil istek</h2><p>Müşteri bunu sayfasının en üstünde görür.</p><label>Ne istedi?<input name="ad" maxlength="120" required></label><label>Kısa açıklama<textarea name="ne" maxlength="400" rows="3"></textarea></label><p role="status"></p><div class="dugmeler"><button type="button" class="vazgec">Vazgeç</button><button class="ana" type="submit">Panoya ekle</button></div></form>`;
      const f = d.firstElementChild, s = d.querySelector("[role=status]"); d.querySelector(".vazgec").onclick = () => d.close();
      f.onsubmit = async (e) => { e.preventDefault(); const ad = f.elements.ad.value.trim(), ne = f.elements.ne.value.trim(), g = f.querySelector("[type=submit]"); if (!ad) { s.textContent = "Ne istediğini yazın."; return; } g.disabled = true; try { await acilYaz(kod, { id: `c-${Date.now().toString(36)}`, ad, ne, durum: "geldi" }); d.close(); } catch { g.disabled = false; s.textContent = "Yazılamadı, yeniden deneyin."; } };
      d.showModal();
    },
    "kayit-yeni": (b) => {
      const m = musteri(b.dataset.m), d = document.querySelector("#kutu"), kod = kodu(m);
      d.innerHTML = `<form method="dialog"><h2>${ka(m.ad)}, kayıt</h2><p>Müşteri bunu sayfasında görür ve sonradan silinmez.</p><label>Ne yaptık?<input name="ad" maxlength="120" required></label><label>Kısa açıklama<textarea name="ne" maxlength="400" rows="3"></textarea></label><p role="status"></p><div class="dugmeler"><button type="button" class="vazgec">Vazgeç</button><button class="ana" type="submit">Müşterinin sayfasına yaz</button></div></form>`;
      const f = d.firstElementChild, s = d.querySelector("[role=status]"); d.querySelector(".vazgec").onclick = () => d.close();
      f.onsubmit = async (e) => { e.preventDefault(); const k = { ad: f.elements.ad.value.trim(), ne: f.elements.ne.value.trim() }, g = f.querySelector("[type=submit]"); if (!k.ad) { s.textContent = "Ne yaptığınızı yazın."; return; } g.disabled = true; try { const { zaman: z } = await post({ kod, ...(await sifrele(kod, { tur: "kayit", ...k })) }); yaz({ id: `mk-${m.kisa}-${Date.parse(z)}`, tur: "musterikayit", m: m.ad, zaman: z, ...k }); d.close(); } catch { g.disabled = false; s.textContent = "Yazılamadı, yeniden deneyin."; } };
      d.showModal();
    },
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
    return [...acikL(m.ad).map((k) => ({ o: 0.5, ad: m.ad, b: `Acil istek: ${k.ad}`, a: acilAd[k.durum], crm: 1 })), ...A.map((y) => ({ o: 1.9, ad: m.ad, b: y.x.tur === "sozlesme" ? "Müşteri sözleşmeyi imzaladı" : y.x.tur === "odemegunu" ? "Müşteri ödeme gününü seçti" : y.x.tur === "cevap" ? "Müşteri isteklerimize cevap verdi" : y.x.tur === "medya" ? "Müşteri medya havuzuna ekledi" : y.x.tur === "aynot" ? "Müşteri aylık plana not yazdı" : y.x.tur === "butce" ? "Müşteri bütçe cevabı verdi" : "Müşteri haftanın sonucunu yazdı", a: kisaca(y), crm: 1 })), ...(I.length ? [{ o: 3, ad: m.ad, b: `Müşteri ${I.length} işi tamamladı`, a: I.map((y) => y.x.ad).join(", "), crm: 1 }] : [])];
  }),
};
