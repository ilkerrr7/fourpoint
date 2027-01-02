-- kod: müşteri linkindeki kodun SHA-256 özeti. v ve c: müşteri koduyla şifreli cevap ya da rapor.
CREATE TABLE IF NOT EXISTS plan (kod TEXT PRIMARY KEY, ad TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS yanit (id INTEGER PRIMARY KEY AUTOINCREMENT, kod TEXT NOT NULL, zaman TEXT NOT NULL, v TEXT NOT NULL, c TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS yanit_kod ON yanit (kod, id);
-- Müşteri kodu ve 7 günlük link. plan: uzun kodun özeti, kimlik: müşteri kodundan türetilir, v/c: müşteri koduyla şifreli uzun kod, kv/kc: uzun kodla şifreli müşteri kodu.
CREATE TABLE IF NOT EXISTS baglanti (plan TEXT PRIMARY KEY, kimlik TEXT NOT NULL UNIQUE, v TEXT NOT NULL, c TEXT NOT NULL, kv TEXT NOT NULL, kc TEXT NOT NULL, bas TEXT NOT NULL, biter TEXT NOT NULL, acildi TEXT);
