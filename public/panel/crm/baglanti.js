// Müşteriye gönderilen link: sözleşme numarasıyla açılır, 7 gün sonra kapanır. CRM sayfayı uzun kodla açar, süresi yoktur.
// Kod ilk kopyalamada üretilir ve sonra değişmez; süre dolunca aynı link yeniden açılır. Sözleşme numarası yenilendiyse kod da yenilenir.
import { ka, kopyala, zaman } from "../ortak.js";
import { adres, kodUret } from "/hafta/baglanti.js";
import { coz, ozet } from "/rapor/veri.js";

let sifre = "", yenile = () => {}, hazir = false, sorun = false, sonBakis = 0;
/** uzun kod -> { plan, kod, biter, acildi } */
const S = new Map(), OZET = new Map();
const oz = async (k) => { if (!OZET.has(k)) OZET.set(k, await ozet(k)); return OZET.get(k); };
const ac = async (k, s) => JSON.parse(new TextDecoder().decode(await coz(k, s)));

async function sor(kodlar, yaz) {
  const P = new Map(await Promise.all(kodlar.map(async (k) => [await oz(k), k])));
  const r = await fetch("/api/panel/baglanti", { method: "POST", headers: { Authorization: `Bearer ${sifre}`, "Content-Type": "application/json" }, body: JSON.stringify({ planlar: [...P.keys()], yaz }), cache: "no-store" });
  if (!r.ok) throw new Error(r.status);
  for (const s of await r.json()) { const k = P.get(s.plan); S.set(k, { plan: s.plan, kod: await ac(k, { v: s.kv, c: s.kc }), biter: s.biter, acildi: s.acildi }); }
}
export function linkKur(k, ciz) {
  sifre = k; yenile = ciz;
  // Uzun linki yalnız panele girilmiş tarayıcı açar (public/hafta/sayfa.js).
  try { localStorage.setItem("fp-ajans", "1"); } catch { /* gizli sekme */ }
}
export async function linkIste(kodlar) {
  const K = [...new Set(kodlar)];
  if (!sifre || !K.length || Date.now() - sonBakis < 50_000) return;
  sonBakis = Date.now();
  const once = JSON.stringify([...S]), ilk = !hazir, eski = sorun;
  try { for (let i = 0; i < K.length; i += 90) await sor(K.slice(i, i + 90)); hazir = true; sorun = false; } catch (e) { sorun = true; console.warn("Müşteri linkleri:", e); }
  if (ilk || eski !== sorun || once !== JSON.stringify([...S])) yenile();
}
export const linkKodu = (k) => S.get(k)?.kod ?? null;
const acikMi = (s) => !!s && Date.parse(s.biter) > Date.now();

const satir = ([ad, k], sayfa) => {
  const s = S.get(k), a = acikMi(s);
  const yazi = !s ? (sorun ? "Link bilgisine ulaşılamadı, bir dakikaya yeniden bakılacak." : hazir ? "Kod henüz verilmedi. Eski link çalışıyor, yeni link kopyalanınca müşteride kapanır." : "Bakılıyor.")
    : `${a ? `Müşteride ${zaman(s.biter)} tarihine kadar açık.` : `<span class="kirmizi">Müşteride kapalı, süresi ${zaman(s.biter)} doldu.</span>`} ${s.acildi ? `Son açılış ${zaman(s.acildi)}.` : "Henüz açılmadı."}`;
  return `<li><div class="bas"><h3>${s ? ka(s.kod) : ka(ad)}</h3><small>${s ? ka(ad) : ""}</small></div><p>${yazi}</p><div class="dugmeler">${hazir ? `<button type="button" class="ana" data-is="link-kopya" data-id="${k}">${!s ? "Kod ver ve linki kopyala" : a ? "Müşteri linkini kopyala" : "7 gün aç ve linki kopyala"}</button>` : ""}${a ? `<button type="button" data-is="link-uzat" data-id="${k}">Bugünden 7 gün uzat</button><button type="button" data-is="link-kapat" data-id="${k}">Müşteride kapat</button>` : ""}<a class="dug" href="${sayfa(k)}" target="_blank" rel="noopener">Bizde aç</a></div></li>`;
};
export const linkDurum = (L, sayfa) => `<section class="linkler"><h3>Müşterinin linki</h3><ul class="ylis">${L.map((x) => satir(x, sayfa)).join("")}</ul></section>`;

/** Planın sözleşme numarası. Plan şifreli dosyadadır, CRM'deki uzun kodla açılır. */
async function sozNo(k) {
  const r = await fetch(`/hafta/v/${await oz(k)}.json`, { cache: "no-store" });
  if (!r.ok) throw new Error(`plan ${r.status}`);
  return (await ac(k, await r.json())).sozlesme?.no ?? null;
}
async function kur(k, degis) {
  const no = await sozNo(k);
  if (!no) throw Object.assign(new Error("no"), { yazi: "Bu sayfada sözleşme numarası yok" });
  // Aynı müşterinin iki sayfası aynı sözleşme numarasını taşıyabilir; link yalnız birini açar.
  if ([...S].some(([x, y]) => x !== k && y.kod === no.toUpperCase())) throw Object.assign(new Error("dolu"), { yazi: "Bu numara diğer sayfada kullanılıyor" });
  if (degis && S.get(k).kod === no.toUpperCase()) return sor([k], { is: "uzat", plan: await oz(k) });
  return sor([k], { is: "kur", plan: await oz(k), degis, ...(await kodUret(no, k)).satir });
}
const yap = async (b, is) => {
  const eski = b.textContent; b.disabled = true; b.textContent = "Bekleyin";
  try { await is(); b.textContent = eski; b.disabled = false; return true; } catch (e) { console.error(e); b.disabled = false; b.textContent = e.yazi ?? "Olmadı, yeniden deneyin"; return false; }
};
export const linkEylem = {
  "link-kopya": async (b) => {
    const k = b.dataset.id;
    if (!acikMi(S.get(k)) && !(await yap(b, () => kur(k, S.has(k))))) return;
    await kopyala(adres(S.get(k).kod), b); setTimeout(yenile, 1600);
  },
  "link-uzat": async (b) => { if (await yap(b, () => kur(b.dataset.id, true))) yenile(); },
  "link-kapat": async (b) => { if (await yap(b, async () => sor([b.dataset.id], { is: "kapat", plan: await oz(b.dataset.id) }))) yenile(); },
};
