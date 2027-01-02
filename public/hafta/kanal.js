// Reklamsız bilgilendirme kanalının planı (plan dosyasında surum: 2, tur: "kanal"). sayfa.js planı çözer, burası çizer.
// Sağlık içeriği para verilerek öne çıkarılamadığı için bütçe ve reklam bölümü yoktur. Haftalar, sekmeler, kayıtlar ve sözleşme takip.js ile ortaktır.
// Cevaplar cihazda birikir; "WhatsApp'tan gönder" hepsini tek mesaj yapar ve CRM'e { tur: "butce", donem: "hafta", tutar: null, soru, oy } olarak yazar.
import { cozHam, WA } from "/rapor/veri.js";
import { cevapKur } from "./cevapla.js";
import { medyaKur } from "./medya.js";
import { yardimKur } from "./yardim.js";
import { gorunur, onizle, sozlesmeKur } from "./sozlesme.js";
import { aylikKur } from "./aylik.js";
import { odemeGunuBolumu } from "./odeme-gunu.js";
import { ekNotKur } from "./eknot.js";
import { acilKur } from "./aciller.js";
import { kayitKur, kayitlar } from "./kayit.js";
import { altLogo, sekmeKur } from "./sekme.js";
import { bugunKur, bugunYeri } from "./bugun.js";
import { kaydirKur, medyaHtml, takvimKur } from "./takvim.js";
import { saglikKur } from "./saglik.js";

const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
const ka = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), say = (n) => Math.round(n).toLocaleString("tr-TR"), az = matchMedia("(prefers-reduced-motion:reduce)");
const ekle = (t, n) => new Date(Date.parse(`${t}T12:00Z`) + n * 864e5).toISOString().slice(0, 10), fark = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const pzt = (t) => ekle(t, -((new Date(`${t}T12:00Z`).getUTCDay() + 6) % 7)), yaz = (t, o) => new Intl.DateTimeFormat("tr-TR", { timeZone: "UTC", ...o }).format(new Date(`${t}T12:00Z`)), gunAd = (t) => yaz(t, { day: "numeric", month: "long", weekday: "long" });
const aralik = (a, b) => (a.slice(0, 7) === b.slice(0, 7) ? `${+a.slice(8)}-${yaz(b, { day: "numeric", month: "long" })}` : `${yaz(a, { day: "numeric", month: "long" })}-${yaz(b, { day: "numeric", month: "long" })}`), haftaAd = (t) => aralik(t, ekle(t, 6));
const yukle = (src) => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
const stil = (href) => new Promise((ok) => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = href; l.onload = l.onerror = ok; document.head.append(l); });
const OK = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const kopyala = async (b, metin, kutu) => { const ilk = b.textContent; try { await navigator.clipboard.writeText(metin); b.textContent = "Kopyalandı"; } catch { getSelection().selectAllChildren(kutu); b.textContent = "Seçildi, şimdi kopyalayın"; } setTimeout(() => (b.textContent = ilk), 2400); };

/** Marka motoruna konuya özel iki biçim: tabak ve hilal. Yine üç parça ve bir nokta. */
function bicimEkle(FP) {
  const yay = (cx, cy, r, a, b) => Array.from({ length: 44 }, (_, i) => { const t = ((a + ((b - a) * i) / 43) * Math.PI) / 180; return [cx + r * Math.cos(t), cy + r * Math.sin(t), 0]; });
  for (const [ad, b] of Object.entries({ tabak: { k: 0.15, s: [yay(0, 0, 1.12, 100, 260), yay(0, 0, 1.12, -75, 75), yay(0, 0, 0.66, 120, 330)], n: [0.12, 0.08, 0, 0.3] }, hilal: { k: 0.19, s: [yay(-0.1, 0, 1.1, 62, 160), yay(-0.1, 0, 1.1, 182, 298), yay(0.3, 0, 0.78, 105, 255)], n: [0.82, 0.36, 0, 0.27] } })) FP.bicimler[ad] = { ad, p: b.s, ...b };
}

/** Yalnız bu müşterinin göreceği dosyalar şifreli durur ("/hafta/v/….bin#tür"). Görseller sayfa çizilmeden, videolar arkadan çözülür. */
const ozelMi = (u) => typeof u === "string" && /^\/hafta\/v\/\w+\.bin#/.test(u);
const ozelAc = async (kod, u) => { const r = await fetch(u.split("#")[0]); if (!r.ok) throw new Error(`Dosya yok: ${r.status}`); return URL.createObjectURL(new Blob([await cozHam(kod, new Uint8Array(await r.arrayBuffer()))], { type: u.split("#")[1] })); };
async function gorselCoz(P, kod) {
  const is = [], al = (o, k) => ozelMi(o[k]) && is.push(ozelAc(kod, o[k]).then((b) => (o[k] = b), () => (o[k] = "")));
  for (const o of [...P.video, ...P.ornek]) { al(o, "kapak"); if (ozelMi(o.video)) { o.oz = o.video; delete o.video; } } for (const p of P.post ?? []) p.gorsel.forEach((_, i) => al(p.gorsel, i)); await Promise.all(is);
}

export async function ac({ P, Y, G, kod, gonder: yolla, bugun }) {
  const coz = gorselCoz(P, kod);
  let kayitListe, bg; const gonder = async (x) => { await yolla(x); kayitListe?.ciz(); bg?.ciz(); };
  const eskiStil = $$("link[rel=stylesheet]"); // yenisi yüklenince kaldırılır, yoksa sayfa bir an stilsiz kalır
  await Promise.all(["web/degiskenler.css", "takip.css", "web/rapor.css", "web/grafik3b.css", "kanal.css"].map((f) => stil(`/hafta/${f}`))); eskiStil.forEach((l) => l.remove()); await coz;
  try { await yukle("/hafta/web/three.min.js"); await yukle("/hafta/web/fourpoint.js"); await yukle("/hafta/web/grafik3b.js"); } catch { /* 3B yüklenmezse yazı, düğme ve formlar çalışır */ }
  const FP = window.FourPoint, T = window.THREE, { sahne, parlak, isik } = await import("./sahne.js"), AN = `kanal-${kod.slice(0, 6)}`; if (FP) bicimEkle(FP);
  let D = {}; try { D = JSON.parse(localStorage.getItem(AN)) ?? {}; } catch { /* boş başlar */ }
  D.oy ??= {}; D.soru ??= {};
  const sakla = () => { try { localStorage.setItem(AN, JSON.stringify(D)); } catch { /* gizli sekme */ } cubuk(); };
  const cevap = cevapKur({ P, Y, D, kod, gonder, degisti: () => sakla(), deneme: onizle() });

  /* ---------- haftalar ---------- */
  const buHafta = pzt(bugun), ilk = [P.baslangic, buHafta].sort().at(-1), H = [0, 1, 2, 3].map((i) => ekle(ilk, i * 7)), V = P.video.map((v) => ({ ...v, tur: "video", ne: `${v.kal}.`, metinAd: "Videonun metni" })), PL = P.post ?? [];
  const etiket = (t) => (t === buHafta ? "Bu hafta" : t === ekle(buHafta, 7) ? "Gelecek hafta" : "");
  let h = H[0] === buHafta && fark(buHafta, bugun) >= 4 ? H[1] : H[0], sec = Math.max(0, V.findIndex((v) => v.t >= bugun));
  const odak = (t) => P.odak[t] ?? ["Bu hafta iki kısa video", "Salı ve cuma akşamı yayınlanır. Pazartesi günü onayınızı bekleriz."];
  // Konusu henüz yazılmamış haftaya da salı ve cuma için yer açılır; sayfa yenilenmese de boş kalmaz.
  const icerik = (t) => { const L = V.filter((v) => v.t >= t && v.t <= ekle(t, 6)); return [...(L.length || t < P.ritimBas ? L : [1, 4].map((i) => ({ t: ekle(t, i), saat: P.saat, ad: "Kısa video", kal: "Konusu belli olunca buraya ekleyeceğiz", ne: "Konusu belli olunca buraya ekleyeceğiz.", tur: "video" }))), ...PL.filter((p) => p.t >= t && p.t <= ekle(t, 6))].sort((a, b) => (a.t < b.t ? -1 : 1)).map((v) => ({ ...v, gun: yaz(v.t, { weekday: "long" }) })); };
  const yapildi = (id) => Y.findLast((y) => y.tur === "is" && y.id === id)?.yapildi;
  const isler = (t) => [0, 1, 2, 3, 4, 5, 6].map((i) => { const g = ekle(t, i); return { g, is: [...icerik(t).filter((v) => v.t === g).map((v) => ({ kim: "biz", ad: `${v.ad} (${v.saat})`, ne: `${v.tur === "video" ? "Shorts, Reels ve TikTok’ta" : "Kaydırmalı paylaşım, Instagram’da"} yayınlıyoruz. Onaylamadıysanız bekletiyoruz.` })), ...P.ozel.filter((x) => x.t === g), ...(t >= P.ritimBas ? (P.ritim[i] ?? []).map((x) => ({ ...x, id: `${x.id}-${t}` })) : [])] }; }).filter((x) => x.is.length);

  /* ---------- sayfa ---------- */
  const bolum = (id, sinif, b, a, bicim, ic, renk = "") => `<section id="${id}" class="${sinif}"><div class="w"><div class="bb"><div><h2>${b}</h2><p class="bs">${a}</p></div><div class="bic" data-bic="${bicim}" data-renk="${renk}"></div></div>${ic}</div></section>`;
  const oyHtml = (id) => { const o = D.oy[id] ?? {}; return `<div class="oy" data-oy="${id}">${["Uygun", "Değişsin"].map((a) => `<button type="button" data-o="${a}" aria-pressed="${o.o === a}">${a}</button>`).join("")}</div><textarea data-not="${id}" maxlength="400" aria-label="Ne değişsin?" placeholder="Ne değişsin?"${o.o === "Değişsin" ? "" : " hidden"}>${ka(o.n)}</textarea>`; };
  const R = P.rakip, LG = P.soru.find((s) => s.logo), M = P.marka, { logoKur, logoSvg } = await import("./logo3b.js");
  document.body.innerHTML = `<header class="ust"><div class="w"><a class="logo" href="#kapak" aria-label="4point, başa dön"></a><nav></nav></div></header>
  <main><div class="kapak" id="kapak"><div class="w"><div><p class="kim" id="k-hafta"></p><h1 id="k-b"></h1><p class="l" id="k-a"></p><div class="gec">${M ? `<a class="btn" href="#marka">Markanızı görün</a>` : `<a class="btn" href="#karar">Soruları cevaplayın</a>`}<a class="btn beyz" href="#ornek">Örnek videoları izleyin</a>${gorunur(P) ? `<a class="btn beyz" href="#aylik">Aylık plan ve sözleşme</a>` : ""}</div></div>
  <div class="sahne-b"><div data-sahne id="s-kapak"></div><div class="haps"><a href="#video" data-b="tabak">Videolar</a><a href="#rakip" data-b="grafik">Rakipler</a><a href="#kural" data-b="oynat">Kurallar</a></div></div></div>
  <ul class="w ozs">${P.ozet.map(([s, a]) => `<li><b>${ka(s)}</b><span>${ka(a)}</span></li>`).join("")}<li><a href="#video"><b id="o-onay"></b><span>video ve paylaşım onayınızı bekliyor</span></a></li></ul></div>
  ${bolum("hafta", "beyaz", "Haftalık plan", "Önümüzdeki dört haftayı burada görebilirsiniz. Tamamladığınız işleri işaretleyin, bize de haber gider.", "konum", `<div class="hs" role="group" aria-label="Hafta seçin">${H.map((t) => `<button type="button" data-h="${t}">${haftaAd(t)}${etiket(t) ? ` <small>${etiket(t)}</small>` : ""}</button>`).join("")}</div><div class="acik"><span><i></i>Four Point yapar</span><span><i class="k"></i>Siz yaparsınız</span></div><ol id="gunler"></ol><p id="isd" class="hatali" role="status"></p><h3 class="szb">Sonraki aylar</h3><ol class="ayh uc">${P.sonra.map(([t, a, m]) => `<li><span class="not">${ka(t)}</span><b>${ka(a)}</b><p>${ka(m)}</p></li>`).join("")}</ol>`)}
  ${bolum("ornek", "buz", ka(P.ornekYazi[0]), ka(P.ornekYazi[1]), "oynat", `<div class="orn">${P.ornek.map((o) => `<figure><video controls playsinline preload="none" poster="${ka(o.kapak)}"${o.video ? ` src="${ka(o.video)}"` : ""} data-v="${ka(o.id)}" aria-label="${ka(o.ad)}"></video><figcaption><b>${ka(o.ad)}</b><span class="not" data-vn="${ka(o.id)}">${o.video ? `${o.sn} saniye, örnek` : "Video açılıyor"}</span></figcaption></figure>`).join("")}</div>`)}
  ${PL.length ? bolum("post", "beyaz", ka(P.postYazi[0]), ka(P.postYazi[1]), "konum", `<div class="orn pst" id="pst"></div>`) : ""}
  ${bolum("video", "krem", ka(P.videoBaslik ?? "İlk sekiz video"), ka(P.videoNot), "tabak", `<div class="halka" id="halka"><button type="button" class="yon sol" aria-label="Önceki video">${OK("M15 5l-7 7 7 7")}</button><button type="button" class="yon sag" aria-label="Sonraki video">${OK("M9 5l7 7-7 7")}</button></div><div class="adl" id="adl">${V.map((v) => `<button type="button">${ka(v.kisa)}</button>`).join("")}</div><div id="vd" aria-live="polite"></div>`)}
  ${bolum("cekim", "beyaz", "Çekim günü", "Sekiz videoyu bir günde çekebilirsiniz. Telefonunuzun kamerası yeterli.", "kamera", `<ol class="cek">${P.cekim.map((x) => `<li>${ka(x)}</li>`).join("")}</ol>`)}
  ${M ? bolum("marka", "krem", ka(M.baslik), ka(M.giris), "logo", `<div class="bul mkz">${M.oz.map(([a, m]) => `<div><h3>${ka(a)}</h3><p>${ka(m)}</p></div>`).join("")}</div>`)
    + bolum("isim", "beyaz", ka(P.soru.find((s) => s.k === "isim").ad), "Videolarda, kapaklarda ve üç hesapta bu isim yazacak.", "mesaj", `<div class="mki">${M.isim.map(([a, k, m]) => `<div class="sr"><h3 class="mkf">${ka(a)}</h3><p class="not">${ka(k)}</p><p>${ka(m)}</p><div class="oy"><button type="button" data-sr="isim" data-c="${ka(a)}" aria-pressed="${D.soru.isim === a}">Bunu seçin</button></div></div>`).join("")}</div><p class="not" style="margin-top:24px">${ka(M.isimNot)}</p>`) : ""}
  ${LG ? bolum("logo", "krem", ka(LG.ad), ka(LG.giris), "logo", `<div class="orn lgs">${LG.logo.map((l) => `<div><div class="lg3" data-lg="${ka(l.ad)}" role="img" aria-label="${ka(l.ad)}"></div><div class="lgy">${logoSvg(l.L)}<b${M ? ' class="mkf"' : ""}>Halime</b></div><h3>${ka(l.ad)}</h3><p>${ka(l.ne)}</p><div class="oy"><button type="button" data-sr="${LG.k}" data-c="${ka(l.ad)}" aria-pressed="${D.soru[LG.k] === l.ad}">Bunu seçin</button></div></div>`).join("")}</div>`) : ""}
  ${M ? bolum("profil", "beyaz", "Profiliniz böyle görünecek", "Yukarıdan başka bir isim ya da logo seçince burası da değişir.", "konum", `<div class="mkp"><div id="mkp" aria-live="polite"></div><div><h3>Renkleriniz</h3><ul class="mkr">${M.renk.map(([c, a, n]) => `<li><i style="background:${ka(c)}"></i><b>${ka(a)}</b><span class="not">${ka(n)}</span></li>`).join("")}</ul><h3>Yazı tipiniz</h3><p class="mkf mky">${ka(M.slogan)}</p></div></div>`)
    + bolum("dil", "buz", "Nasıl konuşacaksınız?", "Videolarda ve paylaşımlarda hep aynı sakin dili kullanıyoruz.", "mesaj", `<table class="tb"><thead><tr><th>Böyle söylüyoruz</th><th>Böyle söylemiyoruz</th></tr></thead><tbody>${M.dil.map(([a, b]) => `<tr><td data-l="Böyle söylüyoruz">${ka(a)}</td><td data-l="Böyle söylemiyoruz">${ka(b)}</td></tr>`).join("")}</tbody></table>`)
    + bolum("kurulus", "beyaz", "Markanız 26 Ocak’ta açılıyor".replace("26 Ocak", ka(M.kur.at(-1)[0])), "Açılışa kadar yapacaklarımız sırayla burada.", "grafik", `<ol class="ayh uc">${M.kur.map(([t, a, m]) => `<li><span class="not">${ka(t)}</span><b>${ka(a)}</b><p>${ka(m)}</p></li>`).join("")}</ol>`) : ""}
  ${P.saglik ? bolum("saglik", "beyaz", ka(P.saglik.baslik), ka(P.saglik.giris), "arama", `<div id="sgl"></div>`) : ""}
  ${bolum("karar", "buz", "Size birkaç sorumuz var", "Cevaplarınızı yazın, sonra alttaki düğmeye basıp hepsini tek bir WhatsApp mesajıyla gönderin.", "mesaj", `<div class="srl">${P.soru.filter((s) => !s.logo && !s.marka).map((s) => s.sec ? `<div class="sr"><h3 id="sr-${s.k}">${ka(s.ad)}</h3><div class="oy" role="group" aria-labelledby="sr-${s.k}">${s.sec.map((x) => `<button type="button" data-sr="${s.k}" data-c="${ka(x)}" aria-pressed="${D.soru[s.k] === x}">${ka(x)}</button>`).join("")}</div></div>` : `<div class="sr"><h3><label for="sr-${s.k}">${ka(s.ad)}</label></h3><textarea id="sr-${s.k}" data-sm="${s.k}" maxlength="${s.uzun ? 900 : 300}"${s.uzun ? ' rows="5"' : ""}>${ka(D.soru[s.k])}</textarea></div>`).join("")}<div class="sr"><h3>Kanalın tanıtım yazısı</h3><p id="hak">${ka(P.hakkinda)}</p>${oyHtml("hakkinda")}</div></div>`)}
  ${bolum("rakip", "beyaz", ka(R.baslik), ka(R.giris), "grafik", `<h3>Kanallara göre ortanca izlenme</h3><div id="g-rakip"></div><div class="bul">${R.bulgu.map(([a, m]) => `<div><h3>${ka(a)}</h3><p>${ka(m)}</p></div>`).join("")}</div><details class="tbd"><summary>On kanalın tamamı</summary><table class="tb"><thead><tr><th>Kanal</th><th>Abone</th><th>Ortanca izlenme</th><th>En çok izlenen</th></tr></thead><tbody>${R.tablo.map(([a, k, ab, o, e]) => `<tr><td><a href="https://www.youtube.com/${encodeURI(k)}" target="_blank" rel="noopener">${ka(a)}</a></td><td data-l="Abone">${ka(ab)}</td><td data-l="Ortanca izlenme">${say(o)}</td><td data-l="En çok izlenen">${say(e)}</td></tr>`).join("")}</tbody></table></details><p class="not" style="margin-top:20px">${ka(R.not)}</p>`)}
  ${bolum("kural", "krem", "Neleri paylaşabiliriz?", "Sağlık alanında tanıtım kuralları sıkı. Yedi örnekle kendinizi deneyin, kuralların tamamı altta.", "logo", `<div class="oyn"><p class="not" id="o-say"></p><h3 id="o-soru" aria-live="polite"></h3><div class="oy" id="o-sec"><button type="button" data-d="1">Olur</button><button type="button" data-d="0">Olmaz</button></div><p id="o-cevap" role="status"></p><button type="button" class="birinci" id="o-sonra" hidden></button></div><table class="tb"><thead><tr><th>Konu</th><th>Yaparız</th><th>Yapmayız</th><th>Madde</th></tr></thead><tbody>${P.kural.map(([a, b, c, d]) => `<tr><td>${ka(a)}</td><td data-l="Yaparız">${ka(b)}</td><td data-l="Yapmayız">${ka(c)}</td><td data-l="Madde">${ka(d)}</td></tr>`).join("")}</tbody></table><p class="not" style="margin-top:20px">${ka(P.kuralNot)} <a href="${ka(P.kuralKaynak[1])}" target="_blank" rel="noopener">${ka(P.kuralKaynak[0])}</a></p>`)}
  ${bolum("takvim", "krem", "Yayın takvimi", "Metnini okumak ve onaylamak için bir videoya dokunun. Onaylamadığınız videoyu yayınlamıyoruz.", "kamera", `<div id="tkv"></div>`)}
  ${bolum("satis", "beyaz", "Videolarınız ne kadar izlendi?", "Bu tabloyu her cuma güncelliyor, sonraki ayın konularını buna bakarak seçiyoruz.", "grafik", `<div id="izl"></div><div id="yzr"></div><p class="not" style="margin-top:28px">${ka(P.kaynak)}</p>`)}
  ${bolum("kayit", "beyaz", "Bugüne kadar neler yaptık?", "Yaptığımız işleri, cevaplarınızı, onaylarınızı ve raporları tarih sırasıyla burada bulabilirsiniz.", "mesaj", `<div id="kyt"></div>`)}
  </main><footer class="alt"><div class="w"><div class="logo" id="alt-logo"></div><p>Four Point Medya, ${ka(P.ad)} için hazırladı. Son yenileme ${yaz(P.yenilendi, { day: "numeric", month: "long", year: "numeric" })}.</p></div></footer>
  <div class="top" role="region" aria-label="Toplu cevap"><div class="w"><p id="c-y" role="status"></p><a class="btn" id="c-g" target="_blank" rel="noopener">WhatsApp’tan gönderin</a></div></div>
  <dialog id="prova" aria-labelledby="p-ad"><div class="pu"><b id="p-ad"></b><button type="button" id="p-kapat">Kapat</button></div><div class="pm" id="p-m" tabindex="0"></div><div class="pa"><button type="button" class="birinci" id="p-bas"></button><span id="p-sn" role="timer"></span><label>Hız<input type="range" id="p-hiz" min="0.6" max="1.5" step="0.1" value="1"></label></div></dialog>`;
  bugunYeri(); document.body.className = "rapor takip kanal"; document.title = `${P.ad}, video planı | Four Point`;

  /* ---------- kararlar ve sorular ---------- */
  document.addEventListener("click", (e) => {
    const s = e.target.closest("[data-sr]"); if (s) { const k = s.dataset.sr; D.soru[k] = D.soru[k] === s.dataset.c ? "" : s.dataset.c; $$(`[data-sr="${k}"]`).forEach((x) => x.setAttribute("aria-pressed", x.dataset.c === D.soru[k])); return sakla(); }
    const b = e.target.closest("[data-oy] button"); if (!b) return;
    const k = b.parentNode, id = k.dataset.oy, y = D.oy[id]?.o === b.dataset.o ? "" : b.dataset.o; D.oy[id] = { ...D.oy[id], o: y };
    $$("button", k).forEach((x) => x.setAttribute("aria-pressed", x.dataset.o === y)); const n = k.nextElementSibling; n.hidden = y !== "Değişsin"; if (!n.hidden) n.focus(); sakla();
  });
  document.addEventListener("input", (e) => { const { not, sm } = e.target.dataset ?? {}; if (not) D.oy[not] = { ...D.oy[not], n: e.target.value }; else if (sm) D.soru[sm] = e.target.value; else return; sakla(); });

  /* ---------- gün gün ---------- */
  const isHtml = (i) => i.kim === "biz" ? `<li class="is"><i></i><div><b>${ka(i.ad)}</b><p>${ka(i.ne)}</p></div></li>` : `<li class="is${yapildi(i.id) ? " ok" : ""}"><input type="checkbox" id="i-${i.id}" data-is="${i.id}" data-ad="${ka(i.ad)}"${yapildi(i.id) ? " checked" : ""}><div><label for="i-${i.id}">${ka(i.ad)}</label><p>${ka(i.ne)}</p>${cevap.html(i.id, i.ad)}</div></li>`;
  $("#gunler").addEventListener("change", async (e) => {
    const k = e.target, li = k.closest(".is"); k.disabled = true; $("#isd").textContent = ""; li.classList.toggle("ok", k.checked);
    try { await gonder({ tur: "is", id: k.dataset.is, ad: k.dataset.ad, yapildi: k.checked }); } catch { k.checked = !k.checked; li.classList.toggle("ok", k.checked); $("#isd").textContent = "İşaretiniz bize ulaşmadı, yeniden deneyin."; }
    k.disabled = false;
  });
  function haftaCiz() {
    const [b, a] = odak(h); $("#k-hafta").textContent = `${P.ad}, ${haftaAd(h)}${etiket(h) ? `, ${etiket(h).toLocaleLowerCase("tr")}` : ""}`; $("#k-b").textContent = b; $("#k-a").textContent = a; $$("[data-h]").forEach((x) => x.setAttribute("aria-pressed", x.dataset.h === h));
    $("#gunler").innerHTML = isler(h).map(({ g, is }) => `<li class="gun${g === bugun ? " bu" : ""}"><div><b>${yaz(g, { weekday: "long" })}</b><span class="not">${yaz(g, { day: "numeric", month: "long" })}${g === bugun ? ", bugün" : ""}</span></div><ul>${is.map(isHtml).join("")}</ul></li>`).join("");
  }
  $(".hs").addEventListener("click", (e) => { const b = e.target.closest("[data-h]"); if (!b) return; const y = b.getBoundingClientRect().top; h = b.dataset.h; haftaCiz(); scrollBy({ top: b.getBoundingClientRect().top - y, behavior: "instant" }); });

  /* ---------- video halkası: kapaklar üç yayın üstünde döner ---------- */
  const halka = T && sahne($("#halka"), (s) => {
    const N = V.length, YC = 3.15, ad = (2 * Math.PI) / N, G = new T.Group(), kart = []; let aci = az.matches ? 0 : -2 * Math.PI, hedef = 0; s.add(G); isik(s, -4, 9, 9, 8, 1.4);
    const w = 1.56, y = 2.773, k = 0.16, q = new T.Shape(); q.moveTo(-w / 2 + k, -y / 2); q.lineTo(w / 2 - k, -y / 2); q.quadraticCurveTo(w / 2, -y / 2, w / 2, -y / 2 + k); q.lineTo(w / 2, y / 2 - k); q.quadraticCurveTo(w / 2, y / 2, w / 2 - k, y / 2); q.lineTo(-w / 2 + k, y / 2); q.quadraticCurveTo(-w / 2, y / 2, -w / 2, y / 2 - k); q.lineTo(-w / 2, -y / 2 + k); q.quadraticCurveTo(-w / 2, -y / 2, -w / 2 + k, -y / 2);
    const on = new T.ShapeGeometry(q, 10), u = on.attributes.uv, p = on.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / y + 0.5);
    const govde = new T.ExtrudeGeometry(q, { depth: 0.1, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 10 }), yukleyici = new T.TextureLoader();
    V.forEach((x, i) => { const g = new T.Group(), a = i * ad, tx = yukleyici.load(x.kapak, () => halka?.uyan()); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; const m = new T.Mesh(on, new T.MeshBasicMaterial({ map: tx, toneMapped: false })), b = new T.Mesh(govde, parlak(0xffffff)); m.position.z = 0.135; b.castShadow = true; m.userData.i = b.userData.i = i; g.add(m, b); g.position.set(Math.sin(a) * YC, 0, Math.cos(a) * YC); g.rotation.y = a; G.add(g); kart.push(g); });
    const YR = 4.5, KL = 0.2, yer = -1.72, yol = new T.Group(); yol.position.y = yer + KL; s.add(yol);
    [[108, 162, 0x12203a], [198, 252, 0x1fa8e8], [288, 342, 0x1f63e6]].forEach(([a, b, c]) => { const m = parlak(c), A = ((a - 12) * Math.PI) / 180, B = ((b + 12) * Math.PI) / 180, t = new T.Mesh(new T.TorusGeometry(YR, KL, 20, 60, B - A), m); t.rotation.set(-Math.PI / 2, 0, A); t.castShadow = true; yol.add(t); for (const e of [A, B]) { const u = new T.Mesh(new T.SphereGeometry(KL, 20, 16), m); u.position.set(Math.cos(e) * YR, 0, -Math.sin(e) * YR); yol.add(u); } });
    const nokta = new T.Mesh(new T.SphereGeometry(0.36, 40, 28), parlak(0x1fa8e8)); nokta.castShadow = true; s.add(nokta);
    const zemin = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ color: 0x0b1424, opacity: 0.16 })); zemin.rotation.x = -Math.PI / 2; zemin.position.y = yer; zemin.receiveShadow = true; s.add(zemin);
    return {
      boy(W, Y2, c) { const z = Math.max(5.9, 6 / (W / Y2)) / 2 / Math.tan(Math.PI / 12); c.aspect = W / Y2; c.position.set(0, z * 0.22, z + 1.6); c.lookAt(0, -0.7, 0); },
      kare(t, dt) { aci += (hedef - aci) * Math.min(1, dt * 3.2); G.rotation.y = aci; const n = az.matches ? Math.PI / 4 : Math.PI / 4 - t * 0.28; nokta.position.set(Math.cos(n) * YR, yer + 0.36 + KL * 1.6, -Math.sin(n) * YR); kart.forEach((g, i) => { const d = Math.min(1, dt * 7); g.position.y += ((i === sec ? 0.18 : 0) - g.position.y) * d; g.scale.setScalar(g.scale.x + ((i === sec ? 1.1 : 0.94) - g.scale.x) * d); }); return !az.matches; },
      surukle(x) { hedef += x * 0.007; }, birak() { videoSec((((Math.round(-hedef / ad) % N) + N) % N)); }, dokun(r) { const c = r.intersectObjects(kart, true)[0]; if (c) videoSec(c.object.userData.i); },
      don(i) { const f = 2 * Math.PI, x = -i * ad; hedef = x + Math.round((hedef - x) / f) * f; },
    };
  });
  if (!halka) $("#halka").hidden = true;
  function videoSec(i) {
    sec = i; const v = V[i], son = oyYollandi(v.id);
    $$("#adl button").forEach((x, n) => { x.setAttribute("aria-pressed", n === i); if (n === i) { const p = x.parentNode; p.scrollTo({ left: x.offsetLeft - p.offsetLeft - p.clientWidth / 2 + x.offsetWidth / 2, behavior: az.matches ? "auto" : "smooth" }); } });
    $("#vd").innerHTML = `<div class="kd vdk"><div>${v.video ? `<video controls playsinline preload="none" poster="${ka(v.kapak)}" src="${ka(v.video)}"></video>` : `<img src="${ka(v.kapak)}" width="720" height="1280" alt="Kapak taslağı: ${ka(v.ad)}">`}</div><div><p class="not">${gunAd(v.t)}, ${v.saat}</p><h3>${ka(v.ad)}</h3><p>${ka(v.kal)}.</p><blockquote>${ka(v.metin)}</blockquote><p class="not">Neden bu konu: ${ka(v.neden)}</p><button type="button" class="prv" id="p-ac">Okuyarak deneyin</button>${oyHtml(v.id)}${son ? `<p class="not" style="margin-top:12px">Son cevabınız: ${ka(son)}</p>` : ""}</div></div>`;
    $("#p-ac").onclick = () => provaAc(v); halka?.don(i); halka?.uyan();
  }
  $$("#adl button").forEach((b, i) => (b.onclick = () => videoSec(i))); $(".yon.sol").onclick = () => videoSec((sec + V.length - 1) % V.length); $(".yon.sag").onclick = () => videoSec((sec + 1) % V.length);

  /* ---------- prova: metin okuma hızında akar ---------- */
  let pr = null; const pm = $("#p-m");
  function provaDur() { cancelAnimationFrame(pr?.k); if (pr) pr.ac = false; $("#p-bas").textContent = pr?.sn ? "Devam et" : "Başlat"; }
  function provaAc(v) { pr = { sn: 0, ac: false, sure: v.metin.split(/\s+/).length / 2.15 }; $("#p-ad").textContent = v.ad; pm.innerHTML = `<p>${ka(v.metin).replace(/([.?!]) /g, "$1</p><p>")}</p>`; $("#prova").showModal(); pm.scrollTop = 0; $("#p-sn").textContent = `yaklaşık ${Math.round(pr.sure)} saniye`; provaDur(); }
  $("#p-bas").onclick = () => {
    if (pr.ac) return provaDur(); if (pr.sn >= pr.sure) { pr.sn = 0; pr.top = 0; } pr.ac = true; $("#p-bas").textContent = "Durdur"; let once = performance.now();
    const kare = (t) => { const d = (t - once) / 1000; once = t; pr.sn += d * +$("#p-hiz").value; pr.top = (pr.top ?? 0) + d; pm.scrollTop = (pm.scrollHeight - pm.clientHeight) * Math.min(1, pr.sn / pr.sure); $("#p-sn").textContent = `${Math.round(pr.top)} saniye`; if (pr.sn >= pr.sure) { provaDur(); $("#p-bas").textContent = "Baştan al"; } else pr.k = requestAnimationFrame(kare); }; pr.k = requestAnimationFrame(kare);
  };
  $("#p-kapat").onclick = () => $("#prova").close(); $("#prova").addEventListener("close", provaDur);

  /* ---------- olur mu, olmaz mı ---------- */
  const O = P.olur; let on = 0, bildi = 0;
  function oyun() { $("#o-say").textContent = on < O.length ? `${O.length - on} örnek kaldı` : ""; $("#o-sec").hidden = on >= O.length; $("#o-cevap").textContent = ""; $("#o-sonra").hidden = on < O.length; $("#o-soru").textContent = on < O.length ? O[on][0] : `${O.length} örneğin ${bildi} tanesini bildiniz.`; $("#o-sonra").textContent = "Baştan deneyin"; $$("#o-sec button").forEach((b) => { b.disabled = false; b.removeAttribute("aria-pressed"); }); }
  $("#o-sec").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; const [, d, n, m] = O[on], dogru = +b.dataset.d === d; bildi += dogru; b.setAttribute("aria-pressed", true); $$("#o-sec button").forEach((x) => (x.disabled = true)); $("#o-cevap").innerHTML = `<b>${dogru ? "Doğru." : "Tersi."} Bu ${d ? "olur" : "olmaz"}.</b> ${ka(n)} (${ka(m)})`; $("#o-sonra").hidden = false; $("#o-sonra").textContent = on < O.length - 1 ? "Sonraki örnek" : "Sonucu görün"; };
  $("#o-sonra").onclick = () => { if (on >= O.length) on = bildi = 0; else on++; oyun(); }; oyun();

  /* ---------- rapor ---------- */
  function raporCiz() {
    const L = P.izlenme ?? [], t = (v) => (v == null ? "Henüz yok" : say(v));
    $("#izl").innerHTML = L.length ? `<table class="tb"><thead><tr><th>Video</th><th>YouTube</th><th>Instagram</th><th>TikTok</th></tr></thead><tbody>${L.map((x) => `<tr><td>${ka(V.find((v) => v.id === x.id)?.ad ?? x.ad)}</td><td data-l="YouTube">${t(x.yt)}</td><td data-l="Instagram">${t(x.ig)}</td><td data-l="TikTok">${t(x.tt)}</td></tr>`).join("")}</tbody></table>` : `<p class="bosk" style="margin:0">${ka(P.sonucBos)}</p>`;
    const W = Y.filter((y) => y.tur === "rapor").reverse(); $("#yzr").innerHTML = W.length ? `<h3 style="margin:56px 0 14px">Yazılı raporlar</h3>${W.map((x, i) => `<details${i ? "" : " open"}><summary>${ka(x.baslik)}</summary><p>${(x.sayi ?? []).map(([a, d]) => `${ka(a)}: <b>${ka(d)}</b>`).join(", ")}</p>${(x.metin ?? []).map(([a, m]) => `<h4>${ka(a)}</h4><p>${ka(m)}</p>`).join("")}</details>`).join("")}` : "";
  }
  function rakipCiz() { const e = $("#g-rakip"); let o; try { o = window.Grafik3B?.ciz(e, { b: "Ortanca izlenme", u: "izlenme", t: "bar", s: R.grafik }); } catch (x) { console.error(x); } if (!o) e.innerHTML = `<ul>${R.grafik.map(([a, n]) => `<li>${ka(a)}: <b>${say(n)}</b></li>`).join("")}</ul>`; }

  /* ---------- toplu cevap ---------- */
  function postCiz() { const e = $("#pst"); if (!e) return; e.innerHTML = PL.map((p) => `<div class="ic1">${medyaHtml(p)}<h3>${ka(p.ad)}</h3><p class="not">${gunAd(p.t)}, ${p.saat}</p><details><summary>Paylaşımın yazısı</summary><p class="mtn">${ka(p.metin)}</p></details>${oyHtml(p.id)}</div>`).join(""); kaydirKur(e, az); }
  const oyYollandi = (id) => Y.findLast((y) => y.tur === "butce" && y.oy?.[id])?.oy[id];
  const cevaplar = () => [...P.soru.map((s) => [`s-${s.k}`, s.ad, D.soru[s.k]?.trim()]), ...[...V, ...PL, { id: "hakkinda", ad: "Kanalın tanıtım yazısı" }].map((v) => { const o = D.oy[v.id]; return [v.id, v.ad, o?.o && [o.o, o.o === "Değişsin" && o.n?.trim()].filter(Boolean).join(": ")]; })].filter(([id, , c]) => c && oyYollandi(id) !== c);
  function cubuk() {
    const L = cevaplar(), n = L.length + cevap.sayi(), yk = cevap.yukleniyor(), c = $("#c-y"); $("#o-onay").textContent = [...V, ...PL].filter((v) => !D.oy[v.id]?.o && !oyYollandi(v.id)).length; $("#c-g").hidden = !n || yk;
    if (!c.dataset.kal || n || yk) { delete c.dataset.kal; c.innerHTML = yk ? "<b>Dosyanız yükleniyor</b><small>Bitince gönderebilirsiniz.</small>" : n ? `<b>${n} cevabınız hazır</b><small>Hepsi tek mesajda gider.</small>` : "Soruları ve videoları cevaplayın, hepsini tek mesajda gönderin."; }
    $("#c-g").href = `https://wa.me/${WA}?text=${encodeURIComponent([`${P.ad}, video planı cevaplarım`, ...L.map(([, a, x]) => `${a}${/[?:]$/.test(a) ? "" : ":"} ${x}`), ...cevap.satirlar()].join("\n"))}`;
  }
  $("#c-g").addEventListener("click", async () => {
    const L = cevaplar(), c = $("#c-y"); if (!L.length && !cevap.sayi()) return;
    try { if (L.length) await gonder({ tur: "butce", donem: "hafta", tutar: null, soru: L.map(([, a, x]) => [a.replace(/\?$/, ""), x]), oy: Object.fromEntries(L.map(([id, , x]) => [id, x])), not: "" }); await cevap.yolla(); sakla(); c.dataset.kal = 1; cubuk(); videoSec(sec); c.innerHTML = "<b>Cevabınız bize ulaştı</b><small>WhatsApp mesajını da gönderirseniz hemen görürüz.</small>"; }
    catch { c.innerHTML = "<b>Mesajı WhatsApp’tan gönderin</b><small>Panelimize yazılamadı, WhatsApp mesajınız yeter.</small>"; }
  });

  /* ---------- logo önerileri: 3B hâlleri sekme ilk açılınca kurulur ---------- */
  let lgVar = false; function logoCiz() { if (lgVar || !LG) return; lgVar = true; $$(".lg3").forEach((e) => logoKur(e, LG.logo.find((l) => l.ad === e.dataset.lg).L)); }

  /* ---------- marka: seçilen isim ve logoyla profil önizlemesi ---------- */
  function profilCiz() {
    const e = $("#mkp"); if (!e) return; const [ad, kul] = M.isim.find((x) => x[0] === D.soru.isim) ?? M.isim[0], l = LG.logo.find((x) => x.ad === D.soru[LG.k]) ?? LG.logo[0];
    e.innerHTML = `<div class="mkk"><div><b class="mkf">${ka(ad)}</b><span>${ka(M.slogan)}</span></div>${logoSvg(l.L)}</div><div class="mkb"><i>${logoSvg(l.L)}</i><div><b>${ka(ad)}</b><span class="not">${ka(kul)}</span></div></div><p>${ka(P.hakkinda)}</p><div class="mkg">${M.kapak.map((k) => `<img src="${ka(k)}" alt="" loading="lazy">`).join("")}</div>`;
  }
  if (M) { profilCiz(); document.addEventListener("click", (e) => { if (e.target.closest('[data-sr="isim"],[data-sr="logo"]')) profilCiz(); }); }

  /* ---------- açılış ---------- */
  haftaCiz(); videoSec(sec); postCiz(); cubuk(); raporCiz();
  bg = bugunKur({ cevap, P, Y, G, bugun, gonder, icerik: [...V, ...PL], oy: oyYollandi, kayit: () => kayitlar({ P, Y, aralik, haftaAd, ekle }), isler: (t) => (t < P.baslangic ? [] : (isler(pzt(t)).find((x) => x.g === t)?.is ?? [])) });
  if (gorunur(P)) { aylikKur({ P, H, haftaAd, icerik, sahne, parlak, isik, T, az, bolum }); sozlesmeKur({ P, Y, D, sakla, gonder, bugun, sahne, parlak, isik, T, az, bolum }); }
  if (gorunur(P) && !P.sozlesme.gizli) odemeGunuBolumu({ P, Y, gonder, bugun, bolum, deneme: onizle() || !P.sozlesme.acik });
  medyaKur({ P, Y, kod, gonder, bolum, deneme: onizle() }); yardimKur({ P, bolum, haric: ["odeme", "olcum"] });
  ekNotKur({ Y, D, sakla, gonder, bolum, deneme: onizle(), sonra: ["#aylik", "#takvim"] });
  if (P.logo) { const kutu = $("#s-kapak"); logoKur(kutu, P.logo, $$(".haps a")); kutu.setAttribute("role", "img"); kutu.setAttribute("aria-label", `${P.ad} logosu`); }
  if (FP) {
    FP.mount($(".ust .logo"), { yazi: "yan", renk: "acik", golge: false }); altLogo(FP);
    if (!P.logo) { const kp = FP.mount($("#s-kapak"), { bicim: "logo", dizi: ["logo", "tabak", "hilal", "oynat", "grafik"], bekle: 2.4, boy: 0.78, y: 0.06, tut: true, egim: [-0.14, 0.34] }); $$(".haps a").forEach((a) => a.addEventListener("pointerenter", () => kp.git(a.dataset.b))); }
    $$(".bic").forEach((e) => FP.mount(e, { bicim: e.dataset.bic, renk: e.dataset.renk || "acik", boy: 0.86, egim: [-0.12, 0.36] }));
  } else $(".ust .logo").textContent = "Four Point";
  const takvim = takvimKur({ P: { ...P, icerik: [...V, ...PL] }, D, H, bugun, buHafta, icerik, odak, haftaAd, ekle, pzt, yaz, oyHtml, oyYollandi, az, cevap }); document.addEventListener("takvimkapandi", () => { videoSec(sec); postCiz(); });
  const saglik = P.saglik && saglikKur({ P, aralik, grafik: (e, g) => { let o; try { o = window.Grafik3B?.ciz(e, g); } catch (x) { console.error(x); } if (!o) e.innerHTML = `<ul>${g.s.map(([a, n]) => `<li>${ka(a)}: <b>${say(n)} ${ka(g.u)}</b></li>`).join("")}</ul>`; } });
  // Şifreli videolar sırayla çözülür, hazır olan hemen yerine girer.
  (async () => { for (const o of P.ornek.filter((x) => x.oz)) { const y = $(`[data-vn="${o.id}"]`); try { const b = await ozelAc(kod, o.oz); $(`[data-v="${o.id}"]`).src = b; y.textContent = `${o.sn} saniye, örnek`; V.forEach((v, i) => { if (v.oz === o.oz) { v.video = b; if (i === sec) videoSec(i); } }); } catch { y.textContent = "Video açılamadı, sayfayı yenileyin."; } } takvim.ciz(); })();
  acilKur({ P, Y }); kayitListe = kayitKur({ bugun, veri: () => kayitlar({ P, Y, aralik, haftaAd, ekle }) });
  sekmeKur({ sekmeler: [["Bugün", ["bugun"]], ...(M ? [["Marka", ["marka", "isim", "logo", "profil", "dil", "kurulus"]]] : []), ["Bu hafta", ["kapak", "hafta"]], ["Videolar", ["ornek", "post", "video", "cekim"]], ["Sorular", M ? ["karar"] : ["logo", "karar"]], ["Sağlık durumu", ["saglik"]], ["Rakipler", ["rakip", "kural"]], ["Aylık plan", ["takvim", "aylik", "eknot", "sozlesme", "odemegunu"]], ["Rapor", ["satis"]], ["Medya havuzu", ["medya"]], ["Kayıtlar", ["kayit"]], ["Yardım", ["yardim"]]], az, acilinca: (id) => { document.body.dataset.sekme = id; $$("video").forEach((v) => v.pause()); if (id === "rakip") rakipCiz(); if (id === "saglik") saglik.ciz(); if (id === (M ? "marka" : "logo")) logoCiz(); if (id === "takvim") takvim.ciz(); } });
}
