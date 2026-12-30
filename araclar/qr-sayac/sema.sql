-- kod: QR kodunun SHA-256 özeti. yol boşsa sitedeki sayfa açılır; doluysa QR oraya gider, örnek /teklif/the-nail-bar.
CREATE TABLE IF NOT EXISTS qr (kod TEXT PRIMARY KEY, ad TEXT NOT NULL, yol TEXT);
CREATE TABLE IF NOT EXISTS okutma (kod TEXT NOT NULL, zaman TEXT NOT NULL, cihaz TEXT);
CREATE INDEX IF NOT EXISTS okutma_kod ON okutma (kod, zaman);
INSERT OR IGNORE INTO qr (kod, ad) VALUES ('fdc278663687408510c7bfef6b5e5e9324227462295fac90f6cb4b3efe5bcc52', 'The Nail Bar');
