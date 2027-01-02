// Kayıtlar sekmesi: yapılan her iş, verilen her cevap tarih sırasıyla. Müşterinin cevapları sunucudan (Y), bizim işlerimiz plandan (P.kayit),
// haftalık sonuçlardan (P.sonuc) ve CRM'den yazılan { tur: "kayit" | "rapor" | "ajans" } kayıtlarından gelir. Hiçbiri elle çoğaltılmaz.
// Satır: { t: "2027-01-01" ya da ISO zaman, kim: "biz" | "siz", grup: "is" | "onay" | "rapor", ad, ne, uzun: [[başlık, metin]] }
import { acilKayit } from "./aciller.js";
const ka = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const say = (n) => Math.round(n).toLocaleString("tr-TR"), tl = (n) => `${say(n)} TL`, TZ = "Europe/Istanbul";
const gun = (t) => (t.length === 10 ? t : new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date(t))), saat = (t) => (t.length === 10 ? "" : new Date(t).toLocaleTimeString("tr-TR", { timeZone: TZ, hour: "2-digit", minute: "2-digit" }));
const yaz = (t, o) => new Intl.DateTimeFormat("tr-TR", { timeZone: "UTC", ...o }).format(new Date(`${t}T12:00Z`));
const SUZ = [["", "Hepsi"], ["biz", "Four Point"], ["siz", "Siz"], ["onay", "Onay ve sözleşme"], ["rapor", "Raporlar"]], ILK = 25;

export function kayitlar({ P, Y, aralik, haftaAd, ekle }) {
  const L = [...(P.kayit ?? []).map((k) => ({ kim: "biz", grup: "is", ...k })), ...acilKayit(P, Y)];
  for (const x of P.rapor ?? []) L.push({ t: x.t, kim: "biz", grup: "rapor", ad: x.baslik, ne: x.sayi.map(([a, d]) => `${a}: ${d}`).join(", "), uzun: x.metin });
  for (const x of P.sonuc ?? []) L.push({ t: ekle(x.bit, 1), kim: "biz", grup: "rapor", ad: `${aralik(x.t, x.bit)} sonuçları`, ne: `${tl(x.harcama)} harcandı, ${say(x.yazan)} kişi yazdı, kişi başı ${tl(x.harcama / x.yazan)}.` });
  // Aynı gün aynı iş birkaç kez işaretlenip kaldırıldıysa yalnız son hâli yazılır.
  const sonIs = new Map(); Y.forEach((y, i) => y.tur === "is" && sonIs.set(`${y.id}|${gun(y.zaman)}`, i));
  Y.forEach((y, i) => {
    const s = (ad, ne, x = {}) => L.push({ t: y.zaman, kim: "siz", grup: "is", ad, ne, ...x });
    if (y.tur === "butce") {
      if (y.tutar) s("Haftanın bütçesini onayladınız", y.hafta ? `${haftaAd(y.hafta)}, ${tl(y.tutar)}` : tl(y.tutar), { grup: "onay" });
      if (y.soru?.length || y.not) s("Cevabınızı gönderdiniz", [...(y.soru ?? []).map(([a, c]) => `${a}: ${c}`), y.not].filter(Boolean).join(". "), { grup: "onay" });
    } else if (y.tur === "is") { if (sonIs.get(`${y.id}|${gun(y.zaman)}`) === i && y.yapildi) s(y.ad, "Yaptığınızı işaretlediniz"); }
    else if (y.tur === "sonuc") s("Satış sayılarınızı yazdınız", [["randevu", "randevu"], ["gelen", "gelen"], ["satis", "satış"]].filter(([k]) => y[k] != null).map(([k, a]) => `${say(y[k])} ${a}`).concat(y.ciro != null ? tl(y.ciro) : []).join(", "));
    else if (y.tur === "sozlesme") s("Sözleşmeyi imzaladınız", `${y.v.ay} ay, sözleşme no ${y.v.no}`, { grup: "onay" });
    else if (y.tur === "cevap") for (const x of y.L) s(`Cevap gönderdiniz: ${x.ad}`, [x.not, x.dosya?.length && `${x.dosya.length} dosya`].filter(Boolean).join(", "));
    else if (y.tur === "medya") s(y.L.length === 1 && y.L[0].kayit ? `${y.L[0].tur.startsWith("video/") ? "Görüntülü" : "Sesli"} not bıraktınız` : `Medya havuzuna ${y.L.length} dosya eklediniz`, [...new Set(y.L.map((d) => d.not || (d.kayit ? d.konu : d.ad)))].slice(0, 4).join(", "));
    else if (y.tur === "medyasil") s("Medya havuzundan dosya sildiniz", y.ad);
    else if (y.tur === "aynot") s("Aylık plana not yazdınız", y.not);
    else if (y.tur === "odemegunu") s("Ödeme gününüzü seçtiniz", `Ayın ${y.gun}. günü`, { grup: "onay" });
    else if (y.tur === "ajans") { const a = { imza: ["Sözleşmeyi imzaladık", "İki tarafın imzası tamam"], odeme: ["Ödemeniz ulaştı", "Hizmet başladı"], iptal: ["Sözleşme yeniden imzaya açıldı", ""] }[y.olay]; if (a) s(a[0], a[1], { kim: "biz", grup: "onay" }); }
    else if (y.tur === "rapor") s(y.baslik, (y.sayi ?? []).map(([a, d]) => `${a}: ${d}`).join(", "), { kim: "biz", grup: "rapor", uzun: y.metin });
    else if (y.tur === "kayit") s(y.ad, y.ne, { kim: "biz" });
  });
  // Saati olmayan kayıt günün sonunda durur.
  return L.map((k, i) => ({ ...k, g: gun(k.t), s: saat(k.t), i })).sort((a, b) => (a.g !== b.g ? (a.g < b.g ? 1 : -1) : a.s !== b.s ? (a.s < b.s ? 1 : -1) : b.i - a.i));
}

export function kayitKur({ veri, bugun }) {
  const kok = document.querySelector("#kyt"); let suz = "", hepsi = false;
  const uyar = (k) => !suz || (suz === "biz" || suz === "siz" ? k.kim === suz : k.grup === suz);
  function ciz() {
    const L = veri().filter((k) => k.g <= bugun), F = L.filter(uyar), G = hepsi ? F : F.slice(0, ILK), gunler = [...new Set(G.map((k) => k.g))];
    kok.innerHTML = `<div class="hs" role="group" aria-label="Kayıtları süzün">${SUZ.map(([k, a]) => `<button type="button" data-suz="${k}" aria-pressed="${k === suz}">${a} <small>${k ? L.filter((x) => (k === "biz" || k === "siz" ? x.kim === k : x.grup === k)).length : L.length}</small></button>`).join("")}</div>
    ${G.length ? `<ol class="kyg">${gunler.map((g) => `<li class="gun${g === bugun ? " bu" : ""}"><div><b>${yaz(g, { day: "numeric", month: "long" })}</b><span class="not">${yaz(g, { weekday: "long", year: "numeric" })}</span></div><ul>${G.filter((k) => k.g === g).map((k) => `<li class="ky ${k.kim}"><i></i><div><p class="not">${[k.s, k.kim === "biz" ? "Four Point" : "Siz"].filter(Boolean).join(", ")}</p><b>${ka(k.ad)}</b>${k.ne ? `<p>${ka(k.ne)}</p>` : ""}${k.uzun?.length ? `<details><summary>Raporu okuyun</summary>${k.uzun.map(([a, m]) => `<h4>${ka(a)}</h4><p>${ka(m)}</p>`).join("")}</details>` : ""}</div></li>`).join("")}</ul></li>`).join("")}</ol>` : `<p class="bosk">Bu başlıkta henüz kayıt yok.</p>`}
    ${F.length > G.length ? `<button type="button" data-hepsi>Daha eski ${F.length - G.length} kaydı göster</button>` : ""}`;
  }
  kok.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.suz != null) { suz = b.dataset.suz; hepsi = false; } else hepsi = true; ciz(); kok.querySelector(`[data-suz="${suz}"]`)?.focus({ preventScroll: true }); });
  ciz(); return { ciz };
}
