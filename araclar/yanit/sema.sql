-- kod: müşteri linkindeki kodun SHA-256 özeti. v ve c: müşteri koduyla şifreli cevap ya da rapor.
CREATE TABLE IF NOT EXISTS plan (kod TEXT PRIMARY KEY, ad TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS yanit (id INTEGER PRIMARY KEY AUTOINCREMENT, kod TEXT NOT NULL, zaman TEXT NOT NULL, v TEXT NOT NULL, c TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS yanit_kod ON yanit (kod, id);
