// PayTR iFrame API ile sözleşme ödemesi. Cloudflare Worker, D1 bağlamaları: DB (fourpoint-yanit), TAHSILAT (fourpoint-tahsilat; gelen ödeme orada da kapanır, yoksa ödemiş müşteriye hatırlatma gider). Yalnızca site çağırır (/api/odeme).
// Gizli değerler (Cloudflare > fourpoint-odeme > Settings > Variables and Secrets): PAYTR_NO, PAYTR_ANAHTAR, PAYTR_TUZ.
// PAYTR_DENEME "0" olmadıkça deneme modundadır: gerçek para çekilmez, yalnız ön izlemeden başlatılır, müşteri kaydına "ödendi" yazılmaz.
// Tutar tarayıcıdan alınmaz: şifreli plan ve imza kaydı buradan açılır, sayfadaki hesabın aynısı yapılır.
// Kart bilgisi buraya hiç gelmez, PayTR'nin çerçevesine girilir. Belge: https://dev.paytr.com/iframe-api
import { coz, ozet, sifrele } from "./veri.js";
import { ekstralar, hesap, odemeler, sunulanHal, taksit } from "./sozlesme-metin.js";

const KOD = /^[a-z0-9]{16,40}$/, OID = /^FP[A-Z0-9]{10,60}$/, SITE = "https://fourpointmedya.com", SAATLIK = 10;
const json = (x, status = 200) => Response.json(x, { status, headers: { "Cache-Control": "no-store" } });
const utf = new TextEncoder();
const gun = (z) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(new Date(z));
const ac = async (kod, s) => JSON.parse(new TextDecoder().decode(await coz(kod, s)));
const b64 = (b) => { let s = ""; for (const x of new Uint8Array(b)) s += String.fromCharCode(x); return btoa(s); };
export const imza = async (metin, anahtar) => b64(await crypto.subtle.sign("HMAC", await crypto.subtle.importKey("raw", utf.encode(anahtar), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]), utf.encode(metin)));
const ayni = (a, b) => { const x = utf.encode(a), y = utf.encode(b); let f = x.length ^ y.length; for (let i = 0; i < x.length; i++) f |= x[i] ^ (y[i] ?? 0); return f === 0; };
const denemeMi = (env) => env.PAYTR_DENEME !== "0", hazir = (env) => !!(env.PAYTR_NO && env.PAYTR_ANAHTAR && env.PAYTR_TUZ && (env.TAHSILAT || denemeMi(env)));

/** Bu numaranın son imzası (sayfadaki imzalar() ile aynı kural); yoksa ya da iptalse null. Ödenmişse odendi: true. */
async function sozlesme(env, kod, h, no) {
  const { results } = await env.DB.prepare("SELECT zaman, v, c FROM yanit WHERE kod = ? ORDER BY id DESC LIMIT 200").bind(h).all();
  const L = (await Promise.all(results.reverse().map(async (r) => ({ ...(await ac(kod, r).catch(() => ({}))), zaman: r.zaman }))));
  const olay = (i) => L.slice(i + 1).filter((o) => o.tur === "ajans" && o.no === no), i = L.findLastIndex((y, n) => y.tur === "sozlesme" && y.v.no === no && !olay(n).some((o) => o.olay === "iptal"));
  return i < 0 ? null : { ...L[i], odendi: olay(i).some((o) => o.olay === "odeme") };
}

/** İmzadaki seçimi plandan yeniden kurar: devam paketi ve ekstralar plandaki fiyatıyla gelir, kayıttaki tutar kullanılmaz. Planda olmayan seçimde null. */
function secim(S, x, on) {
  const paket = x.paket ? S.devam?.L.find((d) => d.ay === x.ay) : undefined, E = ekstralar(S, on), ad = (x.ekstra ?? []).map((e) => e.ad), ekstra = E.filter((e) => ad.includes(e.ad));
  if (x.paket ? !paket : !S.sure.some(([a]) => a === x.ay)) return null;
  if (ekstra.length !== ad.length || x.no !== (paket ? `${S.no}-D${x.ay}` : S.no)) return null;
  return taksit(x.odeme) && odemeler({ ...S, paket }, x.ay).includes(x.odeme) ? { paket, pesin: paket ? S.devam.pesin : 0, ekstra, odeme: x.odeme } : null;
}

async function basla(g, env) {
  if (!hazir(env)) return json({ hata: "kapali" }, 503);
  const { kod, eposta, telefon, ip } = g, deneme = denemeMi(env);
  if (!KOD.test(kod ?? "")) return json({ hata: "kod" }, 400);
  // Deneme modunda gerçek müşteriye ödeme açılmaz; canlıda ön izlemeden ödeme alınmaz.
  if (deneme !== !!g.deneme) return json({ hata: "kapali" }, 503);
  if (typeof eposta !== "string" || eposta.length > 100 || !/^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(eposta)) return json({ hata: "eposta" }, 400);
  const tel = String(telefon ?? "").replace(/\D/g, ""); if (tel.length < 10 || tel.length > 15) return json({ hata: "telefon" }, 400);
  const h = await ozet(kod);
  if (!(await env.DB.prepare("SELECT 1 FROM plan WHERE kod = ?").bind(h).first())) return json({ hata: "yok" }, 404);
  const { n } = await env.DB.prepare("SELECT COUNT(*) AS n FROM odeme WHERE kod = ? AND zaman > ?").bind(h, new Date(Date.now() - 36e5).toISOString()).first();
  if (n >= SAATLIK) return json({ hata: "cok" }, 429);

  const p = await fetch(`${SITE}/hafta/v/${h}.json`); if (!p.ok) return json({ hata: "plan" }, 502);
  const ham = (await ac(kod, await p.json())).sozlesme; if (!ham || (!deneme && !ham.acik)) return json({ hata: "kapali" }, 503);
  const S = sunulanHal(ham, deneme);
  let x, zaman = new Date().toISOString();
  if (deneme) x = { no: g.devam ? `${S.no}-D${g.ay}` : S.no, ay: g.ay, odeme: g.odeme, paket: g.devam, ekstra: Array.isArray(g.ekstra) ? g.ekstra.slice(0, 30).map((ad) => ({ ad })) : [], musteri: { yetkili: "Deneme", unvan: "Deneme", adres: "Deneme" } };
  else {
    const k = await sozlesme(env, kod, h, String(g.no ?? "")); if (!k) return json({ hata: "imza" }, 409);
    // Aynı devam paketi sonra yeniden alınabilir, numarası değişmez: onda yalnız bu imzadan sonra gelen ödeme sayılır.
    if (k.odendi || (await env.DB.prepare("SELECT 1 FROM odeme WHERE kod = ? AND no = ? AND durum = 'odendi' AND deneme = 0 AND bitti >= ?").bind(h, k.v.no, k.v.paket ? k.zaman : "").first())) return json({ hata: "odendi" }, 409);
    x = k.v; zaman = k.zaman;
  }
  const sec = secim(S, x, deneme); if (!sec) return json({ hata: "degisti" }, 409);
  const tl = hesap({ ...S, ...sec, gun: gun(zaman) }, x.ay).toplam;
  if (!(tl > 0)) return json({ hata: "kapali" }, 503);
  // Plan imzadan sonra değiştiyse müşteri imzaladığından başka bir tutar görmesin.
  if (!deneme && hesap(x, x.ay).toplam !== tl) return json({ hata: "degisti" }, 409);

  const tutar = Math.round(tl * 100), oid = `FP${Date.now().toString(36)}${[...crypto.getRandomValues(new Uint8Array(8))].map((b) => b.toString(16).padStart(2, "0")).join("")}`.toUpperCase();
  // Sözleşme numarası sepete yazılmaz: müşterinin sayfasını açan kod odur.
  const sepet = b64(utf.encode(JSON.stringify([[`Dijital ajans hizmeti${S.is ? "" : `, ${x.ay} ay`}`, tl.toFixed(2), 1]])));
  const t = taksit(x.odeme), tek = t === 1 ? "1" : "0", enCok = t > 1 ? String(t) : "0", dm = deneme ? "1" : "0", adres = String(ip || "").slice(0, 39);
  const token = await imza(env.PAYTR_NO + adres + oid + eposta + tutar + sepet + tek + enCok + "TL" + dm + env.PAYTR_TUZ, env.PAYTR_ANAHTAR);
  // Kayıt token'dan önce yazılır: bildirim geldiğinde satır her zaman vardır.
  const s = await sifrele(kod, { tur: "ajans", no: x.no, olay: "odeme", yol: "paytr", oid });
  await env.DB.prepare("INSERT INTO odeme (oid, kod, no, tutar, deneme, durum, zaman, v, c, tahsilat, ay) VALUES (?, ?, ?, ?, ?, 'bekliyor', ?, ?, ?, ?, ?)").bind(oid, h, x.no, tutar, deneme ? 1 : 0, new Date().toISOString(), s.v, s.c, `s-${x.no}-${Date.parse(zaman)}-1`, x.ay).run();
  const M = x.musteri, r = await fetch("https://www.paytr.com/odeme/api/get-token", { method: "POST", signal: AbortSignal.timeout(15000), body: new URLSearchParams({
    merchant_id: env.PAYTR_NO, user_ip: adres, merchant_oid: oid, email: eposta, payment_amount: String(tutar), paytr_token: token, user_basket: sepet, debug_on: dm, no_installment: tek, max_installment: enCok,
    user_name: `${M.yetkili}, ${M.unvan}`.slice(0, 60), user_address: M.adres.slice(0, 400), user_phone: tel, merchant_ok_url: `${SITE}/hafta?odeme=tamam`, merchant_fail_url: `${SITE}/hafta?odeme=olmadi`, timeout_limit: "30", currency: "TL", test_mode: dm, lang: "tr" }) });
  const y = await r.json().catch(() => null);
  if (y?.status !== "success") { await env.DB.prepare("UPDATE odeme SET durum = 'hata', sebep = ? WHERE oid = ?").bind(String(y?.reason ?? r.status).slice(0, 300), oid).run(); return json({ hata: "paytr" }, 502); }
  return json({ oid, token: y.token, deneme });
}

/** Tahsilat'taki ödemeyi kapatır. Satırı normalde CRM açılınca yazar; henüz yoksa aynı kimlikle burada açılır, CRM de ona dokunmaz. Yeniden çalışması zararsızdır. */
async function kapat(env, o, z) {
  if (o.deneme) return; const p = await env.DB.prepare("SELECT ad FROM plan WHERE kod = ?").bind(o.kod).first(), tl = o.tutar / 100;
  await env.TAHSILAT.prepare("INSERT INTO odeme (id, firma, ad, tutar, alinan, vade, hatirlat, odendi, sozlesme, zaman) VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?, ?) ON CONFLICT (id) DO UPDATE SET alinan = MAX(alinan, excluded.alinan), odendi = COALESCE(odendi, excluded.odendi), zaman = excluded.zaman WHERE odeme.odendi IS NULL")
    .bind(o.tahsilat, p?.ad ?? o.no, `Sözleşme ${o.no}, ${o.ay} ay`, tl, tl, gun(z), z, o.no, z).run();
}

/** PayTR'nin sunucudan sunucuya bildirimi. Ödemenin tek kanıtı budur; "OK" dönmezse PayTR yeniden gönderir. */
async function bildirim(metin, env) {
  const yaz = (t, status = 200) => new Response(t, { status, headers: { "Content-Type": "text/plain" } });
  if (!hazir(env)) return yaz("kapali", 503);
  const f = new URLSearchParams(metin), al = (k) => f.get(k) ?? "", oid = al("merchant_oid"), durum = al("status"), toplam = al("total_amount");
  if (!ayni(al("hash"), await imza(oid + env.PAYTR_TUZ + durum + toplam, env.PAYTR_ANAHTAR))) return yaz("hash", 403);
  const o = await env.DB.prepare("SELECT * FROM odeme WHERE oid = ?").bind(oid).first(); if (!o) return yaz("yok", 404);
  // Önceki bildirimde tahsilat yazılamadıysa PayTR'nin yeniden gönderdiği bildirim onu tamamlar.
  if (o.durum === "odendi") { await kapat(env, o, o.bitti); return yaz("OK"); }
  const z = new Date().toISOString();
  if (durum !== "success") await env.DB.prepare("UPDATE odeme SET durum = 'olmadi', sebep = ?, bitti = ? WHERE oid = ? AND durum <> 'odendi'").bind(`${al("failed_reason_code")} ${al("failed_reason_msg")}`.trim().slice(0, 300), z, oid).run();
  else if (!(Number(toplam) >= o.tutar)) await env.DB.prepare("UPDATE odeme SET durum = 'tutarsiz', odenen = ?, bitti = ? WHERE oid = ? AND durum <> 'odendi'").bind(Number(toplam) || 0, z, oid).run();
  else { await env.DB.batch([
    // Aynı bildirim iki kez gelse de müşteri kaydına bir kez yazılır: iki satır tek işlemde çalışır.
    env.DB.prepare("INSERT INTO yanit (kod, zaman, v, c) SELECT kod, ?, v, c FROM odeme WHERE oid = ? AND durum <> 'odendi' AND deneme = 0").bind(z, oid),
    env.DB.prepare("UPDATE odeme SET durum = 'odendi', odenen = ?, sebep = NULL, bitti = ? WHERE oid = ? AND durum <> 'odendi'").bind(Number(toplam), z, oid),
  ]); await kapat(env, o, z); }
  return yaz("OK");
}

export default {
  async fetch(istek, env) {
    if (istek.method !== "POST") return json({ hata: "yok" }, 404);
    const yol = new URL(istek.url).pathname;
    if (yol === "/bildirim") return bildirim(await istek.text(), env);
    const g = await istek.json().catch(() => null); if (!g || typeof g !== "object") return json({ hata: "veri" }, 400);
    if (yol === "/hazir") return json({ hazir: hazir(env), deneme: denemeMi(env) });
    if (yol === "/basla") return basla(g, env).catch((e) => { console.error(e); return json({ hata: "ulasilamadi" }, 502); });
    if (yol === "/durum") { const o = OID.test(g.oid ?? "") && KOD.test(g.kod ?? "") && (await env.DB.prepare("SELECT durum FROM odeme WHERE oid = ? AND kod = ?").bind(g.oid, await ozet(g.kod)).first()); return o ? json({ durum: o.durum }) : json({ hata: "yok" }, 404); }
    return json({ hata: "yok" }, 404);
  },
};
