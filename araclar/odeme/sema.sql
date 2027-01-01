-- fourpoint-yanit veritabanına eklenir. kod: müşteri linkindeki kodun özeti. tutar, odenen: kuruş.
-- v, c: ödeme onaylanınca yanit tablosuna yazılacak, müşteri koduyla şifreli "ödeme alındı" kaydı.
-- tahsilat: fourpoint-tahsilat veritabanındaki ödemenin kimliği (CRM tahsilat.js ile aynı biçim), ay: sözleşme süresi.
CREATE TABLE IF NOT EXISTS odeme (oid TEXT PRIMARY KEY, kod TEXT NOT NULL, no TEXT NOT NULL, tutar INTEGER NOT NULL, odenen INTEGER, deneme INTEGER NOT NULL, durum TEXT NOT NULL, sebep TEXT, zaman TEXT NOT NULL, bitti TEXT, v TEXT NOT NULL, c TEXT NOT NULL, tahsilat TEXT, ay INTEGER);
CREATE INDEX IF NOT EXISTS odeme_kod ON odeme (kod, no);
