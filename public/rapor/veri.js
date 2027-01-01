// Rapor verisinin ortak parçaları. Hem müşterinin sayfası hem CRM'deki rapor formu kullanır.
//
// Rapor (v): { ad, giris, foto?: [data adresi], sayi: [[değer, açıklama]], salon: [[ad, puan, yorum]],
//   cevre: { baslik, giris, bulgu: [[başlık, metin]] }, saglik: [{ d, ad, bugun, hedef, isimiz, siz, paket }],
//   plan: [[zaman, iş]], yol: { bugun, haftada, orta }, istek: [[başlık, metin]], ozel?: { baslik, metin, not, stand }, kaynak, pdf?,
//   fiyat?: { paket: [3 aylık fiyat], oneri: paket sırası, sure: [[ay, indirim %]], tek: tek çekim ek %, cayma: %, tekil: [[hizmet, fiyat, dönem]] } }
// Fiyat bu depoda durmaz (depo herkese açık): CRM'deki "fiyat" kaydından gelir, şifreli raporun içinde gider.
export const R = { mavi: "#1F63E6", gok: "#1FA8E8", lacivert: "#0B1424", krem: "#F7F4EE", buz: "#DDF1FC" };
export const DURUM = { i: ["İyi gidiyor", R.gok], t: ["Takipte", R.mavi], f: ["Büyüme fırsatı", R.lacivert] };
export const PAKET = [
  ["Reklam", ["Instagram ve Facebook reklam yönetimi", "Mesajı randevuya yönlendirme düzeni", "Haftalık özet, aylık rapor"]],
  ["Reklam + Çekim", ["Reklam paketindeki her şey", "İşletmenizde çekim", "Instagram hesabınızın yönetimi"]],
  ["Hepsi bizde", ["Reklam + Çekim paketindeki her şey", "Google Haritalar ve yorum yönetimi", "Randevuya yönlendiren web siteniz"]],
];
export const WA = "905433082859";

/** Standart sağlık konuları: CRM formunda durum ve bugünkü hal yazılır, gerisi hazır gelir. */
export const KONU = [
  ["puan", "Google puanı", "Puanı korumak ve yükseltmek", "Yorumları izler, yeni şikâyet görürsek haber veririz", "Bugünkü özeni sürdürmek", "Hepsi bizde"],
  ["cevap", "Yorumlara cevap", "Her yoruma cevap", "Cevap önerisi hazırlarız", "Metni onaylamak", "Hepsi bizde"],
  ["yorum", "Google yorum sayısı", "Düzenli yeni yorum", "Yorum isteme düzenini kurarız", "Memnun müşteriden yorum istemek", "Hepsi bizde"],
  ["arama", "Google Haritalar araması", "Aramalarda yükselmek", "Haritadaki hizmet ve fotoğrafları tamamlarız", "Hizmet ve fiyat listesini vermek", "Hepsi bizde"],
  ["ig", "Instagram paylaşımı", "Düzenli paylaşım", "Çekeriz, hazırlarız, onayınızla paylaşırız", "Çekim günü ve onay", "Reklam + Çekim"],
  ["profil", "Profil adı ve açıklaması", "Adınızla arayan sizi bulsun", "Profil adını ve açıklamayı düzenleriz", "Metni onaylamak", "Reklam + Çekim"],
  ["randevu", "Online randevu", "Kapalı saatlerde de talep almak", "Mesajı randevuya yönlendiren düzeni kurarız", "Boş saatleri paylaşmak", "Reklam"],
  ["site", "Web sitesi", "Arayanı randevuya götüren sayfa", "Sayfanızı kurar, güncel tutarız", "Hizmet bilgilerini vermek", "Hepsi bizde"],
  ["reklam", "Çevreye reklam", "Yakın mahallelere ulaşmak", "Çevrenize reklam kurarız", "Reklam bütçesini onaylamak", "Reklam"],
];
const PLAN = [["1. hafta", "İşletmenizde çekim yaparız. Profil adınızı ve açıklamanızı düzenleriz."], ["2. hafta", "Çevrenize reklamı açarız. Gelen mesajı randevuya yönlendiririz."], ["Her hafta", "Paylaşım yaparız, yorum isteriz. Pazartesi kısa özet yazarız."], ["Ay sonu", "Sade bir rapor veririz. Sonraki ayın planını birlikte yaparız."]];
const ISTEK = [["Çekim için bir gün", "Günü ve saati siz seçersiniz."], ["Paylaşımlara onay", "WhatsApp’tan tek mesaj yeter."], ["Boş saatleriniz", "Gelen kişiyi o saatlere yönlendiririz."]];
const orta = (L) => { const S = [...L].sort((a, b) => a - b), n = S.length; return n ? Math.round((S[(n - 1) >> 1] + S[n >> 1]) / 2) : 0; };
const nokta = (n) => Number(n).toLocaleString("tr-TR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** Formdaki rakip satırları: "Ad; puan; yorum". Okunamayan satır atlanmaz, hata olarak döner. */
export function rakipOku(metin) {
  const L = [], hata = [];
  for (const s of (metin ?? "").split("\n").map((x) => x.trim()).filter(Boolean)) {
    const m = /^(.+?)\s*[;|\t]\s*([1-5](?:[.,]\d)?)\s*[;|\t]\s*(\d+)$/.exec(s);
    if (m) L.push([m[1], nokta(m[2].replace(",", ".")), Number(m[3])]); else hata.push(s);
  }
  return { L, hata };
}
/** CRM adayından rapor. Yazılmayan bilgi raporda uydurulmaz, o bölüm hiç açılmaz. */
export function raporYap(k, gun, fiyat) {
  const { L } = rakipOku(k.r_rakip), puan = k.r_puan ? nokta(k.r_puan) : "", yorum = k.r_yorum, v = { ad: k.ad, sayi: [], saglik: [], plan: PLAN, istek: ISTEK };
  v.giris = k.r_giris || `${k.r_yetkili ? `${k.r_yetkili}, ` : ""}işletmenizin bugünkü durumunu ve birlikte yapabileceklerimizi hazırladık.`;
  v.giris = v.giris[0].toLocaleUpperCase("tr") + v.giris.slice(1);
  if (puan) v.sayi.push([puan, yorum ? `Google puanı, ${yorum} yorum` : "Google puanı"]);
  if (k.r_yazili && k.r_cevap != null) v.sayi.push([`%${Math.round((k.r_cevap / k.r_yazili) * 100)}`, "yazılı yorumlara cevap oranınız"]);
  if (yorum != null && !puan) v.sayi.push([String(yorum), "Google yorumu"]);
  if (k.r_takipci != null) v.sayi.push([k.r_takipci.toLocaleString("tr-TR"), "Instagram takipçisi"]);
  if (L.length && puan && yorum != null) {
    v.salon = [...L, [k.ad, puan, yorum]].sort((a, b) => b[2] - a[2]);
    const o = orta(v.salon.map((s) => s[2])), ust = L.filter((s) => s[1] > puan).length, sira = v.salon.findIndex((s) => s[0] === k.ad) + 1;
    v.cevre = { baslik: ust ? `Çevrenizdeki ${L.length} işletme ve siz` : `Google puanınız çevrenizin en yükseği`, giris: `${v.salon.length} işletmeyi Google puanı ve yorum sayısıyla karşılaştırdık.`, bulgu: [["Puan", ust ? `${ust} işletmenin puanı sizden yüksek.` : "Karşılaştırılanlar içinde sizden yüksek puan yok."], ["Yorum", `Yorum sayısında ${sira}. sıradasınız. Çevrenin orta değeri ${o}.`]] };
  }
  for (const [x, ad, hedef, isimiz, siz, paket] of KONU) if (k[`r_d_${x}`]) v.saglik.push({ d: k[`r_d_${x}`], ad, bugun: k[`r_b_${x}`] || "Görüşmede birlikte bakacağız.", hedef, isimiz, siz, paket });
  if (yorum != null) v.yol = { bugun: yorum, haftada: k.r_haftada || 3, orta: v.salon ? orta(v.salon.map((s) => s[2])) : null };
  if (fiyat && k.r_fiyat !== "hayir") v.fiyat = { ...fiyat, oneri: Number(k.r_oneri ?? 1) };
  if (k.r_ozel) v.ozel = { baslik: k.r_ozel, metin: "Bu avantaj size özeldir, görüşmede ayrıntısını anlatırız." };
  v.kaynak = `Kaynak: Google Haritalar ve Instagram profili, ${gun}. Hedefler çalışma yönünü gösterir, sonuç garantisi değildir.`;
  return v;
}

// Sayfa müşteriye özel kodla şifrelenir. Sunucular yalnızca şifreli halini saklar.
const utf = new TextEncoder(), b64 = (b) => { let s = ""; const d = new Uint8Array(b); for (let i = 0; i < d.length; i += 32768) s += String.fromCharCode(...d.subarray(i, i + 32768)); return btoa(s); };
const coz64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const anahtar = async (kod) => crypto.subtle.importKey("raw", await crypto.subtle.digest("SHA-256", utf.encode(`fp-rapor|${kod}`)), "AES-GCM", false, ["encrypt", "decrypt"]);
export const ozet = async (kod) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", utf.encode(kod)))].map((b) => b.toString(16).padStart(2, "0")).join("");
export const yeniKod = () => { const A = "abcdefghijkmnpqrstuvwxyz23456789"; return [...crypto.getRandomValues(new Uint8Array(18))].map((x) => A[x & 31]).join(""); };
export async function sifrele(kod, v) { const iv = crypto.getRandomValues(new Uint8Array(12)); return { v: b64(iv), c: b64(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await anahtar(kod), utf.encode(JSON.stringify(v)))) }; }
/** Şifreli dosya (görsel, video): ilk 12 bayt iv, gerisi içerik. */
export async function sifreleHam(kod, d) { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await anahtar(kod), d)), o = new Uint8Array(12 + c.length); o.set(iv); o.set(c, 12); return o; }
export const cozHam = async (kod, d) => crypto.subtle.decrypt({ name: "AES-GCM", iv: d.slice(0, 12) }, await anahtar(kod), d.slice(12));
export const coz = async (kod, s) => crypto.subtle.decrypt({ name: "AES-GCM", iv: coz64(s.v) }, await anahtar(kod), coz64(s.c));
