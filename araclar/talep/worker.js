// Fourpoint'e gelen talepler: site formu ve WhatsApp hattı. Cloudflare Worker + D1 (tablolar: sema.sql).
// Hesapta: Worker fourpoint-talep, veritabanı fourpoint-talep. Bağlantılar: DB (D1), SIR (gizli), SITE, ACIK (panelin açık anahtarı), HAT (WhatsApp numara kimliği).
//
//   POST /form          site yazar (src/lib/talep.ts)
//   GET, POST /wa/<SIR> WhatsApp yazar (Meta webhook)
//   POST /oku           panel okur; şifreyi siteye sorarak denetler
//
// Metin gelir gelmez panel anahtarına şifrelenir, burada açılamaz. Açan: public/panel/crm/talep.js. 90 günü geçen satır her gece silinir.
const GUNLUK = 400, GUN = 864e5;
const json = (x, status = 200) => Response.json(x, { status, headers: { "Cache-Control": "no-store" } });
const b64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b)));
const coz64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const once = (gun) => new Date(Date.now() - gun * GUN).toISOString();
const kirp = (x, n) => (typeof x === "string" ? x.trim().slice(0, n) : "");

/** Tek kullanımlık ECDH anahtarı + AES-GCM. */
async function sifrele(acik, veri) {
  const ecdh = { name: "ECDH", namedCurve: "P-256" };
  const A = await crypto.subtle.importKey("raw", coz64(acik), ecdh, false, []);
  const tek = await crypto.subtle.generateKey(ecdh, true, ["deriveBits"]);
  const ortak = await crypto.subtle.deriveBits({ name: "ECDH", public: A }, tek.privateKey, 256);
  const aes = await crypto.subtle.importKey("raw", await crypto.subtle.digest("SHA-256", ortak), "AES-GCM", false, ["encrypt"]);
  const v = crypto.getRandomValues(new Uint8Array(12));
  const c = await crypto.subtle.encrypt({ name: "AES-GCM", iv: v }, aes, new TextEncoder().encode(JSON.stringify(veri)));
  return { e: b64(await crypto.subtle.exportKey("raw", tek.publicKey)), v: b64(v), c: b64(c) };
}
async function kimlik(env, tel) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.SIR), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(tel)));
}
async function ekle(env, veri, kim = null) {
  const { n } = await env.DB.prepare("SELECT COUNT(*) AS n FROM talep WHERE zaman > ?").bind(once(1)).first();
  if (n >= GUNLUK) return false;
  const s = await sifrele(env.ACIK, veri);
  await env.DB.prepare("INSERT INTO talep (zaman, kim, e, v, c) VALUES (?, ?, ?, ?, ?)").bind(new Date().toISOString(), kim, s.e, s.v, s.c).run();
  return true;
}

/** Sitedeki WhatsApp bağlantılarının mesaja eklediği iz: "[Site: Instagram, /hizmetler]" (src/lib/kanal.ts). */
const IZ = /\[Site: ([^\],]{1,60})(?:, ([^\]]{1,80}))?\]/;
function waOku(govde, hat) {
  const L = [];
  for (const g of govde?.entry ?? []) for (const d of g.changes ?? []) {
    const x = d.value;
    if (d.field !== "messages" || x?.metadata?.phone_number_id !== hat) continue;
    for (const m of x.messages ?? []) {
      if (typeof m.from !== "string" || m.type === "reaction" || m.type === "system" || m.type === "unsupported") continue;
      const metin = m.text?.body ?? m.button?.text ?? m.interactive?.button_reply?.title ?? m.interactive?.list_reply?.title ?? m[m.type]?.caption ?? "";
      const iz = IZ.exec(metin), r = m.referral;
      L.push({
        yol: "whatsapp", tel: kirp(m.from, 20), ad: kirp(x.contacts?.find((c) => c.wa_id === m.from)?.profile?.name, 100), metin: kirp(metin.replace(IZ, ""), 1000) || `(${kirp(m.type, 20)})`,
        kanal: r ? { ad: "Meta reklamı", kampanya: kirp(r.headline, 120), adres: kirp(r.source_url, 200) } : iz ? { ad: kirp(iz[1], 60), sayfa: kirp(iz[2], 80), site: true } : { ad: "WhatsApp" },
      });
    }
  }
  return L;
}
function formOku(g) {
  const o = { yol: "form" };
  for (const [k, n] of [["ad", 110], ["isletme", 100], ["tel", 20], ["eposta", 200], ["sektor", 60], ["butce", 60], ["metin", 1000]]) o[k] = kirp(g?.[k], n);
  const k = g?.kanal ?? {};
  o.kanal = { ad: kirp(k.ad, 60) || "Web sitesi", kampanya: kirp(k.kampanya, 120), sayfa: kirp(k.sayfa, 80), site: true };
  return o.isletme && o.tel ? o : null;
}

export default {
  async fetch(istek, env) {
    const u = new URL(istek.url), yol = u.pathname;
    if (yol === `/wa/${env.SIR}`) {
      if (istek.method === "GET") return u.searchParams.get("hub.verify_token") === env.SIR ? new Response(u.searchParams.get("hub.challenge")) : json({ hata: "yok" }, 403);
      if (istek.method !== "POST") return json({ hata: "yok" }, 404);
      // Yazma olmazsa 500 döner, Meta aynı mesajı yeniden yollar.
      for (const t of waOku(await istek.json().catch(() => null), env.HAT)) {
        const kim = await kimlik(env, t.tel);
        if (!(await env.DB.prepare("SELECT 1 FROM talep WHERE kim = ? AND zaman > ?").bind(kim, once(30)).first())) await ekle(env, t, kim);
      }
      return json({ tamam: true });
    }
    if (istek.method !== "POST") return json({ hata: "yok" }, 404);
    if (yol === "/form") {
      const t = formOku(await istek.json().catch(() => null));
      if (!t) return json({ hata: "veri" }, 400);
      return (await ekle(env, t)) ? json({ tamam: true }) : json({ hata: "cok" }, 429);
    }
    if (yol === "/oku") {
      const a = istek.headers.get("authorization") ?? "";
      if (!/^Bearer [\w-]{20,64}$/.test(a)) return json({ hata: "sifre" }, 401);
      const y = await fetch(`${env.SITE}/api/panel/qr`, { method: "POST", headers: { Authorization: a, "Content-Type": "application/json" }, body: '{"kodlar":[]}' });
      if (!y.ok) return json({ hata: "sifre" }, 401);
      const son = Number((await istek.json().catch(() => null))?.son) || 0;
      return json((await env.DB.prepare("SELECT id, zaman, e, v, c FROM talep WHERE id > ? ORDER BY id LIMIT 300").bind(son).all()).results);
    }
    return json({ hata: "yok" }, 404);
  },
  async scheduled(_, env) {
    await env.DB.prepare("DELETE FROM talep WHERE zaman < ?").bind(once(90)).run();
  },
};
