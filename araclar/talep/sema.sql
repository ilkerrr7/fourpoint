-- Siteden ve WhatsApp'tan gelen talepler, CRM alana kadar burada bekler. e, v, c: panel anahtarına şifreli metin.
-- kim: yazanın numarasının gizli anahtarla özeti. Aynı kişinin 30 gün içindeki sonraki mesajları ikinci aday olmasın diye.
CREATE TABLE IF NOT EXISTS talep (id INTEGER PRIMARY KEY AUTOINCREMENT, zaman TEXT NOT NULL, kim TEXT, e TEXT NOT NULL, v TEXT NOT NULL, c TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS talep_zaman ON talep (zaman);
CREATE INDEX IF NOT EXISTS talep_kim ON talep (kim, zaman);
