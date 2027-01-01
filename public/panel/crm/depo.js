// CRM kayıtlarının tek kapısı. Bütün modüller buradan okur ve buraya yazar.
//
// Kayıt: { id, tur, m (müşteri), ...alanlar, g (son değişiklik), sil }. Aynı id için g'si büyük olan geçerlidir.
// Paketle gelen başlangıç kayıtlarının g'si 0'dır; elle yapılan ilk değişiklik onları ezer.
// Kayıtlar sunucuya gitmez: kullanıcının seçtiği klasörde fourpoint-crm.json dosyasında durur (Chrome ve Edge, bilgisayarda).
// Tarayıcıda da panel şifresiyle şifreli bir kopya kalır; klasör seçilmemişken ya da telefonda tek kopya odur.
const YER = "fp-crm";
const K = new Map(), dinle = [];
const DOSYA = "fourpoint-crm.json";
let aes = null, zamanlayici = 0, suren = null, klasor = null, yedekGunu = "";

/** "pc": klasöre yazılıyor. "yerel": yalnızca bu tarayıcıda. "izin": klasör seçili, tarayıcı izin istiyor. "hata": klasöre yazılamadı. */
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
  const ham = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`fp-crm-yerel|${k}`));
  aes = await crypto.subtle.importKey("raw", ham, "AES-GCM", false, ["encrypt", "decrypt"]);
  birlestir(tohum);
  await yereliOku();
  klasor = await kutu("readonly", (t) => t.get("klasor")).catch(() => null) ?? null;
  await esitle();
}

// Klasörün tutamacı IndexedDB'de durur, sayfa yeniden açıldığında tekrar seçtirilmez.
const kutu = (kip, is) => new Promise((tamam, olmadi) => {
  const a = indexedDB.open("fp-crm", 1);
  a.onupgradeneeded = () => a.result.createObjectStore("ayar");
  a.onerror = () => olmadi(a.error);
  a.onsuccess = () => {
    const i = a.result.transaction("ayar", kip), s = is(i.objectStore("ayar"));
    i.oncomplete = () => { a.result.close(); tamam(s.result); };
    i.onerror = () => { a.result.close(); olmadi(i.error); };
  };
});
export const klasorOlur = "showDirectoryPicker" in window;
export const klasorAdi = () => klasor?.name ?? "";
/** Kullanıcı dokunuşuyla çağrılır: klasör seçtirir ve kayıtları oraya taşır. */
export async function klasorSec() {
  let k;
  try { k = await showDirectoryPicker({ id: "fourpoint-crm", mode: "readwrite", startIn: "documents" }); } catch (e) { if (e.name === "AbortError") return; throw e; }
  klasor = k;
  await kutu("readwrite", (t) => t.put(k, "klasor"));
  await esitle();
}
/** Tarayıcı kapanıp açılınca izin düşebilir; kullanıcı dokunuşuyla yeniden istenir. */
export async function izinAl() {
  if (klasor && (await klasor.requestPermission({ mode: "readwrite" })) === "granted") await esitle();
}
async function dosyayaYaz(yer, ad, metin) {
  const y = await (await yer.getFileHandle(ad, { create: true })).createWritable();
  await y.write(metin);
  await y.close();
}

/** Dosyadaki değişiklikleri alır, bizdekileri yazar. */
export async function esitle() {
  // Yazma sürerken yeni kayıt geldiyse o da yazılsın diye sıradaki tur beklenir.
  while (suren) await suren;
  suren = esit().finally(() => { suren = null; });
  return suren;
}
async function esit() {
  const once = durum;
  let degisti = false;
  try {
    if (!klasor) durum = "yerel";
    else if ((await klasor.queryPermission({ mode: "readwrite" })) !== "granted") durum = "izin";
    else {
      // Panel iki sekmede açıksa ikisi aynı anda yazmasın.
      await navigator.locks.request("fp-crm-dosya", async () => {
        let ham = "";
        try { ham = await (await (await klasor.getFileHandle(DOSYA)).getFile()).text(); } catch (e) { if (e.name !== "NotFoundError") throw e; }
        // Bozuk dosyanın üstüne yazılmaz: okunamazsa hata verir, kayıtlar tarayıcıda durur.
        const dosyada = ham.trim() ? oku(ham) : [];
        degisti = birlestir(dosyada);
        const d = new Map(dosyada.map((k) => [k.id, k.g]));
        const metin = yedek(), gun = new Intl.DateTimeFormat("en-CA").format(Date.now());
        if ([...K.values()].some((k) => k.g > (d.get(k.id) ?? -1))) await dosyayaYaz(klasor, DOSYA, metin);
        if (yedekGunu !== gun) { await dosyayaYaz(await klasor.getDirectoryHandle("yedek", { create: true }), `fourpoint-crm-${gun}.json`, metin); yedekGunu = gun; }
      });
      durum = "pc";
    }
  } catch (e) { console.warn("CRM klasörü:", e); durum = "hata"; }
  await yereleYaz().catch(() => {});
  if (degisti || once !== durum) for (const f of dinle) f();
}

/** Kaydı ekler ya da günceller. Ekran hemen yenilenir, dosyaya kısa bir beklemeyle yazılır. */
export function yaz(k, sessiz) {
  const y = { ...k, id: k.id ?? `k${crypto.randomUUID().replaceAll("-", "").slice(0, 16)}`, g: Math.max(Date.now(), (K.get(k.id)?.g ?? 0) + 1) };
  K.set(y.id, y);
  yereleYaz().catch(() => {});
  clearTimeout(zamanlayici);
  zamanlayici = setTimeout(esitle, 400);
  if (!sessiz) for (const f of dinle) f();
  return y;
}
export const sil = (id) => yaz({ ...K.get(id), sil: true });
export const al = (id) => { const k = K.get(id); return k && !k.sil ? k : null; };
/** Silinmiş kayıtlar dahil: sunucudan gelen bir satır daha önce alındı mı? */
export const gorulmus = (id) => K.has(id);
export const hepsi = (tur) => [...K.values()].filter((k) => k.tur === tur);
export const liste = (tur, suz = () => true) => [...K.values()].filter((k) => k.tur === tur && !k.sil && suz(k));
export const degisince = (f) => { dinle.push(f); };
export const yedek = () => JSON.stringify([...K.values()], null, 1);
function oku(metin) {
  const L = JSON.parse(metin);
  if (!Array.isArray(L) || !L.every((k) => typeof k?.id === "string" && typeof k.tur === "string" && typeof k.g === "number")) throw new Error("Bu dosya bir CRM yedeği değil.");
  return L;
}
export function yedektenAl(metin) {
  birlestir(oku(metin)); esitle(); for (const f of dinle) f();
}
