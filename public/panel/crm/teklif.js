// Fiyat teklifi: kalemler, KDV, ayrı reklam bütçesi, yazdırılabilir belge ve WhatsApp metni.
// Hizmet adları sitedeki /hizmetler sayfasıyla aynıdır. Fiyat önerilmez, kalemin fiyatını hazırlayan yazar.
import { ka, tl, say, gunK, waNo } from "../ortak.js";
import { al, liste, sil, yaz } from "./depo.js";
import { alan, formOku } from "./form.js";
import { adi, bugun, musteri, musteriSec } from "./ortam.js";

export const TDURUM = [["taslak", "Taslak"], ["gonderildi", "Gönderildi"], ["kabul", "Kabul edildi"], ["ret", "Reddedildi"]];
const HIZMET = ["Instagram Reklam Yönetimi", "Facebook Reklam Yönetimi", "Yeniden Hedefleme", "Ölçüm Altyapısı", "Raporlama ve Analiz", "Arama Ağı Reklamları", "Haritalar ve Yerel Görünürlük", "Performance Max ve YouTube", "Dönüşüm Takibi", "Web Sitesi", "İçerik ve Reels Üretimi", "Sosyal Medya Yönetimi", "Yapay Zekâ Asistanı ve WhatsApp Otomasyonu"];
const SART = "Reklam bütçesi sizin ödeme yönteminizle doğrudan Meta'ya ve Google'a ödenir, ajans ücretine dahil değildir.\nOnayınız olmadan reklam yayına girmez.";
const ALAN = () => [
  { k: "alici", ad: "Kime", zorunlu: 1 },
  { k: "yetkili", ad: "Yetkili kişi" },
  { k: "tel", ad: "Telefon", tip: "tel" },
  { k: "m", ad: "Hangi karta bağlı", tip: "sec", sec: [["", "Yeni müşteri"], ...musteriSec()] },
  { k: "tarih", ad: "Teklif tarihi", tip: "tarih" },
  { k: "gecerli", ad: "Son geçerlilik günü", tip: "tarih" },
  { k: "iskonto", ad: "İndirim (%)", tip: "sayi", enc: 100 },
  { k: "butce", ad: "Önerilen aylık reklam bütçesi (TL)", tip: "sayi" },
  { k: "giris", ad: "Giriş yazısı", tip: "uzun" },
  { k: "sart", ad: "Koşullar", tip: "uzun" },
];
const uzunGun = (t) => (t ? new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "long", year: "numeric" }).format(new Date(`${t}T12:00:00+03:00`)) : "");

/** Aylık ve tek seferlik kalemler ayrı toplanır: ikisini tek rakamda göstermek yanıltır. */
export function hesap(t) {
  const top = (a) => (t.kalem ?? []).filter((k) => (k.sik ?? "ay") === a).reduce((x, k) => x + (k.adet ?? 1) * (k.fiyat ?? 0), 0);
  const blok = (a) => { const ara = top(a), ind = (ara * (t.iskonto ?? 0)) / 100, net = ara - ind, kdv = t.kdv ? net * 0.2 : 0; return { ara, ind, net, kdv, son: net + kdv }; };
  return { ay: blok("ay"), tek: blok("tek"), bos: (t.kalem ?? []).filter((k) => k.fiyat == null).length };
}
const para = (n) => tl(n, Number.isInteger(Math.round(n * 100) / 100) ? 0 : 2);
export const tutar = (t) => { const h = hesap(t); return [h.ay.son ? `${para(h.ay.son)}/ay` : "", h.tek.son ? `${para(h.tek.son)} tek sefer` : ""].filter(Boolean).join(" + ") || "Fiyat yazılmadı"; };
function yeniNo() {
  const y = bugun().slice(0, 4), n = Math.max(0, ...liste("teklif").filter((t) => t.no?.startsWith(`FP-${y}-`)).map((t) => +t.no.slice(8)));
  return `FP-${y}-${String(n + 1).padStart(3, "0")}`;
}
function yeni(ek) {
  const t = yaz({ tur: "teklif", no: yeniNo(), durum: "taslak", tarih: bugun(), gecerli: gunK(Date.now() + 14 * 864e5), kdv: true, kalem: [], sart: SART, ...ek }, true);
  location.hash = `teklif/${t.id}`;
}

function belge(t) {
  const h = hesap(t), satir = (k) => `<tr><td><b>${ka(k.ad)}</b>${k.acik ? `<br>${ka(k.acik).replaceAll("\n", "<br>")}` : ""}</td><td>${say(k.adet ?? 1)}</td><td>${k.fiyat == null ? "–" : para(k.fiyat)}</td><td>${k.fiyat == null ? "–" : para((k.adet ?? 1) * k.fiyat)}</td></tr>`;
  const tablo = (a, bas, b) => { const L = t.kalem.filter((k) => (k.sik ?? "ay") === a && k.ad); return L.length ? `<table><thead><tr><th>${bas}</th><th>Adet</th><th>Birim</th><th>Tutar</th></tr></thead><tbody>${L.map(satir).join("")}</tbody><tfoot>${b.ind || b.kdv ? `<tr><td colspan="3">Ara toplam</td><td>${para(b.ara)}</td></tr>` : ""}${b.ind ? `<tr><td colspan="3">İndirim, %${say(t.iskonto)}</td><td>−${para(b.ind)}</td></tr>` : ""}${b.kdv ? `<tr><td colspan="3">KDV, %20</td><td>${para(b.kdv)}</td></tr>` : ""}<tr class="top"><td colspan="3">${a === "ay" ? "Aylık toplam" : "Tek seferlik toplam"}${t.kdv ? "" : " (KDV hariç)"}</td><td>${para(b.son)}</td></tr></tfoot></table>` : ""; };
  return `<header><img src="/panel/logo.svg" alt="" width="52" height="52"><div><b>Fourpoint</b><span>Fiyat teklifi</span></div><p>${ka(t.no)}<br>${uzunGun(t.tarih)}</p></header>
  <h1>${ka(t.alici || "Müşteri adı")}</h1>${t.yetkili ? `<p>Sayın ${ka(t.yetkili)},</p>` : ""}${t.giris ? `<p>${ka(t.giris).replaceAll("\n", "<br>")}</p>` : ""}
  ${tablo("ay", "Aylık hizmetler", h.ay)}${tablo("tek", "Tek seferlik işler", h.tek)}${t.kalem.length ? "" : `<p class="soluk">Henüz kalem eklenmedi.</p>`}
  ${t.butce ? `<div class="but"><b>Önerilen aylık reklam bütçesi: ${para(t.butce)}</b><br>Ajans ücretinden ayrıdır, yukarıdaki toplama dahil değildir.</div>` : ""}
  ${t.sart ? `<h2>Koşullar</h2><ul>${t.sart.split("\n").filter((x) => x.trim()).map((x) => `<li>${ka(x)}</li>`).join("")}</ul>` : ""}
  ${t.gecerli ? `<p>Bu teklif ${uzunGun(t.gecerli)} gününe kadar geçerlidir.</p>` : ""}
  <footer>fourpointmedya.com · info@fourpointmedya.com · 0543 308 28 59</footer>`;
}
function mesaj(t) {
  const h = hesap(t), L = (a) => t.kalem.filter((k) => (k.sik ?? "ay") === a && k.ad).map((k) => `• ${k.ad}${(k.adet ?? 1) > 1 ? ` x${k.adet}` : ""}${k.fiyat == null ? "" : `: ${para((k.adet ?? 1) * k.fiyat)}`}`).join("\n"), kdv = t.kdv ? " (KDV dahil)" : " (KDV hariç)";
  return [`Merhaba${t.yetkili ? ` ${t.yetkili}` : ""}, ${t.alici} için hazırladığımız teklif (${t.no}):`, L("ay") && `Aylık:\n${L("ay")}${t.iskonto ? `\nİndirim: %${t.iskonto}` : ""}\nToplam: ${para(h.ay.son)}/ay${kdv}`, L("tek") && `Tek seferlik:\n${L("tek")}${t.iskonto ? `\nİndirim: %${t.iskonto}` : ""}\nToplam: ${para(h.tek.son)}${kdv}`, t.butce && `Önerilen reklam bütçesi ayda ${para(t.butce)}, ajans ücretinden ayrıdır.`, t.gecerli && `Teklif ${uzunGun(t.gecerli)} gününe kadar geçerlidir.`, "Fourpoint"].filter(Boolean).join("\n\n");
}
const kalemSatiri = (k, i) => `<li data-i="${i}"><input name="k-ad" list="hizmetler" value="${ka(k.ad)}" placeholder="Hizmet" aria-label="Hizmet ${i + 1}"><textarea name="k-acik" rows="1" placeholder="Kapsam, örneğin ayda 8 post ve 4 video" aria-label="Kapsam ${i + 1}">${ka(k.acik)}</textarea>
<div><label>Adet<input name="k-adet" type="number" min="1" step="any" value="${k.adet ?? 1}"></label><label>Birim fiyat (TL)<input name="k-fiyat" type="number" min="0" step="any" inputmode="decimal" value="${k.fiyat ?? ""}"></label><label>Sıklık<select name="k-sik"><option value="ay">Her ay</option><option value="tek"${k.sik === "tek" ? " selected" : ""}>Tek sefer</option></select></label><button type="button" class="sade" data-is="kalem-sil" data-i="${i}" aria-label="Kalemi çıkar: ${ka(k.ad)}">Çıkar</button></div></li>`;
const kalemOku = (f) => [...f.querySelectorAll("#kalemler li")].map((li) => { const d = (n) => li.querySelector(`[name=k-${n}]`).value.trim(); return { ad: d("ad"), acik: d("acik"), adet: Number(d("adet")) || 1, fiyat: d("fiyat") === "" ? null : Number(d("fiyat")), sik: d("sik") }; });
const uyar = (t) => { const h = hesap(t); return h.bos ? `${h.bos} kalemin fiyatı boş, belgede “–” görünür.` : ""; };

const satirlar = (L) => `<div class="kay" tabindex="0" role="region" aria-label="Teklif tablosu"><table class="tablo tk"><thead><tr><th>Teklif</th><th>Tutar</th><th>Durum</th><th>Geçerlilik</th></tr></thead><tbody>${L.map((t) => `<tr><th scope="row"><a href="#teklif/${ka(t.id)}">${ka(t.alici || "Adsız teklif")}</a><small>${ka(t.no)}</small></th><td>${tutar(t)}</td><td><span class="rz ${t.durum}">${adi(TDURUM, t.durum)}</span></td><td class="${t.durum === "gonderildi" && t.gecerli < bugun() ? "kirmizi" : ""}">${uzunGun(t.gecerli)}</td></tr>`).join("")}</tbody></table></div>`;
const sirali = (s) => liste("teklif", s).sort((a, b) => b.no.localeCompare(a.no));
const yeniD = (m) => `<button type="button" class="ana" data-is="teklif-yeni" data-m="${ka(m)}">Yeni teklif</button>`;

const modul = {
  k: "teklif", ad: "Teklif",
  say: (m) => liste("teklif", (t) => t.m === m.ad).length,
  ciz(m) {
    const L = sirali((t) => t.m === m.ad);
    return `<div class="bas"><p></p>${yeniD(m.ad)}</div>${L.length ? satirlar(L) : `<div class="bosluk"><p>${ka(m.ad)} için teklif yok. Yeni teklifte hizmetleri seçip fiyatı yazarsın, belge kendiliğinden oluşur.</p></div>`}`;
  },
  sayfa() {
    const L = sirali(), b = L.filter((t) => t.durum === "gonderildi"), ay = (S) => S.reduce((x, t) => x + hesap(t).ay.net, 0);
    return `<div class="bas"><h2>Teklifler</h2>${yeniD("")}</div>${L.length ? `<p class="sol">${b.length} teklif cevap bekliyor, aylık ${para(ay(b))}. Kabul edilenler aylık ${para(ay(L.filter((t) => t.durum === "kabul")))}. KDV hariç.</p>${satirlar(L)}` : `<div class="bosluk"><p>Henüz teklif yok. Hizmetleri seç, fiyatını yaz, PDF ya da WhatsApp mesajı olarak gönder.</p></div>`}`;
  },
  /** Tek teklifin düzenleme ekranı. */
  duzen(id) {
    const t = al(id);
    if (!t) return `<div class="bosluk"><p>Bu teklif bulunamadı.</p><a class="dug" href="#teklifler">Tekliflere dön</a></div>`;
    return `<div class="bas"><div><a href="#teklifler">Teklifler</a><h2>${ka(t.no)}</h2></div><div class="dugmeler"><label class="gizli" for="td">Durum</label><select id="td" data-degis="teklif-durum" data-id="${ka(id)}">${TDURUM.map(([k, ad]) => `<option value="${k}"${k === t.durum ? " selected" : ""}>${ad}</option>`).join("")}</select><button type="button" data-is="teklif-kopya" data-id="${ka(id)}">Mesaj olarak kopyala</button><a class="dug" id="twa" target="_blank" rel="noopener"${waNo(t.tel) ? "" : " hidden"} href="https://wa.me/${waNo(t.tel)}?text=${encodeURIComponent(mesaj(t))}">WhatsApp'ta aç</a><button type="button" class="ana" data-is="teklif-yazdir" data-id="${ka(id)}">PDF kaydet ya da yazdır</button></div></div>
    <div class="teklifd"><form data-form="yok" data-yaz="teklif" data-id="${ka(id)}"><datalist id="hizmetler">${HIZMET.map((x) => `<option value="${ka(x)}">`).join("")}</datalist>
    <h3>Kalemler</h3><ul id="kalemler">${t.kalem.map(kalemSatiri).join("")}</ul><p class="secenek">${HIZMET.filter((x) => !t.kalem.some((k) => k.ad === x)).map((x) => `<button type="button" data-is="kalem-ekle" data-ad="${ka(x)}">${ka(x)}</button>`).join("")}<button type="button" data-is="kalem-ekle" data-ad="">Başka bir kalem</button></p>
    <p id="tuyari" class="sari" role="status">${uyar(t)}</p><label class="hat"><input type="checkbox" name="kdv"${t.kdv ? " checked" : ""}> Fiyatların üstüne %20 KDV ekle</label>
    <div class="alanlar">${ALAN().map((a) => alan(a, t[a.k])).join("")}</div><button type="button" class="sade" data-is="teklif-sil" data-id="${ka(id)}">Teklifi sil</button></form><article id="belge" aria-label="Teklif belgesi">${belge(t)}</article></div>`;
  },
  eylem: {
    "teklif-yeni": (b) => { const m = b.dataset.m ? musteri(b.dataset.m) : null; yeni(m ? { m: m.ad, alici: m.ad, tel: m.tel || null, yetkili: m.kart.yetkili ?? null } : {}); },
    "teklif-lead": (b) => { const k = al(b.dataset.id); yeni({ alici: k.ad, tel: k.tel, lead: k.id, m: "" }); },
    "teklif-kopya": (b, { kopyala }) => kopyala(mesaj(al(b.dataset.id)), b),
    "teklif-yazdir": (b) => { const t = al(b.dataset.id), ad = document.title; document.title = `Fourpoint teklif ${t.no} ${t.alici ?? ""}`.trim(); print(); document.title = ad; },
    "teklif-sil": (b) => { if (b.dataset.emin) { sil(b.dataset.id); location.hash = "teklifler"; } else { b.dataset.emin = 1; b.textContent = "Emin misin? Sil"; } },
    "kalem-ekle": (b) => { const f = b.closest("form"), t = al(f.dataset.id); yaz({ ...t, kalem: [...kalemOku(f), { ad: b.dataset.ad, adet: 1, fiyat: null, sik: b.dataset.ad === "Web Sitesi" || b.dataset.ad === "Ölçüm Altyapısı" ? "tek" : "ay" }] }); },
    "kalem-sil": (b) => { const f = b.closest("form"), L = kalemOku(f); L.splice(+b.dataset.i, 1); yaz({ ...al(f.dataset.id), kalem: L }); },
  },
  degis: {
    "teklif-durum": (s) => {
      const t = yaz({ ...al(s.dataset.id), durum: s.value }), k = t.lead && al(t.lead), a = { gonderildi: "teklif", kabul: "kazanildi", ret: "kayip" }[s.value];
      if (k && a) yaz({ ...k, asama: a });
    },
  },
  /** Yazarken: kaydet ve yalnızca belgeyi yenile, form yerinde kalsın. */
  yazarken(f) {
    const t = yaz({ ...al(f.dataset.id), ...formOku(f, ALAN()), kdv: f.elements.kdv.checked, kalem: kalemOku(f) }, true);
    document.getElementById("belge").innerHTML = belge(t);
    document.getElementById("tuyari").textContent = uyar(t);
    const w = document.getElementById("twa"); w.hidden = !waNo(t.tel); w.href = `https://wa.me/${waNo(t.tel)}?text=${encodeURIComponent(mesaj(t))}`;
  },
  uyari: () => liste("teklif", (t) => t.durum === "gonderildi" && t.gecerli && t.gecerli <= gunK(Date.now() + 2 * 864e5)).map((t) => ({ o: 2, ad: t.m || "Fourpoint", b: "Teklif cevap bekliyor", a: `${t.alici}, ${uzunGun(t.gecerli)} son gün`, crm: 1 })),
};
export default modul;
