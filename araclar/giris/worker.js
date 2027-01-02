// CRM giriş şifresi. Cloudflare Worker + D1 (tablolar: sema.sql). Hesapta: Worker fourpoint-giris, veritabanı fourpoint-giris. Bağlantılar: DB, SITE.
// Şifre buraya hiç gelmez. Tarayıcı (public/panel/sifre.js) şifreden iki parça türetir: g girişi kanıtlar, öteki panel anahtarını şifreler ve tarayıcıdan çıkmaz.
// Burada yalnız g'nin özeti ve şifreli anahtar durur. Yanlış deneme sınırı: aynı yerden 15 dakikada 10, toplam saatte 300.
const json = (x, status = 200) => Response.json(x, { status, headers: { "Cache-Control": "no-store" } });
const ozet = async (k) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(k)))].map((b) => b.toString(16).padStart(2, "0")).join("");
const HEX = /^[0-9a-f]{64}$/, b64 = (x, n) => typeof x === "string" && x.length <= n && /^[A-Za-z0-9+/]+=*$/.test(x);

export default {
  async fetch(istek, env) {
    if (istek.method !== "POST" || new URL(istek.url).pathname !== "/") return json({ hata: "yok" }, 404);
    const g = await istek.json().catch(() => null), simdi = Date.now();
    const R = await env.DB.prepare("SELECT * FROM sifre WHERE id = 1").first();
    if (g?.is === "tuz") return json({ s: R?.s ?? null });
    if (g?.is === "ac") {
      if (!R) return json({ hata: "yok" }, 404);
      if (!HEX.test(g.g ?? "")) return json({ hata: "veri" }, 400);
      // Deneme önce yazılır, sonra sayılır: aynı anda gelen istekler sınırı aşamaz. Doğru şifre kendi satırını siler.
      const id = crypto.randomUUID(), kim = (await ozet(istek.headers.get("x-kim") ?? "")).slice(0, 24);
      const [, , s] = await env.DB.batch([
        env.DB.prepare("DELETE FROM deneme WHERE zaman < ?").bind(simdi - 36e5),
        env.DB.prepare("INSERT INTO deneme (id, kim, zaman) VALUES (?, ?, ?)").bind(id, kim, simdi),
        env.DB.prepare("SELECT COUNT(*) AS hep, COALESCE(SUM(kim = ? AND zaman > ?), 0) AS ben FROM deneme").bind(kim, simdi - 9e5),
      ]);
      if (s.results[0].hep > 300 || s.results[0].ben > 10) return json({ hata: "cok" }, 429);
      if ((await ozet(g.g)) !== R.ozet) return json({ hata: "sifre" }, 401);
      await env.DB.prepare("DELETE FROM deneme WHERE id = ?").bind(id).run();
      return json({ v: R.v, c: R.c });
    }
    if (g?.is === "kur") {
      const a = istek.headers.get("authorization") ?? "";
      if (!/^Bearer [\w-]{20,64}$/.test(a)) return json({ hata: "sifre" }, 401);
      // Panel anahtarını site denetler (araclar/tahsilat ile aynı düzen).
      const y = await fetch(`${env.SITE}/api/panel/qr`, { method: "POST", headers: { Authorization: a, "Content-Type": "application/json" }, body: '{"kodlar":[]}' });
      if (!y.ok) return json({ hata: "sifre" }, 401);
      if (!HEX.test(g.g ?? "") || !b64(g.s, 32) || !b64(g.v, 24) || !b64(g.c, 200)) return json({ hata: "veri" }, 400);
      await env.DB.prepare("INSERT OR REPLACE INTO sifre (id, s, ozet, v, c, zaman) VALUES (1, ?, ?, ?, ?, ?)").bind(g.s, await ozet(g.g), g.v, g.c, new Date(simdi).toISOString()).run();
      return json({ tamam: true });
    }
    return json({ hata: "veri" }, 400);
  },
};
