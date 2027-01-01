// Ödeme hatırlatma kuralı ve metni. CRM (tahsilat.js) ile Cloudflare Worker (araclar/tahsilat) aynı dosyayı kullanır.
// Worker'a modül olarak yüklenir: burada değişen kural ya da metin için Worker da yeniden yüklenir, metin ayrıca Meta'daki şablonda da değişir.
/** Ödeme günü (vade) geçtikten sonra hatırlatma gönderilen günler. Vade günü 0 sayılır. */
export const GUNLER = [3, 5, 7, 8, 9, 10];
export const bugunTr = (t = Date.now()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(t);
/** Vadenin üstünden geçen gün. Vade gelmediyse eksi. */
export const gecen = (vade, bugun) => Math.round((Date.parse(bugun) - Date.parse(vade)) / 864e5);
export const kalan = (o) => Math.max(0, Math.round((o.tutar - (o.alinan ?? 0)) * 100) / 100);
/** Hatırlatma beklenen açık ödeme mi? */
export const acikMi = (o) => !o.iptal && !o.odendi && kalan(o) > 0;
/** Bugün hatırlatma günüyse o gün, değilse null. */
export const sira = (o, bugun) => { if (!acikMi(o) || !o.hatirlat || !o.vade) return null; const n = gecen(o.vade, bugun); return GUNLER.includes(n) ? n : null; };
export const gunYaz = (t) => new Intl.DateTimeFormat("tr-TR", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" }).format(new Date(`${t}T12:00Z`));
export const paraYaz = (n) => `${n.toLocaleString("tr-TR", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })} TL`;
/** WhatsApp şablonları. {{1}} işletme, {{2}} ödeme günü, {{3}} tutar. Meta'daki metin bununla birebir aynı olmalı. */
export const SABLON = {
  odeme_hatirlatma: "Merhaba, Four Point Medya'dan yazıyoruz. {{1}} için ödeme gününüz {{2}} idi, {{3}} tutarındaki ödemeniz henüz bize ulaşmadı. Ödemeyi yaptıysanız bu mesajı dikkate almayın ya da dekontu bize iletin. Sorunuz varsa bize yazabilirsiniz.",
  odeme_son_hatirlatma: "Merhaba, Four Point Medya'dan yazıyoruz. {{1}} için {{2}} tarihli {{3}} tutarındaki ödemenizin üzerinden 10 gün geçti. Ödemeyi bugün tamamlamanızı rica ederiz. Ödemeyi yaptıysanız dekontu bize iletmeniz yeterli. Farklı bir ödeme günü konuşmak isterseniz bize yazın.",
};
export const sablonu = (gun) => (gun >= 10 ? "odeme_son_hatirlatma" : "odeme_hatirlatma");
export const degerler = (o) => [o.firma, gunYaz(o.vade), paraYaz(kalan(o))];
export const metin = (o, gun) => degerler(o).reduce((m, d, i) => m.replace(`{{${i + 1}}}`, () => d), SABLON[sablonu(gun)]);
