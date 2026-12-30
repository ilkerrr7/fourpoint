// CRM kayıtlarının tek kapısı. Bütün modüller buradan okur ve buraya yazar.
//
// Kayıt: { id, tur, m (müşteri), ...alanlar, g (son değişiklik), sil }. Aynı id için g'si büyük olan geçerlidir.
// Paketle gelen başlangıç kayıtlarının g'si 0'dır; elle yapılan ilk değişiklik onları ezer.
// Sunucuda depo bağlı değilken kayıtlar bu cihazda, panel şifresiyle şifreli durur; depo bağlanınca kendiliğinden gönderilir.
const YER = "fp-crm";
const K = new Map(), dinle = [];
let anahtar = "", aes = null, zamanlayici = 0, suren = null;

/** "bulut": her cihazda aynı. "yerel": yalnızca bu cihazda. "bekliyor": bağlantı yok, sonra gönderilecek. */
export let durum = "yerel";

const b64 = (b) => { let s = ""; for (const x of new Uint8Array(b)) s += String.fromCharCode(x); return btoa(s); };
const coz64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function yereliOku() {
  const ham = localStorage.getItem(YER);
  if (!ham) return;
  try {
    const { v, c } = JSON.parse(ham), acik = await crypto.subtle.decrypt({ name: "AES-GCM", iv: coz64(v) }, aes, coz64(c));
    birlestir(JSON.parse(new TextDecoder().decode(acik)));
  } catch {
    // Başka bir şifreyle yazılmış olabilir. Üstüne yazmadan önce kenara alınır.
    localStorage.setItem(`${YER}-eski`, ham);
  }
}
async function yereleYaz() {
  const v = crypto.getRandomValues(new Uint8Array(12));
  const veri = new TextEncoder().encode(JSON.stringify([...K.values()].filter((k) => k.g > 0)));
  localStorage.setItem(YER, JSON.stringify({ v: b64(v), c: b64(await crypto.subtle.encrypt({ name: "AES-GCM", iv: v }, aes, veri)) }));
}
function birlestir(L) {
  let degisti = false;
  for (const k of L) if (!K.has(k.id) || K.get(k.id).g < k.g) { K.set(k.id, k); degisti = true; }
  return degisti;
}

export async function depoKur(k, tohum) {
  anahtar = k;
  const ham = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`fp-crm-yerel|${k}`));
  aes = await crypto.subtle.importKey("raw", ham, "AES-GCM", false, ["encrypt", "decrypt"]);
  birlestir(tohum);
  await yereliOku();
  await esitle();
}

const istek = (yontem, govde) => fetch("/api/panel/kayit", { method: yontem, headers: { Authorization: `Bearer ${anahtar}`, ...(govde && { "Content-Type": "application/json" }) }, body: govde && JSON.stringify(govde), cache: "no-store" }).then((r) => { if (!r.ok) throw r.status; return r.json(); });

/** Bekleyenleri gönderir, başkalarının değişikliklerini alır. */
export function esitle() {
  return (suren ??= esit().finally(() => { suren = null; }));
}
async function esit() {
  const once = durum;
  let degisti = false;
  try {
    const y = await istek("GET");
    if (!y.depo) durum = "yerel";
    else {
      degisti = birlestir(y.kayit);
      const uzak = new Map(y.kayit.map((k) => [k.id, k.g]));
      const git = [...K.values()].filter((k) => k.g > (uzak.get(k.id) ?? 0));
      for (let i = 0; i < git.length; i += 100) await istek("POST", { kayit: git.slice(i, i + 100) });
      durum = "bulut";
    }
  } catch { durum = "bekliyor"; }
  await yereleYaz().catch(() => {});
  if (degisti || once !== durum) for (const f of dinle) f();
}

/** Kaydı ekler ya da günceller. Ekran hemen yenilenir, sunucuya kısa bir beklemeyle gider. */
export function yaz(k, sessiz) {
  const y = { ...k, id: k.id ?? `k${crypto.randomUUID().replaceAll("-", "").slice(0, 16)}`, g: Math.max(Date.now(), (K.get(k.id)?.g ?? 0) + 1) };
  K.set(y.id, y);
  yereleYaz().catch(() => {});
  clearTimeout(zamanlayici);
  zamanlayici = setTimeout(esitle, 800);
  if (!sessiz) for (const f of dinle) f();
  return y;
}
export const sil = (id) => yaz({ ...K.get(id), sil: true });
export const al = (id) => { const k = K.get(id); return k && !k.sil ? k : null; };
export const liste = (tur, suz = () => true) => [...K.values()].filter((k) => k.tur === tur && !k.sil && suz(k));
export const degisince = (f) => { dinle.push(f); };
export const yedek = () => JSON.stringify([...K.values()], null, 1);
export function yedektenAl(metin) {
  const L = JSON.parse(metin);
  if (!Array.isArray(L) || !L.every((k) => typeof k?.id === "string" && typeof k.tur === "string" && typeof k.g === "number")) throw new Error("Bu dosya bir CRM yedeği değil.");
  birlestir(L); esitle(); for (const f of dinle) f();
}
