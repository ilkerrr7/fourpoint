// Sürekli haftalık plan (plan dosyasında surum: 2). sayfa.js planı çözer, burası çizer.
// Haftalar takvimden hesaplanır: sayfa her açılışta bulunulan haftadan başlayıp dört hafta gösterir, yani yenilenmese de boş kalmaz.
// Müşterinin seçimleri cihazında durur; "WhatsApp'tan gönder" hepsini tek mesaj yapar ve aynı anda CRM'e de yazar (tur: "butce", donem: "hafta").
import { WA } from "/rapor/veri.js";
import { gorunur, onizle, sozlesmeKur } from "./sozlesme.js";
import { aylikKur } from "./aylik.js";
import { odemeGunuBolumu } from "./odeme-gunu.js";
import { reklamKur } from "./reklam.js";
import { cevapKur } from "./cevapla.js";
import { medyaKur } from "./medya.js";
import { yardimKur } from "./yardim.js";
import { ekNotKur } from "./eknot.js";
import { acilKur } from "./aciller.js";
import { kayitKur, kayitlar } from "./kayit.js";
import { altLogo, sekmeKur } from "./sekme.js";
import { bugunKur, bugunYeri } from "./bugun.js";
import { kaydirKur, medyaHtml, takvimKur } from "./takvim.js";
import { saglikKur } from "./saglik.js";
import { raporCiz, yapilanHtml } from "./rapor.js";

const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
const ka = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const say = (n) => Math.round(n).toLocaleString("tr-TR"), tl = (n) => `${say(n)} TL`, az = matchMedia("(prefers-reduced-motion:reduce)");
const ekle = (t, n) => new Date(Date.parse(`${t}T12:00Z`) + n * 864e5).toISOString().slice(0, 10), fark = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const pzt = (t) => ekle(t, -((new Date(`${t}T12:00Z`).getUTCDay() + 6) % 7)), yaz = (t, o) => new Intl.DateTimeFormat("tr-TR", { timeZone: "UTC", ...o }).format(new Date(`${t}T12:00Z`));
const aralik = (a, b) => (a.slice(0, 7) === b.slice(0, 7) ? `${+a.slice(8)}-${yaz(b, { day: "numeric", month: "long" })}` : `${yaz(a, { day: "numeric", month: "long" })}-${yaz(b, { day: "numeric", month: "long" })}`), haftaAd = (t) => aralik(t, ekle(t, 6));
const yukle = (src) => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
const stil = (href) => new Promise((ok) => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = href; l.onload = l.onerror = ok; document.head.append(l); });
const OK = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;

export async function ac({ P, Y, G, kod, gonder: yolla, bugun }) {
  let kayitListe, bg; const gonder = async (x) => { await yolla(x); kayitListe?.ciz(); bg?.ciz(); };
  const eskiStil = $$('link[rel=stylesheet]'); // yenisi yüklenince kaldırılır, yoksa sayfa bir an stilsiz kalır
  await Promise.all(["web/degiskenler.css", "takip.css", "web/rapor.css", "web/grafik3b.css"].map((f) => stil(`/hafta/${f}`))); eskiStil.forEach((l) => l.remove());
  try { await yukle("/hafta/web/three.min.js"); await yukle("/hafta/web/fourpoint.js"); await yukle("/hafta/web/grafik3b.js"); } catch { /* 3B yüklenmezse yazı, düğme ve formlar çalışır */ }
  const FP = window.FourPoint, T = window.THREE, AN = `takip-${kod.slice(0, 6)}`;
  let D = {}; try { D = JSON.parse(localStorage.getItem(AN)) ?? {}; } catch { /* boş başlar */ }
  D.butce ??= {}; D.onay ??= {}; D.oy ??= {}; D.not ??= "";
  const sakla = () => { try { localStorage.setItem(AN, JSON.stringify(D)); } catch { /* gizli sekme */ } cubuk(); };
  const cevap = cevapKur({ P, Y, D, kod, gonder, degisti: () => sakla(), deneme: onizle() });

  /* ---------- haftalar ---------- */
  const ilk = [P.baslangic, pzt(bugun)].sort().at(-1), H = [0, 1, 2, 3].map((i) => ekle(ilk, i * 7)), buHafta = pzt(bugun);
  const etiket = (t) => (t === buHafta ? "Bu hafta" : t === ekle(buHafta, 7) ? "Gelecek hafta" : "");
  // Cumadan sonra müşteri gelecek haftanın kararını verir.
  let h = H[0] === buHafta && fark(buHafta, bugun) >= 4 ? H[1] : H[0], sec = 0;
  const K = P.kampanya, sira = (t) => ((fark(P.baslangic, t) / 7) % K.length + K.length) % K.length;
  const odak = (t) => P.odak[t] ?? [`Haftanın konusu: ${K[sira(t)].ad}`, "Sürekli yayında olan beş reklamdan biri her hafta öne çıkar. O hafta onun videosunu ve metnini yenileriz."];
  // Her hafta sabit paylaşımın yanında en az bir video çıkar. Planda adı konmamış haftaya, öne çıkan reklamın videosu yazılır.
  const icerik = (t) => { const L = P.icerik.filter((c) => c.t >= t && c.t <= ekle(t, 6)); if (!L.some((c) => c.tur !== "video")) L.unshift({ t: ekle(t, 2), ad: "Haftanın düzenli paylaşımı", ne: "Konusunu ve görsellerini bir önceki cuma buraya ekleriz." }); return L.some((c) => c.tur === "video") ? L : [...L, { tur: "video", t: ekle(t, 4), saat: "19.30", ad: `Haftanın videosu: ${K[sira(t)].kisa}`, ne: "Konusunu sizden gelen görüntülere göre kesinleştiririz. Hazır olunca burada izleyip karar verirsiniz." }]; };
  const medya = (c) => c.gorsel?.length || c.tur === "video";
  function kalem(t) {
    const duzen = P.butce.filter((b) => b.t <= t).at(-1).tl, gelen = Y.findLast((y) => y.tur === "butce" && y.hafta === t)?.kalem ?? {}, el = D.butce[t] ?? {};
    return [...K.map((k) => ({ id: k.id, ad: k.ad, kisa: k.kisa, oneri: duzen[k.id] ?? 0, kisi: P.maliyet[k.id] })),
      ...P.kisaKampanya.map((k) => ({ ...k, gun: Math.max(0, Math.min(6, fark(t, k.bit)) - Math.max(0, fark(t, k.bas)) + 1) })).filter((k) => k.gun > 0).map((k) => ({ id: k.id, ad: k.ad, kisa: k.kisa, oneri: k.gunluk * k.gun, kisi: P.maliyet[k.id], son: k.bit, gunluk: k.gunluk }))]
      .map((k) => ({ ...k, tl: el[k.id] ?? gelen[k.id] ?? k.oneri }));
  }
  const toplam = (L) => L.reduce((a, k) => a + k.tl, 0), kisiler = (L) => L.reduce((a, k) => a + (k.kisi ? k.tl / k.kisi : 0), 0);
  const S = P.sonuc.at(-1), onceki = P.sonuc.at(-2), satisi = Y.findLast((y) => y.tur === "sonuc" && y.hafta === S.t);

  /* ---------- sayfa ---------- */
  const bolum = (id, sinif, b, a, bicim, ic, renk = "") => `<section id="${id}" class="${sinif}"><div class="w"><div class="bb"><div><h2>${b}</h2><p class="bs">${a}</p></div><div class="bic" data-bic="${bicim}" data-renk="${renk}"></div></div>${ic}</div></section>`;
  const haftaSec = `<div class="hs" role="group" aria-label="Hafta seçin">${H.map((t) => `<button type="button" data-h="${t}">${haftaAd(t)}${etiket(t) ? ` <small>${etiket(t)}</small>` : ""}</button>`).join("")}</div>`;
  document.body.innerHTML = `<header class="ust"><div class="w"><a class="logo" href="#kapak" aria-label="4point, başa dön"></a><nav></nav></div></header>
  <main><div class="kapak" id="kapak"><div class="w"><div><p class="kim" id="k-hafta"></p><h1 id="k-b"></h1><p class="l" id="k-a"></p><div class="gec"><a class="btn" href="#butce">Haftanın bütçesini onaylayın</a>${gorunur(P) ? `<a class="btn beyz" href="#aylik">Aylık plan ve sözleşme</a>` : ""}</div></div>
  <div class="sahne-b"><div data-sahne id="s-kapak"></div><div class="haps"><a href="#reklam" data-b="oynat">Reklamlar</a><a href="#butce" data-b="grafik">Bütçe</a><a href="#takvim" data-b="canta">İçerikler</a></div></div></div>
  <ul class="w ozs"><li><a href="#satis"><b>${say(S.yazan)}</b><span>kişi yazdı, ${aralik(S.t, S.bit)}${onceki ? `. Önceki hafta ${say(onceki.yazan)}` : ""}</span></a></li><li><a href="#satis"><b id="o-satis"></b><span id="o-satis2"></span></a></li><li><a href="#butce"><b id="o-butce"></b><span id="o-butce2"></span></a></li><li><a href="#icerik"><b id="o-onay"></b><span>içerik için onayınızı bekliyoruz</span></a></li></ul></div>
  ${bolum("hafta", "beyaz", "Gün gün ne oluyor?", "Plan her cuma yenilenir ve hep önünüzdeki dört haftayı gösterir. Bitirdiğiniz işi işaretleyince bize de ulaşır.", "konum", `${haftaSec}<div class="acik"><span><i></i>Four Point yapar</span><span><i class="k"></i>Siz yaparsınız</span></div><ol id="gunler"></ol><p id="isd" class="hatali" role="status"></p>`)}
  ${bolum("reklam", "buz", "Beş reklamınız hep yayında", ka(P.surekliGiris), "yorunge", `<div class="halka" id="halka"><button type="button" class="yon sol" aria-label="Önceki reklam">${OK("M15 5l-7 7 7 7")}</button><button type="button" class="yon sag" aria-label="Sonraki reklam">${OK("M9 5l7 7-7 7")}</button></div><div class="adl" id="adl">${K.map((k) => `<button type="button">${ka(k.kisa)}</button>`).join("")}</div><div id="kd" aria-live="polite"></div>`)}
  ${bolum("butce", "krem", "Bütçeyi haftadan haftaya belirliyoruz", "Aylık harcama hedefi yok. Her hafta sonuca bakar, sonraki haftanın bütçesini ona göre dağıtırız. Siz onaylamadan hiçbir reklamın bütçesi artmaz.", "grafik", `${haftaSec}<div class="bt"><div class="sut" id="sut"></div><div class="sa" id="sa" aria-hidden="true"></div><div id="br"></div><div class="tp"><div><span>Bu haftanın toplamı</span><b id="t-tl"></b></div><div><span>Tahmini yazacak kişi</span><b id="t-k"></b></div><div class="s"><button type="button" id="b-don" hidden>Önerinize dön</button><button type="button" class="birinci" id="b-ok"></button></div></div><p class="not" style="margin-top:16px">${ka(P.maliyetNot)}</p></div>`)}
  ${bolum("icerik", "beyaz", "Bu hafta neler değişecek?", "Paylaşımları ve videoları gönderdiğiniz yeni görüntülerle hazırlarız. Beğendiğinizi ya da değişmesini istediğinizi işaretleyin, hepsini tek WhatsApp mesajıyla gönderirsiniz.", "kamera", `${haftaSec}<div class="ics" id="ics"></div>`)}
  ${bolum("takvim", "krem", "Ayın içerikleri tek takvimde", "Videolar, kaydırmalı paylaşımlar ve hikâyeler hafta hafta burada. Birine dokununca izler, sayfalarını çevirir, yazısını okursunuz. Onaylamadığınız içerik yayınlanmaz.", "kamera", `<div id="tkv"></div>`)}
  ${P.saglik ? bolum("saglik", "beyaz", `${ka(P.ad)} ne durumda?`, ka(P.saglik.giris), "arama", `<div id="sgl"></div>`) : ""}
  ${P.yapilan ? bolum("yapilan", "buz", ka(P.yapilan.b), ka(P.yapilan.a), "canta", yapilanHtml(P.yapilan)) : ""}
  ${bolum("raporlar", "beyaz", "Raporlarınız", "Hepsi burada durur, en yenisi açık gelir. Birine dokununca tamamını okursunuz.", "grafik", `<div id="yzr"></div>`)}
  ${bolum("satis", "krem", "Yazanların kaçı müşteri oldu?", "Bizim için asıl önemli olan satış. Meta kaç kişinin yazdığını gösterir ama randevuyu ve satışı sadece siz bilirsiniz. İki sayı yazmanız yeter, sonraki haftanın bütçesini satış getiren reklama veririz.", "canta", `<div class="iki"><div><h3>${aralik(S.t, S.bit)}</h3><div id="g-kisi"></div></div><form class="sf" id="sf" novalidate><h3>${aralik(S.t, S.bit)} haftasının satışı</h3><div class="al">${[["randevu", "Kaç kişi randevu aldı?"], ["gelen", "Kaçı geldi?"], ["satis", "Kaçı satın aldı?"], ["ciro", "Toplam tutar (TL), isterseniz"]].map(([k, a]) => `<label>${a}<input type="number" inputmode="numeric" min="0" name="${k}" value="${satisi?.[k] ?? ""}"></label>`).join("")}</div><button class="birinci" type="submit">Satışı gönder</button><p role="status" id="sfd">${satisi ? "Bu hafta için sayılarınız bizde. Değişirse yeniden gönderebilirsiniz." : ""}</p></form></div>
  <div class="iki hk"><div${S.hizmet.length ? "" : " hidden"}><h3>Bir mesaj kaça mal oldu?</h3><div id="g-tl"></div></div><div${S.yer.length ? "" : " hidden"}><h3>Reklam nerede göründü?</h3><div id="g-yer"></div></div></div><p class="not">Bir sohbetin kaç TL’ye geldiği. Çubuk ne kadar kısaysa o kadar ucuz.</p>
  <div class="bul">${S.bulgu.map(([a, m]) => `<div><h3>${ka(a)}</h3><p>${ka(m)}</p></div>`).join("")}</div>
  ${P.sonuc.length > 1 ? `<h3 style="margin:56px 0 14px">Önceki haftalar</h3>${P.sonuc.slice(0, -1).reverse().map((x) => `<details><summary>${aralik(x.t, x.bit)}</summary><p>${tl(x.harcama)} harcandı, ${say(x.yazan)} kişi yazdı, kişi başı ${tl(x.harcama / x.yazan)}. ${ka(x.ozet)}</p></details>`).join("")}` : ""}<p class="not" style="margin-top:28px">${ka(P.kaynak)}</p>`)}
  ${bolum("kayit", "beyaz", "Tarih tarih ne yaptık?", "Yaptığımız işler, verdiğiniz cevaplar, onaylar ve raporlar burada sırayla durur.", "mesaj", `<div id="kyt"></div>`)}
  </main><footer class="alt"><div class="w"><div class="logo" id="alt-logo"></div><p>Four Point Medya, ${ka(P.ad)} için hazırladı. Son yenileme ${yaz(P.yenilendi, { day: "numeric", month: "long", year: "numeric" })}.</p></div></footer>
  <div class="top" role="region" aria-label="Toplu cevap"><div class="w"><p id="c-y" role="status"></p><a class="btn" id="c-g" target="_blank" rel="noopener">WhatsApp’tan gönderin</a></div></div>`;
  bugunYeri(); document.body.className = "rapor takip"; document.title = `${P.ad}, haftalık plan | Four Point`;

  /* ---------- oy: içerik ve reklamlar ---------- */
  const oyHtml = (id) => { const o = D.oy[id] ?? {}; return `<div class="oy" data-oy="${id}"><button type="button" data-o="Beğendim" aria-pressed="${o.o === "Beğendim"}">Beğendim</button><button type="button" data-o="Değişsin" aria-pressed="${o.o === "Değişsin"}">Değişsin</button></div><textarea data-not="${id}" maxlength="400" aria-label="Ne değişsin?" placeholder="Ne değişsin?"${o.o === "Değişsin" ? "" : " hidden"}>${ka(o.n)}</textarea>`; };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-oy] button"); if (!b) return;
    const k = b.parentNode, id = k.dataset.oy, y = D.oy[id]?.o === b.dataset.o ? "" : b.dataset.o; D.oy[id] = { ...D.oy[id], o: y };
    $$(`[data-oy="${id}"]`).forEach((o) => { $$("button", o).forEach((x) => x.setAttribute("aria-pressed", x.dataset.o === y)); o.nextElementSibling.hidden = y !== "Değişsin"; }); const n = k.nextElementSibling; if (!n.hidden) n.focus(); sakla();
  });
  document.addEventListener("input", (e) => { const id = e.target.dataset?.not; if (id) { D.oy[id] = { ...D.oy[id], n: e.target.value }; $$(`[data-not="${id}"]`).forEach((x) => { if (x !== e.target) x.value = e.target.value; }); sakla(); } });

  /* ---------- gün gün ---------- */
  const yapildi = (id) => Y.findLast((y) => y.tur === "is" && y.id === id)?.yapildi;
  function isler(t) {
    return [0, 1, 2, 3, 4, 5, 6].map((i) => { const g = ekle(t, i); return { g, is: [...icerik(t).filter((c) => c.t === g && medya(c) && !c.taslak).map((c) => ({ kim: "biz", ad: `${c.ad}, ${c.saat}`, ne: c.gun })), ...P.ozel.filter((x) => x.t === g).map((x, n) => ({ ...x, id: x.id ?? `ozel-${g}-${n}` })), ...(P.ritim[i] ?? []).map((x) => ({ ...x, id: `${x.id}-${t}` }))] }; }).filter((x) => x.is.length);
  }
  const isHtml = (i) => i.kim === "biz" ? `<li class="is"><i></i><div><b>${ka(i.ad)}</b><p>${ka(i.ne)}</p></div></li>` : `<li class="is${yapildi(i.id) ? " ok" : ""}"><input type="checkbox" id="i-${i.id}" data-is="${i.id}" data-ad="${ka(i.ad)}"${yapildi(i.id) ? " checked" : ""}><div><label for="i-${i.id}">${ka(i.ad)}</label><p>${ka(i.ne)}</p>${i.mesaj ? `<p class="mes">${ka(i.mesaj)}</p><button type="button" data-kopya="${ka(i.mesaj)}">Mesajı kopyala</button>` : ""}${cevap.html(i.id, i.ad)}</div></li>`;
  $("#gunler").addEventListener("change", async (e) => {
    const k = e.target, li = k.closest(".is"); k.disabled = true; $("#isd").textContent = ""; li.classList.toggle("ok", k.checked);
    try { await gonder({ tur: "is", id: k.dataset.is, ad: k.dataset.ad, yapildi: k.checked }); } catch { k.checked = !k.checked; li.classList.toggle("ok", k.checked); $("#isd").textContent = "İşaretiniz bize ulaşmadı, yeniden deneyin."; }
    k.disabled = false;
  });
  $("#gunler").addEventListener("click", async (e) => { const b = e.target.closest("[data-kopya]"); if (!b) return; try { await navigator.clipboard.writeText(b.dataset.kopya); b.textContent = "Kopyalandı"; } catch { getSelection().selectAllChildren(b.previousElementSibling); b.textContent = "Seçildi, şimdi kopyalayın"; } setTimeout(() => (b.textContent = "Mesajı kopyala"), 2400); });

  /* ---------- 3B sahne: yalnız görünürken çizer ---------- */
  function sahne(kutu, kur, Kam) {
    if (!T) return null; let r; try { r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch { return null; }
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.domElement.setAttribute("aria-hidden", "true"); kutu.prepend(r.domElement);
    const s = new T.Scene(), oda = new T.Scene(), kam = Kam ?? new T.PerspectiveCamera(30, 1, 0.1, 80);
    for (const [w, y, a, b, c, g] of [[9, 5, 0, 7, 3, 4.2], [5, 9, -8, 1, 4, 2], [5, 9, 8, 1, 4, 1.4], [14, 14, 0, 0, -9, 0.8]]) { const m = new T.Mesh(new T.PlaneGeometry(w, y), new T.MeshBasicMaterial({ color: new T.Color(g, g, g), side: 2 })); m.position.set(a, b, c); m.lookAt(0, 0, 0); oda.add(m); }
    const pm = new T.PMREMGenerator(r); s.environment = pm.fromScene(oda, 0.03).texture; pm.dispose();
    const o = kur(s, kam); let gor = false, don = 0, once = 0;
    const kare = (ms) => { don = 0; if (!gor) return; const dt = Math.min(0.05, (ms - once) / 1000 || 0.016); once = ms; const devam = o.kare(ms / 1000, az.matches ? 9 : dt); r.render(s, kam); if (devam && !document.hidden) uyan(); };
    const uyan = () => { if (!don) don = requestAnimationFrame(kare); }; o.uyan = uyan;
    new IntersectionObserver((l) => { gor = l.at(-1).isIntersecting; if (gor) uyan(); }).observe(kutu);
    new ResizeObserver(() => { const w = kutu.clientWidth, y = kutu.clientHeight; if (!w || !y) return; r.setSize(w, y, false); o.boy(w, y, kam); kam.updateProjectionMatrix(); uyan(); }).observe(kutu);
    document.addEventListener("visibilitychange", uyan);
    const isin = new T.Raycaster(), N = new T.Vector2(); let b = null, son, yol;
    const isinla = (e) => { const k = kutu.getBoundingClientRect(); isin.setFromCamera(N.set(((e.clientX - k.left) / k.width) * 2 - 1, 1 - ((e.clientY - k.top) / k.height) * 2), kam); return isin; };
    kutu.addEventListener("pointerdown", (e) => { if (e.target.closest("button")) return; b = true; son = [e.clientX, e.clientY]; yol = 0; o.bas?.(isinla(e), e); });
    addEventListener("pointermove", (e) => { if (!b) return; const x = e.clientX - son[0], y = e.clientY - son[1]; yol += Math.abs(x) + Math.abs(y); son = [e.clientX, e.clientY]; if (yol > 5) o.surukle?.(x, y, e); uyan(); });
    const birak = (e) => { if (!b) return; b = null; if (yol <= 5 && e.type === "pointerup") o.dokun?.(isinla(e)); else o.birak?.(); uyan(); }; addEventListener("pointerup", birak); addEventListener("pointercancel", birak);
    return o;
  }
  const parlak = (c, x = {}) => new T.MeshPhysicalMaterial({ color: c, roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.2, envMapIntensity: 0.55, ...x });
  const isik = (s, x, y, z, q, g) => { s.add(new T.AmbientLight(0xffffff, 0.6)); const L = new T.DirectionalLight(0xffffff, g); L.position.set(x, y, z); L.castShadow = true; L.shadow.mapSize.set(2048, 2048); L.shadow.radius = 6; L.shadow.normalBias = 0.03; Object.assign(L.shadow.camera, { left: -q, right: q, top: q, bottom: -q, near: 0.5, far: 50 }); s.add(L); };

  /* ---------- halka: logonun üç yayı yolun kendisi, dolaşan nokta müşteri ---------- */
  const BOYA = [["#0B1424", "koyu"], ["#1F63E6", "mavi"], ["#1FA8E8", "gok"], ["#F7F4EE", "acik"]];
  function yuz(k, i, bitti) {
    const c = document.createElement("canvas"), x = c.getContext("2d"), [z, rk] = BOYA[i % 4]; c.width = 600; c.height = 900; const im = new Image();
    const ciz = () => {
      x.fillStyle = z; x.fillRect(0, 0, 600, 900);
      if (im.naturalWidth) { if (k.kapak) { const o = Math.max(600 / im.naturalWidth, 660 / im.naturalHeight), w = im.naturalWidth * o, y = im.naturalHeight * o; x.save(); x.beginPath(); x.rect(0, 0, 600, 660); x.clip(); x.drawImage(im, (600 - w) / 2, (660 - y) * (k.kayma ?? 0.35), w, y); x.restore(); } else x.drawImage(im, 110, 140, 380, 380); }
      x.fillStyle = "#fff"; x.fillRect(0, 660, 600, 240); x.fillStyle = "#0B1424"; let p = 50, L;
      do { x.font = `600 ${p}px Poppins`; L = [""]; for (const s of k.ad.split(" ")) { const d = `${L.at(-1)} ${s}`.trim(); if (x.measureText(d).width > 510) L.push(s); else L[L.length - 1] = d; } p -= 4; } while (L.length > 3);
      p += 4; const y0 = 780 - (L.length * p * 1.18) / 2 + p * 0.82; L.forEach((s, n) => x.fillText(s, 44, y0 + n * p * 1.18)); bitti();
    };
    im.onload = im.onerror = () => document.fonts.load("600 40px Poppins").then(ciz, ciz); im.src = k.kapak ?? `data:image/svg+xml,${encodeURIComponent(FP.svg(k.bicim, rk).replace("<svg", '<svg width="380" height="380"'))}`; return c;
  }
  const halka = sahne($("#halka"), (s) => {
    const N = K.length, YC = 2.75, ad = (2 * Math.PI) / N, G = new T.Group(), kart = []; let aci = az.matches ? 0 : -2 * Math.PI, hedef = 0; s.add(G); isik(s, -4, 9, 9, 8, 1.4);
    const w = 1.72, y = 2.58, k = 0.17, q = new T.Shape(); q.moveTo(-w / 2 + k, -y / 2); q.lineTo(w / 2 - k, -y / 2); q.quadraticCurveTo(w / 2, -y / 2, w / 2, -y / 2 + k); q.lineTo(w / 2, y / 2 - k); q.quadraticCurveTo(w / 2, y / 2, w / 2 - k, y / 2); q.lineTo(-w / 2 + k, y / 2); q.quadraticCurveTo(-w / 2, y / 2, -w / 2, y / 2 - k); q.lineTo(-w / 2, -y / 2 + k); q.quadraticCurveTo(-w / 2, -y / 2, -w / 2 + k, -y / 2);
    const on = new T.ShapeGeometry(q, 10), u = on.attributes.uv, p = on.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / y + 0.5);
    const govde = new T.ExtrudeGeometry(q, { depth: 0.1, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 10 });
    K.forEach((x, i) => { const g = new T.Group(), a = i * ad, tx = new T.CanvasTexture(yuz(x, i, () => { tx.needsUpdate = true; halka?.uyan(); })); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; const m = new T.Mesh(on, new T.MeshBasicMaterial({ map: tx, toneMapped: false })), b = new T.Mesh(govde, parlak(0xffffff)); m.position.z = 0.135; b.castShadow = true; m.userData.i = b.userData.i = i; g.add(m, b); g.position.set(Math.sin(a) * YC, 0, Math.cos(a) * YC); g.rotation.y = a; G.add(g); kart.push(g); });
    const R = 4.15, KL = 0.2, yer = -1.62, yol = new T.Group(); yol.position.y = yer + KL; s.add(yol);
    [[108, 162, 0x12203a], [198, 252, 0x1fa8e8], [288, 342, 0x1f63e6]].forEach(([a, b, c]) => { const m = parlak(c), A = ((a - 12) * Math.PI) / 180, B = ((b + 12) * Math.PI) / 180, t = new T.Mesh(new T.TorusGeometry(R, KL, 20, 60, B - A), m); t.rotation.set(-Math.PI / 2, 0, A); t.castShadow = true; yol.add(t); for (const e of [A, B]) { const u = new T.Mesh(new T.SphereGeometry(KL, 20, 16), m); u.position.set(Math.cos(e) * R, 0, -Math.sin(e) * R); yol.add(u); } });
    const nokta = new T.Mesh(new T.SphereGeometry(0.36, 40, 28), parlak(0x1fa8e8)); nokta.castShadow = true; s.add(nokta);
    const zemin = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ color: 0x0b1424, opacity: 0.16 })); zemin.rotation.x = -Math.PI / 2; zemin.position.y = yer; zemin.receiveShadow = true; s.add(zemin);
    return {
      boy(W, Y, c) { const z = Math.max(5.5, 6.4 / (W / Y)) / 2 / Math.tan(Math.PI / 12); c.aspect = W / Y; c.position.set(0, z * 0.24, z + 1.2); c.lookAt(0, -0.75, 0); },
      kare(t, dt) {
        aci += (hedef - aci) * Math.min(1, dt * 3.2); G.rotation.y = aci; const n = az.matches ? Math.PI / 4 : Math.PI / 4 - t * 0.28; nokta.position.set(Math.cos(n) * R, yer + 0.36 + KL * 2 * 0.8, -Math.sin(n) * R);
        kart.forEach((g, i) => { const e = i === sec ? 0.18 : 0, d = Math.min(1, dt * 7); g.position.y += (e - g.position.y) * d; g.scale.setScalar(g.scale.x + ((i === sec ? 1.1 : 0.94) - g.scale.x) * d); }); return !az.matches;
      },
      surukle(x) { hedef += x * 0.007; }, birak() { const i = ((Math.round(-hedef / ad) % N) + N) % N; kampanyaSec(i); }, dokun(r) { const c = r.intersectObjects(kart, true)[0]; if (c) kampanyaSec(c.object.userData.i); },
      don(i) { const f = 2 * Math.PI, x = -i * ad; hedef = x + Math.round((hedef - x) / f) * f; },
    };
  });
  if (!halka) $("#halka").hidden = true;
  function kampanyaSec(i) {
    sec = i; const k = K[i], b = kalem(h).find((x) => x.id === k.id).tl;
    $$("#adl button").forEach((x, n) => { x.setAttribute("aria-pressed", n === i); if (n === i) { const p = x.parentNode; p.scrollTo({ left: x.offsetLeft - p.offsetLeft - p.clientWidth / 2 + x.offsetWidth / 2, behavior: az.matches ? "auto" : "smooth" }); } });
    $("#kd").innerHTML = `<div class="kd${k.video ? "" : " yv"}">${k.video ? `<div><video controls playsinline preload="none" poster="${ka(k.kapak)}" src="${ka(k.video)}"></video></div>` : ""}<div><h3>${ka(k.ad)}</h3><p>${ka(k.anlat)}</p><p>${ka(k.satis)}</p>${k.iste ? `<p class="iste"><b>Sizden ricamız:</b> ${ka(k.iste)}</p>${cevap.html(`r-${k.id}`, `${k.ad} reklamı`)}` : ""}</div><div><dl><dt>Bütçe, ${haftaAd(h)}</dt><dd>${tl(b)}</dd><dt>Nerede görünür</dt><dd>${ka(k.nerede)}</dd><dt>Kime</dt><dd>${ka(k.kime)}</dd><dt>Nasıl ölçeriz</dt><dd>${ka(k.olcu)}</dd><dt>Bugünkü durum</dt><dd>${ka(k.durum)}</dd></dl>${oyHtml(k.id)}</div></div>`;
    halka?.don(i); halka?.uyan();
  }
  $$("#adl button").forEach((b, i) => (b.onclick = () => kampanyaSec(i))); $(".yon.sol").onclick = () => kampanyaSec((sec + K.length - 1) % K.length); $(".yon.sag").onclick = () => kampanyaSec((sec + 1) % K.length);

  /* ---------- bütçe sütunları: fareyle çekilir, telefonda çubuklarla değişir ---------- */
  const EN = Math.max(...H.flatMap((t) => kalem(t).map((k) => k.oneri))) * 1.35, TAVAN = Math.ceil(EN / 1000) * 1000;
  const sut = sahne($("#sut"), (s, c) => {
    isik(s, -5, 9, 10, 9, 1.7); const G = new T.Group(); s.add(G); G.rotation.x = 0.2; let L = [], top = [], W = 10, tut = null;
    const zemin = new T.Mesh(new T.PlaneGeometry(80, 12), new T.ShadowMaterial({ color: 0x0b1424, opacity: 0.16 })); zemin.rotation.x = -Math.PI / 2; zemin.receiveShadow = true; G.add(zemin);
    const diz = () => top.forEach((m, i) => { m.x = ((i + 0.5) / top.length - 0.5) * W; const r = Math.min(0.62, (W / top.length) * 0.32); m.g.position.x = m.x; m.r = r; });
    return {
      kur(y) { if (y.length !== L.length || y.some((k, i) => k.id !== L[i].id)) { top.forEach((m) => G.remove(m.g)); top = y.map((k, i) => { const g = new T.Group(), a = parlak(i >= K.length ? 0x0b1424 : 0x1f63e6), v = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 48), a), t = new T.Mesh(new T.SphereGeometry(1, 48, 24, 0, 2 * Math.PI, 0, Math.PI / 2), a); v.castShadow = t.castShadow = v.receiveShadow = true; v.userData.i = t.userData.i = i; g.add(v, t); G.add(g); return { g, v, t, y: 0 }; }); } L = y; diz(); },
      boy(w, y, k) { W = 8 * (w / y) / 2; W = (w / y) * 4.9; k.left = -W / 2; k.right = W / 2; k.top = 4.45; k.bottom = -0.45; k.position.set(0, 0, 20); diz(); },
      kare(t, dt) { let hr = false; top.forEach((m, i) => { const e = Math.max(0.06, (Math.min(TAVAN, L[i].tl) / TAVAN) * 4); m.y += (e - m.y) * Math.min(1, dt * 9); if (Math.abs(e - m.y) > 0.004) hr = true; const kb = Math.min(m.r * 0.6, m.y / 2); m.v.scale.set(m.r, m.y - kb, m.r); m.v.position.y = (m.y - kb) / 2; m.t.scale.set(m.r, kb, m.r); m.t.position.y = m.y - kb; }); return hr; },
      bas(r, e) { tut = e.pointerType === "mouse" ? (r.intersectObjects(top.map((m) => m.g), true)[0]?.object.userData.i ?? null) : null; if (tut != null) this.ham = L[tut].tl; },
      surukle(x, y) { if (tut == null) return; this.ham -= (y / $("#sut").clientHeight) * TAVAN * 1.22; butceYaz(L[tut].id, this.ham); }, birak() { tut = null; },
      dokun(r) { const o = r.intersectObjects(top.map((m) => m.g), true)[0]; if (o) $(`#b-${L[o.object.userData.i].id}`)?.focus(); },
    };
  }, T && new T.OrthographicCamera(-5, 5, 4.4, -0.4, 0.1, 60));
  if (!sut) $("#sut").hidden = $("#sa").hidden = true;
  function butceYaz(id, n) { const k = kalem(h).find((x) => x.id === id), y = Math.max(0, Math.min(TAVAN, Math.round(n / 100) * 100)); D.butce[h] = { ...D.butce[h], [id]: Math.abs(y - k.oneri) < 60 ? k.oneri : y }; delete D.onay[h]; butceGuncelle(); sakla(); }
  const reklam = reklamKur({ P, G, kod, oyHtml }), RK = Object.fromEntries(K.map((k) => [k.id, k])); reklam.bagla($("#br"), K);
  function butceKur() {
    const L = kalem(h); $("#sa").style.gridTemplateColumns = `repeat(${L.length},minmax(0,1fr))`; $("#sa").innerHTML = L.map((k) => `<span>${ka(k.kisa)}</span>`).join("");
    $("#br").innerHTML = L.map((k) => `<div class="brk" data-rk="${k.id}"><div class="br"><label for="b-${k.id}">${ka(k.ad)}${k.son ? `<small>Günde ${tl(k.gunluk)}, sabit. ${yaz(k.son, { day: "numeric", month: "long" })} günü biter</small>` : ""}</label><input type="range" id="b-${k.id}" data-b="${k.id}" min="0" max="${TAVAN}" step="1"><output for="b-${k.id}"></output><span></span></div>${RK[k.id] ? reklam.satir(RK[k.id]) : ""}</div>`).join(""); reklam.ciz(K); butceGuncelle();
  }
  function butceGuncelle() {
    const L = kalem(h); for (const k of L) { const i = $(`#b-${k.id}`), r = i.parentNode; i.value = k.tl; i.setAttribute("aria-valuetext", tl(k.tl)); $("output", r).textContent = tl(k.tl); r.lastChild.textContent = !k.tl ? "bu hafta kapalı" : k.kisi ? `yaklaşık ${say(k.tl / k.kisi)} kişi` : "ilk hafta ölçeriz"; }
    $("#t-tl").textContent = tl(toplam(L)); $("#t-k").textContent = `yaklaşık ${say(kisiler(L))}`; $("#b-don").hidden = L.every((k) => k.tl === k.oneri); const o = D.onay[h], g = gonderildi(h);
    $("#b-ok").textContent = o ? "Cevabınıza eklendi" : g ? "Onayınız bizde" : "Haftanın bütçesini onaylayın"; $("#b-ok").disabled = !o && g; $("#o-butce").textContent = tl(toplam(L)); $("#o-butce2").textContent = `${haftaAd(h)} için reklam bütçesi, ${o || g ? "onayladınız" : "önerimiz"}`; sut?.kur(L); sut?.uyan();
    const d = $("#kd dd"); if (d) d.textContent = tl(L[sec].tl);
  }
  /** Müşterinin gönderdiği bütçe ekrandakiyle aynı mı? */
  const gonderildi = (t) => { const y = Y.findLast((x) => x.tur === "butce" && x.hafta === t && x.kalem); return !!y && kalem(t).every((k) => (y.kalem[k.id] ?? k.oneri) === k.tl); };
  $("#br").addEventListener("input", (e) => butceYaz(e.target.dataset.b, +e.target.value));
  $("#br").addEventListener("keydown", (e) => { const y = { ArrowRight: 100, ArrowUp: 100, ArrowLeft: -100, ArrowDown: -100 }[e.key]; if (!y) return; e.preventDefault(); const id = e.target.dataset.b; butceYaz(id, kalem(h).find((k) => k.id === id).tl + y); });
  $("#b-don").onclick = () => { D.butce[h] = Object.fromEntries(kalem(h).map((k) => [k.id, k.oneri])); delete D.onay[h]; butceGuncelle(); sakla(); };
  $("#b-ok").onclick = () => { if (D.onay[h]) delete D.onay[h]; else D.onay[h] = Object.fromEntries(kalem(h).map((k) => [k.id, k.tl])); butceGuncelle(); sakla(); };

  /* ---------- içerik ---------- */
  const oyYollandi = (id) => Y.findLast((y) => y.tur === "butce" && y.oy?.[id])?.oy[id];
  function icerikCiz() {
    $("#ics").innerHTML = icerik(h).map((c) => { const son = c.id && oyYollandi(c.id), gun = `${yaz(c.t, { day: "numeric", month: "long", weekday: "long" })}${c.saat ? `, ${c.saat}` : ""}`;
      return medya(c) ? `<article class="ic${c.tur === "video" ? " vd" : ""}"><div>${medyaHtml(c)}</div><div><p class="not">${c.tur === "video" ? "Haftanın videosu, " : ""}${gun}</p><h3>${ka(c.ad)}</h3><p>${ka(c.ne)}</p>${c.iste ? `<p class="iste"><b>Sizden ricamız:</b> ${ka(c.iste)}</p>${cevap.html(`i-${c.id}`, c.ad)}` : ""}${c.yayin ? "" : c.id ? oyHtml(c.id) : ""}${son ? `<p class="not" style="margin-top:12px">Son cevabınız: ${ka(son)}</p>` : ""}</div></article>` : `<article class="ic bos"><p class="not">${gun}</p><h3>${ka(c.ad)}</h3><p>${ka(c.ne)}</p></article>`; }).join("");
    kaydirKur($("#ics"), az);
  }

  /* ---------- hafta değişimi ---------- */
  function haftaCiz() {
    const [b, a] = odak(h); $("#k-hafta").textContent = `${P.ad}, ${haftaAd(h)}${etiket(h) ? `, ${etiket(h).toLocaleLowerCase("tr")}` : ""}`; $("#k-b").textContent = b; $("#k-a").textContent = a; $$("[data-h]").forEach((x) => x.setAttribute("aria-pressed", x.dataset.h === h));
    $("#gunler").innerHTML = isler(h).map(({ g, is }) => `<li class="gun${g === bugun ? " bu" : ""}"><div><b>${yaz(g, { weekday: "long" })}</b><span class="not">${yaz(g, { day: "numeric", month: "long" })}${g === bugun ? ", bugün" : ""}</span></div><ul>${is.map(isHtml).join("")}</ul></li>`).join("");
    butceKur(); icerikCiz(); kampanyaSec(sec); cubuk();
  }
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-h]"); if (b && b.dataset.h !== h) { const y = b.getBoundingClientRect().top; h = b.dataset.h; haftaCiz(); scrollBy({ top: b.getBoundingClientRect().top - y, behavior: "instant" }); } });

  /* ---------- toplu cevap ---------- */
  const adi = (id) => K.find((k) => k.id === id)?.ad ?? P.icerik.find((c) => c.id === id)?.ad, oylar = () => Object.entries(D.oy).filter(([id, o]) => o.o && adi(id)).map(([id, o]) => [id, adi(id), [o.o, o.o === "Değişsin" && o.n?.trim()].filter(Boolean).join(": ")]).filter(([id, , c]) => oyYollandi(id) !== c);
  const onaylar = () => Object.keys(D.onay).filter((t) => H.includes(t)).sort();
  function cubuk() {
    const O = oylar(), B = onaylar(), n = O.length + B.length + cevap.sayi(), yk = cevap.yukleniyor(), bek = icerik(h).filter((c) => c.id && medya(c) && !c.yayin && !c.hazir && !c.taslak && !D.oy[c.id]?.o && !oyYollandi(c.id)).length; $("#o-onay").textContent = bek;
    $("#c-g").hidden = !n || yk; if (!$("#c-y").dataset.kal || n || yk) { delete $("#c-y").dataset.kal; $("#c-y").innerHTML = yk ? "<b>Dosyanız yükleniyor</b><small>Bitince gönderebilirsiniz.</small>" : n ? `<b>${n} cevabınız hazır</b><small>Hepsi tek mesajda gider.</small>` : `Bütçeyi ve paylaşımları seçin, hepsini tek mesajda gönderin.`; }
    $("#c-g").href = `https://wa.me/${WA}?text=${encodeURIComponent([`${P.ad}, haftalık plan cevabımız`, ...B.map((t) => { const L = kalem(t), f = L.filter((k) => k.tl !== k.oneri); return `${haftaAd(t)} bütçesi: ${tl(toplam(L))}, uygun${f.length ? `\nDeğişen: ${f.map((k) => `${k.ad} ${tl(k.tl)}`).join(", ")}` : ""}`; }), ...O.map(([, a, c]) => `${a}: ${c}`), ...cevap.satirlar()].join("\n"))}`;
  }
  $("#c-g").addEventListener("click", async () => {
    const O = oylar(), B = onaylar(), oy = Object.fromEntries(O.map(([id, , c]) => [id, c])), soru = O.map(([, a, c]) => [a, c]), kayit = !B.length && !O.length ? [] : B.length ? B.map((t, i) => ({ tur: "butce", donem: "hafta", hafta: t, tutar: toplam(kalem(t)), kalem: Object.fromEntries(kalem(t).map((k) => [k.id, k.tl])), soru: i ? [] : soru, oy: i ? {} : oy, not: "" })) : [{ tur: "butce", donem: "hafta", tutar: null, soru, oy, not: "" }];
    try { for (const k of kayit) await gonder(k); await cevap.yolla(); for (const t of B) { delete D.onay[t]; delete D.butce[t]; } butceGuncelle(); icerikCiz(); $("#c-y").dataset.kal = 1; sakla(); $("#c-y").innerHTML = "<b>Cevabınız bize ulaştı</b><small>WhatsApp mesajını da gönderirseniz hemen görürüz.</small>"; }
    catch { $("#c-y").innerHTML = "<b>Mesajı WhatsApp’tan gönderin</b><small>Panelimize yazılamadı, WhatsApp mesajınız yeter.</small>"; }
  });

  function grafik(e, v) { let o; try { o = window.Grafik3B?.ciz(e, v); } catch (x) { console.error(x); } if (!o) e.innerHTML = `<ul>${v.s.map(([a, n]) => `<li>${ka(a)}: <b>${n == null ? (v.bos ?? "Ölçülmüyor") : n.toLocaleString("tr-TR")}</b></li>`).join("")}</ul>`; }

  /* ---------- satış ---------- */
  function satisCiz() {
    raporCiz($("#yzr"), [...Y.filter((y) => y.tur === "rapor").reverse(), ...(P.rapor ?? [])], grafik);
    const s = Y.findLast((y) => y.tur === "sonuc" && y.hafta === S.t); $("#o-satis").textContent = s?.satis != null ? say(s.satis) : "?"; $("#o-satis2").textContent = s?.satis != null ? `kişi satın aldı, ${aralik(S.t, S.bit)}` : "kişi satın aldı? Bu sayıyı sizden bekliyoruz";
    const c = (k, v) => grafik($(k), v);
    c("#g-kisi", { b: "Mesajdan satışa", u: "kişi", t: "kisi", bos: "Sizden bekliyoruz", s: [["Yazdı", S.yazan], ["En az 2 mesaj", S.iki], ["En az 3 mesaj", S.uc], ["Randevu aldı", s?.randevu ?? null], ["Satın aldı", s?.satis ?? null]] });
    c("#g-tl", { b: "Sohbet başına maliyet", u: "TL", t: "bar", s: S.hizmet.map(([a, n, v]) => [a, n, v]) }); c("#g-yer", { b: "Yerleşime göre sohbet maliyeti", u: "TL", t: "bar", s: S.yer.map(([a, n, v]) => [a, n, v]) });
  }
  $("#sf").addEventListener("submit", async (e) => {
    e.preventDefault(); const f = e.target, x = Object.fromEntries(["randevu", "gelen", "satis", "ciro"].map((k) => [k, f.elements[k].value === "" ? null : Math.max(0, Number(f.elements[k].value))])), d = $("#sfd"), b = $("button", f);
    if (Object.values(x).every((v) => v === null)) { d.textContent = "En az bir sayı yazın."; return; }
    b.disabled = true; d.textContent = "Gönderiliyor";
    try { await gonder({ tur: "sonuc", hafta: S.t, yazan: S.yazan, ...x }); d.textContent = "Bize ulaştı, teşekkürler."; satisCiz(); } catch { d.innerHTML = `Gönderilemedi. <a href="https://wa.me/${WA}?text=${encodeURIComponent(`${P.ad}, ${aralik(S.t, S.bit)}: randevu ${x.randevu ?? "-"}, gelen ${x.gelen ?? "-"}, satış ${x.satis ?? "-"}, tutar ${x.ciro ?? "-"}`)}" target="_blank" rel="noopener">WhatsApp’tan yollayın</a>.`; }
    b.disabled = false;
  });

  /* ---------- açılış ---------- */
  haftaCiz();
  const takvim = takvimKur({ P, D, H, bugun, buHafta, icerik, odak, haftaAd, ekle, pzt, yaz, oyHtml, oyYollandi, az, cevap }), saglik = P.saglik && saglikKur({ P, aralik, grafik }); document.addEventListener("takvimkapandi", icerikCiz); $("#yapilan")?.addEventListener("click", (e) => { const b = e.target.closest("[data-ac]"); if (b) takvim.ac(b.dataset.ac); });
  // Günün özeti 3B sahnelerden önce yazılır, yavaş cihazda da hemen görünür
  const bh = h, butceVar = () => Y.some((y) => y.tur === "butce" && y.hafta === bh && y.tutar);
  bg = bugunKur({ cevap, P, Y, G, bugun, gonder, icerik: P.icerik, oy: oyYollandi, kayit: () => kayitlar({ P, Y, aralik, haftaAd, ekle }), butce: { hafta: haftaAd(bh), get onayli() { return butceVar(); } },
    isler: (t) => (isler(pzt(t)).find((x) => x.g === t)?.is ?? []).filter((x) => t >= P.baslangic || !/-\d{4}-\d\d-\d\d$/.test(x.id ?? "") || P.ozel.some((o) => o.t === t && o.ad === x.ad)) });
  if (gorunur(P)) { aylikKur({ P, H, haftaAd, icerik, sahne, parlak, isik, T, az, bolum }); sozlesmeKur({ P, Y, D, sakla, gonder, bugun, sahne, parlak, isik, T, az, bolum }); }
  if (gorunur(P)) odemeGunuBolumu({ P, Y, gonder, bugun, bolum, deneme: onizle() || !P.sozlesme.acik });
  medyaKur({ P, Y, kod, gonder, bolum, deneme: onizle() }); yardimKur({ P, bolum });
  ekNotKur({ Y, D, sakla, gonder, bolum, deneme: onizle(), sonra: ["#aylik", "#takvim"] });
  if (P.logo) { const { logoKur } = await import("./logo3b.js"), kutu = $("#s-kapak"); logoKur(kutu, P.logo, $$(".haps a")); kutu.setAttribute("role", "img"); kutu.setAttribute("aria-label", `${P.ad} logosu`); }
  if (FP) {
    FP.mount($(".ust .logo"), { yazi: "yan", renk: "acik", golge: false }); altLogo(FP);
    if (!P.logo) { const kp = FP.mount($("#s-kapak"), { bicim: "logo", dizi: ["logo", "oynat", "grafik", "mesaj", "canta"], bekle: 2.4, boy: 0.78, y: 0.06, tut: true, egim: [-0.14, 0.34] }); $$(".haps a").forEach((a) => a.addEventListener("pointerenter", () => kp.git(a.dataset.b))); }
    $$(".bic").forEach((e) => FP.mount(e, { bicim: e.dataset.bic, renk: e.dataset.renk || "acik", boy: 0.86, egim: [-0.12, 0.36] }));
  } else $(".ust .logo").textContent = "Four Point";
  acilKur({ P, Y }); kayitListe = kayitKur({ bugun, veri: () => kayitlar({ P, Y, aralik, haftaAd, ekle }) });
  // Grafikler genişliğini ölçerek çizer, bu yüzden satış bölümü sekmesi açılınca çizilir; sayılar açılışta da gerekir.
  satisCiz(); sekmeKur({ sekmeler: [["Bugün", ["bugun"]], ["Bu hafta", ["kapak", "hafta", "butce", "icerik"]], ["Aylık plan", ["takvim", "aylik", "eknot", "sozlesme", "odemegunu"]], ["Reklamlar", ["reklam"]], ["Sağlık durumu", ["saglik"]], ["Rapor", ["yapilan", "raporlar", "satis"]], ["Medya havuzu", ["medya"]], ["Kayıtlar", ["kayit"]], ["Yardım", ["yardim"]]], az, acilinca: (id) => { document.body.dataset.sekme = id; if (["yapilan", "raporlar", "satis"].includes(id)) satisCiz(); if (id === "saglik") saglik.ciz(); if (id === "takvim") takvim.ciz(); } });
}
