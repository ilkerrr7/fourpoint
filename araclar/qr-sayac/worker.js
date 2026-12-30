// Four Point QR sayacı. Cloudflare Worker + D1 (bağlama adı: DB, tablolar: sema.sql).
// Hesapta: Worker fourpoint-qr, veritabanı fourpoint-qr.
// Site /q/<kod> adresinden çağırır. Kişisel veri tutulmaz: IP, konum ve tam cihaz bilgisi yazılmaz.
const KOD = /^[a-z0-9]{16,40}$/, CIHAZ = ["iphone", "android", "bilgisayar"];
const json = (x, status = 200) => Response.json(x, { status, headers: { "Cache-Control": "no-store" } });
const ozet = async (k) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(k)))].map((b) => b.toString(16).padStart(2, "0")).join("");

export default {
  async fetch(istek, env) {
    if (istek.method !== "POST") return json({ hata: "yok" }, 404);
    const yol = new URL(istek.url).pathname, g = await istek.json().catch(() => null);
    if (yol === "/okut") {
      if (!KOD.test(g?.kod ?? "")) return json({ hata: "kod" }, 400);
      const h = await ozet(g.kod), q = await env.DB.prepare("SELECT yol FROM qr WHERE kod = ?").bind(h).first();
      // Yalnızca kayıtlı kod sayılır, dışarıdan uydurma okutma yazılamaz.
      if (!q) return json({ hata: "yok" }, 404);
      await env.DB.prepare("INSERT INTO okutma (kod, zaman, cihaz) VALUES (?, ?, ?)").bind(h, new Date().toISOString(), CIHAZ.includes(g.cihaz) ? g.cihaz : null).run();
      return json({ yol: q.yol });
    }
    if (yol === "/sayi") {
      const K = (Array.isArray(g?.kodlar) ? g.kodlar : []).filter((k) => typeof k === "string" && KOD.test(k)).slice(0, 100);
      if (!K.length) return json({});
      const H = await Promise.all(K.map(ozet));
      const { results } = await env.DB.prepare("SELECT q.kod, COUNT(o.zaman) AS n, MAX(o.zaman) AS son FROM qr q LEFT JOIN okutma o ON o.kod = q.kod WHERE q.kod IN (" + H.map(() => "?").join(",") + ") GROUP BY q.kod").bind(...H).all();
      return json(Object.fromEntries(results.map((r) => [K[H.indexOf(r.kod)], { n: r.n, son: r.son }])));
    }
    return json({ hata: "yok" }, 404);
  },
};
