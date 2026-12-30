// Potansiyel müşteriler: hem ajansın kendi adayları hem müşterilere yazan kişiler.
import { ka, goreli, tl, waNo, zaman } from "../ortak.js";
import { al, liste, yaz } from "./depo.js";
import { formAc } from "./form.js";
import { bugun, musteriSec, musteriler } from "./ortam.js";

export const LASAMA = [["yeni", "Yeni"], ["gorusme", "Görüşülüyor"], ["teklif", "Teklif verildi"], ["kazanildi", "Kazanıldı"], ["kayip", "Olmadı"]];
const KAYNAK = [["", "Bilinmiyor"], ["instagram", "Instagram"], ["reklam", "Meta reklamı"], ["whatsapp", "WhatsApp"], ["google", "Google"], ["site", "Web sitesi"], ["tavsiye", "Tavsiye"], ["diger", "Diğer"]];
const ALAN = () => [
  { k: "ad", ad: "Kişi ya da işletme", zorunlu: 1 },
  { k: "m", ad: "Kimin müşterisi olacak", tip: "sec", sec: musteriSec() },
  { k: "tel", ad: "Telefon", tip: "tel" },
  { k: "ig", ad: "Instagram" },
  { k: "kaynak", ad: "Nereden geldi", tip: "sec", sec: KAYNAK },
  { k: "asama", ad: "Aşama", tip: "sec", sec: LASAMA },
  { k: "ilgi", ad: "Ne istiyor" },
  { k: "deger", ad: "Beklenen tutar (TL)", tip: "sayi" },
  { k: "sonraki", ad: "Tekrar aranacak gün", tip: "tarih" },
  { k: "sayfa", ad: "Rapor sayfasının linki", ipucu: "QR'ın açtığı adres. QR okutmaları bu linkten sayılır." },
  { k: "pdf", ad: "Rapor PDF'inin linki" },
  { k: "not", ad: "Not", tip: "uzun" },
];
const url = (x) => (/^https:\/\//.test(x ?? "") ? x : "");
const okutma = new Map(); // QR kodu → { n, son }
const soruldu = new Set();
let okutmaDurum = "";
/** Müşteri linkindeki kod: /q/<kod> ya da ...?k=<kod>. */
const kodu = (k) => /(?:\/q\/|[?&]k=)([a-z0-9]{16,40})(?![a-z0-9])/.exec(url(k.sayfa))?.[1] ?? "";
async function okutmaSor(L, ort) {
  const K = [...new Set(L.map(kodu))].filter((x) => x && !soruldu.has(x));
  if (!K.length || !ort?.anahtar) return;
  for (const x of K) soruldu.add(x);
  try {
    const y = await fetch("/api/panel/qr", { method: "POST", headers: { Authorization: `Bearer ${ort.anahtar}`, "Content-Type": "application/json" }, body: JSON.stringify({ kodlar: K }), cache: "no-store" }).then((r) => (r.ok ? r.json() : Promise.reject(r.status)));
    okutmaDurum = y.canli ? "canli" : "kapali";
    for (const [x, v] of Object.entries(y.okutma)) okutma.set(x, v);
  } catch { okutmaDurum = "hata"; }
  // Sayılar her bakışta tazelensin, ama her çizimde yeniden sorulmasın.
  setTimeout(() => { for (const x of K) soruldu.delete(x); }, 60_000);
  ort.yenile();
}
const okutmaYaz = (k) => {
  const x = kodu(k), o = okutma.get(x);
  if (!x) return "";
  if (o) return o.n ? `QR ${o.n} kez okutuldu, son: ${zaman(o.son)}` : "QR henüz okutulmadı";
  return okutmaDurum === "kapali" ? "QR sayacı henüz bağlı değil" : okutmaDurum === "hata" ? "QR sayısı şu an okunamadı" : "";
};
/** Müşteriye bırakılan rapor: interaktif sayfa ve PDF. Link müşteriye özeldir, yalnızca CRM kaydında durur. Buradan açılan sayfa okutma sayılmaz (ic=1). */
const rapor = (k) => {
  const s = url(k.sayfa), p = url(k.pdf), o = okutmaYaz(k), ic = (x) => x.replace(/(\/q\/[a-z0-9]+)(?=#|$)/, "$1?ic=1");
  return s || p ? `${o ? `<p class="sol">${o}</p>` : ""}<div class="alt">${s ? `<a href="${ka(ic(s))}" target="_blank" rel="noopener">Rapor sayfası</a>` : ""}${p ? `<a href="${ka(ic(p))}" target="_blank" rel="noopener">PDF</a>` : ""}${s ? `<button type="button" class="sade" data-is="kopya" data-metin="${ka(s)}">Linki kopyala</button>` : ""}</div>` : "";
};
const acikMi = (k) => k.asama !== "kazanildi" && k.asama !== "kayip";
export const adaylar = (ad) => liste("lead", (k) => !ad || k.m === ad);
let suzgec = "";

function tahta(L, tek) {
  return `<div class="tahta" tabindex="0" role="region" aria-label="Aşamalar">${LASAMA.map(([a, ad]) => {
    const S = L.filter((k) => k.asama === a).sort((x, y) => (x.sonraki ?? "9").localeCompare(y.sonraki ?? "9") || y.g - x.g), t = S.reduce((x, k) => x + (k.deger ?? 0), 0);
    return `<section data-asama="${a}"><h3>${ad} <span class="sol">${S.length}${t ? `, ${tl(t)}` : ""}</span></h3>${S.map((k) => `<article draggable="true" data-id="${ka(k.id)}"><button type="button" class="metin" data-is="lead-ac" data-id="${ka(k.id)}"><b>${ka(k.ad)}</b>${k.ilgi ? `<span>${ka(k.ilgi)}</span>` : ""}${tek ? "" : `<small>${ka(k.m)}</small>`}${k.deger ? `<small>${tl(k.deger)}</small>` : ""}${k.sonraki && acikMi(k) ? `<small class="${k.sonraki <= bugun() ? "kirmizi" : ""}">Aranacak: ${goreli(k.sonraki)}</small>` : ""}</button>${rapor(k)}
    <div class="alt"><label class="gizli" for="s-${ka(k.id)}">Aşama</label><select id="s-${ka(k.id)}" data-degis="lead-asama" data-id="${ka(k.id)}">${LASAMA.map(([x, y]) => `<option value="${x}"${x === a ? " selected" : ""}>${y}</option>`).join("")}</select>${waNo(k.tel) ? `<a href="https://wa.me/${waNo(k.tel)}" target="_blank" rel="noopener">WhatsApp</a>` : ""}${acikMi(k) ? `<button type="button" class="sade" data-is="teklif-lead" data-id="${ka(k.id)}">Teklif hazırla</button>` : a === "kazanildi" && k.m === "Fourpoint" ? `<button type="button" class="sade" data-is="lead-musteri" data-id="${ka(k.id)}">Müşteri yap</button>` : ""}</div></article>`).join("") || `<p class="bos">Boş</p>`}</section>`;
  }).join("")}</div>`;
}
const yeni = (m) => `<button type="button" class="ana" data-is="lead-yeni" data-m="${ka(m)}">Aday ekle</button>`;
const bos = (m) => `<div class="bosluk"><p>${m && m !== "Fourpoint" ? `${ka(m)} için kayıtlı aday yok. Yazan her kişiyi buraya eklersen kaçının geldiği ortaya çıkar.` : "Kayıtlı aday yok. Görüştüğün ilk işletmeyi ekle, aşamasını buradan takip et."}</p></div>`;

const modul = {
  k: "potansiyel", ad: "Potansiyel müşteriler",
  say: (m) => adaylar(m.ad).filter(acikMi).length,
  ciz(m, ort) {
    okutmaSor(adaylar(m.ad), ort);
    const L = adaylar(m.ad), son = L.filter((k) => !acikMi(k)), kaz = L.filter((k) => k.asama === "kazanildi").length;
    return `<div class="bas"><p class="sol">${L.length ? `${L.length} aday, ${kaz} kazanıldı${son.length ? `. Sonuçlananların %${Math.round((kaz / son.length) * 100)} kadarı müşteri oldu.` : "."}` : ""}</p>${yeni(m.ad)}</div>${L.length ? tahta(L, true) : bos(m.ad)}`;
  },
  sayfa(ort) {
    okutmaSor(adaylar(suzgec), ort);
    const L = adaylar(suzgec), hepsi = adaylar();
    return `<div class="bas"><h2>Potansiyel müşteriler</h2><div class="dugmeler"><label class="gizli" for="lsuz">Kimin adayları</label><select id="lsuz" data-degis="lead-suz"><option value="">Hepsi (${hepsi.length})</option>${musteriler().map((m) => `<option value="${ka(m.ad)}"${m.ad === suzgec ? " selected" : ""}>${ka(m.ad)} (${hepsi.filter((k) => k.m === m.ad).length})</option>`).join("")}</select>${yeni(suzgec || "Fourpoint")}</div></div>${L.length ? tahta(L) : bos(suzgec)}`;
  },
  eylem: {
    "lead-yeni": (b) => formAc({ baslik: "Yeni aday", alanlar: ALAN(), kayit: { tur: "lead", m: b.dataset.m, asama: "yeni" } }),
    "lead-ac": (b) => formAc({ baslik: "Aday", alanlar: ALAN(), kayit: al(b.dataset.id) }),
    "lead-musteri": (b) => { const k = al(b.dataset.id); return formAc({ baslik: "Yeni müşteri", alanlar: [{ k: "ad", ad: "Müşteri adı", zorunlu: 1 }, { k: "tel", ad: "Telefon", tip: "tel" }, { k: "semt", ad: "Semt" }], kayit: { tur: "musteri", ad: k.ad, tel: k.tel, asama: "baslangic" } }); },
  },
  degis: {
    "lead-asama": (s) => yaz({ ...al(s.dataset.id), asama: s.value }),
    "lead-suz": (s) => { suzgec = s.value; return "ciz"; },
  },
  uyari: () => liste("lead", (k) => acikMi(k) && k.sonraki && k.sonraki <= bugun()).map((k) => ({ o: 2, ad: k.m, b: `${k.ad} aranacak`, a: k.ilgi || goreli(k.sonraki), crm: 1 })),
};
export default modul;
