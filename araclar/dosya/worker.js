// Müşterinin plan sayfasından gönderdiği dosyalar. Cloudflare Worker "fourpoint-dosya" + üç D1 veritabanı (bağlama: DB, DB2, DB3, tablo: sema.sql).
// Ücretsiz planda bir D1 en çok 500 MB tutar, bu yüzden dosyalar id'nin son harfine göre üçe bölünür; bir dosyanın bütün parçaları aynı yerdedir.
// PLAN bağlaması fourpoint-yanit veritabanıdır, yalnız kayıtlı müşteri kodu var mı diye okunur. Yalnızca site çağırır (/api/dosya).
// Parçalar tarayıcıda şifrelenir ve buraya base64 metin olarak gelir; burada çözülmez. Dosyalar 72 saat durur, saat başı çalışan zamanlayıcı eskileri siler.
const KOD = /^[a-z0-9]{16,40}$/, ID = /^[0-9a-f]{32}$/, EN_COK = 1_700_000, GUNLUK = 250_000_000, TOPLAM = 450_000_000, SON = 90, OMUR = 72 * 36e5;
const json = (x, status = 200) => Response.json(x, { status, headers: { "Cache-Control": "no-store" } });
const ozet = async (k) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(k)))].map((b) => b.toString(16).padStart(2, "0")).join("");
const depo = (env, id) => [env.DB, env.DB2, env.DB3][parseInt(id.at(-1), 16) % 3], sinir = () => new Date(Date.now() - OMUR).toISOString();
export default {
  async fetch(istek, env) {
    const u = new URL(istek.url), id = u.searchParams.get("id") ?? "", n = Number(u.searchParams.get("n"));
    if (u.pathname !== "/dosya" || !ID.test(id) || !Number.isInteger(n) || n < 0 || n > SON) return json({ hata: "veri" }, 400);
    const db = depo(env, id);
    if (istek.method === "GET") {
      const s = await db.prepare("SELECT v FROM dosya WHERE id = ? AND n = ? AND zaman > ?").bind(id, n, sinir()).first();
      return s ? new Response(s.v, { headers: { "Content-Type": "text/plain", "Cache-Control": "no-store" } }) : json({ hata: "yok" }, 404);
    }
    const kod = istek.headers.get("x-kod") ?? "";
    if (!KOD.test(kod)) return json({ hata: "veri" }, 400);
    const plan = await ozet(kod);
    // Dosyayı yalnız gönderen sayfa silebilir.
    if (istek.method === "DELETE") { await db.prepare("DELETE FROM dosya WHERE id = ? AND plan = ?").bind(id, plan).run(); return json({ tamam: true }); }
    if (istek.method !== "POST") return json({ hata: "yok" }, 404);
    const v = await istek.text();
    if (!v || v.length > EN_COK) return json({ hata: "veri" }, 400);
    if (!(await env.PLAN.prepare("SELECT 1 FROM plan WHERE kod = ?").bind(plan).first())) return json({ hata: "yok" }, 404);
    const dun = new Date(Date.now() - 864e5).toISOString(), [g, t] = await db.batch([db.prepare("SELECT COALESCE(SUM(boyut), 0) AS b FROM dosya WHERE plan = ? AND zaman > ?").bind(plan, dun), db.prepare("SELECT COALESCE(SUM(boyut), 0) AS b FROM dosya")]);
    if (g.results[0].b + v.length > GUNLUK || t.results[0].b + v.length > TOPLAM) return json({ hata: "dolu" }, 429);
    // Var olan parçanın üstüne yazılmaz.
    const r = await db.prepare("INSERT INTO dosya (id, n, plan, zaman, boyut, v) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING").bind(id, n, plan, new Date().toISOString(), v.length, v).run();
    return r.meta.changes ? json({ tamam: true }) : json({ hata: "var" }, 409);
  },
  async scheduled(_, env) { for (const db of [env.DB, env.DB2, env.DB3]) await db.prepare("DELETE FROM dosya WHERE zaman <= ?").bind(sinir()).run(); },
};
