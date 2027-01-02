// CRM giriş şifresi: kişi kendi belirler, istediğinde değiştirir. Şifre kodda durmaz ve tarayıcıdan çıkmaz.
// Şifreden iki parça türetilir: ilki sunucuya girişi kanıtlar, ikincisi panel anahtarını açar. Sunucu: araclar/giris.
import { $ } from "./ortak.js";
const enc = new TextEncoder(), b64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b))), coz64 = (s) => Uint8Array.from(atob(s), (x) => x.charCodeAt(0));
const rast = (n) => crypto.getRandomValues(new Uint8Array(n)), EN_AZ = 10;
const sor = (govde, anahtar) => fetch("/api/panel/giris", { method: "POST", headers: { "Content-Type": "application/json", ...(anahtar && { Authorization: `Bearer ${anahtar}` }) }, body: JSON.stringify(govde), cache: "no-store" }).then(async (r) => ({ kod: r.status, ...(await r.json()) })).catch(() => ({ kod: 0 }));
async function turet(sifre, s) {
  const k = await crypto.subtle.importKey("raw", enc.encode(sifre.normalize("NFC")), "PBKDF2", false, ["deriveBits"]);
  const b = new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: coz64(s), iterations: 600_000 }, k, 512));
  return { g: [...b.slice(0, 32)].map((x) => x.toString(16).padStart(2, "0")).join(""), aes: await crypto.subtle.importKey("raw", b.slice(32), "AES-GCM", false, ["encrypt", "decrypt"]) };
}
/** Şifre belirlenmiş mi: true, false ya da okunamadıysa null. */
export const sifreVarMi = async () => { const y = await sor({ is: "tuz" }); return y.kod === 200 ? !!y.s : null; };
/** Şifreyle panel anahtarını açar: { k } ya da { hata: "sifre" | "yok" | "cok" | "ag" }. */
export async function sifreCoz(sifre) {
  const t = await sor({ is: "tuz" });
  if (t.kod !== 200) return { hata: "ag" };
  if (!t.s) return { hata: "yok" };
  const { g, aes } = await turet(sifre, t.s), y = await sor({ is: "ac", g });
  if (y.kod !== 200) return { hata: y.kod === 401 ? "sifre" : y.kod === 429 ? "cok" : "ag" };
  return { k: new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: coz64(y.v) }, aes, coz64(y.c))) };
}
async function kur(sifre, anahtar) {
  const s = b64(rast(16)), iv = rast(12), { g, aes } = await turet(sifre, s);
  return (await sor({ is: "kur", s, g, v: b64(iv), c: b64(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, aes, enc.encode(anahtar))) }, anahtar)).tamam === true;
}
/** Okunurken karışmayan harflerle 16 haneli öneri (yaklaşık 79 bit). */
const oner = () => { const H = "abcdefghjkmnpqrstuvwxyz23456789"; let o = ""; while (o.length < 16) for (const x of rast(32)) if (x < 248 && o.length < 16) o += H[x % 31]; return o.match(/.{4}/g).join("-"); };

/** Şifre belirleme penceresi. `bitti`: kayıttan sonra çağrılır. */
export function sifreEkrani(anahtar, varMi, bitti) {
  let d = $("#sifrek");
  if (!d) { d = document.createElement("dialog"); d.id = "sifrek"; d.setAttribute("aria-labelledby", "sifrekb"); document.body.append(d); }
  d.innerHTML = `<form><h2 id="sifrekb">${varMi ? "Şifreyi değiştir" : "Kendi şifreni belirle"}</h2>
    <p>En az ${EN_AZ} karakter. Şifreyi biz göremeyiz, bir yere not et. Unutursan panel bağlantınla girip yenisini belirlersin.</p>
    <input type="text" name="username" value="Fourpoint CRM" autocomplete="username" hidden>
    <label for="sy1">Yeni şifre</label><input id="sy1" type="password" autocomplete="new-password" minlength="${EN_AZ}" maxlength="100" required autocapitalize="off" spellcheck="false">
    <label for="sy2">Yeni şifre, bir daha</label><input id="sy2" type="password" autocomplete="new-password" maxlength="100" required autocapitalize="off" spellcheck="false">
    <label class="hat"><input type="checkbox" id="syg"> Şifreyi göster</label>
    <p role="alert" id="syh"></p>
    <div class="sdg"><button class="ana" type="submit">Kaydet</button><button type="button" id="syo">Güçlü şifre öner</button><button type="button" id="syk">Vazgeç</button></div></form>`;
  const [a, b, h, goster] = ["#sy1", "#sy2", "#syh", "#syg"].map((x) => $(x)), gor = () => { a.type = b.type = goster.checked ? "text" : "password"; };
  goster.onchange = gor;
  $("#syo").onclick = () => { a.value = b.value = oner(); goster.checked = true; gor(); h.textContent = "Kaydetmeden önce bu şifreyi not et."; };
  $("#syk").onclick = () => d.close();
  d.onclose = () => { d.innerHTML = ""; };
  d.querySelector("form").onsubmit = async (e) => {
    e.preventDefault();
    const p = a.value.trim(), dg = e.submitter ?? $("#sifrek .ana");
    if (p.length < EN_AZ) { h.textContent = `Şifre en az ${EN_AZ} karakter olmalı.`; return; }
    if (p !== b.value.trim()) { h.textContent = "İki şifre aynı değil."; return; }
    dg.disabled = true; h.textContent = "Kaydediliyor…";
    const tamam = await kur(p, anahtar).catch(() => false);
    dg.disabled = false;
    if (!tamam) { h.textContent = "Kaydedilemedi, birazdan tekrar dene."; return; }
    d.querySelector("form").innerHTML = `<h2 id="sifrekb">Şifren kaydedildi</h2><p role="status">Bundan sonra fourpointmedya.com/panel adresine bu şifreyle girersin.</p><div class="sdg"><button class="ana" type="button">Tamam</button></div>`;
    d.querySelector(".ana").onclick = () => d.close(); d.querySelector(".ana").focus(); bitti();
  };
  d.showModal(); a.focus();
}
