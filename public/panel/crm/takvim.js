// Takvim (`etkinlik` alanları: kime, cesit, t, saat, ad, kim: biz|musteri, kampanya, durum: plan|yapildi, not): mevcut müşterilerin içerik planı ile görüşülen işletmelerin görüşme, arama ve içerik günleri tek yerde.
// Elle eklenen günler `etkinlik` kaydıdır: kime "m:<müşteri adı>" ya da "l:<aday id>". Kalanlar plan, iş, aday ve teklif kayıtlarından gelir.
import { ka, an, gunK, saatB, goreli } from "../ortak.js";
import { al, liste, yaz } from "./depo.js";
import { formAc } from "./form.js";
import { O, bugun, musteriler } from "./ortam.js";
import { sayfaPlan } from "./yanit.js";

const CESIT = [["gorusme", "Görüşme"], ["arama", "Arama"], ["is", "İş"], ["reklam", "Reklam yayını"], ["cekim", "Çekim"], ["Reels", "Reels"], ["Post", "Post"], ["Story", "Story"], ["diger", "Diğer"]];
const CAD = { ...Object.fromEntries(CESIT), son: "Son gün", teklif: "Teklif" };
const ICERIK = { cikti: "Çıktı", planli: "Planlandı", onayli: "Onaylı, kurulmadı", onay: "Onay bekliyor", kaydi: "Kaydı", bilinmez: "Doğrulanamıyor", plan: "Planlandı", yapildi: "Yapıldı" };
const uzun = new Intl.DateTimeFormat("tr-TR", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" }), ayYaz = new Intl.DateTimeFormat("tr-TR", { timeZone: "UTC", month: "long", year: "numeric" });
const utc = (g) => new Date(`${g}T12:00Z`), gunEkle = (g, n) => new Date(+utc(g) + n * 864e5).toISOString().slice(0, 10);

/** Ajansın görüştüğü işletmeler. Müşterilere yazan kişiler (m başka) buraya girmez. */
export const gorusulen = () => liste("lead", (k) => k.m === "Fourpoint" && k.asama !== "kazanildi" && k.asama !== "kayip");

const ALAN = () => [
  { k: "kime", ad: "Kiminle", tip: "sec", sec: [...gorusulen().map((k) => [`l:${k.id}`, `${k.ad} (görüşülüyor)`]), ...musteriler().map((m) => [`m:${m.ad}`, m.ad])] },
  { k: "cesit", ad: "Ne", tip: "sec", sec: CESIT },
  { k: "t", ad: "Gün", tip: "tarih", zorunlu: 1 },
  { k: "saat", ad: "Saat", ipucu: "Örnek: 14:30" },
  { k: "ad", ad: "Konu", genis: 1 },
  { k: "kim", ad: "Kim yapacak", tip: "sec", sec: [["", "Belirtilmedi"], ["biz", "Fourpoint"], ["musteri", "Müşteri"]] },
  { k: "kampanya", ad: "Meta'daki kampanya adı", ipucu: "Yalnızca reklam için. Adın bir parçası yeter, yayına çıkıp çıkmadığı buradan bulunur." },
  { k: "durum", ad: "Durum", tip: "sec", sec: [["plan", "Planlandı"], ["yapildi", "Yapıldı"]] },
  { k: "not", ad: "Not", tip: "uzun" },
];

/** Reklam gerçekten yayında mı: Meta'daki açık kampanyalarda ad aranır. Reklam değilse ya da kampanya adı yazılmadıysa null. */
function reklamDurumu(e, m) {
  if (e.cesit !== "reklam" || !e.kampanya || !m?.v?.h) return null;
  const k = m.v.h.kampanya.find((x) => x.ad.toLocaleLowerCase("tr").includes(e.kampanya.toLocaleLowerCase("tr").trim()));
  if (k) return m.v.durum === "borc" ? ["kaydi", "Açık ama ödeme bekliyor"] : k.h + k.h7 > 0 ? ["cikti", "Yayında"] : ["planli", "Açıldı, henüz harcamadı"];
  return e.t < bugun() ? ["kaydi", "Yayında görünmüyor"] : null;
}
/** Müşterinin haftalık sayfasında içerik varsa plan oradan okunur, paketteki eski liste kullanılmaz. Çıkıp çıkmadığı Meta'daki aynı gün ve türdeki paylaşımdan anlaşılır. */
function icerikler(m) {
  const C = sayfaPlan(m.ad).flatMap((P) => P.icerik ?? []); if (!C.length) return m.v?.plan ?? [];
  const Y = liste("yanit", (y) => y.m === m.ad && y.x.oy).sort((a, b) => (a.zaman < b.zaman ? 1 : -1)), ig = m.v?.ig, simdi = Date.now(), okuma = O.D.canli ? simdi : +an(O.D.veri.zaman);
  return C.filter((c) => c.t).map((c) => {
    const tur = c.tur === "video" ? "Reels" : c.tur === "story" || c.tur === "hikaye" ? "Story" : "Post", t = c.saat ? `${c.t}T${c.saat.replace(".", ":")}` : c.t, oy = Y.find((y) => y.x.oy[c.id])?.x.oy[c.id], hal = c.hazir ? "planli" : !c.taslak && oy?.startsWith("Beğendim") ? "onayli" : "onay", z = +an(t);
    const cikti = c.yayin || (ig && z - 36e5 < simdi && hal !== "onay" && (tur === "Story" ? ig.story.map((s) => ({ t: s })) : ig.medya.filter((x) => x.tur === tur)).some((x) => gunK(an(x.t)) === c.t && (!c.saat || an(x.t) - z > -36e5)));
    return { t, tur, ad: c.ad, son: cikti ? "cikti" : z + 15 * 6e4 > simdi ? hal : ig && tur !== "Story" && okuma > z + 15 * 6e4 ? "kaydi" : hal === "onay" ? "onay" : "bilinmez" };
  });
}
/** Bütün günler: { t, saat, ad, kim, suz (mevcut|aday), yer, tur, son, is, id, href } */
export function olaylar() {
  const L = [], aday = new Map(liste("lead").map((k) => [k.id, k]));
  for (const m of musteriler()) {
    const ek = { kim: m.ad, suz: "mevcut", yer: `m-${m.kisa}`, href: `#musteri/${m.kisa}` };
    for (const p of icerikler(m)) L.push({ ...ek, t: p.t.slice(0, 10), saat: p.t.length > 10 ? saatB.format(an(p.t)) : "", ad: p.ad, tur: p.tur, son: p.son });
    for (const k of liste("is", (x) => x.m === m.ad && x.durum !== "bitti" && x.son && x.son !== "surekli")) L.push({ ...ek, t: k.son, saat: "", ad: k.ne, tur: "son", son: "isg", ek: k.kim === "biz" ? "bizden bekleniyor" : k.kim === "meta" ? "Meta'dan bekleniyor" : "müşteriden bekleniyor", is: "is-ac", id: k.id });
  }
  const adayEk = (k) => ({ kim: k.ad, suz: "aday", yer: `l-${k.id}`, href: `#takvim/l-${k.id}` });
  for (const k of gorusulen()) if (k.sonraki) L.push({ ...adayEk(k), t: k.sonraki, saat: "", ad: k.ilgi || "Tekrar aranacak", tur: "arama", son: "gor", is: "lead-ac", id: k.id });
  for (const t of liste("teklif", (x) => x.durum === "gonderildi" && x.gecerli)) { const k = aday.get(t.lead), m = musteriler().find((x) => x.ad === t.m); L.push({ ...(k ? adayEk(k) : m ? { kim: m.ad, suz: "mevcut", yer: `m-${m.kisa}` } : { kim: t.alici ?? "Teklif", suz: "aday", yer: "" }), t: t.gecerli, saat: "", ad: `Teklifin son günü, ${t.no}`, tur: "teklif", son: "isg", href: `#teklif/${t.id}` }); }
  for (const e of liste("etkinlik")) {
    if (!e.t) continue;
    const [c, id] = [e.kime?.[0], e.kime?.slice(2)], k = c === "l" && aday.get(id), m = c === "m" && musteriler().find((x) => x.ad === id);
    if (!k && !m) continue;
    const icerik = ["Reels", "Post", "Story"].includes(e.cesit);
    const r = reklamDurumu(e, m);
    L.push({ ...(k ? adayEk(k) : { kim: m.ad, suz: "mevcut", yer: `m-${m.kisa}`, href: `#musteri/${m.kisa}` }), t: e.t, saat: e.saat ?? "", ad: e.ad || CAD[e.cesit], tur: e.cesit, son: r ? r[0] : e.durum === "yapildi" ? "yapildi" : icerik ? "planli" : e.cesit === "is" || e.cesit === "reklam" ? "gorev" : "gor", ek: [r?.[1], { biz: "Fourpoint yapacak", musteri: "müşteri yapacak" }[e.kim]].filter(Boolean).join(", "), is: "etk-ac", id: e.id, el: r?.[0] !== "cikti" });
  }
  return L.sort((a, b) => a.t.localeCompare(b.t) || (a.saat || "99").localeCompare(b.saat || "99") || a.kim.localeCompare(b.kim, "tr"));
}
export const olayDurum = (x) => (x.ek || (x.son === "isg" || x.son === "gor" ? "" : ICERIK[x.son] ?? ""));
export const olaySatiri = (x, gunlu) => `<li><span class="osa">${gunlu ? `${goreli(x.t)}${x.saat ? `<br>${ka(x.saat)}` : ""}` : ka(x.saat || "–")}</span><span><b>${x.href ? `<a href="${x.href}">${ka(x.kim)}</a>` : ka(x.kim)}</b>${x.suz === "aday" ? ` <span class="rz gonderildi">Görüşülüyor</span>` : ""}<br>${x.is ? `<button type="button" class="metin" data-is="${x.is}" data-id="${ka(x.id)}">${ka(x.ad)}</button>` : ka(x.ad)}<small>${[CAD[x.tur] ?? x.tur, olayDurum(x)].filter(Boolean).join(", ")}</small></span>${x.el && x.son !== "yapildi" && x.t <= bugun() ? `<button type="button" data-is="etk-bitti" data-id="${ka(x.id)}">Yapıldı</button>` : ""}</li>`;

/** Hücrede yer az: önce görüşülenler, sonra içerik, en son günü gelen cevaplar. */
const oncelik = (x) => (x.suz === "aday" || x.son === "gor" ? 0 : x.son === "isg" ? 2 : 1);
let ay = "", gun = "";
function gorunum(L, bosMetin) {
  gun ||= bugun(); ay ||= gun.slice(0, 7);
  const bas = `${ay}-01`, ilk = gunEkle(bas, -((utc(bas).getUTCDay() + 6) % 7)), son = gunEkle(`${gunEkle(bas, 32).slice(0, 7)}-01`, -1), hafta = Math.ceil((utc(son) - utc(ilk)) / 864e5 / 7 + 0.001), G = new Map();
  for (const x of L) (G.get(x.t) ?? G.set(x.t, []).get(x.t)).push(x);
  const S = G.get(gun) ?? [], tek = new Set(L.map((x) => x.kim)).size < 2;
  return `<div class="tak"><div><div class="bas takb"><button type="button" data-is="tak-ay" data-id="-1" aria-label="Önceki ay">←</button><h3>${ayYaz.format(utc(bas))}</h3><button type="button" data-is="tak-ay" data-id="1" aria-label="Sonraki ay">→</button><button type="button" data-is="tak-gun" data-id="${bugun()}">Bugün</button></div>
  <div class="takg">${["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"].map((x) => `<span>${x}</span>`).join("")}${Array.from({ length: hafta * 7 }, (_, i) => { const g = gunEkle(ilk, i), D = [...(G.get(g) ?? [])].sort((x, y) => oncelik(x) - oncelik(y)); return `<button type="button" class="${g.startsWith(ay) ? "" : "dis"}${g === bugun() ? " bu" : ""}" data-is="tak-gun" data-id="${g}" aria-pressed="${g === gun}" aria-label="${uzun.format(utc(g))}, ${D.length} kayıt"><b>${+g.slice(8)}</b>${D.slice(0, D.length > 4 ? 3 : 4).map((x) => `<i class="${x.son}">${ka(tek ? x.ad : x.kim)}</i>`).join("")}${D.length > 4 ? `<em>${D.length - 3} tane daha</em>` : ""}${D.length ? `<u>${D.length}</u>` : ""}</button>`; }).join("")}</div>
  <p class="lej"><span class="ic gor">Görüşme, arama</span><span class="ic onay">Onay bekleyen içerik</span><span class="ic onayli">Onaylı içerik</span><span class="ic planli">Planlanan içerik</span><span class="ic cikti">Çıktı</span><span class="ic gorev">İş, reklam</span><span class="ic isg">Son gün</span></p></div>
  <section aria-live="polite"><h3>${uzun.format(utc(gun))}</h3><ul class="olay">${S.map((x) => olaySatiri(x)).join("") || `<li class="bos">Bu günde kayıt yok.</li>`}</ul>${L.length ? "" : `<p class="sol">${bosMetin}</p>`}</section></div>`;
}
const ekleD = (kime) => `<button type="button" class="ana" data-is="etk-yeni" data-id="${ka(kime)}">Güne ekle</button>`;

const modul = {
  k: "takvim", ad: "Takvim",
  ciz: (m) => `<div class="bas"><p class="sol">${ka(m.ad)} için paylaşımlar, görüşmeler ve son günler.</p>${ekleD(`m:${m.ad}`)}</div>${gorunum(olaylar().filter((x) => x.yer === `m-${m.kisa}`), "Bu müşterinin takviminde henüz kayıt yok.")}`,
  sayfa(suz = "") {
    const hepsi = olaylar(), A = gorusulen(), lead = suz.startsWith("l-") ? al(suz.slice(2)) : null;
    const L = !suz ? hepsi : suz === "mevcut" || suz === "aday" ? hepsi.filter((x) => x.suz === suz) : hepsi.filter((x) => x.yer === suz), bosA = A.filter((k) => !hepsi.some((x) => x.yer === `l-${k.id}` && x.t >= bugun()));
    const sec = (v, ad) => `<option value="${ka(v)}"${v === suz ? " selected" : ""}>${ka(ad)}</option>`;
    return `<div class="bas"><h2>${lead ? ka(lead.ad) : "Takvim"}</h2><div class="dugmeler"><label class="gizli" for="taksuz">Kimin takvimi</label><select id="taksuz" data-degis="tak-suz">${sec("", "Herkes")}${sec("mevcut", "Mevcut müşteriler")}${sec("aday", "Görüşülenler")}${A.length ? `<optgroup label="Görüşülenler">${A.map((k) => sec(`l-${k.id}`, k.ad)).join("")}</optgroup>` : ""}<optgroup label="Müşteriler">${musteriler().map((m) => sec(`m-${m.kisa}`, m.ad)).join("")}</optgroup></select>${ekleD(lead ? `l:${lead.id}` : "")}</div></div>
    ${(!suz || suz === "aday") && bosA.length ? `<p class="takbos">Sıradaki günü belli olmayan görüşmeler: ${bosA.map((k) => `<button type="button" class="sade" data-is="etk-yeni" data-id="l:${ka(k.id)}">${ka(k.ad)}</button>`).join(" ")}</p>` : ""}
    ${gorunum(L, suz === "aday" && !A.length ? "Görüştüğün işletme kayıtlı değil. Potansiyel sayfasından ekleyince günleri burada görünür." : "Henüz kayıt yok. “Güne ekle” ile görüşme, arama ya da içerik günü yaz.")}`;
  },
  eylem: {
    "tak-gun": (b, { yenile }) => { gun = b.dataset.id; ay = gun.slice(0, 7); yenile(); },
    "tak-ay": (b, { yenile }) => { ay = gunEkle(`${ay}-15`, 30 * b.dataset.id).slice(0, 7); gun = ay === bugun().slice(0, 7) ? bugun() : `${ay}-01`; yenile(); },
    "etk-yeni": (b) => formAc({ baslik: "Takvime ekle", alanlar: ALAN(), kayit: { tur: "etkinlik", ...(b.dataset.id ? { kime: b.dataset.id } : {}), cesit: "gorusme", t: gun && gun > bugun() ? gun : bugun(), durum: "plan" } }),
    "etk-ac": (b) => formAc({ baslik: "Takvim kaydı", alanlar: ALAN(), kayit: al(b.dataset.id) }),
    "etk-bitti": (b) => yaz({ ...al(b.dataset.id), durum: "yapildi" }),
  },
  degis: { "tak-suz": (s) => { location.hash = `takvim${s.value ? `/${s.value}` : ""}`; } },
  /** Elle eklenen ve günü gelmiş kayıtlar. */
  uyari: () => olaylar().filter((x) => x.el && x.son !== "yapildi" && x.t <= bugun()).map((x) => ({ o: x.t < bugun() ? 1 : 2, ad: x.suz === "aday" ? "Fourpoint" : x.kim, b: `${x.kim}: ${CAD[x.tur]}${x.t < bugun() ? " yapılmadı" : " bugün"}`, a: [x.saat, x.ad].filter(Boolean).join(" "), crm: 1 })),
};
export default modul;
