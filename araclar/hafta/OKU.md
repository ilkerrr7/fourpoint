# Haftalık plan sayfası (/hafta?k=kod)

- Sayfa geneldir, müşteri bilgisi içermez: `public/hafta`. Müşterinin planı `public/hafta/v/<kodun SHA-256 özeti>.json` dosyasındadır ve kodla şifrelidir.
- Bu depo herkese açık. Planın açık hali ve kod buraya konmaz; içerik dosyası (`plan.mjs`) proje dosyalarında, müşterinin klasöründe durur.
- Yeni müşteri: `plan.mjs` kopyalanıp doldurulur, `node plan.mjs <bu depo> <kod dosyası>` çalıştırılır, çıkan özet `fourpoint-yanit` D1 veritabanındaki `plan` tablosuna adıyla eklenir, link panelin müşteri bağlantılarına konur.
- Cevaplar `/api/yanit` üzerinden saklanır (`araclar/yanit`), panelde `public/panel/crm/yanit.js` gösterir.

## Sürekli plan (surum 2)

- Plan dosyasında `surum: 2` varsa `sayfa.js` çizimi `takip.js`'e bırakır (stil `takip.css`, 3B motor `web/`). Haftalar takvimden hesaplanır, hep dört hafta görünür.
- Cevap `tur: "butce", donem: "hafta", hafta: <pazartesi>, kalem: { reklam: TL }` olarak gelir; CRM bunu haftalık sınır yapar.
- Üretici `musteri-takip/uret.mjs` proje dosyalarındadır, kodu ve açık planı buraya yazmaz.

Ödeme günü ve tahsilat (2 Ocak 2027): müşteri ödeme gününü sözleşmenin altındaki bölümde seçer (public/hafta/odeme-gunu.js, cevap `{ tur: "odemegunu", gun }`). CRM > Tahsilat imzayı ve günü ödemeye çevirir (public/panel/crm/tahsilat.js). Kayıtlar Worker + D1 fourpoint-tahsilat'ta (araclar/tahsilat), çünkü hatırlatma panel kapalıyken gider. Günler ve mesaj metni tek yerde: public/panel/crm/hatirlat.js. Worker'da GONDER "1" ve WA_ANAHTAR gizlisi yoksa mesaj çıkmaz.

Müşteri kodu ve 7 günlük link (2 Ocak 2027): müşteriye giden link `/hafta?k=<sözleşme no>-<8 rastgele karakter>`. Kod CRM > Müşteri cevapları > "Müşterinin linki" bölümünde ilk kopyalamada üretilir, 7 gün sonra müşteride kapanır, aynı yerden uzatılır. CRM sayfayı panel kartındaki uzun kodla açar, süresi yoktur; uzun kod müşteriye gönderilmez. Kod verilince uzun link yalnız panele girilmiş tarayıcıda açılır; bu sayfadaki bir denetimdir, uzun kodu bilen kişi şifreli dosyayı yine çözebilir. Ortak kod `public/hafta/baglanti.js`, CRM `public/panel/crm/baglanti.js`, tablo `baglanti` (araclar/yanit).
