-- Müşterinin plan sayfasından eklediği görsel ve videolar. v: tarayıcıda, dosyaya özel anahtarla şifrelenmiş parça (base64). Anahtar yalnız bağlantının # kısmındadır, buraya gelmez.
-- n = 0 parçası dosyanın adı, türü ve parça sayısıdır. plan: müşteri kodunun SHA-256 özeti.
CREATE TABLE IF NOT EXISTS dosya (id TEXT NOT NULL, n INTEGER NOT NULL, plan TEXT NOT NULL, zaman TEXT NOT NULL, boyut INTEGER NOT NULL, v TEXT NOT NULL, PRIMARY KEY (id, n));
CREATE INDEX IF NOT EXISTS dosya_plan ON dosya (plan, zaman, boyut);
CREATE INDEX IF NOT EXISTS dosya_zaman ON dosya (zaman);
