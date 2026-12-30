// Durum: kimden ne bekliyoruz, canlı uyarılar, görüşme notları.
import { ka, goreli, waNo } from "../ortak.js";
import { al, liste, yaz } from "./depo.js";
import { formAc } from "./form.js";
import { O, bugun, musteriSec } from "./ortam.js";

export const KIM = [["musteri", "Müşteriden"], ["biz", "Bizden"], ["meta", "Meta'dan"]];
const ALAN = () => [
  { k: "ne", ad: "Ne bekleniyor", tip: "uzun", zorunlu: 1 },
  { k: "kim", ad: "Kimden", tip: "sec", sec: KIM },
  { k: "son", ad: "Son gün", tip: "tarih" },
  { k: "m", ad: "Müşteri", tip: "sec", sec: musteriSec() },
];
export const acik = (ad, kim) => liste("is", (k) => k.m === ad && k.durum !== "bitti" && (!kim || k.kim === kim)).sort((a, b) => (a.son ?? "8").localeCompare(b.son ?? "8"));
export const gecti = (k) => k.son && k.son !== "surekli" && k.son <= bugun();
const gun = (k) => (k.son === "surekli" ? "sürekli" : k.son ? goreli(k.son) : "");

export const satir = (k) => `<li class="yap${gecti(k) ? " gec" : ""}"><button type="button" class="tik" data-is="is-bitir" data-id="${ka(k.id)}" aria-label="Tamamlandı olarak işaretle: ${ka(k.ne)}"></button><button type="button" class="metin" data-is="is-ac" data-id="${ka(k.id)}">${ka(k.ne)}${gun(k) ? `<small>${gun(k)}</small>` : ""}</button></li>`;

function sorMetni(m) {
  const L = acik(m.ad, "musteri").filter((k) => k.son !== "surekli");
  return `Merhaba, ${m.ad} için sizden beklediklerimiz:\n\n${L.map((k, i) => `${i + 1}. ${k.ne}`).join("\n")}\n\nHazır olanları buradan yazabilirsiniz. Teşekkürler.\nFourpoint`;
}

const modul = {
  k: "durum", ad: "Durum",
  say: (m) => acik(m.ad).filter((k) => k.son !== "surekli").length,
  ciz(m) {
    const canli = O.isler().filter((x) => x.ad === m.ad && !x.crm), biten = liste("is", (k) => k.m === m.ad && k.durum === "bitti").sort((a, b) => b.g - a.g), not = liste("not", (k) => k.m === m.ad).sort((a, b) => b.t - a.t);
    return `${canli.length ? `<ul class="canliuy">${canli.map((x) => `<li class="${x.o < 2 ? "kotu" : ""}"><b>${ka(x.b)}</b> ${ka(x.a)}</li>`).join("")}</ul>` : ""}
    <div class="uclu">${KIM.map(([k, ad]) => {
      const hepsi = acik(m.ad, k), L = hepsi.filter((x) => x.son !== "surekli"), S = hepsi.filter((x) => x.son === "surekli");
      return `<section><div class="bas"><h3>${ad} bekleniyor <span class="sol">${L.length}</span></h3><button type="button" data-is="is-yeni" data-m="${ka(m.ad)}" data-kim="${k}">Ekle</button></div>
      <ul class="yapilar">${L.map(satir).join("") || `<li class="bos">Bekleyen yok.</li>`}</ul>
      ${S.length ? `<details><summary>Her gün beklenen ${S.length} şey</summary><ul class="yapilar">${S.map(satir).join("")}</ul></details>` : ""}
      ${k === "musteri" && L.length ? `<p class="dugmeler"><button type="button" data-is="kopya" data-metin="${ka(sorMetni(m))}">Hatırlatma mesajını kopyala</button>${waNo(m.tel) ? `<a class="dug" target="_blank" rel="noopener" href="https://wa.me/${waNo(m.tel)}?text=${encodeURIComponent(sorMetni(m))}">WhatsApp'ta aç</a>` : ""}</p>` : ""}</section>`;
    }).join("")}</div>
    <div class="ikilik"><section><h3>Görüşme notları</h3><form data-form="not" data-m="${ka(m.ad)}" class="notf"><label class="gizli" for="notm">Yeni not</label><textarea id="notm" name="metin" rows="2" placeholder="Ne konuşuldu, ne söz verildi?" required></textarea><button class="ana" type="submit">Notu ekle</button></form>
    <ul class="notlar">${not.map((n) => `<li><small>${goreli(new Date(n.t).toISOString())}</small><p>${ka(n.metin)}</p><button type="button" class="sade" data-is="not-sil" data-id="${ka(n.id)}">Sil</button></li>`).join("") || `<li class="bos">Henüz not yok.</li>`}</ul></section>
    <section><h3>Son bitenler</h3><ul class="yapilar">${biten.slice(0, 8).map((k) => `<li class="yap bitti"><button type="button" class="tik" data-is="is-geri" data-id="${ka(k.id)}" aria-label="Geri aç: ${ka(k.ne)}">✓</button><span class="metin">${ka(k.ne)}<small>${goreli(new Date(k.g).toISOString())}</small></span></li>`).join("") || `<li class="bos">İşaretlenen iş yok.</li>`}</ul></section></div>`;
  },
  eylem: {
    "is-bitir": (b) => yaz({ ...al(b.dataset.id), durum: "bitti" }),
    "is-geri": (b) => yaz({ ...al(b.dataset.id), durum: "acik" }),
    "is-ac": (b) => { const k = al(b.dataset.id); formAc({ baslik: "Bekleyen iş", alanlar: ALAN(), kayit: k }); },
    "is-yeni": (b) => formAc({ baslik: "Yeni bekleyen iş", alanlar: ALAN(), kayit: { tur: "is", durum: "acik", m: b.dataset.m, kim: b.dataset.kim } }),
    "not-sil": (b) => { if (b.dataset.emin) yaz({ ...al(b.dataset.id), sil: true }); else { b.dataset.emin = 1; b.textContent = "Emin misin?"; } },
  },
  form: { not: (f) => { yaz({ tur: "not", m: f.dataset.m, metin: f.elements.metin.value.trim(), t: Date.now() }); } },
  /** "Bugün ilgilen" listesine düşenler. */
  uyari: () => O.D.musteri.flatMap(({ ad }) => {
    const biz = acik(ad, "biz").filter(gecti), mus = acik(ad, "musteri").filter(gecti);
    return [...(biz.length ? [{ o: 1, ad, b: `Bizden ${biz.length} iş bekliyor`, a: biz[0].ne, crm: 1 }] : []), ...(mus.length ? [{ o: 3, ad, b: `Müşteriden ${mus.length} cevabın günü geldi`, a: mus[0].ne, crm: 1 }] : [])];
  }),
};
export default modul;
