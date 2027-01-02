// Dosyayı tarayıcıda şifreleyip /api/dosya'ya parça parça yükler, aynı yoldan geri açar. Bağlantı: /hafta/dosya.html#<32 hex id><22 harf anahtar>
// Anahtar # kısmında kaldığı için sunucuya gitmez. Parça 0: { ad, tur, boyut, n, kucuk? }; kucuk, listede görünen küçük resimdir (data adresi). Dosyalar sunucuda 72 saat durur.
const PARCA = 1_200_000, hex = (b) => [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
const b64u = (b) => btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""), ters = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const anahtar = (ham, is) => crypto.subtle.importKey("raw", ham, "AES-GCM", false, [is]);
export const EN_BUYUK = 100_000_000, SAAT = 72;

/** Büyük fotoğrafı uzun kenarı 2400 px olacak şekilde küçültür. Açılamayan biçim ve saydam olabilen PNG olduğu gibi gider. */
async function kucult(f) {
  if (!/^image\/(jpeg|webp|heic|heif)$/.test(f.type) || f.size < 900_000) return f;
  try {
    const r = await createImageBitmap(f), o = Math.min(1, 2400 / Math.max(r.width, r.height)), c = document.createElement("canvas"); c.width = Math.round(r.width * o); c.height = Math.round(r.height * o); const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(r, 0, 0, c.width, c.height); r.close();
    const b = await new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.9)); return b && b.size < f.size ? new File([b], f.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" }) : f;
  } catch { return f; }
}
/** Fotoğrafın ya da videonun ilk karesinin küçük resmi. Çıkarılamazsa null. */
async function kucukResim(f) {
  const c = document.createElement("canvas"), ciz = (k, g, y) => { const o = 240 / Math.max(g, y, 1); c.width = Math.max(1, Math.round(g * o)); c.height = Math.max(1, Math.round(y * o)); c.getContext("2d").drawImage(k, 0, 0, c.width, c.height); return c.toDataURL("image/jpeg", 0.7); };
  if (f.type.startsWith("image/")) { const r = await createImageBitmap(f); const s = ciz(r, r.width, r.height); r.close(); return s; }
  if (!f.type.startsWith("video/")) return null;
  const v = document.createElement("video"), u = URL.createObjectURL(f); v.muted = v.playsInline = true; v.preload = "auto";
  try { return await new Promise((ok, hata) => { v.onerror = hata; v.onloadeddata = () => { v.currentTime = Math.min(0.3, (v.duration || 1) / 2); }; v.onseeked = () => ok(v.videoWidth ? ciz(v, v.videoWidth, v.videoHeight) : null); setTimeout(hata, 4000); v.src = u; }); } finally { v.removeAttribute("src"); URL.revokeObjectURL(u); }
}
/** { ad, tur, boyut, bag } döner. ilerle(0..1). Büyükse hata "buyuk", depo doluysa "dolu". */
export async function yukle(kod, dosya, ilerle = () => {}, kol = 4) {
  const f = await kucult(dosya); if (f.size > EN_BUYUK) throw new Error("buyuk"); if (!f.size) throw new Error("bos");
  const id = hex(crypto.getRandomValues(new Uint8Array(16))), ham = crypto.getRandomValues(new Uint8Array(16)), K = await anahtar(ham, "encrypt"), n = Math.ceil(f.size / PARCA), bilgi = { ad: f.name.slice(0, 120), tur: f.type || "application/octet-stream", boyut: f.size, n }, kucuk = kucukResim(f).catch(() => null);
  let biten = 0;
  const yaz = async (i, veri) => {
    const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, K, veri)), g = new Uint8Array(12 + c.length); g.set(iv); g.set(c, 12);
    for (let d = 0; ; d++) {
      let r; try { r = await fetch(`/api/dosya?id=${id}&n=${i}`, { method: "POST", headers: { "x-kod": kod, "Content-Type": "application/octet-stream" }, body: g }); } catch { /* bağlantı koptu, yeniden denenir */ }
      // Yanıtı kaybolan parça ikinci denemede 409 döner: zaten yazılmıştır.
      if (r?.ok || (d && r?.status === 409)) break; if (r?.status === 429) throw new Error("dolu"); if (d === 2 || (r && r.status < 500)) throw new Error("ag"); await new Promise((ok) => setTimeout(ok, 1200 * (d + 1)));
    }
    ilerle(++biten / (n + 1));
  };
  const sira = Array.from({ length: n }, (_, i) => i + 1);
  await Promise.all(Array.from({ length: kol }, async () => { while (sira.length) { const i = sira.shift(); await yaz(i, await f.slice((i - 1) * PARCA, i * PARCA).arrayBuffer()); } }));
  const kr = await kucuk; if (kr) bilgi.kucuk = kr;
  await yaz(0, new TextEncoder().encode(JSON.stringify(bilgi)));
  return { ad: bilgi.ad, tur: bilgi.tur, boyut: bilgi.boyut, bag: id + b64u(ham) };
}
export const sil = async (kod, bag) => { const r = await fetch(`/api/dosya?id=${bag.slice(0, 32)}&n=0`, { method: "DELETE", headers: { "x-kod": kod } }); if (!r.ok) throw new Error("ag"); };
/** yalnizBilgi: yalnız ad, tür ve küçük resim okunur. */
export async function ac(bag, ilerle = () => {}, yalnizBilgi = false) {
  if (!/^[0-9a-f]{32}[\w-]{22}$/.test(bag)) throw new Error("bag");
  const id = bag.slice(0, 32), K = await anahtar(ters(bag.slice(32)), "decrypt"), oku = async (i) => { const r = await fetch(`/api/dosya?id=${id}&n=${i}`, { cache: "no-store" }); if (!r.ok) throw new Error(r.status === 404 ? "yok" : "ag"); const d = new Uint8Array(await r.arrayBuffer()); return crypto.subtle.decrypt({ name: "AES-GCM", iv: d.slice(0, 12) }, K, d.slice(12)); };
  const b = JSON.parse(new TextDecoder().decode(await oku(0))); if (yalnizBilgi) return b;
  const P = [], sira = Array.from({ length: b.n }, (_, i) => i + 1); let biten = 0;
  await Promise.all(Array.from({ length: 5 }, async () => { while (sira.length) { const i = sira.shift(); P[i - 1] = await oku(i); ilerle(++biten / b.n); } }));
  return { ...b, veri: P };
}
