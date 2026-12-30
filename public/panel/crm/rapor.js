// Adayın raporu: formdaki bilgilerden üç boyutlu sayfa, QR ve hazır WhatsApp mesajı.
// Sayfa tarayıcıda adaya özel kodla şifrelenir, Cloudflare'de şifreli durur. Kod yalnızca CRM kaydındaki linktedir.
import { ka, goreli, zaman, waNo } from "../ortak.js";
import { DURUM, KONU, PAKET, raporYap, rakipOku, sifrele, yeniKod } from "/rapor/veri.js";
import qrcode from "./qr-kod.js";
import { al, liste, yaz } from "./depo.js";
import { formAc } from "./form.js";
import { bugun } from "./ortam.js";

const SITE = "https://fourpointmedya.com";
const url = (x) => (/^https:\/\//.test(x ?? "") ? x : "");
/** Müşteri linkindeki kod: /q/<kod> ya da ...?k=<kod>. */
const kodu = (k) => /(?:\/q\/|[?&]k=)([a-z0-9]{16,40})(?![a-z0-9])/.exec(url(k.sayfa))?.[1] ?? "";
const fiyat = () => liste("fiyat")[0];
const ALAN = () => [
  { k: "r_yetkili", ad: "Yetkilinin adı, hitabıyla", ipucu: "Örnek: Ayşe Hanım" },
  { k: "tel", ad: "WhatsApp numarası", tip: "tel" },
  { k: "r_giris", ad: "Karşılama cümlesi", tip: "uzun", ipucu: "Boş bırakırsan hazır cümle yazılır." },
  { k: "r_puan", ad: "Google puanı", tip: "sayi", adim: 0.1, en: 1, enc: 5 },
  { k: "r_yorum", ad: "Google yorum sayısı", tip: "sayi", adim: 1 },
  { k: "r_yazili", ad: "Yazılı yorum sayısı", tip: "sayi", adim: 1 },
  { k: "r_cevap", ad: "Cevap verilen yorum", tip: "sayi", adim: 1 },
  { k: "r_takipci", ad: "Instagram takipçisi", tip: "sayi", adim: 1 },
  { k: "r_haftada", ad: "Haftalık yeni yorum hedefi", tip: "sayi", adim: 1, en: 1, ilk: 3 },
  { k: "r_rakip", ad: "Çevredeki işletmeler", tip: "uzun", ipucu: "Her satıra bir işletme: Ad; puan; yorum sayısı. Örnek: Lardenco; 4,9; 165" },
  ...KONU.flatMap(([x, ad]) => [{ k: `r_d_${x}`, ad, tip: "sec", sec: [["", "Raporda yok"], ...Object.entries(DURUM).map(([d, [a]]) => [d, a])] }, { k: `r_b_${x}`, ad: `${ad}: bugün` }]),
  { k: "r_oneri", ad: "Önerilen paket", tip: "sec", sec: PAKET.map(([ad], i) => [i, ad]), ilk: 1 },
  { k: "r_fiyat", ad: "Fiyat", tip: "sec", sec: [["evet", "Raporda göster"], ["hayir", "Gösterme"]], ipucu: fiyat() ? "" : "Fiyat ayarı bu CRM'de yok, rapor fiyatsız hazırlanır." },
  { k: "r_ozel", ad: "Bu müşteriye özel avantaj", ipucu: "Boş bırakabilirsin." },
];

const okutma = new Map(), soruldu = new Set(), mesaj = new Map(); // kod → okutma; aday → kayıt sonucu
let okutmaDurum = "", ortam = null;
const istek = (yol, govde) => fetch(yol, { method: "POST", headers: { Authorization: `Bearer ${ortam.anahtar}`, "Content-Type": "application/json" }, body: JSON.stringify(govde), cache: "no-store" }).then((r) => (r.ok ? r.json() : Promise.reject(r.status)));

/** Aday listesi her çizildiğinde çağrılır: görünen adayların QR sayılarını sorar. */
export async function okutmaSor(L, ort) {
  ortam = ort ?? ortam;
  const K = [...new Set(L.map(kodu))].filter((x) => x && !soruldu.has(x));
  if (!K.length || !ortam?.anahtar) return;
  for (const x of K) soruldu.add(x);
  try {
    const y = await istek("/api/panel/qr", { kodlar: K });
    okutmaDurum = y.canli ? "canli" : "hata";
    for (const [x, v] of Object.entries(y.okutma)) okutma.set(x, v);
  } catch { okutmaDurum = "hata"; }
  // Sayılar her bakışta tazelensin, ama her çizimde yeniden sorulmasın.
  setTimeout(() => { for (const x of K) soruldu.delete(x); }, 60_000);
  ortam.yenile();
}
export const okutmaYaz = (k) => {
  const x = kodu(k), o = okutma.get(x);
  if (!x) return "";
  if (o) return o.n ? `QR ${o.n} kez açıldı, son: ${zaman(o.son)}` : "QR henüz açılmadı";
  return okutmaDurum === "hata" ? "QR sayısı şu an okunamadı" : "";
};
async function gonder(k) {
  const kod = kodu(k) || yeniKod();
  mesaj.set(k.id, "Rapor hazırlanıyor"); ortam.yenile();
  try {
    const gun = new Intl.DateTimeFormat("tr-TR", { dateStyle: "long" }).format(Date.now());
    await istek("/api/panel/rapor", { kod, ad: k.ad, rapor: await sifrele(kod, raporYap(k, gun, fiyat())) });
    const { hata } = rakipOku(k.r_rakip);
    mesaj.set(k.id, hata.length ? `Rapor hazır. Okunamayan satır: ${hata[0]}` : "Rapor hazır");
    okutma.delete(kod); soruldu.delete(kod);
    yaz({ ...al(k.id), sayfa: `${SITE}/q/${kod}`, r_gun: bugun() });
  } catch { mesaj.set(k.id, "Rapor kaydedilemedi, bilgiler duruyor. Yeniden dene."); ortam.yenile(); }
}
function qrIndir(k) {
  const q = qrcode(0, "M"); q.addData(url(k.sayfa)); q.make();
  const n = q.getModuleCount(), b = 24, p = 4, c = document.createElement("canvas"), x = c.getContext("2d"); c.width = c.height = (n + p * 2) * b;
  x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.fillStyle = "#000";
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (q.isDark(i, j)) x.fillRect((j + p) * b, (i + p) * b, b, b);
  const a = document.createElement("a"); a.href = c.toDataURL("image/png"); a.download = `${k.ad} QR.png`; document.body.append(a); a.click(); a.remove();
}
/** Mesaj hazır açılır, gönderme tuşuna kullanıcı basar. Hangi WhatsApp hesabı açıksa oradan gider. */
const waMesaj = (k) => `https://wa.me/${waNo(k.tel)}?text=${encodeURIComponent(`Merhaba${k.r_yetkili ? ` ${k.r_yetkili}` : ""}, ben Four Point Medya’dan yazıyorum. ${k.ad} için marka itibar ve sağlık testinizi hazırladık. Buradan açabilirsiniz:\n${url(k.sayfa)}`)}`;

/** Aday kartının rapor bölümü. CRM'den açılan sayfa okutma sayılmaz (ic=1). */
export function raporKart(k) {
  const s = url(k.sayfa), p = url(k.pdf), ic = (x) => x.replace(/(\/q\/[a-z0-9]+)(?=#|$)/, "$1?ic=1"), kendi = !s || Object.keys(k).some((x) => x.startsWith("r_d_")), id = ka(k.id);
  const not = [mesaj.get(k.id), okutmaYaz(k), k.iletildi && `WhatsApp mesajı hazırlandı: ${goreli(k.iletildi)}`].filter(Boolean);
  return `${not.map((x) => `<p class="sol">${ka(x)}</p>`).join("")}<div class="alt">${s ? `<a href="${ka(ic(s))}" target="_blank" rel="noopener">Rapor sayfası</a>` : ""}${p ? `<a href="${ka(ic(p))}" target="_blank" rel="noopener">PDF</a>` : ""}${s && waNo(k.tel) ? `<a href="${ka(waMesaj(k))}" data-is="rapor-ilet" data-id="${id}" target="_blank" rel="noopener">Raporu WhatsApp’tan gönder</a>` : ""}${s ? `<button type="button" class="sade" data-is="rapor-qr" data-id="${id}">QR indir</button><button type="button" class="sade" data-is="kopya" data-metin="${ka(s)}">Linki kopyala</button>` : ""}${kendi ? `<button type="button" class="sade" data-is="rapor-form" data-id="${id}">${s ? "Raporu düzenle" : "Rapor hazırla"}</button>` : ""}</div>`;
}
export const raporEylem = {
  "rapor-form": (b) => { const k = al(b.dataset.id); formAc({ baslik: `${k.ad} raporu`, alanlar: ALAN(), kayit: k, silinmez: true, sonra: gonder }); },
  "rapor-qr": (b) => qrIndir(al(b.dataset.id)),
  "rapor-ilet": (b) => { const k = al(b.dataset.id); yaz({ ...k, iletildi: bugun() }); },
};
