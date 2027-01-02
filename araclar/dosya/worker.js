// Müşterinin plan sayfasından gönderdiği dosyalar. Cloudflare Worker "fourpoint-dosya" + D1 "fourpoint-dosya" (bağlama: DB, tablo: sema.sql).
// PLAN bağlaması fourpoint-yanit veritabanıdır, yalnız kayıtlı müşteri kodu var mı diye okunur. Yalnızca site çağırır (/api/dosya).
// Parçalar tarayıcıda şifrelenir ve buraya base64 metin olarak gelir; burada çözülmez.
const KOD = /^[a-z0-9]{16,40}$/, ID = /^[0-9a-f]{32}$/, EN_COK = 1_700_000, GUNLUK = 200_000_000, TOPLAM = 450_000_000, SON = 60;
const json = (x, status = 200) => Response.json(x, { status, headers: { "Cache-Control": "no-store" } });
const ozet = async (k) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(k)))].map((b) => b.toString(16).padStart(2, "0")).join("");
export default {
  async fetch(istek, env) {
    const u = new URL(istek.url), id = u.searchParams.get("id") ?? "", n = Number(u.searchParams.get("n"));
    if (u.pathname !== "/dosya" || !ID.test(id) || !Number.isInteger(n) || n < 0 || n > SON) return json({ hata: "veri" }, 400);
    if (istek.method === "GET") {
      const s = await env.DB.prepare("SELECT v FROM dosya WHERE id = ? AND n = ?").bind(id, n).first();
      return s ? new Response(s.v, { headers: { "Content-Type": "text/plain", "Cache-Control": "no-store" } }) : json({ hata: "yok" }, 404);
    }
    if (istek.method !== "POST") return json({ hata: "yok" }, 404);
    const kod = istek.headers.get("x-kod") ?? "", v = await istek.text();
    if (!KOD.test(kod) || !v || v.length > EN_COK) return json({ hata: "veri" }, 400);
    const plan = await ozet(kod);
    if (!(await env.PLAN.prepare("SELECT 1 FROM plan WHERE kod = ?").bind(plan).first())) return json({ hata: "yok" }, 404);
    const dun = new Date(Date.now() - 864e5).toISOString(), [g, t] = await env.DB.batch([env.DB.prepare("SELECT COALESCE(SUM(boyut), 0) AS b FROM dosya WHERE plan = ? AND zaman > ?").bind(plan, dun), env.DB.prepare("SELECT COALESCE(SUM(boyut), 0) AS b FROM dosya")]);
    if (g.results[0].b + v.length > GUNLUK || t.results[0].b + v.length > TOPLAM) return json({ hata: "dolu" }, 429);
    // Var olan parçanın üstüne yazılmaz.
    const r = await env.DB.prepare("INSERT INTO dosya (id, n, plan, zaman, boyut, v) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING").bind(id, n, plan, new Date().toISOString(), v.length, v).run();
    return r.meta.changes ? json({ tamam: true }) : json({ hata: "var" }, 409);
  },
};
