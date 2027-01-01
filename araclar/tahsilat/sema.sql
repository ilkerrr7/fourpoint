-- Müşteri ödemeleri ve hatırlatmalar. CRM yazar ve okur, hatırlatmayı her gün Worker gönderir.
-- sozlesme: imzalanmadi | imzalandi | bitti. gun: müşterinin seçtiği ödeme günü (1-31). tel: hatırlatmanın gideceği numara (905...).
CREATE TABLE IF NOT EXISTS musteri (firma TEXT PRIMARY KEY, tel TEXT, gun INTEGER, sozlesme TEXT NOT NULL DEFAULT 'imzalanmadi', aciklama TEXT, zaman TEXT NOT NULL);
-- vade: YYYY-AA-GG, belli değilse boş. odendi ve iptal: zaman. hatirlat: 1 ise otomatik hatırlatma açık.
CREATE TABLE IF NOT EXISTS odeme (id TEXT PRIMARY KEY, firma TEXT NOT NULL, ad TEXT, tutar REAL NOT NULL, alinan REAL NOT NULL DEFAULT 0, vade TEXT, hatirlat INTEGER NOT NULL DEFAULT 1, odendi TEXT, iptal TEXT, sozlesme TEXT, zaman TEXT NOT NULL);
-- Aynı ödemeye aynı gün için ikinci mesaj çıkmaz. durum: gidiyor | gitti | hata | elle.
CREATE TABLE IF NOT EXISTS gonderim (odeme TEXT NOT NULL, gun INTEGER NOT NULL, vade TEXT NOT NULL, durum TEXT NOT NULL, zaman TEXT NOT NULL, ayrinti TEXT, PRIMARY KEY (odeme, vade, gun));
