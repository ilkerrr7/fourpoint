// Haftalık plan sayfasındaki müşteri cevapları. Cloudflare Worker + D1 (bağlama adı: DB, tablolar: sema.sql).
// Hesapta: Worker fourpoint-yanit, veritabanı fourpoint-yanit. Yalnızca site çağırır (/api/yanit).
// Cevaplar tarayıcıda müşteri koduyla şifrelenir; burada kodun özeti ve şifreli metin durur, IP yazılmaz.
const KOD = /^[a-z0-9]{16,40}$/, B64 = /^[A-Za-z0-9+/]+=*$/, GUNLUK = 60;
const json = (x, status = 200) => Response.json(x, { status, headers: { "Cache-Control": "no-store" } });
const ozet = async (k) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(k)))].map((b) => b.toString(16).padStart(2, "0")).join("");

export default {
  async fetch(istek, env) {
    if (istek.method !== "POST") return json({ hata: "yok" }, 404);
    const yol = new URL(istek.url).pathname, g = await istek.json().catch(() => null);
    if (yol === "/yaz") {
      const { kod, v, c } = g ?? {};
      if (!KOD.test(kod ?? "") || typeof v !== "string" || typeof c !== "string" || v.length !== 16 || c.length > 12000 || !B64.test(v) || !B64.test(c)) return json({ hata: "veri" }, 400);
      const h = await ozet(kod);
      // Yalnızca kayıtlı plana cevap yazılır.
      if (!(await env.DB.prepare("SELECT 1 FROM plan WHERE kod = ?").bind(h).first())) return json({ hata: "yok" }, 404);
      const dun = new Date(Date.now() - 864e5).toISOString();
      const { n } = await env.DB.prepare("SELECT COUNT(*) AS n FROM yanit WHERE kod = ? AND zaman > ?").bind(h, dun).first();
      if (n >= GUNLUK) return json({ hata: "cok" }, 429);
      const zaman = new Date().toISOString(), r = await env.DB.prepare("INSERT INTO yanit (kod, zaman, v, c) VALUES (?, ?, ?, ?)").bind(h, zaman, v, c).run();
      return json({ id: r.meta.last_row_id, zaman });
    }
    if (yol === "/oku") {
      const K = [...new Set(Array.isArray(g?.kodlar) ? g.kodlar : [])].filter((k) => typeof k === "string" && KOD.test(k)).slice(0, 40);
      const S = await Promise.all(K.map(async (k) => [k, (await env.DB.prepare("SELECT id, zaman, v, c FROM yanit WHERE kod = ? ORDER BY id DESC LIMIT 100").bind(await ozet(k)).all()).results.reverse()]));
      return json(Object.fromEntries(S));
    }
    return json({ hata: "yok" }, 404);
  },
};
