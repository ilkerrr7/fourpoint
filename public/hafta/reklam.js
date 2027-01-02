// Haftanın bütçesindeki reklam ayrıntısı: tür, yerleşimler, kreatif ön izlemesi, 5 metin, başlıklar, açıklamalar, düğme.
// Öneri: P.kampanya[].reklam = { tur, yer: [id], metin: [5], baslik: [], aciklama: [], dugme, gorsel?: [url] }. Henüz açılmamış reklamdır, sayfada "Önerimiz" yazar.
// Meta'daki gerçek reklam: G.canli = [{ kamp, ad, yayinda, tur, yer: [[id, kişi, TL]], otomatik, metin, baslik, aciklama, dugme, kime, gonderi, gorsel }]. gunluk.mjs yazar, kampanyaya P.kampanya[].canliKamp ile bağlanır.
import { cozHam } from "/rapor/veri.js";
const ka = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), say = (n) => Math.round(n).toLocaleString("tr-TR");
// id: [ad, ön izleme biçimi]
export const YER = { "ig-akis": ["Instagram akışı", "akis"], "ig-reels": ["Instagram Reels", "dik"], "ig-hikaye": ["Instagram hikâye", "dik"], "ig-kesfet": ["Instagram Keşfet", "akis"], "ig-profil": ["Instagram profil akışı", "akis"], "fb-akis": ["Facebook akışı", "fb"], "fb-reels": ["Facebook Reels", "dik"], "fb-hikaye": ["Facebook hikâye", "dik"], "fb-diger": ["Facebook, diğer yerler", "fb"], "wa-durum": ["WhatsApp durum", "dik"], threads: ["Threads", "fb"], ortak: ["Meta’nın ortak uygulamaları", "akis"] };
const ac = new Map();
/** Şifreli görsel ("/hafta/v/….bin#tür") bu sayfanın koduyla çözülür, öteki adresler olduğu gibi kalır. */
const adres = (kod, u) => { if (!/^\/hafta\/v\/\w+\.bin#/.test(u)) return Promise.resolve(u); if (!ac.has(u)) ac.set(u, fetch(u.split("#")[0]).then(async (r) => { if (!r.ok) throw new Error(r.status); return URL.createObjectURL(new Blob([await cozHam(kod, new Uint8Array(await r.arrayBuffer()))], { type: u.split("#")[1] })); })); return ac.get(u); };

export function reklamKur({ P, G, kod, oyHtml }) {
  const S = {}; // kampanya id -> { acik, k: kaynak, y: yer, m, b, a }
  const kaynaklar = (k) => [...(k.reklam ? [{ oneri: true, sek: "Önerimiz", ...k.reklam, yer: k.reklam.yer.map((y) => [y]), gorsel: k.reklam.gorsel ?? (k.kapak ? [k.kapak] : []), video: k.reklam.gorsel ? null : k.video, kime: k.kime }] : []), ...(G?.canli ?? []).filter((c) => k.canliKamp?.includes(c.kamp)).map((c) => ({ ...c, sek: c.ad, gorsel: c.gorsel ? [c.gorsel] : [], not: k.canliNot }))];
  const durum = (id) => (S[id] ??= { acik: false, k: 0, y: 0, m: 0, b: 0, a: 0 });

  function onIzleme(r, s) {
    const y = r.yer[s.y]?.[0] ?? "ig-akis", b = YER[y][1], metin = r.metin[s.m] ?? "", baslik = r.baslik[s.b] ?? "", acik = r.aciklama[s.a] ?? "";
    const kim = `<div class="rk"><i>${ka(P.ad[0])}</i><span><b>${ka(P.ad)}</b><small>Sponsorlu</small></span></div>`, dug = `<div class="rd">${ka(r.dugme)}</div>`, yz = `<p class="rm">${ka(metin)}</p>`;
    const med = r.video ? `<video controls playsinline preload="none" poster="${ka(r.gorsel[0])}" src="${ka(r.video)}" aria-label="${ka(P.ad)} reklam videosu"></video>`
      : r.gorsel.length ? `<div class="rs"${r.gorsel.length > 1 ? ` tabindex="0" role="group" aria-label="${r.gorsel.length} sayfa, yana kaydırın"` : ""}>${r.gorsel.map((g, i) => `<img data-g="${ka(g)}" alt="Reklam görseli${r.gorsel.length > 1 ? `, sayfa ${i + 1}` : ""}">`).join("")}</div>` : `<div class="rb">Yeni video sizden gelen görüntüyle hazırlanacak</div>`;
    const alt = baslik || acik ? `<div class="rf"><span>${baslik ? `<b>${ka(baslik)}</b>` : ""}${acik ? `<small>${ka(acik)}</small>` : ""}</span>${dug}</div>` : dug;
    return `<figure class="rt r-${b}">${b === "dik" ? `${med}<div class="ro">${kim}${yz}${dug}</div>` : b === "fb" ? `${kim}${yz}${med}${alt}` : `${kim}${med}${dug}${yz}`}</figure><p class="not">${YER[y][0]} görünümü, temsili.${r.gorsel.length > 1 ? " Sayfaları yana kaydırın." : ""}</p>`;
  }
  const liste = (ad, L, ne, s) => (L.length ? `<fieldset><legend>${ad}${L.length > 1 ? ` <small>${L.length} seçenek</small>` : ""}</legend>${L.map((x, i) => `<button type="button" class="rv" data-r="${ne}" data-i="${i}" aria-pressed="${s[ne] === i}"><i>${i + 1}</i><span>${ka(x)}</span></button>`).join("")}</fieldset>` : "");

  function ciz(k) {
    const kutu = document.querySelector(`[data-rk="${k.id}"] .ray`); if (!kutu) return;
    const s = durum(k.id), R = kaynaklar(k), r = R[s.k] ?? R[0];
    kutu.innerHTML = `${R.length > 1 ? `<div class="rks" role="group" aria-label="Hangi reklam?">${R.map((x, i) => `<button type="button" data-r="k" data-i="${i}" aria-pressed="${R[s.k] === x}">${ka(x.sek)}<small>${x.oneri ? "yeni" : x.yayinda ? "şu an yayında" : "ödeme bekliyor"}</small></button>`).join("")}</div>` : ""}
      <p class="rdu">${r.oneri ? "Bu reklam önerimizdir. Onayınız olmadan açılmaz." : r.yayinda ? "Bu reklam şu an Meta’da dönüyor." : "Bu reklam Meta’da duruyor ama ödeme beklediği için kimseye görünmüyor."}${!r.oneri && r.not ? ` ${ka(r.not)}` : ""}</p>
      <div class="rg"><div class="rp">${onIzleme(r, s)}</div><div class="rl">
      <dl><div><dt>Tür</dt><dd>${ka(r.tur)}</dd></div><div><dt>Kime görünür</dt><dd>${ka(r.kime)}</dd></div><div><dt>Düğme</dt><dd>${ka(r.dugme)}</dd></div></dl>
      <fieldset><legend>Nerede görünür${r.otomatik ? " <small>yerleri Meta seçiyor</small>" : ""}</legend><div class="ry">${r.yer.map(([y, c, h], i) => `<button type="button" data-r="y" data-i="${i}" aria-pressed="${s.y === i}">${YER[y][0]}${h != null ? `<small>${c ? `${say(c)} kişi yazdı` : "yazan yok"}, ${say(h)} TL</small>` : ""}</button>`).join("")}</div>${r.yer[0]?.[2] != null ? `<p class="not">Son 30 günün ölçümü.</p>` : ""}</fieldset>
      ${liste("Reklam metni", r.metin, "m", s)}${liste("Başlık", r.baslik, "b", s)}${liste("Açıklama", r.aciklama, "a", s)}
      <p class="not">${r.metin.length > 1 ? "Hepsini birlikte yükleriz, Meta kişiye göre birini gösterir. " : ""}Instagram akışında metin, Facebook akışında başlık ve açıklama da görünür. Seçtiğiniz, örnek görünüme yansır.${r.gonderi ? ` <a href="${ka(r.gonderi)}" target="_blank" rel="noopener">Instagram’da açın</a>` : ""}</p>
      ${r.oneri && oyHtml ? oyHtml(k.id) : ""}</div></div>`;
    kutu.querySelectorAll("img[data-g]").forEach((i) => adres(kod, i.dataset.g).then((u) => (i.src = u), () => (i.alt = "Görsel açılamadı")));
  }

  /** Bütçe satırının altına eklenecek parça. Reklamı yazılmamış kalemde boş döner. */
  function satir(k) {
    const R = kaynaklar(k); if (!R.length) return "";
    const r = R[0], n = YER, yer = r.yer.slice(0, 3).map(([y]) => n[y][0]).join(", "), s = durum(k.id);
    return `<button type="button" class="rac" data-r="ac" aria-expanded="${s.acik}"><span>${ka(r.tur.split(",")[0])}<i></i>${yer}<i></i>${r.metin.length} metin</span><b>${s.acik ? "Kapatın" : "Reklamı görün"}</b></button><div class="ray"${s.acik ? "" : " hidden"}></div>`;
  }
  function bagla(kutu, K) {
    kutu.addEventListener("click", (e) => {
      const b = e.target.closest("[data-r]"); if (!b) return;
      const k = K.find((x) => x.id === b.closest("[data-rk]").dataset.rk), s = durum(k.id), ne = b.dataset.r;
      if (ne === "ac") { s.acik = !s.acik; b.setAttribute("aria-expanded", s.acik); b.querySelector("b").textContent = s.acik ? "Kapatın" : "Reklamı görün"; b.nextElementSibling.hidden = !s.acik; if (s.acik) ciz(k); else b.nextElementSibling.innerHTML = ""; return; }
      if (ne === "k") Object.assign(s, { y: 0, m: 0, b: 0, a: 0 }); s[ne] = +b.dataset.i;
      ciz(k); kutu.querySelector(`[data-rk="${k.id}"] [data-r="${ne}"][data-i="${s[ne]}"]`)?.focus({ preventScroll: true });
    });
  }
  return { satir, bagla, ciz: (K) => K.filter((k) => S[k.id]?.acik).forEach(ciz) };
}
