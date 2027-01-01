// Müşteri ödemeleri ve otomatik WhatsApp hatırlatması. Cloudflare Worker + D1 (tablolar: sema.sql).
// Hesapta: Worker fourpoint-tahsilat, veritabanı fourpoint-tahsilat. Bağlantılar: DB, SITE, HAT (WhatsApp numara kimliği), GONDER, WA_ANAHTAR (gizli).
// Modüller: worker.js + public/panel/crm/hatirlat.js. Zamanlama: 0 8,10 * * * (Istanbul 11.00, hata alan 13.00'te bir kez daha denenir).
// GONDER "1" ve WA_ANAHTAR dolu değilse hiçbir mesaj çıkmaz; CRM hatırlatma gününü gösterir, mesaj elle gönderilir.
import { bugunTr, degerler, sablonu, sira } from "./hatirlat.js";
const json = (x, status = 200) => Response.json(x, { status, headers: { "Cache-Control": "no-store" } });
const simdi = () => new Date().toISOString(), kirp = (x, n) => (typeof x === "string" ? x.trim().slice(0, n) : "") || null;
const acik = (env) => env.GONDER === "1" && !!env.WA_ANAHTAR, gunMu = (t) => /^\d{4}-\d{2}-\d{2}$/.test(t ?? "") && !Number.isNaN(Date.parse(t));
const sayi = (n) => typeof n === "number" && Number.isFinite(n) && n >= 0 && n < 1e8;

const YAZ = {
  async musteri(env, g) {
    const firma = kirp(g.firma, 100); if (!firma) return false;
    const e = (await env.DB.prepare("SELECT * FROM musteri WHERE firma = ?").bind(firma).first()) ?? { sozlesme: "imzalanmadi" }, y = { ...e, ...g };
    if (y.tel && !/^905\d{9}$/.test(y.tel)) return false;
    if (y.gun != null && !(Number.isInteger(y.gun) && y.gun > 0 && y.gun < 32)) return false;
    if (!["imzalanmadi", "imzalandi", "bitti"].includes(y.sozlesme)) return false;
    await env.DB.prepare("INSERT OR REPLACE INTO musteri (firma, tel, gun, sozlesme, aciklama, zaman) VALUES (?, ?, ?, ?, ?, ?)").bind(firma, y.tel || null, y.gun ?? null, y.sozlesme, kirp(y.aciklama, 400), simdi()).run();
    return true;
  },
  async odeme(env, g) {
    const id = kirp(g.id, 80); if (!id) return false;
    const e = (await env.DB.prepare("SELECT * FROM odeme WHERE id = ?").bind(id).first()) ?? { alinan: 0, hatirlat: 1 };
    // yeni: true, kayıt zaten varsa dokunmaz (sözleşmeden gelen ödemeler her açılışta yeniden yazılmasın).
    if (g.yeni && e.id) return true;
    const y = { ...e, ...g }, firma = kirp(y.firma, 100);
    if (!firma || !sayi(y.tutar) || !sayi(y.alinan ?? 0) || (y.vade && !gunMu(y.vade))) return false;
    const odendi = (y.alinan ?? 0) >= y.tutar && y.tutar > 0 ? y.odendi || simdi() : null;
    await env.DB.prepare("INSERT OR REPLACE INTO odeme (id, firma, ad, tutar, alinan, vade, hatirlat, odendi, iptal, sozlesme, zaman) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
      .bind(id, firma, kirp(y.ad, 160), y.tutar, y.alinan ?? 0, y.vade || null, y.hatirlat ? 1 : 0, odendi, y.iptal ? (typeof y.iptal === "string" ? y.iptal : simdi()) : null, kirp(y.sozlesme, 80), simdi()).run();
    return true;
  },
  /** Mesaj kişinin kendi WhatsApp'ından gönderildi; otomatik olan aynı gün için bir daha çıkmaz. */
  async elle(env, g) {
    if (!kirp(g.odeme, 80) || !Number.isInteger(g.gun) || !gunMu(g.vade)) return false;
    await env.DB.prepare("INSERT OR REPLACE INTO gonderim (odeme, gun, vade, durum, zaman) VALUES (?, ?, ?, 'elle', ?)").bind(g.odeme, g.gun, g.vade, simdi()).run();
    return true;
  },
};

async function gonder(env, o, tel, gun) {
  const y = await fetch(`https://graph.facebook.com/v24.0/${env.HAT}/messages`, {
    method: "POST", headers: { Authorization: `Bearer ${env.WA_ANAHTAR}`, "Content-Type": "application/json" }, signal: AbortSignal.timeout(20000),
    body: JSON.stringify({ messaging_product: "whatsapp", to: tel, type: "template", template: { name: sablonu(gun), language: { code: "tr" }, components: [{ type: "body", parameters: degerler(o).map((text) => ({ type: "text", text })) }] } }),
  });
  const r = await y.json().catch(() => ({}));
  if (!y.ok) throw new Error(`${r.error?.code ?? y.status}: ${r.error?.message ?? "cevap yok"}`);
  return r.messages?.[0]?.id ?? "";
}
export async function gunluk(env, bugun = bugunTr()) {
  if (!acik(env)) return 0;
  const L = (await env.DB.prepare("SELECT o.*, m.tel FROM odeme o JOIN musteri m ON m.firma = o.firma WHERE o.odendi IS NULL AND o.iptal IS NULL AND o.hatirlat = 1 AND o.vade IS NOT NULL").all()).results; let n = 0;
  for (const o of L) {
    const gun = sira(o, bugun); if (gun == null || !o.tel) continue;
    // Satır önce ayrılır: aynı gün ikinci çalışma yalnız hata alanı yeniden dener, yarım kalan ("gidiyor") tekrar gönderilmez.
    const a = await env.DB.prepare("INSERT INTO gonderim (odeme, gun, vade, durum, zaman) VALUES (?, ?, ?, 'gidiyor', ?) ON CONFLICT (odeme, vade, gun) DO UPDATE SET durum = 'gidiyor', zaman = excluded.zaman WHERE gonderim.durum = 'hata'").bind(o.id, gun, o.vade, simdi()).run();
    if (!a.meta.changes) continue;
    let durum = "gitti", ek; try { ek = await gonder(env, o, o.tel, gun); n++; } catch (e) { durum = e.name === "TimeoutError" ? "gidiyor" : "hata"; ek = String(e.message).slice(0, 300); }
    await env.DB.prepare("UPDATE gonderim SET durum = ?, ayrinti = ?, zaman = ? WHERE odeme = ? AND vade = ? AND gun = ?").bind(durum, ek, simdi(), o.id, o.vade, gun).run();
  }
  return n;
}

export default {
  async fetch(istek, env) {
    if (istek.method !== "POST" || new URL(istek.url).pathname !== "/") return json({ hata: "yok" }, 404);
    const a = istek.headers.get("authorization") ?? "";
    if (!/^Bearer [\w-]{20,64}$/.test(a)) return json({ hata: "sifre" }, 401);
    // Panel şifresini site denetler (araclar/talep ile aynı düzen).
    const y = await fetch(`${env.SITE}/api/panel/qr`, { method: "POST", headers: { Authorization: a, "Content-Type": "application/json" }, body: '{"kodlar":[]}' });
    if (!y.ok) return json({ hata: "sifre" }, 401);
    const g = await istek.json().catch(() => null);
    for (const k of Array.isArray(g?.yaz) ? g.yaz.slice(0, 60) : []) if (!Object.hasOwn(YAZ, k?.is) || !(await YAZ[k.is](env, k))) return json({ hata: "veri" }, 400);
    const [m, o, s] = await env.DB.batch(["SELECT * FROM musteri ORDER BY firma", "SELECT * FROM odeme ORDER BY vade IS NULL, vade", "SELECT * FROM gonderim ORDER BY zaman DESC LIMIT 500"].map((q) => env.DB.prepare(q)));
    return json({ musteri: m.results, odeme: o.results, gonderim: s.results, otomatik: acik(env) });
  },
  async scheduled(_, env) { await gunluk(env); },
};
