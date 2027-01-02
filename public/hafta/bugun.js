// "Bugün" sekmesi: müşterinin sayfası bununla açılır. Bugün ne çıkıyor, reklamlar ne yapıyor, müşteriden ve bizden ne bekleniyor.
// Tarih tarayıcıda hesaplanır. Günlük ölçüm G, /hafta/v/<özet>.g.json dosyasından gelir (musteri-takip/gunluk.mjs her sabah yazar); yoksa reklam kutusu hiç görünmez.
// G: { zaman, reklam?: { durum: "acik" | "kapali" | "borc", bakiye?, gun: [{ t, h, c }], bugun: { h, c }, L: [{ ad, gunluk, bit }] }, paylasim: [{ t, tur, link }], icerik?: [{ t, saat, tur, ad, durum }], planLink?, istek?: [{ id, ad, son }] }
import { gorunur } from "./sozlesme.js";
import { acikAcil, acilOku } from "./aciller.js";
import { seciliGun } from "./odeme-gunu.js";
const $ = (s) => document.querySelector(s), ka = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), TZ = "Europe/Istanbul";
const say = (n) => Math.round(n).toLocaleString("tr-TR"), tl = (n) => `${say(n)} TL`, kurus = (n) => `${n.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} TL`;
const ekle = (t, n) => new Date(Date.parse(`${t}T12:00Z`) + n * 864e5).toISOString().slice(0, 10), yaz = (t, o) => new Intl.DateTimeFormat("tr-TR", { timeZone: "UTC", ...o }).format(new Date(`${t}T12:00Z`));
const gunTr = (t) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date(t)), saatTr = (t) => new Date(t).toLocaleTimeString("tr-TR", { timeZone: TZ, hour: "2-digit", minute: "2-digit" }).replace(":", "."), gunAy = { day: "numeric", month: "long" };
const TUR = { video: ["video", "videosu", "Reels"], story: ["hikâye", "hikâyesi", "Story"], post: ["paylaşım", "paylaşımı", "Post"] }, turu = (c) => TUR[c.tur] ?? TUR.post;
const HAL = { y: "Yayında", h: "Yayına hazır", k: "Onayladınız", o: "Onayınızı bekliyor", s: "Cevabınızı bekliyor", d: "Yeniden düzenliyoruz", b: "Hazırlanıyor" };

/** Girişi açar: logo sahnesi kapaktan buraya taşınır. Sayfa HTML'i yazılır yazılmaz, sahne kurulmadan önce çağrılır. */
export function bugunYeri() {
  const kapak = $("#kapak"), k = document.createElement("div"); k.id = "bugun"; k.className = "kapak";
  k.innerHTML = `<div class="w"><div><p class="kim" id="b-k"></p><h1 id="b-b"></h1><p class="l" id="b-a"></p><div class="gec" id="b-d"></div></div></div><div class="w bgk" id="b-p"></div>`;
  k.firstElementChild.append(kapak.querySelector(".sahne-b")); kapak.before(k); kapak.classList.add("yalin"); $(".ust .logo").hash = "#bugun";
}

/** icerik: bütün içerik satırları. isler(gün): o günün işleri. butce: { hafta, onayli } ya da null. kayit(): kayıt satırları. oy(id): gönderilmiş son cevap. */
export function bugunKur({ cevap, P, Y, G, bugun, gonder, deneme, icerik = [], isler = () => [], butce = null, kayit = () => [], oy = () => "" }) {
  const yarin = ekle(bugun, 1), yapildi = (id) => Y.findLast((y) => y.tur === "is" && y.id === id)?.yapildi, C = icerik.length ? icerik : (G?.icerik ?? []), bizim = C === icerik;
  const bulunan = (c) => G?.paylasim?.find((x) => x.tur === turu(c)[2] && gunTr(x.t) === c.t && x.tur !== "Story");
  const hal = (c) => { if (c.yayin || bulunan(c)) return "y"; if (!bizim) return c.durum === "planli" ? "h" : c.durum === "onayli" ? "k" : "o"; const o = oy(c.id) ?? ""; return o.startsWith("Değişsin") || c.taslak ? "d" : c.hazir ? "h" : !c.video && !c.gorsel?.length && !c.kapak ? "b" : o ? "k" : c.soru ? "s" : "o"; };
  const gunu = (t) => (t === bugun ? "Bugün" : t === yarin ? "Yarın" : yaz(t, { day: "numeric", month: "long", weekday: "long" }));
  const icSatir = (c, gunlu) => { const h = hal(c), b = bulunan(c), r = c.kapak ?? c.gorsel?.[0]; return `<li>${r ? `<img src="${ka(r)}" alt="" loading="lazy">` : ""}<div><small>${[gunlu ? gunu(c.t) : "", c.saat].filter(Boolean).join(", ") || "Gün içinde"}</small><b>${ka(c.ad)}</b><em class="h-${h}">${HAL[h]}</em>${b?.link ? ` <a href="${ka(b.link)}" target="_blank" rel="noopener">Instagram’da açın</a>` : ""}</div></li>`; };

  function reklamKutu(R) {
    const o = gunTr(G.zaman), taze = o === bugun, dun = ekle(o, -1), gunler = Array.from({ length: 7 }, (_, i) => { const t = ekle(o, i - 7); return { t, h: 0, c: 0, ...R.gun.find((x) => x.t === t) }; }), D = gunler[6], T7 = gunler.reduce((a, x) => ({ h: a.h + x.h, c: a.c + x.c }), { h: 0, c: 0 }), once = (T7.c - D.c) / 6;
    const son = R.gun.findLast((x) => x.h > 0), dunAd = taze ? "Dün" : yaz(dun, gunAy), en = Math.max(1, ...gunler.map((x) => x.c));
    const yorum = D.h > 0 ? `${dunAd} ${say(D.c)} kişi yazdı, önceki altı günün ortalaması ${say(once)}.${D.c && T7.c ? ` Bir kişinin yazması ${tl(D.h / D.c)} tuttu, yedi günün ortalaması ${tl(T7.h / T7.c)}.` : ""}` : "";
    const bas = R.durum === "borc" ? `Reklamlarınız durdu. Meta’ya ${kurus(R.bakiye)} ödenince yeniden açılabilir.` : R.durum === "kapali" ? "Şu an açık reklamınız yok." : R.L.length > 1 ? `${R.L.length} reklamınız açık.` : "Reklamınız açık.";
    return `<section class="bgp gen"><h2>Reklamlarınız</h2><p class="bgd r-${R.durum}">${bas}</p>${R.durum !== "acik" ? (son ? `<p>Son reklam günü ${yaz(son.t, gunAy)}. O gün ${say(son.c)} kişi yazdı.</p>` : "") : `<div class="bgr"><div>${yorum ? `<p>${yorum}</p>` : ""}${taze && R.bugun.h > 0 ? `<p>Bugün saat ${saatTr(G.zaman)} itibarıyla ${say(R.bugun.c)} kişi yazdı, ${tl(R.bugun.h)} harcandı.</p>` : ""}<ul class="bgl">${R.L.map((x) => `<li><b>${ka(x.ad)}</b><span>${x.gunluk ? `günde ${tl(x.gunluk)}` : ""}${x.bit ? `, ${yaz(x.bit, gunAy)} günü biter` : ""}</span></li>`).join("")}</ul></div>
    ${T7.c ? `<figure><div class="bgs" role="img" aria-label="Son yedi günde yazan kişi: ${gunler.map((x) => `${yaz(x.t, gunAy)} ${x.c}`).join(", ")}">${gunler.map((x, i) => `<div${i === 6 ? ' class="s"' : ""}><b>${x.c}</b><i style="height:${Math.max(3, (x.c / en) * 100)}px"></i><small>${yaz(x.t, { weekday: "short" })}</small></div>`).join("")}</div><figcaption>Son yedi günde yazan kişi</figcaption></figure>` : ""}</div>`}
    <p class="not">Meta’dan alınan ölçüm, ${yaz(o, gunAy)} ${saatTr(G.zaman)}.</p></section>`;
  }

  function ciz() {
    const B = C.filter((c) => c.t === bugun).sort((a, b) => (a.saat ?? "99").localeCompare(b.saat ?? "99")), S = C.filter((c) => c.t > bugun).sort((a, b) => `${a.t}${a.saat ?? ""}`.localeCompare(`${b.t}${b.saat ?? ""}`)), ilk = S[0], H = isler(bugun).filter((x) => x.id);
    const dis = P.sozlesme?.isaret, L = Y.filter((y) => y.tur === "sozlesme" || y.tur === "ajans"), imza = L.findLast((k, i) => k.tur === "sozlesme" && !L.slice(i + 1).some((y) => y.olay === "iptal" && y.no === k.v.no)) ?? (dis?.imza ? dis : undefined), acik = gorunur(P) && !P.ucretsiz && !P.sozlesme.gizli;
    const bekler = bizim ? C.filter((c) => c.t >= bugun && c.t <= ekle(bugun, 14) && "os".includes(hal(c))).length : 0, acil = acikAcil(acilOku(P, Y)).filter((x) => x.durum === "onayda").length;
    const git = [acil && [`${acil} acil isteğinize bakıp karar verin`, "#aciller"], butce && !butce.onayli && [`${butce.hafta} reklam bütçesini onaylayın`, "#butce"], bekler && [`${bekler} içerik için karar verin`, "#takvim"], acik && !imza && ["Sözleşmenizi okuyup imzalayın", "#sozlesme"], acik && imza && !dis?.odeme && !seciliGun(Y) && ["Ödeme gününüzü seçin", "#odemegunu"]].filter(Boolean);
    const is = [...H.filter((x) => x.kim !== "biz"), ...(G?.istek ?? []).map((x) => ({ ...x, ne: x.son ? `İstediğimiz gün: ${yaz(x.son, gunAy)}` : "" })).map((x) => (x.son >= bugun ? { ...x, ne: `Son gün ${yaz(x.son, gunAy)}.` } : x))], isAcik = is.filter((x) => !yapildi(x.id) && !cevap?.cevapli(x.id)).length, toplam = git.length + isAcik;
    const biz = H.filter((x) => x.kim === "biz"), K = kayit().filter((k) => k.kim === "biz" && k.g <= bugun).slice(0, 3), R = G?.reklam;
    // Günün tek cümlesi
    const cikan = B.find((c) => hal(c) === "y"), hazir = B.find((c) => "hk".includes(hal(c))), onay = B.find((c) => "os".includes(hal(c)));
    const baslik = cikan ? `Bugünün ${turu(cikan)[1]} yayında` : hazir ? `Bugün yeni ${turu(hazir)[0]} çıkıyor` : onay ? `Bugünün ${turu(onay)[1]} ${hal(onay) === "s" ? "cevabınızı" : "onayınızı"} bekliyor` : B.length ? `Bugünün ${turu(B[0])[1]} hazırlanıyor` : C.length ? "Bugün yeni paylaşım yok" : acik && !imza ? "Sözleşmeniz imzanızı bekliyor" : toplam ? "Bugün sizden bir cevap bekliyoruz" : "Bugün sizi bekleyen bir iş yok";
    const konu = cikan ?? hazir ?? onay;
    $("#b-k").textContent = `${P.ad}, ${yaz(bugun, { day: "numeric", month: "long", weekday: "long" })}`; $("#b-b").textContent = baslik;
    $("#b-a").textContent = [konu ? `${konu.ad}${/[.?!…]$/.test(konu.ad) ? "" : "."}${konu.saat && !cikan ? ` Saat ${konu.saat}.` : ""}` : ilk ? `Sıradaki ${turu(ilk)[0]}: ${gunu(ilk.t).replace("Yarın", "yarın")}${ilk.saat ? `, saat ${ilk.saat}` : ""}.` : "", R ? { acik: "Reklamlarınız açık.", kapali: "Şu an açık reklamınız yok.", borc: "Reklamlarınız ödeme beklediği için durdu." }[R.durum] : "", toplam ? `Sizden ${toplam} cevap bekliyoruz.` : ""].filter(Boolean).join(" ");
    $("#b-d").innerHTML = [git[0] && `<a class="btn" href="${git[0][1]}">${ka(git[0][0])}</a>`, $("#hafta") ? `<a class="btn beyz" href="#hafta">Haftanın planı</a>` : ""].filter(Boolean).join("");
    const isSatir = (x) => `<li class="is${yapildi(x.id) ? " ok" : ""}"><input type="checkbox" id="b-${ka(x.id)}" data-is="${ka(x.id)}" data-ad="${ka(x.ad)}"${yapildi(x.id) ? " checked" : ""}><div><label for="b-${ka(x.id)}">${ka(x.ad)}</label>${x.ne ? `<p>${ka(x.ne)}</p>` : ""}${cevap?.html(x.id, x.ad) ?? ""}</div></li>`;
    $("#b-p").innerHTML = [
      C.length && `<section class="bgp pay"><h2>Paylaşımlar</h2>${B.length ? `<ul class="bgi">${B.map((c) => icSatir(c)).join("")}</ul>` : `<p>Bugün için planlanan paylaşım yok.</p>`}${S.length ? `<h3>Sırada</h3><ul class="bgi">${S.slice(0, 3).map((c) => icSatir(c, true)).join("")}</ul>` : ""}${$("#takvim") ? `<a class="bga" href="#takvim">Ayın takvimini açın</a>` : G?.planLink ? `<a class="bga" href="${ka(G.planLink)}" target="_blank" rel="noopener">Görselleri ocak planında görün</a>` : ""}</section>`,
      `<section class="bgp"><h2>Sizden beklediklerimiz</h2>${toplam || is.length ? `<ul class="bgg">${git.map(([a, h]) => `<li><a href="${h}">${ka(a)}</a></li>`).join("")}</ul><ul class="bgt">${is.slice(0, 4).map(isSatir).join("")}</ul>${is.length > 4 ? `<details><summary>${is.length - 4} iş daha</summary><ul class="bgt">${is.slice(4).map(isSatir).join("")}</ul></details>` : ""}` : `<p>Bugün sizden beklediğimiz bir şey yok.</p>`}<p id="b-h" class="hatali" role="status"></p>${cevap ? `<h3>Göndermek istediğiniz başka bir şey var mı?</h3>${cevap.html("genel", "Ek olarak gönderdiklerimiz")}` : ""}</section>`,
      (biz.length || K.length) && `<section class="bgp biz"><h2>Four Point ne yapıyor?</h2>${biz.length ? `<ul class="bgb">${biz.map((x) => `<li><b>${ka(x.ad)}</b>${x.ne ? `<p>${ka(x.ne)}</p>` : ""}</li>`).join("")}</ul>` : ""}${K.length ? `<h3>Son yaptıklarımız</h3><ul class="bgb">${K.map((k) => `<li><small>${yaz(k.g, gunAy)}</small><b>${ka(k.ad)}</b></li>`).join("")}</ul><a class="bga" href="#kayit">Bütün kayıtları açın</a>` : ""}</section>`,
      R && reklamKutu(R),
    ].filter(Boolean).join("");
  }
  $("#b-p").addEventListener("change", async (e) => {
    const k = e.target, { is: id, ad } = k.dataset; if (!id) return; const yapilan = k.checked; k.disabled = true; $("#b-h").textContent = "";
    try { if (!deneme) await gonder({ tur: "is", id, ad, yapildi: yapilan }); k.closest(".is").classList.toggle("ok", yapilan); const e2 = document.getElementById(`i-${id}`); if (e2) { e2.checked = yapilan; e2.closest(".is")?.classList.toggle("ok", yapilan); } }
    catch { k.checked = !yapilan; $("#b-h").textContent = "İşaretiniz bize ulaşmadı, yeniden deneyin."; }
    k.disabled = false;
  });
  ciz(); return { ciz };
}
