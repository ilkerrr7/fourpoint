// WhatsApp mesajındaki ya da CRM'deki bağlantıdan açılan dosya sayfası. Yalnız bilinen görsel ve video türleri gösterilir, gerisi indirilir.
import { ac } from "./dosya-sakla.js";
const $ = (s) => document.querySelector(s), HATA = { bag: "Bağlantı eksik. Mesajdaki bağlantının tamamını açın.", yok: "Bu dosya artık burada değil. Gönderilen dosyalar 72 saat sonra silinir.", ag: "Dosyaya ulaşılamadı. Bağlantınızı kontrol edip sayfayı yenileyin." };
async function goster() {
  try {
    const d = await ac(location.hash.slice(1), (o) => ($("#durum").textContent = `Yükleniyor, yüzde ${Math.round(o * 100)}`));
    const gor = /^image\/(jpeg|png|webp|gif|avif)$/.test(d.tur), vid = /^video\/(mp4|quicktime|webm|3gpp|x-m4v)(;|$)/.test(d.tur), ses = /^audio\/(mp4|webm|ogg|mpeg|x-m4a|aac|wav)(;|$)/.test(d.tur), u = URL.createObjectURL(new Blob(d.veri, { type: gor || vid || ses ? d.tur : "application/octet-stream" }));
    $("#ad").textContent = d.ad; $("#durum").textContent = d.boyut < 1e6 ? `${Math.max(1, Math.round(d.boyut / 1e3))} KB` : `${(d.boyut / 1e6).toLocaleString("tr-TR", { maximumFractionDigits: 1 })} MB`;
    if (gor || vid || ses) { const e = document.createElement(gor ? "img" : vid ? "video" : "audio"); if (!gor) { e.controls = true; e.playsInline = true; } else e.alt = d.ad; e.src = u; $("#ic").replaceChildren(e); }
    const a = $("#indir"); a.href = u; a.download = d.ad; a.hidden = false;
  } catch (e) { $("#ad").textContent = "Dosya açılamadı"; $("#durum").textContent = HATA[e.message] ?? "Bağlantı bozuk ya da eksik."; }
}
addEventListener("hashchange", () => location.reload()); goster();
