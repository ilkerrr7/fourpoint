// İtibar: Google ve diğer yerlerdeki puan, zamanla değişimi, rakiplerle farkı.
import { ka, say, goreli, gunB, an } from "../ortak.js";
import { al, liste } from "./depo.js";
import { formAc } from "./form.js";
import { bugun, musteriSec } from "./ortam.js";
import { cubuklar } from "./cizim.js";

const ALAN = () => [
  { k: "kaynak", ad: "Nerede", tip: "sec", sec: ["Google", "Facebook", "KolayRandevu", "Diğer"].map((x) => [x, x]) },
  { k: "tarih", ad: "Tarih", tip: "tarih", zorunlu: 1 },
  { k: "puan", ad: "Puan", tip: "sayi", adim: 0.1, en: 1, enc: 5 },
  { k: "yorum", ad: "Yorum sayısı", tip: "sayi", adim: 1 },
  { k: "ovulen", ad: "En çok övülen", tip: "uzun" },
  { k: "sikayet", ad: "Şikâyet edilen", tip: "uzun" },
  { k: "m", ad: "Müşteri", tip: "sec", sec: musteriSec() },
];
const olcum = (ad, kaynak) => liste("itibar", (k) => k.m === ad && (!kaynak || k.kaynak === kaynak)).sort((a, b) => b.tarih.localeCompare(a.tarih) || b.g - a.g);
export const google = (ad) => olcum(ad, "Google").find((k) => k.puan) ?? null;
const p1 = (n) => n.toLocaleString("tr-TR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const puanYaz = (k) => (k?.puan ? `${p1(k.puan)} · ${say(k.yorum ?? 0)} yorum` : "–");

/** Google puanı yuvarlar: görünen puanın bir üstüne çıkmak için kaç yeni 5 yıldız gerekir. */
function hedef(d) {
  const n = d.reduce((a, b) => a + b, 0), t = d.reduce((a, b, i) => a + b * (5 - i), 0), sonraki = Math.round((t / n) * 10) / 10 + 0.1;
  if (sonraki > 4.95) return "";
  const esik = sonraki - 0.05;
  return `Puanın ${p1(sonraki)} görünmesi için yaklaşık ${Math.ceil((esik * n - t) / (5 - esik))} yeni 5 yıldızlı yorum gerekiyor.`;
}

const modul = {
  k: "itibar", ad: "İtibar",
  ciz(m) {
    const L = olcum(m.ad), k = L.find((x) => x.kaynak === "Google"), g = google(m.ad), once = olcum(m.ad, "Google").filter((x) => x.puan)[1];
    const R = liste("rakip", (r) => r.m === m.ad && r.yorum), ara = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${m.ad} ${m.semt}`)}`;
    return `<div class="bas"><p class="sol">${k ? `Son ölçüm ${goreli(k.tarih)}, elle okundu. Google puanları canlı değildir.` : "Henüz ölçüm yok."}</p><div class="dugmeler"><a class="dug" href="${ara}" target="_blank" rel="noopener">Google'da aç</a><button type="button" class="ana" data-is="itibar-yeni" data-m="${ka(m.ad)}">Yeni ölçüm gir</button></div></div>
    ${g ? `<div class="ikilik"><section><p class="buyuk"><b class="say">${p1(g.puan)}</b><span>${say(g.yorum)} Google yorumu${once ? `<br><small>${gunB.format(an(once.tarih))}: ${p1(once.puan)}, ${say(once.yorum)} yorum</small>` : ""}</span></p>
    ${g.dagilim ? cubuklar(g.dagilim.map((n, i) => ({ ad: `${5 - i} yıldız`, n, yaz: say(n) }))) + `<p>${hedef(g.dagilim)}</p>` : ""}
    ${g.ovulen ? `<h3>Övülen</h3><p>${ka(g.ovulen)}</p>` : ""}${g.sikayet ? `<h3>Şikâyet</h3><p>${ka(g.sikayet)}</p>` : ""}${g.ek ? `<p class="sol">${ka(g.ek)}</p>` : ""}</section>
    <section><h3>Yakındakilerle yorum sayısı</h3>${R.length ? cubuklar([{ ad: m.ad, n: g.yorum, yaz: puanYaz(g), biz: 1 }, ...R.map((r) => ({ ad: r.ad, n: r.yorum, yaz: r.puan ? puanYaz(r) : `${say(r.yorum)} yorum` }))].sort((a, b) => b.n - a.n)) : `<p class="bos">Yorum sayısı bilinen rakip yok. Rakipler bölümünden ekleyebilirsin.</p>`}</section></div>` : `<div class="bosluk"><p>${ka(k?.ek ?? "Google puanı kayıtlı değil.")}</p></div>`}
    ${L.length > 1 || L[0]?.g ? `<h3>Ölçümler</h3><ul class="duz2">${L.map((x) => `<li><button type="button" class="metin" data-is="itibar-ac" data-id="${ka(x.id)}">${ka(x.kaynak)}, ${gunB.format(an(x.tarih))}<b class="say">${puanYaz(x)}</b></button></li>`).join("")}</ul>` : ""}`;
  },
  eylem: {
    "itibar-yeni": (b) => formAc({ baslik: "Yeni ölçüm", alanlar: ALAN(), kayit: { tur: "itibar", m: b.dataset.m, kaynak: "Google", tarih: bugun() } }),
    "itibar-ac": (b) => formAc({ baslik: "Ölçüm", alanlar: ALAN(), kayit: al(b.dataset.id) }),
  },
};
export default modul;
