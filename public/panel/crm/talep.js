// Gelen talepler: site formu ve Fourpoint'in WhatsApp hattı. Her talep "Fourpoint" adayı (`lead`, aşama "yeni") olur, geldiği kanal üstünde yazar.
// Talepler Cloudflare'de şifreli bekler (araclar/talep). Özel anahtar hiçbir yerde durmaz, panel şifresinden burada türetilir.
// Panel şifresi değişirse açık anahtar da değişir: ACIK burada ve Worker'da yenilenir.
import { ka, goreli, waNo, zaman } from "../ortak.js";
import { al, gorulmus, hepsi, liste, yaz } from "./depo.js";
import { O, musteriler } from "./ortam.js";

const ACIK = "BIVY0qbKUaK3BfWhhWnLzLV6AJArIQCY1vqSrAGDml3o6JnT2MFUyfWZIsOdixHHaxiTcn319Wr9IT3VpLIjEqY=", ARA = 60_000;
const coz64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const url64 = (b) => btoa(String.fromCharCode(...b)).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
const ecdh = { name: "ECDH", namedCurve: "P-256" };
let ozel = null, sifre = "", son = 0, sonBakis = 0, sorun = false, suruyor = false;

async function ozelAnahtar(k) {
  const T = new TextEncoder(), ham = await crypto.subtle.importKey("raw", T.encode(k), "PBKDF2", false, ["deriveBits"]);
  const d = new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: T.encode("fp-talep-1"), iterations: 100_000 }, ham, 256)), A = coz64(ACIK);
  return crypto.subtle.importKey("jwk", { kty: "EC", crv: "P-256", d: url64(d), x: url64(A.slice(1, 33)), y: url64(A.slice(33)) }, ecdh, false, ["deriveBits"]);
}
async function ac(r) {
  const A = await crypto.subtle.importKey("raw", coz64(r.e), ecdh, false, []);
  const ortak = await crypto.subtle.deriveBits({ name: "ECDH", public: A }, ozel, 256);
  const aes = await crypto.subtle.importKey("raw", await crypto.subtle.digest("SHA-256", ortak), "AES-GCM", false, ["decrypt"]);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: coz64(r.v) }, aes, coz64(r.c))));
}

const YOL = { form: "Site formu", whatsapp: "WhatsApp" };
/** Kanal adından adayın "Nereden geldi" seçeneği. */
function kaynak(x) {
  const a = x.kanal.ad;
  return /reklam/.test(a) && !/Google/.test(a) ? "reklam" : /^Instagram/.test(a) ? "instagram" : /^Facebook$/.test(a) ? "facebook" : /^Google/.test(a) ? "google" : a === "WhatsApp" && !x.kanal.site ? "whatsapp" : x.kanal.site ? "site" : "diger";
}
/** "Site formu, Instagram" */
const gelis = (x) => [YOL[x.yol] + (x.yol === "whatsapp" && x.kanal.site ? " (siteden)" : ""), x.kanal.ad !== YOL[x.yol] && x.kanal.ad, x.kanal.kampanya].filter(Boolean).join(", ");
const telNo = (t) => waNo(t) || String(t ?? "").replace(/\D/g, "");

/** Satırı kayda çevirir. Müşterinin ya da ekibin numarasıysa, ya da kişi daha önce silindiyse aday açılmaz. */
function isle(id, zamani, x) {
  const no = telNo(x.tel), ayni = (k) => no && telNo(k.tel) === no;
  const kayit = {
    id, tur: "lead", m: "Fourpoint", asama: "yeni", ad: x.isletme || x.ad || x.tel, tel: waNo(x.tel) ? x.tel : x.tel && `+${no}`, eposta: x.eposta || null, kaynak: kaynak(x), gelis: gelis(x), geldi: zamani,
    ilgi: x.metin.slice(0, 120) || null,
    not: [x.isletme && x.ad && `Yetkili: ${x.ad}`, x.sektor && `Sektör: ${x.sektor}`, x.butce && `Aylık reklam bütçesi: ${x.butce}`, x.metin && `Mesaj: ${x.metin}`, x.kanal.sayfa && `Siteye girdiği sayfa: ${x.kanal.sayfa}`, x.kanal.adres && `Reklam: ${x.kanal.adres}`].filter(Boolean).join("\n"),
  };
  if (x.yol === "whatsapp" && (musteriler().some(ayni) || liste("ekip").some(ayni) || hepsi("lead").some((k) => k.sil && ayni(k)))) { yaz({ ...kayit, sil: true }, true); return null; }
  const var_ = liste("lead", (k) => k.m === "Fourpoint" && k.asama !== "kazanildi" && k.asama !== "kayip" && ayni(k))[0];
  if (var_) {
    // Aynı kişi ikinci kanaldan da yazdı: yeni kart açılmaz, kartına eklenir.
    yaz({ ...kayit, sil: true }, true);
    return yaz({ ...var_, eposta: var_.eposta ?? kayit.eposta, gelis: var_.gelis ?? kayit.gelis, geldi: zamani, not: [var_.not, `${zaman(zamani)}, ${kayit.gelis}: ${x.metin}`].filter(Boolean).join("\n") }, true);
  }
  return yaz(kayit, true);
}

async function bak() {
  if (!ozel || !O.D || suruyor || document.activeElement?.matches("#crm input,#crm textarea") || document.querySelector("#kutu")?.open) return;
  suruyor = true;
  try {
    const r = await fetch("/api/panel/talep", { method: "POST", headers: { Authorization: `Bearer ${sifre}`, "Content-Type": "application/json" }, body: JSON.stringify({ son }), cache: "no-store" });
    if (!r.ok) throw new Error(r.status);
    const yeni = [];
    for (const s of await r.json()) {
      const id = `t-${s.id}`;
      if (!gorulmus(id)) {
        const x = await ac(s).catch(() => null);
        if (x) { const k = isle(id, s.zaman, x); if (k) yeni.push(k); } else console.warn("Talep açılamadı:", s.id);
      }
      son = s.id;
    }
    const degisti = sorun || !sonBakis; sorun = false; sonBakis = Date.now();
    if (yeni.length) {
      yaz(al(yeni.at(-1).id));
      if ("Notification" in window && Notification.permission === "granted") {
        const k = yeni.at(-1), n = new Notification(yeni.length > 1 ? `${yeni.length} yeni talep` : `Yeni talep: ${k.ad}`, { body: [k.gelis, k.ilgi].filter(Boolean).join("\n"), icon: "/panel/logo.svg", tag: "fp-talep" });
        n.onclick = () => { focus(); location.hash = "potansiyel"; n.close(); };
      }
    } else if (degisti) kutuYenile();
  } catch (e) { sorun = true; kutuYenile(); console.warn("Talepler:", e); } finally { suruyor = false; }
}

const yeniler = () => liste("lead", (k) => k.geldi && k.asama === "yeni");
export const talepSatiri = (k) => (k.gelis ? `<small>${ka(k.gelis)}, ${goreli(k.geldi)}</small>` : "");
const ic = () => `<span>${sorun ? `<span class="kirmizi">Yeni taleplere ulaşılamadı, bir dakikaya yeniden bakılacak.</span>` : sonBakis ? "Site formu ve WhatsApp’tan gelenler buraya düşer. Panel açıkken dakikada bir bakılır." : "Yeni taleplere bakılıyor."}</span>${"Notification" in window && Notification.permission === "default" ? `<button type="button" data-is="talep-izin">Bilgisayara bildirim gelsin</button>` : ""}`;
export const talepKutusu = () => `<div class="dugmeler sol" id="talepk" style="margin:-6px 0 16px">${ic()}</div>`;
const kutuYenile = () => { const d = document.getElementById("talepk"); if (d) d.innerHTML = ic(); };

export default {
  kur(k) {
    sifre = k;
    ozelAnahtar(k).then((a) => { ozel = a; bak(); setInterval(bak, ARA); addEventListener("focus", () => { if (Date.now() - sonBakis > 15_000) bak(); }); })
      .catch((e) => { sorun = true; console.warn("Talep anahtarı:", e); });
  },
  eylem: { "talep-izin": async () => { await Notification.requestPermission(); kutuYenile(); } },
  uyari: () => yeniler().map((k) => ({ o: 0.5, ad: k.ad, b: `Yeni talep, ${k.gelis}`, a: k.ilgi || zaman(k.geldi), crm: 1 })),
};
