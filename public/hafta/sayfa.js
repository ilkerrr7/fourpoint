// Müşterinin haftalık planı: /hafta?k=<kod>. Plan /hafta/v/<özet>.json dosyasından, cevaplar /api/yanit'ten gelir; ikisi de linkteki kodla şifrelidir.
//
// Cevap türleri (CRM'de public/panel/crm/yanit.js okur):
//   { tur: "butce", tutar, soru: [[ad, cevap]], not }   { tur: "is", id, ad, yapildi }
//   { tur: "sonuc", hafta, yazan, randevu, gelen, satis, ciro }   { tur: "rapor", ... } CRM'den müşteriye
import { coz, ozet, sifrele, WA } from "/rapor/veri.js";
import { KISA, UZUN, duzelt, kodAc, kodBul } from "./baglanti.js";

const $ = (s) => document.querySelector(s);
const ka = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const say = (n) => Number(n).toLocaleString("tr-TR"), tl = (n) => `${say(n)} TL`;
// Linkte müşteri kodu (FP-…, 7 gün açık) ya da CRM'in kullandığı uzun kod olur. `kod` her iki durumda da planın uzun kodudur.
const arama = new URLSearchParams(location.search);
// PayTR'den dönüşte adreste kod olmaz (ödeme kuruluşuna müşteri linki verilmez), bu sekmeden okunur.
const gelen = arama.get("k") ?? (arama.has("odeme") ? sessionStorage.getItem("fp-kod") : null) ?? "";
let kod = gelen, baglanti = null;
const ajansMi = () => { try { return !!localStorage.getItem("fp-ajans"); } catch { return false; } };
const oku = async (s) => JSON.parse(new TextDecoder().decode(await coz(kod, s)));
const TZ = "Europe/Istanbul", bugun = new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(Date.now());
const gunYaz = (t, o) => new Intl.DateTimeFormat("tr-TR", { timeZone: TZ, ...o }).format(new Date(t.length === 10 ? `${t}T12:00:00+03:00` : t));
const post = async (g) => { const r = await fetch("/api/yanit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(g), cache: "no-store" }); if (!r.ok) throw new Error(r.status); return r.json(); };
const gonder = async (x) => { const { zaman } = await post({ kod, ...(await sifrele(kod, x)) }); Y.push({ ...x, zaman }); };
let P, Y = [];
const son = (tur, f = () => true) => Y.findLast((x) => x.tur === tur && f(x));

/* ---------- parçalar ---------- */
const satir = (i, g) => {
  if (i.kim === "biz") return `<li class="is"><span class="n"></span><div><small>Fourpoint</small><b>${ka(i.ad)}</b>${i.ne ? `<p>${ka(i.ne)}</p>` : ""}</div></li>`;
  const ok = son("is", (x) => x.id === i.id)?.yapildi;
  return `<li class="is${ok ? " ok" : ""}"><input type="checkbox" id="i-${i.id}" data-is="${i.id}"${ok ? " checked" : ""}><div><small>Siz</small><label for="i-${i.id}">${ka(i.ad)}</label>${i.ne ? `<p>${ka(i.ne)}</p>` : ""}${i.mesaj ? `<p class="mes">${ka(i.mesaj)}</p><button type="button" data-kopya="${ka(i.mesaj)}">Mesajı kopyala</button>` : ""}${i.link ? `<p><a href="${ka(i.link[1])}" target="_blank" rel="noopener">${ka(i.link[0])}</a></p>` : ""}</div></li>`;
};
const soru = (s, d) => s.sec
  ? `<fieldset><legend>${ka(s.ad)}</legend><div class="sec">${s.sec.map((x) => `<label><input type="radio" name="${s.k}" value="${ka(x)}"${d === x ? " checked" : ""}><span>${ka(x)}</span></label>`).join("")}</div>${s.link ? `<p class="k" style="margin-top:10px"><a href="${ka(s.link[1])}" target="_blank" rel="noopener">${ka(s.link[0])}</a></p>` : ""}</fieldset>`
  : `<div><label class="b" for="s-${s.k}">${ka(s.ad)}</label><input type="text" id="s-${s.k}" name="${s.k}" maxlength="300" placeholder="${ka(s.ipucu)}" value="${ka(d)}"></div>`;

function raporCiz() {
  const r = son("rapor");
  $("#rapor").innerHTML = r ? `<div class="rap"><h3>${ka(r.baslik)}</h3><dl>${r.sayi.map(([ad, d]) => `<div><dt>${ka(ad)}</dt><dd>${ka(d)}</dd></div>`).join("")}</dl>${r.metin.map(([ad, m]) => `<h4>${ka(ad)}</h4><p>${ka(m)}</p>`).join("")}</div>` : `<p class="k" style="margin-top:24px">${ka(P.rapor.bos)}</p>`;
}
function ciz() {
  const b = son("butce"), B = P.butce, D = Object.fromEntries(b?.soru ?? []), ozel = b && !B.secenek.includes(b.tutar), R = P.rakip, en = Math.max(...R.liste.map((x) => x.son)), s = son("sonuc") ?? {};
  $("#yol").innerHTML = [["butce", "Bütçe"], ["hafta", "Bu hafta"], ["rakip", "Rakipler"], ["ay", "Ocak"], ["sonuc", "Rapor"]].map(([k, ad]) => `<a href="#${k}">${ad}</a>`).join("");
  $("#ic").innerHTML = `<div class="on"><h1>${ka(P.baslik)}</h1><p>${ka(P.giris)}</p></div>
  <section id="butce" style="padding-top:36px"><h2>${ka(B.baslik)}</h2><p>${ka(B.giris)}</p>
  <form class="form" id="fb" novalidate><fieldset><legend>Ocak ayı toplam reklam bütçesi</legend><div class="but">${B.secenek.map((t) => `<label><input type="radio" name="tutar" value="${t}"${b?.tutar === t ? " checked" : ""}><span><b>${tl(t)}</b><i>günde yaklaşık ${say(Math.round(t / B.gun / 5) * 5)} TL</i></span></label>`).join("")}<label><input type="radio" name="tutar" value="ozel"${ozel ? " checked" : ""}><span><b>Kendim yazayım</b><i>tutar ya da not</i></span></label></div>
  <div class="kendi" ${ozel ? "" : "hidden"}><label class="b" for="kendi">Size uygun tutar (TL)</label><input type="number" inputmode="numeric" id="kendi" min="0" max="1000000" step="1" value="${ozel && b.tutar ? b.tutar : ""}"><p class="k" style="margin-top:8px">Emin değilseniz boş bırakıp aşağıya not yazın.</p></div><p id="tahmin" aria-live="polite"></p></fieldset>
  ${P.soru.filter((x) => x.sec).map((x) => soru(x, D[x.ad])).join("")}<div class="iki">${P.soru.filter((x) => !x.sec).map((x) => soru(x, D[x.ad])).join("")}</div>
  <div><label class="b" for="not">Bize notunuz</label><textarea id="not" maxlength="1500" placeholder="Aklınızda ne varsa yazın.">${ka(b?.not)}</textarea></div>
  <div class="gon"><button class="ana" type="submit">Cevabımı gönder</button><p role="status" data-durum>${b ? gonderildi(b) : ""}</p></div></form></section>
  <section id="hafta"><h2>${ka(P.hafta.baslik)}</h2><p>${ka(P.hafta.giris)}</p><ol class="gunler">${P.hafta.gun.map((g) => `<li class="gun${g.t === bugun ? " bu" : ""}"><div><b>${gunYaz(g.t, { weekday: "long" })}</b><small>${gunYaz(g.t, { day: "numeric", month: "long" })}${g.t === bugun ? ", bugün" : ""}</small></div><ul>${g.is.map((i) => satir(i, g)).join("")}</ul></li>`).join("")}</ol><p role="status" id="isd" class="hatali"></p></section>
  <section id="rakip"><h2>${ka(R.baslik)}</h2><p>${ka(R.giris)}</p><div class="rak"><div><h3>${ka(R.grafik)}</h3><ul class="cub" style="margin-top:14px">${R.liste.map((x) => `<li class="${x.biz ? "biz" : ""}"><span>${ka(x.ad)}</span><div><i${x.biz ? "" : ` style="width:calc((100% - 44px)*${x.son / en})"`}></i>${x.son}</div></li>`).join("")}</ul></div><ul class="bul">${R.bulgu.map(([ad, m]) => `<li><h3>${ka(ad)}</h3><p>${ka(m)}</p></li>`).join("")}</ul></div>
  <div class="kay" tabindex="0" role="region" aria-label="Rakip tablosu"><table><thead><tr>${R.kolon.map((x) => `<th>${ka(x)}</th>`).join("")}</tr></thead><tbody>${R.liste.map((x) => `<tr class="${x.biz ? "biz" : ""}"><td>${ka(x.ad)}</td><td>${x.puan}</td><td>${x.yorum}</td><td>${ka(x.cevap)}</td><td>${ka(x.yer)}</td></tr>`).join("")}</tbody></table></div></section>
  <section id="ay"><h2>${ka(P.ay.baslik)}</h2><p>${ka(P.ay.giris)}</p><ol class="ay">${P.ay.hafta.map(([t, ad, m, h]) => `<li><small>${ka(t)}</small><h3>${ka(ad)}</h3><p>${ka(m)}</p><b>${ka(h)}</b></li>`).join("")}</ol>
  <div class="gar"><div><h2>${ka(P.garanti.baslik)}</h2><ul>${P.garanti.liste.map((x) => `<li>${ka(x)}</li>`).join("")}</ul></div><div><h3>${ka(P.garanti.hedef)}</h3><dl>${P.garanti.sayi.map(([n, ad]) => `<div><dd>${ka(n)}</dd><dt>${ka(ad)}</dt></div>`).join("")}</dl><p>${ka(P.garanti.not)}</p><p><a href="${ka(P.garanti.link[1])}" target="_blank" rel="noopener">${ka(P.garanti.link[0])}</a></p></div></div></section>
  <section id="sonuc"><h2>${ka(P.rapor.baslik)}</h2><p>${ka(P.rapor.giris)}</p><form class="form" id="fs" novalidate><div class="son">${[["yazan", "Kaç kişi yazdı?"], ["randevu", "Kaçı randevu aldı?"], ["gelen", "Kaçı geldi?"], ["satis", "Kaç paket satıldı?"], ["ciro", "Toplam tutar (TL), isterseniz"]].map(([k, ad]) => `<label>${ad}<input type="number" inputmode="numeric" min="0" name="${k}" value="${s[k] ?? ""}"></label>`).join("")}</div><div class="gon"><button class="ana" type="submit">Sonucu gönder</button><p role="status" data-durum>${s.zaman ? gonderildi(s) : ""}</p></div></form><div id="rapor"></div><p class="k kaynak">${ka(P.kaynak)}</p></section>`;
  raporCiz(); tahmin(); izle();
}
const gonderildi = (x) => `Bize ulaştı, ${gunYaz(x.zaman, { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}. Fikriniz değişirse yeniden gönderebilirsiniz.`;
const secili = () => { const v = $("#fb input[name=tutar]:checked")?.value; return !v ? undefined : v === "ozel" ? Number($("#kendi").value) || null : Number(v); };
function tahmin() {
  const t = secili(), B = P.butce, y = $("#tahmin"), n = (m) => (t / m < 20 ? Math.round(t / m) : Math.round(t / m / 5) * 5);
  y.textContent = t === undefined ? "Bir tutara dokunun, yaklaşık kaç kişinin yazacağını gösterelim." : !t ? "" : `${tl(t)} ile ocakta ${n(B.kisi[1])} ile ${n(B.kisi[0])} arası kişinin yazmasını bekleriz. ${t === B.oneri ? B.oneriNot : B.not}`;
}
function izle() {
  const A = [...document.querySelectorAll("#yol a")], g = new IntersectionObserver((L) => { for (const x of L) if (x.isIntersecting) for (const a of A) { const b = a.hash === `#${x.target.id}`; if (b) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); } }, { rootMargin: "-30% 0px -60%" });
  for (const s of document.querySelectorAll("main>section")) g.observe(s);
}
/** Gönderilemezse yazılanlar formda kalır, aynı cevap WhatsApp'tan yollanabilir. */
async function yolla(f, x, metin) {
  const d = f.querySelector("[data-durum]"), b = f.querySelector("[type=submit]");
  b.disabled = true; d.className = ""; d.textContent = "Gönderiliyor";
  try { await gonder(x); d.textContent = gonderildi(Y.at(-1)); }
  catch { d.className = "hatali"; d.innerHTML = `Gönderilemedi. Yeniden deneyin ya da <a href="https://wa.me/${WA}?text=${encodeURIComponent(metin)}" target="_blank" rel="noopener">WhatsApp’tan yollayın</a>.`; }
  b.disabled = false;
}
const uyar = (f, m) => { const d = f.querySelector("[data-durum]"); d.className = "hatali"; d.textContent = m; };

/* ---------- olaylar ---------- */
$("#ic").addEventListener("input", (e) => { if (e.target.name === "tutar") { const o = e.target.value === "ozel"; $(".kendi").hidden = !o; if (o) $("#kendi").focus(); } if (e.target.closest("#fb")) tahmin(); });
$("#ic").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.target;
  if (f.id === "fb") {
    const t = secili(), not = $("#not").value.trim(), S = P.soru.map((s) => [s.ad, (s.sec ? f.querySelector(`[name=${s.k}]:checked`)?.value : f.elements[s.k].value.trim()) ?? ""]).filter(([, v]) => v);
    if (t === undefined && !S.length && !not) return uyar(f, "Bir bütçe seçin ya da not yazın.");
    if (t === null && !not) return uyar(f, "Tutarı ya da notunuzu yazın.");
    yolla(f, { tur: "butce", tutar: t ?? null, soru: S, not }, [`${P.ad}, ocak reklam bütçesi: ${t ? tl(t) : "seçilmedi"}`, ...S.map(([a, v]) => `${a} ${v}`), not].filter(Boolean).join("\n"));
  } else {
    const x = Object.fromEntries(["yazan", "randevu", "gelen", "satis", "ciro"].map((k) => [k, f.elements[k].value === "" ? null : Math.max(0, Number(f.elements[k].value))]));
    if (Object.values(x).every((v) => v === null)) return uyar(f, "En az bir sayı yazın.");
    yolla(f, { tur: "sonuc", hafta: P.hafta.gun[0].t, ...x }, `${P.ad}, haftanın sonucu: yazan ${x.yazan ?? "-"}, randevu ${x.randevu ?? "-"}, gelen ${x.gelen ?? "-"}, paket ${x.satis ?? "-"}`);
  }
});
$("#ic").addEventListener("change", async (e) => {
  const id = e.target.dataset.is;
  if (!id) return;
  const i = P.hafta.gun.flatMap((g) => g.is).find((x) => x.id === id), k = e.target;
  k.disabled = true; $("#isd").textContent = "";
  k.closest(".is").classList.toggle("ok", k.checked);
  try { await gonder({ tur: "is", id, ad: i.ad, yapildi: k.checked }); }
  catch { k.checked = !k.checked; k.closest(".is").classList.toggle("ok", k.checked); $("#isd").textContent = "İşaretiniz bize ulaşmadı, yeniden deneyin."; }
  k.disabled = false;
});
$("#ic").addEventListener("click", async (e) => {
  const b = e.target.closest("[data-kopya]");
  if (!b) return;
  try { await navigator.clipboard.writeText(b.dataset.kopya); b.textContent = "Kopyalandı"; } catch { getSelection().selectAllChildren(b.previousElementSibling); b.textContent = "Seçildi, kopyalayın"; }
  setTimeout(() => { b.textContent = "Mesajı kopyala"; }, 2500);
});

if (arama.has("odeme") && !location.hash) history.replaceState(null, "", "#sozlesme");
try {
  if (KISA.test(duzelt(gelen))) { const a = await kodAc(gelen); kod = a.uzun; baglanti = { kod: duzelt(gelen), biter: a.biter }; }
  if (!UZUN.test(kod)) throw new Error("kod");
  // Müşteri kodu verilmişse uzun link artık yalnız CRM'in açıldığı tarayıcıda açılır.
  if (!baglanti) { const k = await kodBul(kod, await ozet(kod)); if (k) { if (!ajansMi()) throw Object.assign(new Error("eski link"), { sure: true }); baglanti = { kod: k }; } }
  const [p, y, G] = await Promise.all([fetch(`/hafta/v/${await ozet(kod)}.json`).then((r) => (r.ok ? r.json() : Promise.reject(r.status))).then(oku), post({ kodlar: [kod] }).catch(() => ({})), ozet(kod).then((o) => fetch(`/hafta/v/${o}.g.json`)).then((r) => (r.ok ? r.json().then(oku) : null)).catch(() => null)]);
  P = p; P.uzunKod = kod; if (baglanti) P.musteriKodu = baglanti.kod; Y = (await Promise.all((y[kod] ?? []).map(async (x) => ({ ...(await oku(x)), zaman: x.zaman })).map((x) => x.catch(() => null)))).filter(Boolean);
  if (P.surum === 2) await (await import({ kanal: "/hafta/kanal.js", sozlesme: "/hafta/musteri.js" }[P.tur] ?? "/hafta/takip.js")).ac({ P, Y, G, kod, gonder, bugun });
  else {
  document.title = `${P.ad}, haftalık plan`;
  ciz(); document.body.className = "";
  }
  if (baglanti?.biter) { const f = document.querySelector("footer.alt .w") ?? $("#ic"), n = document.createElement("p"); n.textContent = `Bu bağlantı ${gunYaz(baglanti.biter, { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })} saatine kadar açık.`; f?.append(n); }
  if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
} catch (e) { console.error(e); document.body.className = "yok"; const h = $(".hata"); if (h) { if (e.sure) { h.querySelector("h1").textContent = "Bağlantının süresi doldu"; h.querySelector("p").textContent = "Bize yazın, sayfanızı yeniden açalım."; } h.hidden = false; } }
