// Haftalık plan sayfasındaki müşteri cevapları. Cloudflare Worker + D1 (bağlama adı: DB, tablolar: sema.sql).
// Hesapta: Worker fourpoint-yanit, veritabanı fourpoint-yanit. Yalnızca site çağırır (/api/yanit).
// Bağlantılar: DB ve SITE (panel şifresini denetleyen site adresi).
// Cevaplar tarayıcıda müşteri koduyla şifrelenir; burada kodun özeti ve şifreli metin durur, IP yazılmaz.
const KOD = /^[a-z0-9]{16,40}$/, B64 = /^[A-Za-z0-9+/]+=*$/, GUNLUK = 60;
const HEX = /^[0-9a-f]{64}$/, SURE = 7 * 864e5;
const json = (x, status = 200) => Response.json(x, { status, headers: { "Cache-Control": "no-store" } });
const ozet = async (k) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(k)))].map((b) => b.toString(16).padStart(2, "0")).join("");

const metin = (x, n) => typeof x === "string" && x.length > 0 && x.length <= n && B64.test(x);

/** Müşteri linkleri (tablo: baglanti). /baglanti herkese açıktır ve yalnız şifreli veri verir; /baglanti/crm panel şifresi ister. */
async function baglanti(g, env) {
  const simdi = new Date().toISOString();
  if (HEX.test(g?.kimlik ?? "")) {
    const s = await env.DB.prepare("SELECT v, c, biter FROM baglanti WHERE kimlik = ?").bind(g.kimlik).first();
    if (!s) return json({ hata: "yok" }, 404);
    if (s.biter <= simdi) return json({ hata: "sure" }, 410);
    if (g.onizleme !== true) await env.DB.prepare("UPDATE baglanti SET acildi = ? WHERE kimlik = ?").bind(simdi, g.kimlik).run();
    return json(s);
  }
  if (!HEX.test(g?.plan ?? "")) return json({ hata: "veri" }, 400);
  return json((await env.DB.prepare("SELECT kv, kc FROM baglanti WHERE plan = ?").bind(g.plan).first()) ?? {});
}
async function crm(istek, g, env) {
  const a = istek.headers.get("authorization") ?? "";
  if (!/^Bearer [\w-]{20,64}$/.test(a)) return json({ hata: "sifre" }, 401);
  // Panel şifresini site denetler (araclar/tahsilat ile aynı düzen).
  const y = await fetch(`${env.SITE}/api/panel/qr`, { method: "POST", headers: { Authorization: a, "Content-Type": "application/json" }, body: '{"kodlar":[]}' });
  if (!y.ok) return json({ hata: "sifre" }, 401);
  const P = [...new Set(Array.isArray(g?.planlar) ? g.planlar : [])].filter((p) => HEX.test(p)).slice(0, 90);
  const simdi = new Date(), biter = new Date(+simdi + SURE).toISOString(), k = g?.yaz;
  if (k) {
    if (!HEX.test(k.plan ?? "")) return json({ hata: "veri" }, 400);
    if (k.is === "kur") {
      if (!HEX.test(k.kimlik ?? "") || ![k.v, k.c, k.kv, k.kc].every((x) => metin(x, 400))) return json({ hata: "veri" }, 400);
      if (!(await env.DB.prepare("SELECT 1 FROM plan WHERE kod = ?").bind(k.plan).first())) return json({ hata: "yok" }, 404);
      // Kodu zaten olan müşteriye başka bir cihazdan ikinci kod verilmez; `degis` yalnız sözleşme numarası yenilenince gelir.
      const yeni = "kimlik = excluded.kimlik, v = excluded.v, c = excluded.c, kv = excluded.kv, kc = excluded.kc, bas = excluded.bas, biter = excluded.biter, acildi = NULL";
      await env.DB.prepare(`INSERT INTO baglanti (plan, kimlik, v, c, kv, kc, bas, biter) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (plan) DO ${k.degis === true ? `UPDATE SET ${yeni}` : "NOTHING"}`).bind(k.plan, k.kimlik, k.v, k.c, k.kv, k.kc, simdi.toISOString(), biter).run();
    } else if (k.is === "uzat") await env.DB.prepare("UPDATE baglanti SET bas = ?, biter = ? WHERE plan = ?").bind(simdi.toISOString(), biter, k.plan).run();
    else if (k.is === "kapat") await env.DB.prepare("UPDATE baglanti SET biter = ? WHERE plan = ?").bind(simdi.toISOString(), k.plan).run();
    else return json({ hata: "veri" }, 400);
  }
  if (!P.length) return json([]);
  return json((await env.DB.prepare(`SELECT plan, kv, kc, bas, biter, acildi FROM baglanti WHERE plan IN (${P.map(() => "?").join(",")})`).bind(...P).all()).results);
}

export default {
  async fetch(istek, env) {
    if (istek.method !== "POST") return json({ hata: "yok" }, 404);
    const yol = new URL(istek.url).pathname, g = await istek.json().catch(() => null);
    if (yol === "/baglanti") return baglanti(g, env);
    if (yol === "/baglanti/crm") return crm(istek, g, env);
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
      const S = await Promise.all(K.map(async (k) => [k, (await env.DB.prepare("SELECT id, zaman, v, c FROM yanit WHERE kod = ? ORDER BY id DESC LIMIT 300").bind(await ozet(k)).all()).results.reverse()]));
      return json(Object.fromEntries(S));
    }
    return json({ hata: "yok" }, 404);
  },
};
