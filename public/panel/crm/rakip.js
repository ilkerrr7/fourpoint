// Rakip kıyaslaması: Google puanı elle, Instagram sayıları canlı.
import { ka, say, goreli } from "../ortak.js";
import { al, liste } from "./depo.js";
import { formAc } from "./form.js";
import { musteriSec } from "./ortam.js";
import { google } from "./itibar.js";

const ALAN = () => [
  { k: "ad", ad: "Rakip", zorunlu: 1 },
  { k: "yer", ad: "Yeri" },
  { k: "ig", ad: "Instagram kullanıcı adı", ipucu: "Yazarsan takipçi ve paylaşım sayısı kendiliğinden gelir." },
  { k: "puan", ad: "Google puanı", tip: "sayi", adim: 0.1, en: 1, enc: 5 },
  { k: "yorum", ad: "Google yorum sayısı", tip: "sayi", adim: 1 },
  { k: "fiyat", ad: "Bilinen fiyatı" },
  { k: "not", ad: "Ne yapıyor, bizim farkımız", tip: "uzun" },
  { k: "m", ad: "Kimin rakibi", tip: "sec", sec: musteriSec() },
];
const canli = new Map(); // kullanıcı adı → son sayılar
let soruldu = new Set(), durum = "";
const kadi = (r) => String(r.ig ?? "").trim().toLowerCase().replace(/^.*instagram\.com\//, "").replace(/^@|[/?].*$/g, "");

async function sor(L, anahtar, bitince) {
  const adlar = L.map(kadi).filter((k) => /^[a-z0-9._]{2,30}$/.test(k) && !soruldu.has(k));
  if (!adlar.length) return;
  for (const k of adlar) soruldu.add(k);
  try {
    const y = await fetch(`/api/panel/rakip?kadi=${adlar.join(",")}`, { headers: { Authorization: `Bearer ${anahtar}` }, cache: "no-store" }).then((r) => (r.ok ? r.json() : Promise.reject(r.status)));
    durum = y.canli ? "canli" : "kapali";
    for (const [k, v] of Object.entries(y.rakip)) canli.set(k, v ?? { yok: 1 });
  } catch { durum = "hata"; for (const k of adlar) soruldu.delete(k); }
  bitince();
}
const hucre = (n, enb, yaz) => `<td class="olc">${n == null ? "–" : `<i style="width:${(n / Math.max(enb, 1)) * 100}%"></i><span>${yaz}</span>`}</td>`;

const modul = {
  k: "rakip", ad: "Rakipler",
  say: (m) => liste("rakip", (r) => r.m === m.ad).length,
  ciz(m, { anahtar, yenile }) {
    const L = liste("rakip", (r) => r.m === m.ad), g = google(m.ad), ig = m.v?.ig;
    if (L.length) sor(L, anahtar, yenile);
    const S = L.map((r) => { const c = canli.get(kadi(r)); return { ...r, ...(c && !c.yok ? c : {}), yokIg: c?.yok }; });
    S.push({ biz: 1, ad: m.ad, puan: g?.puan, yorum: g?.yorum, takipci: ig?.takipci, p30: ig?.medya.length, sonp: ig?.son });
    S.sort((a, b) => (b.yorum ?? -1) - (a.yorum ?? -1) || (b.takipci ?? -1) - (a.takipci ?? -1));
    const enb = (k) => Math.max(...S.map((r) => r[k] ?? 0)), sira = (k) => { const X = S.filter((r) => r[k] != null).sort((a, b) => b[k] - a[k]), i = X.findIndex((r) => r.biz); return X.length > 1 && i >= 0 ? [i + 1, X.length] : null; };
    const cumle = [["yorum", "Google yorum sayısında"], ["takipci", "takipçide"], ["p30", "son 30 gün paylaşımda"]].flatMap(([k, ad]) => { const s = sira(k); return s ? [`${ad} ${s[1]} işletme içinde ${s[0]}. sırada`] : []; });
    return `<div class="bas"><p>${cumle.length ? `${ka(m.ad)} ${cumle.join(", ")}.` : ""}</p><button type="button" class="ana" data-is="rakip-yeni" data-m="${ka(m.ad)}">Rakip ekle</button></div>
    ${L.length ? `<div class="kay" tabindex="0" role="region" aria-label="Rakip tablosu"><table class="tablo"><thead><tr><th>İşletme</th><th>Google puanı</th><th>Google yorumu</th><th>Takipçi</th><th>30 gün paylaşım</th><th>Son paylaşım</th></tr></thead><tbody>${S.map((r) => `<tr class="${r.biz ? "biz" : ""}"><th scope="row">${r.biz ? `${ka(r.ad)} <small>biz</small>` : `<button type="button" class="metin" data-is="rakip-ac" data-id="${ka(r.id)}">${ka(r.ad)}</button>`}${r.yer ? `<small>${ka(r.yer)}</small>` : ""}${r.ig ? `<small><a href="https://www.instagram.com/${ka(kadi(r))}/" target="_blank" rel="noopener">@${ka(kadi(r))}</a>${r.yokIg ? " okunamadı" : ""}</small>` : ""}${r.fiyat ? `<small>${ka(r.fiyat)}</small>` : ""}${r.not ? `<small class="uzun">${ka(r.not)}</small>` : ""}</th><td>${r.puan ? r.puan.toLocaleString("tr-TR", { minimumFractionDigits: 1 }) : "–"}</td>${hucre(r.yorum, enb("yorum"), say(r.yorum ?? 0))}${hucre(r.takipci, enb("takipci"), say(r.takipci ?? 0))}${hucre(r.p30, enb("p30"), `${r.p30 ?? 0}`)}<td>${r.sonp ? goreli(r.sonp) : "–"}</td></tr>`).join("")}</tbody></table></div>
    <p class="sol">Listeyi biz seçtik, müşteriye onaylatılmadı. Google sayıları ${goreli(L.map((r) => r.tarih).filter(Boolean).sort().at(-1) ?? "2026-12-30")} elle okundu. ${durum === "canli" ? "Instagram sayıları canlı." : durum === "hata" ? "Instagram sayıları şu an okunamadı, eskileri görünüyor." : "Instagram sayıları son kayıttan."} Rakiplerin reklamlarına bakılmadı.</p>` : `<div class="bosluk"><p>${ka(m.ad)} için kayıtlı rakip yok. Instagram kullanıcı adını yazarsan takipçi ve paylaşım sayıları kendiliğinden gelir.</p></div>`}`;
  },
  eylem: {
    "rakip-yeni": (b) => formAc({ baslik: "Yeni rakip", alanlar: ALAN(), kayit: { tur: "rakip", m: b.dataset.m } }),
    "rakip-ac": (b) => formAc({ baslik: "Rakip", alanlar: ALAN(), kayit: al(b.dataset.id) }),
  },
};
export default modul;
