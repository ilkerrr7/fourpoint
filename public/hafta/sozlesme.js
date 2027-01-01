// Plan sayfasının sözleşme bölümü: süre seçimi, ay ay iş onayı, sözleşme, ekranda imza, ödeme. Yalnız planda `sozlesme` varsa açılır.
// `acik: false` iken bölüm yalnız linke &onizle=1 eklenince görünür ve hiçbir şey göndermez.
import { WA } from "/rapor/veri.js";
import { ODEME, SURUM, belge, hesap, imzaAlani, kur, metinOzet, yazdir } from "./sozlesme-metin.js";
const ka = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const onizle = () => new URLSearchParams(location.search).has("onizle");
/** Müşteriye sunulan hâl. `teyit: false` iken paketin gerçek fiyatı müşteriyle konuşulmamıştır: yalnız anlaşılan ilk ay görünür, 2 ve 3 ay ön izlemede kalır. */
export const sunulan = (P) => { const S = P.sozlesme; return S.teyit === false && !onizle() ? { ...S, liste: S.giris.fiyat, giris: null, ozel: S.giris, sure: [[1, 0]], oneri: 1, aylar: S.aylar.slice(0, 1) } : S; };
export const gorunur = (P) => !!P.sozlesme && (P.sozlesme.acik || onizle());
const ALAN = [["unvan", "Ticari unvan", "organization"], ["yetkili", "İmzalayan yetkilinin adı soyadı", "name"], ["vergi", "Vergi dairesi ve numarası", "off"], ["adres", "Fatura adresi", "street-address"], ["iletisim", "Telefon ve e-posta", "off"]];

export function sozlesmeKur({ P, Y, D, sakla, gonder, bugun, sahne, parlak, isik, T, az, bolum }) {
  const S = sunulan(P), fiyatsiz = S.liste == null, tek = S.sure.length === 1, deneme = onizle() || !S.acik, $ = (s) => document.querySelector(s); D.sz ??= {}; const d = D.sz; if (!S.sure.some(([a]) => a === d.ay)) d.ay = S.oneri; d.odeme ??= "kart3"; d.onay ??= {}; d.not ??= {}; d.m ??= {};
  const yer = document.createElement("template"); yer.innerHTML = bolum("sozlesme", "buz", tek ? "İlk ayın sözleşmesi" : "Kaç ay birlikte çalışalım?", tek ? "Bu ay ne yapacağımızı onaylayın, sözleşmeyi burada imzalayın ve ödeyin." : "Bir, iki ya da üç ay seçin. Her ay ne yapacağımızı onaylayın, sözleşmeyi burada imzalayın ve ödeyin.", "logo", `${deneme ? `<p class="szo">Ön izleme. ${S.acik ? "Müşteri kendi linkinde yalnız ona açılan süreleri görür." : "Bu bölümü müşteri görmez."} Burada imzalarsanız hiçbir yere gönderilmez.</p>` : ""}<div id="sz"></div>`);
  $("#satis").after(yer.content); const kok = $("#sz"); let denemeKayit = null;
  const imzali = () => { const L = denemeKayit ? [...Y, denemeKayit] : Y, i = L.findLastIndex((y) => y.tur === "sozlesme"); if (i < 0) return null; const k = L[i], s = L.slice(i + 1).filter((y) => y.tur === "ajans" && y.no === k.v.no); return s.some((y) => y.olay === "iptal") ? null : { ...k, ajans: s.findLast((y) => y.olay === "imza"), odeme: s.findLast((y) => y.olay === "odeme") }; };
  const v = () => ({ sablon: S.sablon ?? SURUM, no: S.no, gun: bugun, liste: S.liste, sure: S.sure, kdv: S.kdv, cayma: S.cayma, giris: S.giris, hediye: S.hediye, ay: d.ay, odeme: d.odeme, ajans: S.ajans, musteri: Object.fromEntries(ALAN.map(([k]) => [k, d.m[k]?.trim() || "…………………"])), kapsam: S.kapsam, itibar: S.itibar, aylar: S.aylar.slice(0, d.ay).map((a, i) => ({ ...a, ...(d.not[i]?.trim() ? { not: d.not[i].trim() } : {}) })) });

  /* ---------- logonun üç yayı üç ay: seçilen ay kadar yay kalkar ve renklenir ---------- */
  function yaylar(kutu) {
    return sahne(kutu, (s) => {
      isik(s, -4, 9, 7, 6, 1.5); const G = new T.Group(); s.add(G); const R = 2.1, K = 0.42, RENK = [0x12203a, 0x1fa8e8, 0x1f63e6], BOS = new T.Color(0xf7f4ee), Z = [];
      // Logodaki sıra: sol üst, sol alt, sağ alt. Boş kalan sağ üstte nokta, yani müşteri durur.
      [[102, 168], [192, 258], [282, 348]].forEach(([a, b], i) => { const A = (a * Math.PI) / 180, U = (b * Math.PI) / 180, m = parlak(0xf7f4ee), g = new T.Group(), t = new T.Mesh(new T.TorusGeometry(R, K, 28, 72, U - A), m); t.rotation.set(-Math.PI / 2, 0, A); t.castShadow = t.receiveShadow = true; g.add(t); for (const e of [A, U]) { const u = new T.Mesh(new T.SphereGeometry(K, 28, 20), m); u.position.set(Math.cos(e) * R, 0, -Math.sin(e) * R); u.castShadow = true; g.add(u); } g.traverse((x) => (x.userData.i = i)); G.add(g); Z.push({ g, m, c: new T.Color(RENK[i]), y: 0, r: 0 }); });
      const n = new T.Mesh(new T.SphereGeometry(0.62, 48, 32), parlak(0x1fa8e8)); n.castShadow = true; n.position.set(R * 0.74, 0.25, -R * 0.74); G.add(n);
      const zemin = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ color: 0x0b1424, opacity: 0.16 })); zemin.rotation.x = -Math.PI / 2; zemin.position.y = -K; zemin.receiveShadow = true; s.add(zemin); let don = 0;
      return {
        boy(w, h, c) { const z = Math.max(6, 6 / (w / h)) / 2 / Math.tan(Math.PI / 12); c.aspect = w / h; c.position.set(0, z * 0.78, z * 0.63); c.lookAt(0, 0, 0); },
        kare(t, dt) { let hr = false; Z.forEach((x, i) => { const e = i < d.ay ? 1 : 0; x.r += (e - x.r) * Math.min(1, dt * 6); if (Math.abs(e - x.r) > 0.003) hr = true; x.m.color.copy(BOS).lerp(x.c, x.r); x.g.position.y = x.r * 0.34; }); G.rotation.y += (don - G.rotation.y) * Math.min(1, dt * 5); if (Math.abs(don - G.rotation.y) > 0.002) hr = true; return hr; },
        surukle(x) { don = Math.max(-0.7, Math.min(0.7, don + x * 0.006)); }, birak() { don = 0; }, dokun(r) { const o = r.intersectObjects(Z.map((x) => x.g), true)[0]; if (o) sec(o.object.userData.i + 1); },
      };
    });
  }

  /** Normal fiyat ve müşterinin kazancı. Giriş fiyatı ile sadakat indirimi ayrı yazılır, sadakat payı yalnız paketin normal fiyatı üzerinden gelir. */
  const kazanc = (h) => { const top = h.gercek - h.toplam, gir = h.giris == null ? 0 : h.gercek / h.ay - h.kdvli(h.giris), sad = Math.round((top - gir) * 100) / 100; return top <= 0 ? "" : `<dl class="kzn">${gir ? `<dt>İlk ay giriş indirimi</dt><dd>${kur(gir)}</dd>` : ""}${sad ? `<dt>%${h.ind} sadakat indirimi</dt><dd>${kur(sad)}</dd>` : ""}<dt>Toplam kazancınız</dt><dd>${kur(top)}</dd></dl>`; };
  /** İlk ay bitince alınabilecek paketler (`paketler`). Bu sözleşmenin parçası değildir, bu yüzden süre seçiminden ayrı durur. */
  const PK = P.sozlesme.teyit === false && !onizle() ? null : S.paketler;
  const tanitim = () => (!PK ? "" : `<section class="pkt"><h3 class="szb">İkinci aydan itibaren: ${ka(PK.ad)}</h3><p>${ka(PK.not)}</p><div>${PK.L.map((x) => { const n = S.liste * (1 + S.kdv / 100) * x.ay; return `<article><h4>${x.ay} aylık paket</h4><p class="fy"><s>${kur(n)}</s><b>${kur(x.tutar)}</b></p><p>${PK.taksit} taksit, peşin fiyatına: ${PK.taksit} x ${kur(Math.round((x.tutar / PK.taksit) * 100) / 100)}. KDV dahil.</p><p class="hdy">Sadakat indirimi ${kur(n - x.tutar)}${x.hediye ? `<br>${ka(x.hediye)}` : ""}</p><a class="btn" href="https://wa.me/${WA}?text=${encodeURIComponent(`${P.ad}, ikinci aydan itibaren ${x.ay} aylık ${PK.ad} istiyoruz. ${kur(x.tutar)}, ${PK.taksit} taksit.`)}" target="_blank" rel="noopener">Bu paketi isteyin</a></article>`; }).join("")}<article><h4>Pakette neler var?</h4><ul>${S.temel.map((x) => `<li>${ka(x)}</li>`).join("")}</ul></article></div></section>`);

  let yay, pad;
  const sec = (ay) => { d.ay = ay; yenile(); yay?.uyan(); };
  function form() {
    kok.innerHTML = `<div class="szk"><div class="yay" id="szy"></div><div><div class="szs" role="group" aria-label="Süre">${S.sure.map(([a]) => { const h = hesap({ ...S, gun: bugun }, a); return `<button type="button" data-ay="${a}"><b>${a} ay</b><span>${fiyatsiz ? "Fiyat kesinleşmedi" : h.giris == null ? `aylık ${kur(h.kdvli(h.aylik))}` : a === 1 ? kur(h.kdvli(h.giris)) : `ilk ay ${kur(h.kdvli(h.giris))}, sonra aylık ${kur(h.kdvli(h.aylik))}`}</span>${h.ay > 1 && !fiyatsiz ? `<span><s>${kur(h.gercek)}</s> ${kur(h.toplam)}</span>` : ""}<small>${h.ind ? `%${h.ind} sadakat indirimi` : h.giris != null || S.ozel ? "Size özel giriş fiyatı" : "Paket fiyatı"}</small></button>`; }).join("")}</div>
      <div class="szo2" role="group" aria-label="Ödeme şekli">${Object.entries(ODEME).map(([k, a]) => `<button type="button" data-od="${k}">${a}</button>`).join("")}</div><div class="szt" id="szt" aria-live="polite"></div></div></div>
      ${hesap({ ...S, gun: bugun }, 1).giris != null ? `<div class="hed"><div><h3>İlk ay hepsi dahil</h3><p>${ka(P.ad)} için özel fiyat: ilk ay ${kur(hesap({ ...S, gun: bugun }, 1).toplam)}. Paketin gerçek aylık fiyatı ${kur(hesap({ ...S, gun: bugun }, 1).gercek)}. Fiyatlara %${S.kdv} KDV dahildir.</p><p class="not">Bu fiyat 14 günlük bir tekliftir, ${new Date(`${S.giris.son}T12:00Z`).toLocaleDateString("tr-TR", { day: "numeric", month: "long" })} akşamına kadar geçerli.</p></div><div><h4>İlk ay ücretsiz</h4><ul>${S.hediye.map((x) => `<li>${ka(x)}</li>`).join("")}</ul></div></div>` : S.ozel ? `<div class="hed"><div><h3>İlk ay hepsi dahil</h3><p>${ka(P.ad)} için özel fiyat: ${kur(S.ozel.fiyat)} + KDV, yani ${kur(hesap({ ...S, gun: bugun }, 1).toplam)}.</p>${bugun <= S.ozel.son ? `<p class="not">Bu fiyat 14 günlük bir tekliftir, ${new Date(`${S.ozel.son}T12:00Z`).toLocaleDateString("tr-TR", { day: "numeric", month: "long" })} akşamına kadar geçerli.</p>` : ""}</div><div><h4>Ayrıca ücret almadıklarımız</h4><ul>${S.hediye.map((x) => `<li>${ka(x)}</li>`).join("")}</ul></div></div>` : ""}
      <h3 class="szb">${tek ? "Bu ay ne yapacağız?" : "Her ay ne yapacağız?"}</h3><p class="not">${tek ? "Listeyi onaylayın." : "Her ayı ayrı onaylayın."} Değişmesini istediğiniz varsa altına yazın, sözleşmeye eklenir.</p><div class="aylar" id="aylar"></div>
      <h3 class="szb">Sözleşme</h3><form id="szf" novalidate><div class="al">${ALAN.map(([k, a, o]) => `<label>${a}<input name="${k}" maxlength="180" autocomplete="${o}" value="${ka(d.m[k])}"></label>`).join("")}</div>
      <details id="szm"><summary>Sözleşmenin tam metnini okuyun</summary><div id="szb"></div></details>
      <p class="szi" id="szi">İmzanız</p><div class="pad" id="pad" role="img" aria-labelledby="szi"></div><div class="szd"><button type="button" id="szsil">İmzayı silin</button></div>
      <label class="szc"><input type="checkbox" id="szok"><span>Sözleşmeyi okudum ve kabul ediyorum. Bu işletme adına imza atmaya yetkiliyim.</span></label>
      <button class="birinci" type="submit">Sözleşmeyi imzalayın</button><p id="szh" role="status"></p></form>${tanitim()}`;
    yay = yaylar($("#szy")); if (!yay) $("#szy").hidden = true; pad = imzaAlani($("#pad"));
    $("#szsil").onclick = () => pad.sil(); $("#szm").ontoggle = metin; yenile();
  }
  const metin = () => { if ($("#szm")?.open) $("#szb").innerHTML = belge(v()); };
  function yenile() {
    const h = hesap({ ...S, gun: bugun }, d.ay); sakla();
    kok.querySelectorAll("[data-ay]").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.ay === d.ay)); kok.querySelectorAll("[data-od]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.od === d.odeme));
    $("#szt").innerHTML = fiyatsiz ? `<div><span>${d.ay} ay</span><b>Fiyat kesinleşmedi</b></div><p>Anlaşınca tutarlar burada ve sözleşmede görünür.</p>` : `<div><span>${d.ay} ayın toplamı, KDV dahil</span><b>${h.toplam < h.gercek ? `<s>${kur(h.gercek)}</s> ` : ""}${kur(h.toplam)}</b></div>${kazanc(h)}<p>${d.odeme === "kart3" ? `3 x ${kur(Math.round(h.toplam / 3 * 100) / 100)}. Komisyon ve vade farkı yok.` : d.odeme === "kart1" ? "Kartınızdan tek seferde çekilir. Komisyon yok." : "Tamamı peşin, tek seferde."}${S.reklam === false ? "" : " Reklam bütçesi ayrıdır, Meta’ya siz ödersiniz."}</p>`;
    const A = $("#aylar"); if (A.children.length !== d.ay) A.innerHTML = S.aylar.slice(0, d.ay).map((a, i) => `<article class="ay"><p class="not">${i + 1}. ay</p><h3>${ka(a.ad)}</h3><ul>${a.is.map((x) => `<li>${ka(x)}</li>`).join("")}</ul>${a.ek?.length ? `<div class="iste"><b>Bu ay eklenen</b><ul>${a.ek.map((x) => `<li>${ka(x)}</li>`).join("")}</ul></div>` : ""}<p><b>Sizden beklediğimiz:</b> ${ka(a.siz)}</p><textarea data-an="${i}" maxlength="200" aria-label="${i + 1}. ay için notunuz" placeholder="Değişmesini istediğiniz bir şey varsa yazın">${ka(d.not[i])}</textarea><button type="button" data-on="${i}"></button></article>`).join("");
    A.querySelectorAll("[data-on]").forEach((b) => { const o = !!d.onay[b.dataset.on]; b.setAttribute("aria-pressed", o); b.textContent = o ? `${+b.dataset.on + 1}. ayı onayladınız` : `${+b.dataset.on + 1}. ayı onaylayın`; }); metin();
  }
  kok.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.ay) sec(+b.dataset.ay); else if (b.dataset.od) { d.odeme = b.dataset.od; yenile(); } else if (b.dataset.on) { d.onay[b.dataset.on] = !d.onay[b.dataset.on]; yenile(); } });
  kok.addEventListener("input", (e) => { const t = e.target; if (t.dataset.an) { d.not[t.dataset.an] = t.value; sakla(); } else if (ALAN.some(([k]) => k === t.name)) { d.m[t.name] = t.value; t.removeAttribute("aria-invalid"); sakla(); } });
  kok.addEventListener("change", metin);
  kok.addEventListener("submit", async (e) => {
    e.preventDefault(); const H = $("#szh"), dur = (m, o) => { H.className = "hatali"; H.textContent = m; o?.scrollIntoView({ block: "center", behavior: az.matches ? "auto" : "smooth" }); o?.focus?.({ preventScroll: true }); };
    if (fiyatsiz) return dur("Fiyat kesinleşmeden imza alınmaz."); const ay = [...Array(d.ay).keys()].find((i) => !d.onay[i]); if (ay != null) return dur(`Önce ${ay + 1}. ayın işlerini onaylayın.`, $(`[data-on="${ay}"]`));
    const bos = ALAN.find(([k]) => !d.m[k]?.trim()); if (bos) { const g = e.target.elements[bos[0]]; g.setAttribute("aria-invalid", true); return dur(`${bos[1]} boş kaldı.`, g); }
    if (!pad.dolu()) return dur("İmzanızı kutunun içine çizin.", $("#pad")); if (!$("#szok").checked) return dur("Sözleşmeyi okuduğunuzu işaretleyin.", $("#szok"));
    const b = e.target.querySelector("[type=submit]"), x = v(), k = { tur: "sozlesme", v: x, ozet: await metinOzet(x), imza: pad.al() }; b.disabled = true; H.className = ""; H.textContent = "Gönderiliyor";
    try { if (deneme) denemeKayit = { ...k, zaman: new Date().toISOString() }; else await gonder(k); D.sz = { ay: d.ay, odeme: d.odeme, onay: {}, not: {}, m: d.m }; Object.assign(d, D.sz); sakla(); durum(); $("#sozlesme").scrollIntoView({ behavior: az.matches ? "auto" : "smooth" }); }
    catch { b.disabled = false; dur("İmzanız bize ulaşmadı. Bağlantınızı kontrol edip yeniden deneyin."); }
  });

  /* ---------- imzadan sonra: nerede kaldık ve ödeme ---------- */
  const saat = (z) => new Date(z).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
  function durum() {
    const k = imzali(); if (!k) return form(); const x = k.v, h = hesap(x, x.ay), kart = x.odeme !== "havale", link = S.kart?.[`${x.ay}-${x.odeme}`];
    const wa = (m) => `https://wa.me/${WA}?text=${encodeURIComponent(m)}`, iste = wa(`${P.ad}, ${x.no} numaralı sözleşmeyi imzaladık. ${x.ay} ay, toplam ${kur(h.toplam)}. ${ODEME[x.odeme]} için ödeme bağlantısını gönderir misiniz?`);
    kok.innerHTML = `<ol class="adim"><li class="ok"><b>Siz imzaladınız</b><span>${saat(k.zaman)}</span></li><li class="${k.ajans ? "ok" : ""}"><b>${k.ajans ? "Four Point imzaladı" : "Four Point imzalayacak"}</b><span>${k.ajans ? saat(k.ajans.zaman) : "İmzalayınca burada görünür"}</span></li><li class="${k.odeme ? "ok" : ""}"><b>${k.odeme ? "Ödemeniz ulaştı" : "Ödeme"}</b><span>${k.odeme ? `${saat(k.odeme.zaman)}, hizmet başladı` : "Ödeme günü hizmet başlar"}</span></li></ol>
    <div class="ode">${k.odeme ? `<h3>${x.ay} aylık çalışmamız başladı</h3><p>Toplam ${kur(h.toplam)}, KDV dahil. Haftanın işlerini bu sayfanın başında görürsünüz.</p>` : `<div class="szt"><div><span>${x.ay} ay, KDV dahil</span><b>${kur(h.toplam)}</b></div><p>${ODEME[x.odeme]}${x.odeme === "kart3" ? `, 3 x ${kur(Math.round(h.toplam / 3 * 100) / 100)}` : ""}</p></div>
      ${kart ? (link ? `<a class="btn" href="${ka(link)}" target="_blank" rel="noopener">Kartla ödeyin</a>` : `<a class="btn" href="${iste}" target="_blank" rel="noopener">Ödeme bağlantısını WhatsApp’tan isteyin</a>`) + `<p class="not">Kart bilgisi bu sayfada istenmez, PayTR’nin güvenli sayfasına girilir. Komisyonu biz karşılarız.</p>`
        : `<dl><dt>Hesap sahibi</dt><dd>${ka(x.ajans.hesap)}</dd><dt>IBAN</dt><dd>${ka(x.ajans.iban)}</dd><dt>Açıklama</dt><dd>${ka(x.no)}</dd></dl><button type="button" id="ibk">IBAN’ı kopyalayın</button><p class="not">IBAN’ın değiştiğini söyleyen bir mesaj alırsanız ödemeden önce bizi arayın.</p>`}`}</div>
    <div class="szd"><button type="button" id="szp">Sözleşmeyi yazdırın ya da PDF kaydedin</button></div><details id="szm"><summary>İmzalanan sözleşme</summary><div id="szb"></div></details><p class="not">Bir şeyi değiştirmek isterseniz <a href="${wa(`${P.ad}, ${x.no} numaralı sözleşmede bir değişiklik istiyoruz.`)}" target="_blank" rel="noopener">bize yazın</a>.</p>${tanitim()}`;
    const B = () => belge(x, { musteri: k, ajans: k.ajans }, k.ozet); $("#szp").onclick = () => yazdir(B()); $("#szm").ontoggle = (e) => { if (e.target.open) $("#szb").innerHTML = B(); };
    const c = $("#ibk"); if (c) c.onclick = async () => { try { await navigator.clipboard.writeText(x.ajans.iban.replaceAll(" ", "")); c.textContent = "Kopyalandı"; } catch { getSelection().selectAllChildren(kok.querySelectorAll(".ode dd")[1]); c.textContent = "Seçildi, kopyalayın"; } };
  }
  durum();
}
