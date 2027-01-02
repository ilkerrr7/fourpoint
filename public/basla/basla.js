import { EKRAN } from "./ekran.js";
import { ADIM, SORU } from "./adimlar.js";
// Müşteriye özel link: /basla#ad=…&adim=ortak,odeme&son=2027-01-08&ek=istek|istek. # sonrası sunucuya gitmez. Hazırlama ekranı: /basla#hazirla
// Müşteri sayfasındaki Yardım sekmesi ayrıca haric=adım,adım (gizlenecekler) ve git=adım (doğrudan açılacak) gönderir.
const WA = "905433082859", $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
const ka = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const temiz = (s, n) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, n);
const ana = $("#ana");
let L, D, ANAHTAR;

function oku() {
  const p = new URLSearchParams(location.hash.slice(1)), g = new Date(`${p.get("son")}T12:00:00`);
  L = {
    hazirla: p.has("hazirla"), ad: temiz(p.get("ad"), 60), son: isNaN(g) ? "" : g.toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "long" }),
    git: p.get("git"), haric: (p.get("haric") ?? "").split(","),
    adim: (p.get("adim") ?? "").split(",").filter((x) => ADIM.some((a) => a.id === x)),
    ek: (p.get("ek") ?? "").split("|").map((x) => temiz(x, 160)).filter(Boolean).slice(0, 12),
  };
  ANAHTAR = `fp-basla:${L.ad}`;
  const bos = { c: {}, d: {}, ek: {}, not: "", kim: "", tel: "", ad: L.ad };
  try { D = { ...bos, ...JSON.parse(localStorage.getItem(ANAHTAR) ?? "{}") }; } catch { D = bos; }
}
const sakla = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(D)); } catch { /* gizli pencere */ } };
const secili = () => ADIM.filter((a) => (!L.adim.length || L.adim.includes(a.id)) && !L.haric.includes(a.id));
// Linkte seçilen adımlar her zaman görünür; seçim yoksa cevaplara göre süzülür.
const liste = () => [...secili().filter((a) => L.adim.length || !a.kosul || a.kosul(D.c) || a.id === L.git), ...(L.ek.length ? [{ id: "ek", ad: "Sizden istediklerimiz", kisa: "Size özel istekler", dk: 3 }] : [])];
const sorular = () => SORU.filter(([k]) => !L.adim.length || (k === "reklam" && L.adim.includes("odeme")));
const wa = (m) => `https://wa.me/${WA}?text=${encodeURIComponent(m)}`;
const kimim = () => `Merhaba, ben ${temiz(D.ad, 60) || "(işletme adınızı yazın)"}.`;
const duyur = (m) => { const e = $("#duyur"); e.textContent = m; e.classList.add("ac"); clearTimeout(duyur.t); duyur.t = setTimeout(() => e.classList.remove("ac"), 2600); };
async function kopyala(m, ne) {
  try { await navigator.clipboard.writeText(m); duyur(ne); } catch {
    const t = Object.assign(document.createElement("textarea"), { value: m }); document.body.append(t); t.select();
    const ok = document.execCommand("copy"); t.remove(); duyur(ok ? ne : "Kopyalanamadı, yazıyı basılı tutup kopyalayın");
  }
}
const ust = () => { const S = liste(), n = S.filter((a) => D.d[a.id] === "ok").length; $("#ilerle").textContent = D.basladi && !L.hazirla ? `${n} / ${S.length} tamam` : ""; };
const ciz = (html, odak = true) => { ana.innerHTML = html; ust(); if (odak) { scrollTo(0, 0); ana.focus({ preventScroll: true }); } };

function giris() {
  const Q = sorular();
  ciz(`<section class="giris"><div><h1>${L.ad ? `${ka(L.ad)} için başlangıç` : "Hesaplarınızı bize nasıl açarsınız?"}</h1>
    <p class="buyuk">Sizi adım adım götürüyoruz. Şifre vermeniz gerekmez, hesaplarınız sizin kalır.${L.son ? ` <b>${ka(L.son)}</b> gününe kadar tamamlarsanız planımız aksamaz.` : ""}</p>
    <div class="guven"><h2>Sizden hiç istemeyeceğimiz üç şey</h2><p>Şifreniz, telefonunuza gelen doğrulama kodu ve kart numaranız. Bizim adımıza biri isterse vermeyin, bize haber verin.</p></div></div>
    <form id="f">${L.ad ? "" : `<label class="isim">İşletmenizin adı<input id="ad" maxlength="60" autocomplete="organization" value="${ka(D.ad)}"></label>`}
    ${Q.map(([k, s, a, c]) => `<fieldset><legend>${s}</legend>${a ? `<p>${a}</p>` : ""}<div class="sec">${c.map((x) => `<label><input type="radio" name="${k}" value="${x}"${D.c[k] === x ? " checked" : ""}><span>${x}</span></label>`).join("")}</div></fieldset>`).join("")}
    <button class="ana">${Q.length ? "Adımlarımı göster" : "Başlayın"}</button></form></section>`);
  $("#f").onsubmit = (e) => { e.preventDefault(); D.c = Object.fromEntries(new FormData(e.target)); if ($("#ad")) D.ad = temiz($("#ad").value, 60); D.basladi = 1; sakla(); yol(); };
}

function yol() {
  const S = liste(), dk = S.filter((a) => D.d[a.id] !== "ok").reduce((t, a) => t + a.dk, 0), ilk = S.find((a) => !D.d[a.id]);
  ciz(`<section class="dar"><h1>${dk ? `${S.length} adım, kalan süre yaklaşık ${dk} dakika` : "Hepsi tamam"}</h1><p class="buyuk">${dk ? "İstediğiniz yerde bırakın. Kaldığınız yer bu cihazda saklanır." : "Son olarak bize haber verin, hesapları kontrol edelim."}</p>
    <ol class="yol">${S.map((a, i) => `<li class="${D.d[a.id] ?? ""}"><button type="button" data-adim="${a.id}"><i>${D.d[a.id] === "ok" ? "✓" : i + 1}</i><span><b>${a.ad}</b><small>${D.d[a.id] === "ok" ? "Tamam" : D.d[a.id] === "yardim" ? "Yardım bekliyor" : `${a.dk} dakika`}</small></span></button></li>`).join("")}</ol>
    <div class="alt">${ilk ? `<button type="button" class="ana" data-adim="${ilk.id}">${S.some((a) => D.d[a.id]) ? "Kaldığım yerden devam" : "İlk adıma başla"}</button>` : ""}<button type="button" class="${ilk ? "" : "ana"}" data-git="ozet">Bize haber verin</button><button type="button" class="yazi" data-git="giris">Cevaplarımı değiştir</button></div></section>`);
}

function adim(id) {
  const S = liste(), i = S.findIndex((a) => a.id === id), a = S[i]; if (!a) return yol();
  ciz(`<section class="dar adim"><button type="button" class="yazi" data-git="yol">Bütün adımlar</button><p class="kac">Adım ${i + 1} / ${S.length}</p><h1>${a.ad}</h1>
    ${id === "ek" ? `<p>Hazır olanları işaretleyin. Cevabınızı yanına yazabilirsiniz, en sonda tek mesajla bize gelir.</p><ul class="ek">${L.ek.map((x, n) => `<li><label><input type="checkbox" data-ek="${n}"${D.ek[n]?.ok ? " checked" : ""}><span>${ka(x)}</span></label><textarea data-ekn="${n}" maxlength="400" rows="2" aria-label="${ka(x)} için cevabınız" placeholder="Cevabınız">${ka(D.ek[n]?.c ?? "")}</textarea></li>`).join("")}</ul>` : a.html(D.c)}
    ${a.ekran ? `<div class="sim" id="sim"></div><h2>Şimdi gerçeğini yapın</h2>` : ""}${a.son?.(D.c) ?? ""}
    <div class="alt son"><button type="button" class="ana" data-bitti="${id}">Bunu tamamladım</button><a class="iki" data-takildi="${id}" href="${wa(`${kimim()} Başlangıç rehberinde “${a.ad}” adımında takıldım. Ekran görüntüsünü gönderiyorum.`)}" target="_blank" rel="noopener noreferrer">Takıldım, yardım isteyeyim</a><button type="button" class="yazi" data-sonra="${i + 1}">Sonra yaparım</button></div></section>`);
  $$("[data-yaz]").forEach((e) => { e.href = wa(`${kimim()} ${e.dataset.yaz}`); });
  if (a.ekran) sim($("#sim"), EKRAN[a.ekran]);
  const k = $("#site-kim"), t = $("#site-tel"); if (k) { k.value = D.kim; t.value = D.tel; k.oninput = () => { D.kim = k.value; sakla(); }; t.oninput = () => { D.tel = t.value; sakla(); }; }
  const ekYaz = (n, x) => { D.ek[n] = { ...D.ek[n], ...x }; sakla(); };
  $$("[data-ek]").forEach((e) => { e.onchange = () => ekYaz(e.dataset.ek, { ok: e.checked }); });
  $$("[data-ekn]").forEach((e) => { e.oninput = () => ekYaz(e.dataset.ekn, { c: e.value }); });
}

function sim(k, E) {
  let n = 0;
  const git = (x, odak) => {
    n = x; const bitti = n >= E.length, [ad, ne, ic] = E[Math.min(n, E.length - 1)];
    k.innerHTML = `<div class="s-ust"><b>Örnek ekran</b><span>Buradaki dokunuşlar hesabınızı değiştirmez</span></div>
      <div class="s-ray" aria-hidden="true">${E.map((_, i) => `<i class="${i < n ? "ok" : i === n ? "bu" : ""}"></i>`).join("")}</div>
      <div class="s-g">${bitti ? `<div class="s-yaz"><h3>Aynen böyle yapacaksınız</h3><p>Şimdi aşağıdan Meta’yı açın. Bu pencereyi yanda açık tutabilirsiniz.</p></div><ol class="sira">${E.map(([a]) => `<li><span>${a}</span></li>`).join("")}</ol>` : `<div class="s-yaz"><p class="kac">${n + 1} / ${E.length}</p><h3 tabindex="-1">${ad}</h3><p>${ne}</p><p class="s-ip" role="status"></p></div><div class="s-ek">${ic}</div>`}</div>
      <div class="s-alt"><button type="button" class="yazi" data-g="-1"${n ? "" : " disabled"}>${bitti ? "Son ekrana dön" : "Geri"}</button>${bitti ? `<button type="button" class="yazi" data-g="0">Baştan dene</button>` : `<button type="button" class="yazi" data-g="1">Bu ekranı geç</button>`}</div>`;
    if (odak && !bitti) $("h3", k).focus({ preventScroll: true });
    if (odak && k.getBoundingClientRect().top < 0) k.scrollIntoView({ block: "start" });
  };
  k.onclick = (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if ("dogru" in b.dataset) return git(n + 1, true);
    if (b.dataset.ipucu) { const p = $(".s-ip", k); p.textContent = b.dataset.ipucu; return; }
    if (b.dataset.g) git(b.dataset.g === "0" ? 0 : n + Number(b.dataset.g), true);
  };
  git(0);
}

function mesaj() {
  const S = liste(), al = (d) => S.filter((a) => (D.d[a.id] ?? "") === d && a.id !== "ek").map((a) => `- ${a.kisa}`), b = [], P = (ad, x) => x.length && b.push(`${ad}:\n${x.join("\n")}`);
  P("Tamamladıklarım", al("ok")); P("Yardım istediklerim", al("yardim")); P("Henüz yapmadıklarım", al(""));
  P("İstedikleriniz", L.ek.map((x, n) => `- ${x}: ${[D.ek[n]?.ok ? "hazır" : "", temiz(D.ek[n]?.c, 400)].filter(Boolean).join(", ") || "henüz değil"}`));
  if (S.some((a) => a.id === "olcum") && (D.kim || D.tel)) b.push(`Siteyi yöneten: ${[temiz(D.kim, 80), temiz(D.tel, 80)].filter(Boolean).join(", ")}`);
  if (D.not.trim()) b.push(`Not: ${D.not.trim()}`);
  return `${kimim()} Başlangıç rehberinden yazıyorum.\n\n${b.join("\n\n")}`;
}
function ozet() {
  ciz(`<section class="dar"><button type="button" class="yazi" data-git="yol">Bütün adımlar</button><h1>Bize haber verin</h1><p class="buyuk">Durumunuz tek mesajda hazır. Göndermek için WhatsApp açılır, son sözü siz söylersiniz.</p>
    ${L.ad ? "" : `<label class="isim">İşletmenizin adı<input id="ad" maxlength="60" value="${ka(D.ad)}"></label>`}<label class="isim">Eklemek istediğiniz bir şey var mı?<textarea id="not" rows="3" maxlength="600">${ka(D.not)}</textarea></label>
    <h2>Gidecek mesaj</h2><pre id="m"></pre><div class="alt"><a class="ana" id="g" target="_blank" rel="noopener noreferrer">WhatsApp’tan gönder</a><button type="button" data-kopya-id="m">Mesajı kopyala</button></div>
    <p class="ipu">Mesajınız gelince erişimleri kontrol eder, eksik varsa aynı yerden size yazarız.</p></section>`);
  const yenile = () => { const m = mesaj(); $("#m").textContent = m; $("#g").href = wa(m); };
  $("#not").oninput = (e) => { D.not = e.target.value; sakla(); yenile(); }; if ($("#ad")) $("#ad").oninput = (e) => { D.ad = e.target.value; sakla(); yenile(); };
  yenile();
}

function hazirla() {
  ciz(`<section class="dar"><h1>Müşteriye özel link hazırlayın</h1><p class="buyuk">Seçtikleriniz linkin içinde durur, bir yere kaydedilmez. Linki açan herkes yazdıklarınızı görebilir.</p>
    <form id="h"><label class="isim">Müşterinin adı<input name="ad" maxlength="60"></label><label class="isim">Son gün<input name="son" type="date"></label>
    <fieldset><legend>Hangi adımlar görünsün?</legend><p>Hiçbirini seçmezseniz müşteri dört soruya cevap verir, adımlar ona göre gelir.</p><div class="sec">${ADIM.map((a) => `<label><input type="checkbox" name="adim" value="${a.id}"><span>${a.kisa}</span></label>`).join("")}</div></fieldset>
    <label class="isim">Bu müşteriden istedikleriniz (her satıra bir istek)<textarea name="ek" rows="4" maxlength="1400" placeholder="Deneme açanların listesi"></textarea></label></form>
    <h2>Link</h2><pre id="l"></pre><div class="alt"><button type="button" class="ana" data-kopya-id="l">Linki kopyala</button><a class="iki" id="o" target="_blank" rel="noopener">Müşteri gibi aç</a></div></section>`);
  const f = $("#h"), yap = () => {
    const v = new FormData(f), p = new URLSearchParams(), ek = v.get("ek").split("\n").map((x) => temiz(x.replaceAll("|", "/"), 160)).filter(Boolean);
    for (const [k, x] of [["ad", temiz(v.get("ad"), 60)], ["son", v.get("son")], ["adim", v.getAll("adim").join(",")], ["ek", ek.join("|")]]) if (x) p.set(k, x);
    const u = `https://fourpointmedya.com/basla?v=2${[...p].length ? `#${p}` : ""}`; $("#l").textContent = u; $("#o").href = `${location.pathname}#${p}`;
  };
  f.oninput = yap; f.onsubmit = (e) => e.preventDefault(); yap();
}

const SAYFA = { giris, yol, ozet };
document.addEventListener("click", (e) => {
  const b = e.target.closest("button,#logo,[data-takildi]"); if (!b) return; const d = b.dataset;
  if (b.id === "logo") { e.preventDefault(); D.basladi && !L.hazirla ? yol() : basla(); }
  else if (d.git) SAYFA[d.git]();
  else if (d.adim) adim(d.adim);
  else if (d.kopya) kopyala(d.kopya, "Kopyalandı");
  else if (d.kopyaId) kopyala($(`#${d.kopyaId}`).textContent, "Kopyalandı");
  else if ("paylas" in d) { const u = location.href; navigator.share ? navigator.share({ title: "Başlangıç rehberi", url: u }).catch(() => {}) : kopyala(u, "Link kopyalandı"); }
  else if (d.bitti) { D.d[d.bitti] = "ok"; sakla(); ileri(d.bitti); }
  else if (d.takildi) { D.d[d.takildi] = "yardim"; sakla(); ust(); }
  else if (d.sonra) { const S = liste(); S[d.sonra] ? adim(S[d.sonra].id) : ozet(); }
});
function ileri(id) { const S = liste(), i = S.findIndex((a) => a.id === id), s = [...S.slice(i + 1), ...S.slice(0, i)].find((a) => !D.d[a.id]); duyur("Adım tamamlandı"); s ? adim(s.id) : ozet(); }
function basla() { oku(); L.hazirla ? hazirla() : liste().some((a) => a.id === L.git) ? (D.basladi = 1, adim(L.git)) : D.basladi ? yol() : giris(); }
addEventListener("hashchange", basla); basla();
