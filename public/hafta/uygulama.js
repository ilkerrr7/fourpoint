// Sayfanın telefona uygulama olarak eklenmesi ve logo animasyonlu açılış. Manifest müşterinin kendi linkiyle açılır (/api/uygulama?k=…), simge public/icons içindedir.
const ekli = () => matchMedia("(display-mode:standalone)").matches || navigator.standalone === true, KOD = /^[A-Za-z0-9-]{4,60}$/;
let istem = null, yenile = () => {};
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); istem = e; yenile(); });
addEventListener("appinstalled", () => { istem = null; yenile(); });
export function manifestKur(k) { if (!KOD.test(k)) return; const l = document.createElement("link"); l.rel = "manifest"; l.href = `/api/uygulama?k=${encodeURIComponent(k)}`; document.head.append(l); }

/** Açılış animasyonu bir turunu bitirince kapanır. hemen: hata ekranı beklemesin. */
export function acilisKapat(hemen) {
  const a = document.querySelector("#acilis"); if (!a) return;
  setTimeout(() => { a.classList.add("git"); setTimeout(() => a.remove(), 320); }, hemen ? 0 : Math.max(0, 1100 - performance.now()));
}
/** Bugün sekmesinin sonunda "telefonunuza ekleyin" satırı. Uygulama olarak açıldıysa görünmez. */
export function ekleKur() {
  const yer = document.querySelector("#bugun"); if (!yer) return;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1), android = /Android/.test(navigator.userAgent);
  const k = document.createElement("div"); k.className = "w uyg"; yer.append(k);
  yenile = () => {
    k.hidden = ekli() || !(istem || ios || android);
    k.innerHTML = `<img src="/icons/icon-192.png" width="64" height="64" alt=""><div><b>Bu sayfayı uygulama olarak ekleyin</b><p>${istem ? "Ana ekranınıza Four Point simgesi gelir, tek dokunuşla açılır." : ios ? "Safari’de paylaş simgesine dokunun, sonra “Ana Ekrana Ekle”yi seçin." : "Tarayıcının üç nokta menüsünden “Ana ekrana ekle”yi seçin."}</p></div>${istem ? `<button type="button" class="birinci">Ekleyin</button>` : ""}`;
  };
  k.addEventListener("click", async (e) => { if (!e.target.closest("button") || !istem) return; const i = istem; istem = null; i.prompt(); await i.userChoice.catch(() => {}); yenile(); });
  yenile();
}
