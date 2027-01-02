// Çalışanların bilgi testi sonuçları. Cloudflare Worker + D1 (tablolar: sema.sql). Hesapta: Worker fourpoint-egitim, veritabanı fourpoint-egitim.
// Bağlantılar: DB, YAZ_OZET (test linkinden türeyen kanıtın özeti), YON_OZET (yönetici kodunun özeti). Sorular ve doğru cevaplar D1'deki anahtar satırındadır, depoda durmaz.
// Çalışan gerçek adını yazmaz, listeden bir takma ad seçer; IP saklanmaz. Bir takma ad tek cihaza verilir. Sonuçlar 180 gün sonra silinir.
const json = (x, status = 200) => Response.json(x, { status, headers: { "Cache-Control": "no-store" } });
const ozet = async (k) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(k)))].map((b) => b.toString(16).padStart(2, "0")).join("");
const ID = /^[0-9a-f-]{36}$/;

/** Birden çok doğrusu olan soruda yanlış işaret puan götürür. Boş cevap süresi dolan sorudur, yanlış sayılır. Aynı kural public/bilgi-testi içinde de var. */
export function puanla(dogru, c) {
  let t = 0; const yanlis = [];
  dogru.forEach((k, i) => {
    const iyi = [...c[i]].filter((x) => k.includes(x)).length, p = Math.max(0, Math.round((10 * (iyi - (c[i].length - iyi))) / k.length));
    t += p; if (p < 10) yanlis.push(i);
  });
  return { puan: Math.round((t * 10) / dogru.length), yanlis };
}

export default {
  async fetch(istek, env) {
    if (istek.method !== "POST" || new URL(istek.url).pathname !== "/") return json({ hata: "yok" }, 404);
    const kod = await ozet((istek.headers.get("authorization") ?? "").replace(/^Bearer /, "")), g = await istek.json().catch(() => null), simdi = Date.now();
    if (kod === env.YAZ_OZET && g?.is === "adlar") return json({ dolu: (await env.DB.prepare("SELECT takma FROM kisi").all()).results.map((x) => x.takma) });
    if (kod === env.YAZ_OZET && g?.is === "sec") {
      if (!ID.test(g.cihaz ?? "") || !Number.isInteger(g.takma) || g.takma < 0 || g.takma > 20) return json({ hata: "veri" }, 400);
      await env.DB.prepare("INSERT OR IGNORE INTO kisi (takma, cihaz, zaman) VALUES (?, ?, ?)").bind(g.takma, g.cihaz, simdi).run();
      const k = await env.DB.prepare("SELECT takma FROM kisi WHERE cihaz = ?").bind(g.cihaz).first();
      return k ? json({ takma: k.takma }) : json({ hata: "dolu" }, 409);
    }
    if (kod === env.YAZ_OZET && g?.is === "yaz") {
      const b = JSON.parse((await env.DB.prepare("SELECT v FROM anahtar WHERE id = 1").first()).v).b.find((x) => x.id === g.bolum);
      if (!b || !ID.test(g.id ?? "") || !ID.test(g.cihaz ?? "") || !Array.isArray(g.c) || g.c.length !== b.c.length || !g.c.every((x) => /^[A-H]{0,8}$/.test(x) && new Set(x).size === x.length)) return json({ hata: "veri" }, 400);
      const joker = /^(\d(,\d){0,2})?$/.test(g.joker ?? "") ? g.joker ?? "" : ""; // joker kullanılan soruların sırası
      const zaman = Number.isFinite(g.zaman) && g.zaman < simdi && g.zaman > simdi - 30 * 864e5 ? g.zaman : simdi;
      const say = await env.DB.prepare("SELECT COUNT(*) AS n FROM sonuc WHERE zaman > ?").bind(simdi - 864e5).first();
      if (say.n > 3000) return json({ hata: "cok" }, 429);
      const p = puanla(b.c, g.c);
      await env.DB.batch([
        env.DB.prepare("DELETE FROM sonuc WHERE zaman < ?").bind(simdi - 180 * 864e5),
        env.DB.prepare("INSERT OR IGNORE INTO sonuc (id, cihaz, bolum, c, puan, yanlis, zaman, joker) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").bind(g.id, g.cihaz, g.bolum, g.c.join(","), p.puan, p.yanlis.join(","), zaman, joker),
      ]);
      return json({ tamam: true });
    }
    if (kod === env.YON_OZET && g?.is === "anahtar") {
      if (!Array.isArray(g.v?.b) || !Array.isArray(g.v?.takma)) return json({ hata: "veri" }, 400);
      await env.DB.prepare("INSERT OR REPLACE INTO anahtar (id, v) VALUES (1, ?)").bind(JSON.stringify(g.v)).run();
      return json({ tamam: true });
    }
    if (kod === env.YON_OZET && (g?.is === "oku" || g?.is === "sil")) {
      if (g.is === "sil" && !ID.test(g.cihaz ?? "")) return json({ hata: "veri" }, 400);
      if (g.is === "sil") await env.DB.batch(["sonuc", "kisi"].map((t) => env.DB.prepare(`DELETE FROM ${t} WHERE cihaz = ?`).bind(g.cihaz)));
      const [a, s] = await env.DB.batch([env.DB.prepare("SELECT v FROM anahtar WHERE id = 1"), env.DB.prepare("SELECT k.takma, s.cihaz, s.bolum, s.c, s.puan, s.yanlis, s.zaman, s.joker FROM sonuc s LEFT JOIN kisi k ON k.cihaz = s.cihaz ORDER BY s.zaman")]);
      return json({ anahtar: JSON.parse(a.results[0].v), sonuc: s.results });
    }
    return json({ hata: "kod" }, 401);
  },
};
