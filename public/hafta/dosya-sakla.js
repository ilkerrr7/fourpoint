// Dosyayı tarayıcıda şifreleyip /api/dosya'ya parça parça yükler, aynı yoldan geri açar. Bağlantı: /hafta/dosya.html#<32 hex id><22 harf anahtar>
// Anahtar # kısmında kaldığı için sunucuya gitmez. Parça 0: { ad, tur, boyut, n }.
const PARCA = 1_200_000, hex = (b) => [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
const b64u = (b) => btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""), ters = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const anahtar = (ham, is) => crypto.subtle.importKey("raw", ham, "AES-GCM", false, [is]);
export const EN_BUYUK = 25_000_000;

/** Büyük fotoğrafı uzun kenarı 2400 px olacak şekilde küçültür. Açılamayan biçim olduğu gibi gider. */
async function kucult(f) {
  if (!/^image\/(jpeg|png|webp|heic|heif)$/.test(f.type) || f.size < 900_000) return f;
  try {
    const r = await createImageBitmap(f), o = Math.min(1, 2400 / Math.max(r.width, r.height)), c = document.createElement("canvas"); c.width = Math.round(r.width * o); c.height = Math.round(r.height * o); const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(r, 0, 0, c.width, c.height); r.close();
    const b = await new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.9)); return b && b.size < f.size ? new File([b], f.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" }) : f;
  } catch { return f; }
}
/** { ad, tur, boyut, bag } döner. ilerle(0..1). Büyükse hata "buyuk", depo doluysa "dolu". */
export async function yukle(kod, dosya, ilerle = () => {}) {
  const f = await kucult(dosya); if (f.size > EN_BUYUK) throw new Error("buyuk"); if (!f.size) throw new Error("bos");
  const id = hex(crypto.getRandomValues(new Uint8Array(16))), ham = crypto.getRandomValues(new Uint8Array(16)), K = await anahtar(ham, "encrypt"), n = Math.ceil(f.size / PARCA), bilgi = { ad: f.name.slice(0, 120), tur: f.type || "application/octet-stream", boyut: f.size, n };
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
  await Promise.all([0, 1, 2].map(async () => { while (sira.length) { const i = sira.shift(); await yaz(i, await f.slice((i - 1) * PARCA, i * PARCA).arrayBuffer()); } }));
  await yaz(0, new TextEncoder().encode(JSON.stringify(bilgi)));
  return { ad: bilgi.ad, tur: bilgi.tur, boyut: bilgi.boyut, bag: id + b64u(ham) };
}
export async function ac(bag, ilerle = () => {}) {
  if (!/^[0-9a-f]{32}[\w-]{22}$/.test(bag)) throw new Error("bag");
  const id = bag.slice(0, 32), K = await anahtar(ters(bag.slice(32)), "decrypt"), oku = async (i) => { const r = await fetch(`/api/dosya?id=${id}&n=${i}`, { cache: "no-store" }); if (!r.ok) throw new Error(r.status === 404 ? "yok" : "ag"); const d = new Uint8Array(await r.arrayBuffer()); return crypto.subtle.decrypt({ name: "AES-GCM", iv: d.slice(0, 12) }, K, d.slice(12)); };
  const b = JSON.parse(new TextDecoder().decode(await oku(0))), P = []; for (let i = 1; i <= b.n; i++) { P.push(await oku(i)); ilerle(i / b.n); }
  return { ...b, veri: P };
}
