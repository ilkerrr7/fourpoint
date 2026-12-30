// Four Point QR sayacı ve rapor deposu. Cloudflare Worker + D1 (bağlama adı: DB, tablolar: sema.sql).
// Hesapta: Worker fourpoint-qr, veritabanı fourpoint-qr.
// Yalnızca site çağırır. Okutmada IP, konum ve tam cihaz bilgisi yazılmaz; raporlar müşteri koduyla şifreli gelir, kod saklanmaz.
const KOD = /^[a-z0-9]{16,40}$/, CIHAZ = ["iphone", "android", "bilgisayar"];
const json = (x, status = 200) => Response.json(x, { status, headers: { "Cache-Control": "no-store" } });
const ozet = async (k) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(k)))].map((b) => b.toString(16).padStart(2, "0")).join("");
/** Panel şifresi burada saklanmaz: site aynı şifreyle cevap veriyorsa doğrudur. */
const yetkili = async (istek, env) => {
  const a = istek.headers.get("authorization") ?? "";
  if (!/^Bearer [\w-]{20,64}$/.test(a)) return false;
  return (await fetch(env.SITE + "/api/panel/qr", { method: "POST", headers: { Authorization: a, "Content-Type": "application/json" }, body: '{"kodlar":[]}' })).ok;
};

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
      const { results } = await env.DB.prepare("SELECT q.kod, q.c IS NOT NULL AS rapor, COUNT(o.zaman) AS n, MAX(o.zaman) AS son FROM qr q LEFT JOIN okutma o ON o.kod = q.kod WHERE q.kod IN (" + H.map(() => "?").join(",") + ") GROUP BY q.kod").bind(...H).all();
      return json(Object.fromEntries(results.map((r) => [K[H.indexOf(r.kod)], { n: r.n, son: r.son, rapor: Boolean(r.rapor) }])));
    }
    if (yol === "/rapor") {
      if (!KOD.test(g?.kod ?? "")) return json({ hata: "kod" }, 400);
      const r = await env.DB.prepare("SELECT v, c FROM qr WHERE kod = ? AND c IS NOT NULL").bind(await ozet(g.kod)).first();
      return r ? json(r) : json({ hata: "yok" }, 404);
    }
    if (yol === "/kaydet") {
      if (!(await yetkili(istek, env))) return json({ hata: "sifre" }, 401);
      const r = g?.rapor;
      if (!KOD.test(g?.kod ?? "") || typeof g.ad !== "string" || (r && (typeof r.v !== "string" || typeof r.c !== "string" || r.c.length > 1800000))) return json({ hata: "veri" }, 400);
      const h = await ozet(g.kod);
      // Kaldırılan raporun okutmaları da silinir.
      if (!r) await env.DB.batch([env.DB.prepare("DELETE FROM okutma WHERE kod = ?").bind(h), env.DB.prepare("DELETE FROM qr WHERE kod = ?").bind(h)]);
      else await env.DB.prepare("INSERT INTO qr (kod, ad, v, c) VALUES (?, ?, ?, ?) ON CONFLICT (kod) DO UPDATE SET ad = excluded.ad, v = excluded.v, c = excluded.c").bind(h, g.ad.slice(0, 80), r.v, r.c).run();
      return json({ tamam: true });
    }
    return json({ hata: "yok" }, 404);
  },
};
