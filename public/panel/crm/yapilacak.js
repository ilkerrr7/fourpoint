// Bugün yapılacaklar: genel bakışın en üstünde, kişiye göre günlük liste.
//
// Üç kaynaktan toplanır: elle yazılan işler (`gorev`: ad, sorumlu, t, saat, m, durum), takvimde Fourpoint'in yapacağı günler (`etkinlik`)
// ve müşteri kartlarındaki "Bizden" işleri (`is`). Hepsinde `sorumlu` alanı ekip kaydının (`ekip`: ad, tel) id'sidir.
import { $, ka, an, gunK, saatB, goreli, waNo, kopyala } from "../ortak.js";
import { al, liste, yaz } from "./depo.js";
import { formAc } from "./form.js";
import { bugun, musteriSec, musteriler } from "./ortam.js";

const HAT = "fp-hatirlat", OKUNAN = "fp-hatirlatilan";
const ekip = () => liste("ekip").sort((a, b) => (a.sira ?? 9) - (b.sira ?? 9));
const EKIP_ALAN = [{ k: "ad", ad: "Adı", zorunlu: 1 }, { k: "tel", ad: "WhatsApp numarası", tip: "tel", ipucu: "Örnek: 0532 111 22 33" }];
const ALAN = () => [
  { k: "ad", ad: "Yapılacak iş", tip: "uzun", zorunlu: 1 },
  { k: "sorumlu", ad: "Kim yapacak", tip: "sec", sec: [["", "Belli değil"], ...ekip().map((k) => [k.id, k.ad])] },
  { k: "t", ad: "Gün", tip: "tarih", zorunlu: 1 },
  { k: "saat", ad: "Saat", ipucu: "Örnek: 14:30" },
  { k: "m", ad: "Müşteri", tip: "sec", sec: [["", "Hiçbiri"], ...musteriSec()] },
];

/** Bugün yapılacaklar, gecikenler ve bugün bitenler: { id, ad, m, saat, t, sorumlu, bitti, ac } */
function isleri() {
  const b = bugun(), L = [], bugunBitti = (k) => k.g && gunK(k.g) === b;
  const ekle = (k, x, bitti) => { if (x.t && (bitti ? bugunBitti(k) : x.t <= b)) L.push({ id: k.id, sorumlu: k.sorumlu || "", saat: "", ...x, bitti }); };
  for (const k of liste("gorev")) ekle(k, { ad: k.ad, m: k.m, t: k.t, saat: k.saat ?? "", ac: "gorev-ac" }, k.durum === "bitti");
  for (const k of liste("etkinlik", (e) => e.kim === "biz" || (!e.kim && e.cesit === "is"))) ekle(k, { ad: k.ad, m: k.kime?.startsWith("m:") ? k.kime.slice(2) : al(k.kime?.slice(2))?.ad, t: k.t, saat: k.saat ?? "", ac: "etk-ac" }, k.durum === "yapildi");
  for (const k of liste("is", (e) => e.kim === "biz" && e.son && e.son !== "surekli")) ekle(k, { ad: k.ne, m: k.m, t: k.son, ac: "is-ac" }, k.durum === "bitti");
  return L.sort((x, y) => x.bitti - y.bitti || x.t.localeCompare(y.t) || (x.saat || "99").localeCompare(y.saat || "99"));
}
const paylasimlar = () => musteriler().flatMap((m) => (m.v?.plan ?? []).filter((p) => p.t.slice(0, 10) === bugun()).map((p) => ({ m: m.ad, ad: p.ad, tur: p.tur, son: p.son, saat: p.t.length > 10 ? saatB.format(an(p.t)) : "" }))).sort((a, b) => (a.saat || "99").localeCompare(b.saat || "99"));
const PSON = { cikti: "çıktı", onay: "onay bekliyor", kaydi: "çıkmadı", onayli: "yayına kurulmadı" };

const yazi = (x) => `${x.saat ? `${x.saat} ` : ""}${x.ad}${x.m && x.m !== "Fourpoint" ? ` (${x.m})` : ""}${x.t < bugun() ? ` · ${goreli(x.t)} yapılacaktı` : ""}`;
const gunAdi = () => new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", weekday: "long", day: "numeric", month: "long" }).format(Date.now());
/** Gruba atılacak düz yazı. */
export function listeMetni() {
  const L = isleri().filter((x) => !x.bitti), P = paylasimlar().filter((p) => p.son !== "cikti"), blok = (ad, S) => (S.length ? `*${ad}*\n${S.map((x) => `☐ ${x}`).join("\n")}` : "");
  return [`*Bugün yapılacaklar, ${gunAdi()}*`, ...ekip().map((k) => blok(k.ad, L.filter((x) => x.sorumlu === k.id).map(yazi))), blok("Kim yapacak?", L.filter((x) => !ekip().some((k) => k.id === x.sorumlu)).map(yazi)), P.length ? `*Bugün çıkacak paylaşımlar*\n${P.map((p) => `• ${p.saat ? `${p.saat} ` : ""}${p.m}: ${p.ad}${PSON[p.son] ? ` (${PSON[p.son]})` : ""}`).join("\n")}` : ""].filter(Boolean).join("\n\n");
}
const kisiMetni = (k, L) => `Günaydın ${k.ad}, bugün senden beklenenler:\n\n${L.map((x) => `☐ ${yazi(x)}`).join("\n")}\n\nBitince yazman yeter.`;

const secim = (x) => `<select aria-label="Kim yapacak: ${ka(x.ad)}" id="s-${ka(x.id)}" data-degis="gorev-kim" data-id="${ka(x.id)}"><option value="">Kim?</option>${ekip().map((k) => `<option value="${ka(k.id)}"${k.id === x.sorumlu ? " selected" : ""}>${ka(k.ad)}</option>`).join("")}</select>`;
const satir = (x) => `<li class="yap${x.bitti ? " bitti" : x.t < bugun() ? " gec" : ""}"><button type="button" class="tik" data-is="gorev-tik" data-id="${ka(x.id)}" aria-label="${x.bitti ? "Geri aç" : "Yapıldı"}: ${ka(x.ad)}">${x.bitti ? "✓" : ""}</button><button type="button" class="metin" data-is="${x.ac}" data-id="${ka(x.id)}">${ka(x.ad)}<small>${[x.saat, x.m && ka(x.m), x.t < bugun() && !x.bitti && `${goreli(x.t)} yapılacaktı`].filter(Boolean).join(" · ")}</small></button>${x.bitti ? "" : secim(x)}</li>`;

export function yapilacakCiz() {
  const kok = $("#gunun"); if (!kok) return;
  const odak = kok.contains(document.activeElement) ? document.activeElement.id : "";
  const L = isleri(), E = ekip(), P = paylasimlar(), acik = L.filter((x) => !x.bitti), sahipsiz = L.filter((x) => !E.some((k) => k.id === x.sorumlu)), hat = localStorage.getItem(HAT) ?? "";
  const sutun = (k, S) => { const A = S.filter((x) => !x.bitti), no = k && waNo(k.tel); return `<section><div class="bas"><h3>${k ? `<button type="button" class="metin" data-is="ekip-ac" data-id="${ka(k.id)}">${ka(k.ad)}</button>` : "Kim yapacak?"} <span class="sol">${A.length ? `${A.length} iş` : S.length ? "hepsi bitti" : "iş yok"}</span></h3>${k && A.length ? (no ? `<a class="dug" target="_blank" rel="noopener" href="https://wa.me/${no}?text=${encodeURIComponent(kisiMetni(k, A))}">WhatsApp'tan hatırlat</a>` : `<button type="button" data-is="ekip-ac" data-id="${ka(k.id)}">Numara ekle</button>`) : ""}</div>${S.length ? `<ul class="yapilar">${S.map(satir).join("")}</ul>` : ""}</section>`; };
  kok.innerHTML = `<div class="bas"><div><h2>Bugün yapılacaklar</h2><p class="sol">${gunAdi()} · ${acik.length ? `${L.length} işten ${L.length - acik.length} tanesi bitti` : L.length ? "Hepsi bitti" : "Liste boş"}</p></div><div class="dugmeler"><label class="sol" for="hatsec">Panel açıkken hatırlat</label><select id="hatsec" data-degis="hatirlat"><option value="">Kapalı</option><option value="*"${hat === "*" ? " selected" : ""}>Herkesin işini</option>${E.map((k) => `<option value="${ka(k.id)}"${hat === k.id ? " selected" : ""}>${ka(k.ad)}</option>`).join("")}</select><button type="button" data-is="liste-kopya">Listeyi kopyala</button><a class="dug ana" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(listeMetni())}">Gruba gönder</a></div></div>
  <form data-form="gorev" class="hizli"><label class="gizli" for="g-ad">Yeni iş</label><input id="g-ad" name="ad" placeholder="Yeni iş yaz" required autocomplete="off"><label class="gizli" for="g-kim">Kim yapacak</label><select id="g-kim" name="sorumlu"><option value="">Kim yapacak?</option>${E.map((k) => `<option value="${ka(k.id)}">${ka(k.ad)}</option>`).join("")}</select><label class="gizli" for="g-saat">Saat</label><input id="g-saat" name="saat" type="time"><button type="submit">Ekle</button></form>
  <div class="kisiler">${sahipsiz.length ? sutun(null, sahipsiz) : ""}${E.map((k) => sutun(k, L.filter((x) => x.sorumlu === k.id))).join("")}</div>
  ${P.length ? `<p class="ppay"><b>Bugün çıkacak paylaşımlar</b> ${P.map((p) => `<span class="ic ${p.son}">${ka([p.saat, p.m].filter(Boolean).join(" "))}: ${ka(p.ad)}</span>`).join(" ")}</p>` : ""}`;
  if (odak) document.getElementById(odak)?.focus();
}

/** Saati gelen işleri bu cihazda bildirir. Saati yazılmamış işler 09:00'da söylenir. */
function hatirlat() {
  const kim = localStorage.getItem(HAT);
  if (!kim || !("Notification" in window) || Notification.permission !== "granted") return;
  const b = bugun(), simdi = saatB.format(Date.now()); let o = {};
  try { o = JSON.parse(localStorage.getItem(OKUNAN) ?? "{}"); } catch { /* bozuksa baştan başlar */ }
  if (o.gun !== b) o = { gun: b, id: [] };
  const L = isleri().filter((x) => !x.bitti && (kim === "*" || x.sorumlu === kim) && (x.t < b ? "09:00" : x.saat || "09:00") <= simdi && !o.id.includes(x.id));
  if (!L.length) return;
  localStorage.setItem(OKUNAN, JSON.stringify({ gun: b, id: [...o.id, ...L.map((x) => x.id)] }));
  // Telefon tarayıcılarında bu çağrı desteklenmeyebilir; liste ekranda zaten duruyor.
  try { const n = new Notification(L.length === 1 ? "Bugün yapılacak" : `Bugün yapılacak ${L.length} iş`, { body: L.slice(0, 4).map(yazi).join("\n"), icon: "/panel/logo.svg", tag: "fp-liste" }); n.onclick = () => { focus(); location.hash = ""; }; } catch { /* yok */ }
}
setInterval(hatirlat, 30_000);

const modul = {
  eylem: {
    "gorev-tik": (b) => { const k = al(b.dataset.id), y = k.tur === "etkinlik" ? ["yapildi", "plan"] : ["bitti", "acik"]; yaz({ ...k, durum: k.durum === y[0] ? y[1] : y[0] }); },
    "gorev-ac": (b) => formAc({ baslik: "Yapılacak iş", alanlar: ALAN(), kayit: al(b.dataset.id) }),
    "ekip-ac": (b) => formAc({ baslik: "Ekip", alanlar: EKIP_ALAN, silinmez: 1, kayit: al(b.dataset.id) }),
    "liste-kopya": (b) => kopyala(listeMetni(), b),
  },
  degis: {
    "gorev-kim": (s) => { yaz({ ...al(s.dataset.id), sorumlu: s.value }); },
    hatirlat: async (s) => {
      if (s.value && "Notification" in window && Notification.permission !== "granted") await Notification.requestPermission();
      const izin = "Notification" in window && Notification.permission === "granted";
      if (s.value && izin) localStorage.setItem(HAT, s.value); else localStorage.removeItem(HAT);
      if (s.value && !izin) { s.value = ""; s.previousElementSibling.textContent = "Tarayıcı bildirimlere izin vermedi"; }
      hatirlat();
    },
  },
  form: { gorev: (f) => { yaz({ tur: "gorev", ad: f.elements.ad.value.trim(), sorumlu: f.elements.sorumlu.value, saat: f.elements.saat.value, t: bugun(), durum: "acik" }); document.getElementById("g-ad")?.focus(); } },
  /** Saati geçen ya da önceki günden kalan elle yazılmış işler. Takvim ve kart işlerini kendi bölümleri uyarır. */
  uyari: () => { const simdi = saatB.format(Date.now()), E = new Map(ekip().map((k) => [k.id, k.ad])); return isleri().filter((x) => x.ac === "gorev-ac" && !x.bitti && (x.t < bugun() || (x.saat && x.saat < simdi))).map((x) => ({ o: 1, ad: x.m || "Fourpoint", b: `${E.get(x.sorumlu) ?? "Sahibi yok"}: ${x.t < bugun() ? `${goreli(x.t)} yapılacaktı` : `${x.saat} geçti`}`, a: x.ad, crm: 1 })); },
};
export default modul;
