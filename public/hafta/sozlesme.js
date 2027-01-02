// Plan sayfasının sözleşme bölümü: süre seçimi, ay ay iş onayı, sözleşme, ekranda imza, ödeme. Yalnız planda `sozlesme` varsa açılır.
// `acik: false` iken bölüm yalnız linke &onizle=1 eklenince görünür ve hiçbir şey göndermez.
import { WA } from "/rapor/veri.js";
import { ODEME, SES_ONAY, SURUM, belge, hesap, imzaAlani, kur, metinOzet, odemeler, taksit, yazdir } from "./sozlesme-metin.js";
import { dahilHtml } from "./rapor.js";
import { ekstraHtml, ekstraKur } from "./ekstra.js";
const ka = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const onizle = () => new URLSearchParams(location.search).has("onizle");
/** Müşteriye sunulan hâl. `devam` varsa ilk ay ayrı sözleşmedir, 2 ve 3 ay onun üstüne seçilir. Kişinin onaylamadığı fiyat (`teyit: false`) yalnız ön izlemede görünür: bütün sözleşmede, tek bir devam süresinde ya da ekstralarda. */
export const sunulan = (P) => {
  let S = P.sozlesme; const on = onizle();
  if (S.devam) { const L = S.teyit === false && !on ? [] : S.devam.L.filter((x) => on || x.teyit !== false); S = { ...S, sure: [[1, 0]], oneri: 1, devam: { ...S.devam, L }, aylar: S.aylar.slice(0, 1 + Math.max(0, ...L.map((x) => x.ay))) }; }
  return S.teyit === false && !on ? { ...S, liste: S.giris.fiyat, giris: null, ozel: S.giris, sure: [[1, 0]], oneri: 1, aylar: S.aylar.slice(0, 1) } : S;
};
export const gorunur = (P) => !!P.sozlesme && (P.sozlesme.acik || onizle());
/** Peşin fiyatına taksit kampanyası (kişi, 2 Ocak 2027): 30 gün, bütün müşterilerde. Son günden sonra hem yeşil kutu hem taksit düğmeleri kalkar; uzatmak için `son` değişir. */
const KAMPANYA = { bas: "2027-01-02", son: "2027-01-31" };
const ALAN = [["unvan", "Ticari unvan", "organization"], ["yetkili", "İmzalayan yetkilinin adı soyadı", "name"], ["vergi", "Vergi dairesi ve numarası", "off"], ["adres", "Fatura adresi", "street-address"], ["iletisim", "Telefon ve e-posta", "off"]];

export function sozlesmeKur({ P, Y, D, sakla, gonder, bugun, sahne, parlak, isik, T, az, bolum }) {
  /** `gizli`: fiyat sayfada yazmaz. Süre, iş ve ekstralar görünür; tutar, imza ve ödeme yerine WhatsApp satırı gelir (planda tutarlar 0 durur). `gizliMetin`: sözleşmenin metni tutarları noktalı olarak yine de okunur. */
  const S = sunulan(P), gizli = !!S.gizli, fiyatsiz = S.liste == null, DV = S.devam?.L ?? [], EKS = S.ekstra && (S.ekstra.teyit || onizle()) ? S.ekstra.L : [], tek = S.sure.length === 1 && !DV.length, /* ücretsiz haftayla başlayan müşteri: ilk ay sözleşmesi yoktur, doğrudan uzatma seçer */ U = !!P.ucretsiz && DV.length > 0, deneme = onizle() || !S.acik, $ = (s) => document.querySelector(s); D.sz ??= {}; const d = D.sz; if (!S.sure.some(([a]) => a === d.ay)) d.ay = S.oneri; if (!DV.some((x) => x.ay === d.dv)) d.dv = 0; d.eks ??= {}; d.onay ??= {}; d.not ??= {}; d.m ??= {};
  const yer = document.createElement("template"); yer.innerHTML = bolum("sozlesme", "buz", U ? "Devam etmek isterseniz" : S.is ? "Sözleşmeniz" : S.tekAy ? "1 aylık sözleşmeniz" : tek ? "İlk ayın sözleşmesi" : "Kaç ay birlikte çalışalım?", S.isaret?.imza ? `Sözleşmeniz imzalandı${S.isaret.odeme ? ", ödemeniz bize ulaştı" : ""}. Bu ay yapacaklarımız ve paketinizin içeriği aşağıda.` : U ? "Zorunlu değil. Süreyi seçin, isterseniz ek hizmetleri dokunup ekleyin. Toplam ve sözleşme seçiminize göre değişir." : S.is ? "Yapılacak işi onaylayın, sözleşmeyi burada imzalayın ve ödeyin." : gizli && !DV.length ? "Süreyi seçin, her ay ne yapacağımızı okuyun. Fiyatı birlikte netleştirince sözleşmeyi burada imzalarsınız." : DV.length ? `İlk ayla başlayın. Beğenirseniz ilk ay bitmeden ya da bitince ${DV.map((x) => ["", "bir", "iki", "üç"][x.ay] ?? x.ay).join(" veya ")} ay daha uzatırsınız.` : tek ? "Bu ay ne yapacağımızı onaylayın, sözleşmeyi burada imzalayın ve ödeyin." : S.sure.length === 2 ? `${S.sure.map(([a]) => ["", "Bir", "iki", "üç"][a]).join(" ya da ")} ay seçin. En kısa süre bir aydır. Her ay ne yapacağımızı onaylayın, sözleşmeyi burada imzalayın ve ödeyin.` : "Bir, iki ya da üç ay seçin. Her ay ne yapacağımızı onaylayın, sözleşmeyi burada imzalayın ve ödeyin.", "logo", `<div id="sz"></div>`);
  ($("#satis") ?? $("#kapak")).after(yer.content); const kok = $("#sz"); let denemeKayit = null;
  /** Geçerli imzalar, eskiden yeniye. Aynı numara yeniden imzalandıysa yalnız sonuncusu. */
  const imzalar = () => {
    const L = denemeKayit ? [...Y, denemeKayit] : Y, M = new Map();
    L.forEach((k, i) => { if (k.tur !== "sozlesme") return; const s = L.slice(i + 1).filter((y) => y.tur === "ajans" && y.no === k.v.no); if (s.some((y) => y.olay === "iptal")) return; M.delete(k.v.no); M.set(k.v.no, { ...k, ajans: s.findLast((y) => y.olay === "imza"), odeme: s.findLast((y) => y.olay === "odeme") }); });
    return [...M.values()];
  };
  const imzali = () => imzalar().at(-1) ?? null;
  /** Seçilen süre: `d.dv` devam ayı (2 ya da 3), 0 ise ilk sözleşme. Devamda işler ikinci aydan başlar. */
  const ayS = () => d.dv || d.ay, bas = () => (d.dv && (!U || imzali()) ? 1 : 0), /** `uzatma`: yalnız 2 ve 3 aylık devamda seçilir (ilk ayda zaten dahil olan iş). */ eksL = () => EKS.filter((x) => d.eks[x.k] && (d.dv || !x.uzatma)), ekV = () => ({ ...(d.dv ? { paket: { ay: d.dv, tutar: DV.find((x) => x.ay === d.dv).tutar }, pesin: S.devam.pesin } : {}), ...(eksL().length ? { ekstra: eksL().map(({ ad, ne, kosul, tur, tutar }) => ({ ad, ne, ...(kosul ? { kosul } : {}), tur, tutar })) } : {}) });
  const say = (x = {}) => hesap({ ...S, pesin: 0, ekstra: [], gun: bugun, ...ekV(), odeme: odeme(), ...x }, x.paket?.ay ?? ayS());
  /** Seçilen ödeme yolu; süre değişince o sürede olmayan seçenek kendiliğinden ilk seçeneğe döner. */
  const kmp = bugun <= KAMPANYA.son, yollar = (dv, ay) => odemeler({ ...S, paket: dv }, ay).filter((k) => kmp || taksit(k) < 2);
  const odeme = () => { const L = yollar(d.dv, ayS()); return L.includes(d.odeme) ? d.odeme : L[0]; }, bol = (n, k) => kur(Math.round((n / k) * 100) / 100);
  /** Müşterinin seçtiği ödeme günü (odeme-gunu.js yazar). */
  const ogun = () => Y.findLast((y) => y.tur === "odemegunu")?.gun;
  /** Satış garantisi (yalnız planında yazan müşteride): ilk ay `S.garanti`, devamda müşteri ekstra olarak eklediyse. */
  const gar = () => (!d.dv ? S.garanti : eksL().some((x) => x.garanti) ? S.garanti : null);
  const v = () => ({ sablon: S.sablon ?? SURUM, no: d.dv ? `${S.no}-D${d.dv}` : S.no, gun: bugun, hizli: true, liste: S.liste, sure: S.sure, kdv: S.kdv, cayma: S.cayma, giris: S.giris, hediye: S.hediye, ...(S.sinirsiz ? { sinirsiz: true } : {}), ...(S.havuz ? { havuz: true } : {}), ...(S.tekAy ? { tekAy: true } : {}), ...(S.is ? { is: S.is } : {}), ...(S.ses ? { ses: { onay: !!d.ses } } : {}), ...ekV(), ...(ogun() ? { odemeGunu: ogun() } : {}), ay: ayS(), odeme: odeme(), ajans: S.ajans, ...(S.olcu ? { olcu: S.olcu } : {}), ...(gar() ? { garanti: gar() } : {}), musteri: Object.fromEntries(ALAN.map(([k]) => [k, d.m[k]?.trim() || "…………………"])), kapsam: S.kapsam, itibar: S.itibar, aylar: S.aylar.slice(bas(), bas() + ayS()).map((a, i) => ({ ...a, ...(d.not[i + bas()]?.trim() ? { not: d.not[i + bas()].trim() } : {}) })) });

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
        kare(t, dt) { let hr = false; Z.forEach((x, i) => { const e = i < ayS() ? 1 : 0; x.r += (e - x.r) * Math.min(1, dt * 6); if (Math.abs(e - x.r) > 0.003) hr = true; x.m.color.copy(BOS).lerp(x.c, x.r); x.g.position.y = x.r * 0.34; }); G.rotation.y += (don - G.rotation.y) * Math.min(1, dt * 5); if (Math.abs(don - G.rotation.y) > 0.002) hr = true; return hr; },
        surukle(x) { don = Math.max(-0.7, Math.min(0.7, don + x * 0.006)); }, birak() { don = 0; }, dokun(r) { const o = r.intersectObjects(Z.map((x) => x.g), true)[0]; if (o) sec(o.object.userData.i + 1); },
      };
    });
  }

  /** Toplamın açılımı, alışveriş sepeti gibi: normal fiyat, sadakat indirimi, peşin indirimi, toplam ve müşteride kalan. Geri sayım ya da baskı yoktur. */
  const acilim = (h) => {
    const P2 = d.dv && DV.find((x) => x.ay === d.dv), y2 = (n) => Math.round(n * 100) / 100, sad = P2 ? y2(Math.max(0, h.gercek - P2.tutar)) : 0, pes = h.pes ? y2(h.brut - h.toplam) : 0, top = y2(h.toplam + sad + pes), sat = (a, b, c = "") => `<div${c && ` class="${c}"`}><dt>${ka(a)}</dt><dd>${b}</dd></div>`, olasi = P2 && !pes ? y2((h.toplam * S.devam.pesin) / 100) : 0;
    return `<dl class="acl">${P2 ? sat(`${d.dv} ay, normal fiyatı`, sad ? `<s>${kur(h.gercek)}</s>` : kur(h.gercek)) : sat(S.is ? S.is.kisa : `${ayS()} ay`, kur(h.paket))}${eksL().map((x) => sat(x.ad, x.tur === "ay" && ayS() > 1 ? `${ayS()} x ${kur(x.tutar)}` : kur(x.tutar))).join("")}${sad ? sat("Sadakat indirimi", `-${kur(sad)}`, "sad") : ""}${pes ? sat(`Peşin ödeme indirimi, %${h.pes}`, `-${kur(pes)}`, "pes") : ""}${sat("Toplam", kur(h.toplam), "tpl")}</dl>
    ${sad + pes > 0 ? `<div class="kln"><div class="kbr" aria-hidden="true"><i style="flex-grow:${h.toplam / top}"></i>${sad ? `<i class="sad" style="flex-grow:${sad / top}"></i>` : ""}${pes ? `<i class="pes" style="flex-grow:${pes / top}"></i>` : ""}</div><p><b>${kur(y2(sad + pes))} sizde kalıyor.</b> ${sad ? "Uzun süreli çalıştığımız için size teşekkürümüz." : "Peşin ödediğiniz için teşekkür ederiz."}${olasi ? ` Peşin öderseniz ${kur(olasi)} daha kalır.` : ""}</p></div>` : ""}`;
  };
  /** Her müşteride yazan tam liste: ne yapıyorsak konu konu. `dahil` yoksa kısa liste (`temel`) kalır. */
  const dahil = () => (S.is ? "" : `<section id="dahil"><h3 class="szb">Pakette neler var?</h3><p>${U ? "Hepsi devam paketine dahil. Adet saymayız, neye ihtiyacınız varsa onu yaparız." : S.sinirsiz ? "Sadece reklam vermeyiz. İçeriğinize, profilinize, mesajlarınıza ve raporunuza da biz bakarız. Adet saymayız, neye ihtiyacınız varsa onu yaparız." : "İlk aydan itibaren dahil olan işler."}</p>${dahilHtml(S.dahil ?? [["Pakete dahil", S.temel]])}${S.sinirsiz ? `<p class="not" style="margin-top:18px">Reklam bütçesi ayrıdır, doğrudan Meta’ya ya da Google’a siz ödersiniz.</p>` : ""}</section>`);

  /** Kampanya kutusu: seçili uzatmanın, seçim yoksa ilk uzatmanın gerçek taksit tutarı yazar. */
  const kampanya = () => {
    const x = DV.find((y) => y.ay === d.dv) ?? DV[0], n = x ? Math.max(0, ...yollar(x.ay, x.ay).map(taksit)) : 0; if (gizli || !kmp || n < 2 || fiyatsiz) return "";
    const h = say({ paket: { ay: x.ay, tutar: x.tutar }, pesin: S.devam.pesin, odeme: `kart${n}` });
    return `<div><h3>Peşin fiyatına ${n} taksit</h3><p>${DV.map((y) => y.ay).join(" ya da ")} aylık uzatmada kartla 3 ya da ${n} taksit yapın, toplam peşin fiyatıyla aynı kalsın. Kampanya ${new Date(`${KAMPANYA.son}T12:00Z`).toLocaleDateString("tr-TR", { day: "numeric", month: "long" })} akşamına kadar geçerli.</p></div><p class="kmt"><b>${n} x ${bol(h.toplam, n)}</b><span>${x.ay} ay, toplam ${kur(h.toplam)}</span></p>`;
  };
  /** En çok bir ay uzayabilen müşteri (planında `tekAy`): { kur, uzat: [giriş, [iş]] }. Uzatma burada seçilmez, istenince ayrı sözleşme hazırlanır. */
  const uzatma = () => (S.tekAy ? `<div class="hed"><div><h3>Uzatmak isterseniz</h3><p>${ka(S.tekAy.uzat[0])}</p></div><ul>${S.tekAy.uzat[1].map((x) => `<li>${ka(x)}</li>`).join("")}</ul></div>` : "");
  let yay, pad;
  /** Uzatmaların adı. Renkleri logodaki yaylarla aynıdır: ilk ay lacivert, ikinci gök, üçüncü mavi. */
  const DVAD = { 2: "Devam", 3: "Uzun süreli" };
  const sec = (ay) => { if (DV.length) { if (ay > 1 && !DV.some((x) => x.ay === ay)) return; if (ay === 1 && (U || imzali())) return; d.dv = ay > 1 ? ay : 0; } else if (S.sure.some(([a]) => a === ay)) d.ay = ay; else return; yenile(); yay?.uyan(); };
  const sade = (ay, c, ad, alt) => `<button type="button" data-ay="${ay}"${c}><b>${ad}</b><span>${alt}</span></button>`;
  const dugme = (ay, ad, h, alt) => `<button type="button" data-ay="${ay}"><b>${ad}</b><span>${fiyatsiz ? "Fiyat kesinleşmedi" : `${h.paket < h.gercek && ay > 1 ? `<s>${kur(h.gercek)}</s> ` : ""}${kur(h.paket)}`}</span><small>${alt}</small></button>`;
  const sureler = () => gizli ? [...(DV.length ? [sade(1, "", "İlk ay", "Her şey dahil")] : S.sure.map(([a]) => sade(a, "", `${a} ay`, a === 1 ? "En kısa süre" : `${a} ay birlikte`))), ...DV.map((x) => sade(x.ay, ` class="sdk s${x.ay}"`, DVAD[x.ay] ?? `${x.ay} ay`, `${x.ay} ay daha birlikte`))].join("") : [...S.sure.filter(() => !DV.length || (!U && !imzali())).map(([a]) => { const h = hesap({ ...S, ekstra: [], gun: bugun }, a); return dugme(a, S.is ? ka(S.is.kisa) : DV.length ? "İlk ay" : `${a} ay`, h, S.is ? "Tek seferlik iş" : h.ind ? `%${h.ind} sadakat indirimi` : h.giris != null || S.ozel || S.tekAy ? "Her şey dahil, size özel fiyat" : "Paket fiyatı"); }),
    ...DV.map((x) => { const n = S.liste * (1 + S.kdv / 100) * x.ay; return `<button type="button" data-ay="${x.ay}" class="sdk s${x.ay}"><b>${DVAD[x.ay] ?? `${x.ay} ay`}</b><span>${x.ay} ay daha birlikte</span><em>${n > x.tutar ? `<s>${kur(n)}</s> ` : ""}${kur(x.tutar)}</em>${n > x.tutar ? `<small>${kur(n - x.tutar)} sadakat indirimi</small>` : ""}</button>`; })].join("");
  /** Ses onayı sözleşmenin kabulünden ayrıdır, baştan işaretli gelmez ve imza için şart değildir. Başka biri konuşuyorsa onayı kendi telefonundan kendisi yazar. */
  const sesOnay = () => { if (!S.ses) return "";
    const m = `Merhaba Four Point, ben (adınızı yazın). ${P.ad} için: ${SES_ONAY}`, ilet = `Merhaba, ${P.ad} videolarında sesinizin yapay zekâ ile kullanılabilmesi için sizin onayınız gerekiyor. İsteğe bağlıdır. Uygunsa bu bağlantıya dokunup adınızı yazın ve mesajı kendi telefonunuzdan gönderin: https://wa.me/${WA}?text=${encodeURIComponent(m)}`;
    return `<h3 class="szb">Videolarda sesiniz</h3><p class="not" style="margin-bottom:16px">İsteğe bağlı. Onay verirseniz her video için yeniden ses kaydetmeniz gerekmez. Vermezseniz fiyat ve hizmet aynı kalır.</p><label class="szc"><input type="checkbox" id="szses"${d.ses ? " checked" : ""}><span>${ka(SES_ONAY)}</span></label><p class="not" style="margin-bottom:28px">Bu kutu yalnız imzalayan kişinin kendi sesi içindir. Videolarınızda başka biri konuşuyorsa <a href="https://wa.me/?text=${encodeURIComponent(ilet)}" target="_blank" rel="noopener">onay mesajını ona gönderin</a>, onayı kendisi versin.</p>`; };
  let ek;
  function form() {
    kok.innerHTML = `${d.yeni ? `<div class="szd"><button type="button" data-don>İmzaladığınız sözleşmeye dön</button></div>` : ""}<div class="szk${S.is ? " bir" : ""}"><div class="yay" id="szy"></div><div><div class="szs" role="group" aria-label="Süre">${sureler()}</div>
      <div class="kmp" data-kmp></div>
      <div class="szo2" id="szo" role="group" aria-label="Ödeme şekli"></div><div class="szt" id="szt" aria-live="polite"></div></div></div>
      ${S.hediye?.length && (S.ozel ?? S.giris) ? `<div class="hed"><div><h3>İlk ay hepsi dahil</h3><p>${bugun <= (S.ozel ?? S.giris).son ? `Size özel ilk ay fiyatı ${new Date(`${(S.ozel ?? S.giris).son}T12:00Z`).toLocaleDateString("tr-TR", { day: "numeric", month: "long" })} akşamına kadar geçerli.` : "Bu işler için ayrıca ücret almıyoruz."}</p></div><ul>${S.hediye.map((x) => `<li>${ka(x)}</li>`).join("")}</ul></div>` : ""}
      ${uzatma()}${EKS.length ? ekstraHtml(EKS, gizli) : ""}<h3 class="szb">${S.is ? "Ne yapacağız?" : tek ? "Bu ay ne yapacağız?" : "Her ay ne yapacağız?"}</h3>${gizli ? "" : `<p class="not">${tek ? "Listeyi onaylayın." : "Seçtiğiniz her ayı ayrı onaylayın."} Değişmesini istediğiniz varsa altına yazın, sözleşmeye eklenir.</p>`}<div class="aylar" id="aylar"></div>
      ${gizli ? (S.gizliMetin ? `<h3 class="szb">Sözleşme</h3><details id="szm"><summary>Sözleşmenin tam metnini okuyun</summary><div id="szb"></div></details>` : "") : `<h3 class="szb">Sözleşme</h3><form id="szf" novalidate><div class="al">${ALAN.map(([k, a, o]) => `<label>${a}<input name="${k}" maxlength="180" autocomplete="${o}" value="${ka(d.m[k])}"></label>`).join("")}</div>
      ${sesOnay()}<details id="szm"><summary>Sözleşmenin tam metnini okuyun</summary><div id="szb"></div></details>
      <p class="szi" id="szi">İmzanız</p><div class="pad" id="pad" role="img" aria-labelledby="szi"></div><div class="szd"><button type="button" id="szsil">İmzayı sil</button></div>
      <label class="szc"><input type="checkbox" id="szok"><span>Sözleşmeyi okudum ve kabul ediyorum. Bu işletme adına imza atmaya yetkiliyim.</span></label>
      <button class="birinci" type="submit">Sözleşmeyi imzalayın</button><p id="szh" role="status"></p></form>`}${dahil()}`;
    if ((U || imzali()) && !d.dv && DV.length) d.dv = DV[0].ay; yay = S.is ? null : yaylar($("#szy")); if (!yay) $("#szy").hidden = true; if (!gizli) pad = imzaAlani($("#pad"));
    if (EKS.length) ek = ekstraKur(kok.querySelector(".eks"), { L: EKS, secili: (k) => d.eks[k], degis: (k) => { if (!d.dv && EKS.find((x) => x.k === k).uzatma) return; d.eks[k] = !d.eks[k]; yenile(); }, sahne, parlak, isik, T, az }); if (!gizli) $("#szsil").onclick = () => pad.sil(); if ($("#szm")) $("#szm").ontoggle = metin; yenile();
  }
  const metin = () => { if ($("#szm")?.open) $("#szb").innerHTML = belge(v(), { kod: P.musteriKodu }); };
  function yenile() {
    const h = say(); sakla(); ek?.ciz(); EKS.forEach((x) => x.uzatma && (kok.querySelector(`[data-ek="${x.k}"]`).disabled = !d.dv));
    const KB = kok.querySelector("[data-kmp]"); KB.innerHTML = kampanya(); KB.hidden = !KB.innerHTML;
    kok.querySelectorAll("[data-ay]").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.ay === ayS()));
    const O = odeme(); if (gizli) { $("#szo").hidden = true; $("#szt").innerHTML = `<h3>Fiyat için bize yazın</h3><p>Seçtiğiniz süreyi${EKS.length ? " ve ekstraları" : ""} mesaja ekledik. Fiyatı birlikte netleştirince sözleşmeniz bu sayfada açılır.</p><p><a class="btn" href="https://wa.me/${WA}?text=${encodeURIComponent(`${P.ad} için fiyat almak istiyoruz: ${d.dv ? `${d.dv} ay daha devam` : DV.length ? "ilk ay" : `${d.ay} ay`}${eksL().length ? `, ekstralar: ${eksL().map((x) => x.ad).join(", ")}` : ""}.`)}" target="_blank" rel="noopener">WhatsApp’tan yazın</a></p>`; } else $("#szo").innerHTML = yollar(d.dv, ayS()).map((k) => { const h = say({ odeme: k }), A = k === "aylik"; return `<button type="button" data-od="${k}" aria-pressed="${k === O}"><span>${A ? "Her ay ayrı ödeme" : k === "havale" ? "Havale / EFT" : taksit(k) > 1 ? `Kartla ${taksit(k)} taksit` : "Kartla, PayTR ile"}${taksit(k) > 1 ? `<small class="ysl">Peşin fiyatına</small>` : h.pes ? `<small>%${h.pes} indirimli</small>` : ""}</span><b>${fiyatsiz ? "" : taksit(k) > 1 ? `${taksit(k)} x ${bol(h.toplam, taksit(k))}` : A && h.odemeler.every((o) => o.tutar === h.odemeler[0].tutar) ? `${h.ay} x ${kur(h.odemeler[0].tutar)}` : kur(h.toplam)}</b></button>`; }).join("");
    if (!gizli) $("#szt").innerHTML = fiyatsiz ? "<p>Anlaşınca tutarlar burada ve sözleşmede görünür.</p>" : `${acilim(h)}<p>${h.ay > 1 ? `${S.devam ? (kmp ? "3 ve 6 taksit de peşin sayılır" : "Baştan ödemede indirim uygulanır") : "Hangisini seçerseniz seçin toplam aynı"}, vade farkı yok. ` : ""}KDV dahil.${S.reklam === false ? "" : " Reklam bütçesi ayrıdır, Meta’ya siz ödersiniz."}</p>${S.tekAy ? `<p>${ka(S.tekAy.kur)}</p>` : ""}`;
    const A = $("#aylar"), B = bas(), kk = `${B}-${ayS()}`, ayAd = (i) => (S.is ? "İşi" : `${i + 1}. ayı`);
    if (A.dataset.kk !== kk) { A.dataset.kk = kk; A.innerHTML = S.aylar.slice(B, B + ayS()).map((a, n) => { const i = n + B; return `<article class="ay">${S.is ? "" : `<p class="not">${i + 1}. ay</p>`}<h3>${ka(a.ad)}</h3><ul>${a.is.map((x) => `<li>${ka(x)}</li>`).join("")}</ul>${a.ek?.length ? `<div class="iste"><b>Bu ay eklenen</b><ul>${a.ek.map((x) => `<li>${ka(x)}</li>`).join("")}</ul></div>` : ""}<p><b>Sizden beklediğimiz:</b> ${ka(a.siz)}</p>${gizli ? "" : `<textarea data-an="${i}" maxlength="200" aria-label="${S.is ? "Notunuz" : `${i + 1}. ay için notunuz`}" placeholder="Değişmesini istediğiniz bir şey varsa yazın">${ka(d.not[i])}</textarea><button type="button" data-on="${i}"></button>`}</article>`; }).join(""); }
    A.querySelectorAll("[data-on]").forEach((b) => { const o = !!d.onay[b.dataset.on]; b.setAttribute("aria-pressed", o); b.textContent = `${ayAd(+b.dataset.on)} ${o ? "onayladınız" : "onaylayın"}`; }); metin();
  }
  kok.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.ay && b.closest(".uzt")) { d.yeni = true; d.dv = +b.dataset.ay; form(); $("#sozlesme").scrollIntoView(); } else if (b.dataset.ay) sec(+b.dataset.ay);  else if (b.dataset.don != null) { d.yeni = false; d.dv = 0; sakla(); durum(); } else if (b.dataset.od) { d.odeme = b.dataset.od; yenile(); $(`[data-od="${d.odeme}"]`)?.focus(); } else if (b.dataset.on) { d.onay[b.dataset.on] = !d.onay[b.dataset.on]; yenile(); } });
  kok.addEventListener("input", (e) => { const t = e.target; if (t.dataset.an) { d.not[t.dataset.an] = t.value; sakla(); } else if (ALAN.some(([k]) => k === t.name)) { d.m[t.name] = t.value; t.removeAttribute("aria-invalid"); sakla(); } });
  kok.addEventListener("change", (e) => { if (e.target.id === "szses") { d.ses = e.target.checked; sakla(); } metin(); });
  kok.addEventListener("submit", async (e) => {
    e.preventDefault(); const H = $("#szh"), dur = (m, o) => { H.className = "hatali"; H.textContent = m; o?.scrollIntoView({ block: "center", behavior: az.matches ? "auto" : "smooth" }); o?.focus?.({ preventScroll: true }); };
    if (fiyatsiz) return dur("Fiyat kesinleşmeden imza alınmaz."); if (d.dv && !U && !imzali()) return dur("Önce ilk ayın sözleşmesini imzalayın. Devam sözleşmesi ondan sonra burada açılır.", $(`[data-ay="1"]`));
    const ay = [...Array(ayS()).keys()].map((i) => i + bas()).find((i) => !d.onay[i]); if (ay != null) return dur(S.is ? "Önce yapılacak işi onaylayın." : `Önce ${ay + 1}. ayın işlerini onaylayın.`, $(`[data-on="${ay}"]`));
    const bos = ALAN.find(([k]) => !d.m[k]?.trim()); if (bos) { const g = e.target.elements[bos[0]]; g.setAttribute("aria-invalid", true); return dur(`${bos[1]} boş kaldı.`, g); }
    if (!pad.dolu()) return dur("İmzanızı kutunun içine çizin.", $("#pad")); if (!$("#szok").checked) return dur("Sözleşmeyi okuduğunuzu işaretleyin.", $("#szok"));
    const b = e.target.querySelector("[type=submit]"), x = v(), k = { tur: "sozlesme", v: x, ozet: await metinOzet(x), imza: pad.al() }; b.disabled = true; H.className = ""; H.textContent = "Gönderiliyor";
    try { if (deneme) denemeKayit = { ...k, zaman: new Date().toISOString() }; else await gonder(k); D.sz = { ay: d.ay, dv: 0, yeni: false, eks: {}, odeme: x.odeme, ses: false, onay: {}, not: {}, m: d.m }; Object.assign(d, D.sz); sakla(); durum(); $("#sozlesme").scrollIntoView({ behavior: az.matches ? "auto" : "smooth" }); }
    catch { b.disabled = false; dur("İmzanız bize ulaşmadı. Bağlantınızı kontrol edip yeniden deneyin."); }
  });

  /* ---------- imzadan sonra: nerede kaldık ve ödeme ---------- */
  const saat = (z) => new Date(z).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
  /** Yeşil "İmzalandı" ve "Ödendi" işaretleri. */
  const rozet = (imza, odendi) => `<p class="drm">${[[imza, "İmzalandı", "İmza bekliyor"], [odendi, "Ödendi", "Ödeme bekliyor"]].map(([x, a, b]) => `<span class="${x ? "ok" : ""}">${x ? a : b}</span>`).join("")}</p>`;
  /** Sayfa dışında imzalanan ya da ödenen sözleşme: planda `isaret: { imza, odeme }` (bizim kaydettiğimiz gün). Müşteri adına imza kaydı oluşturulmaz. */
  const isaretli = () => {
    const h = hesap({ ...S, ekstra: [], gun: S.isaret.imza }, 1), g = (t) => new Date(`${t}T12:00Z`).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" }), a = S.aylar[0];
    kok.innerHTML = `${rozet(true, S.isaret.odeme)}<div class="ode" style="margin-top:22px"><div class="szt"><div><span>1 ay, KDV dahil</span><b>${kur(h.toplam)}</b></div><p>Sözleşme no ${ka(S.no)}. ${S.isaret.odeme ? (S.isaret.odeme === S.isaret.imza ? `İmzanız ve ödemeniz ${g(S.isaret.imza)} günü kayda alındı.` : `İmzanız ${g(S.isaret.imza)}, ödemeniz ${g(S.isaret.odeme)} günü kayda alındı.`) : `İmzanız ${g(S.isaret.imza)} günü kayda alındı.`}</p></div></div>
    <h3 class="szb">Bu ay ne yapıyoruz?</h3><div class="aylar"><article class="ay"><h3>${ka(a.ad)}</h3><ul>${a.is.map((x) => `<li>${ka(x)}</li>`).join("")}</ul><p><b>Sizden beklediğimiz:</b> ${ka(a.siz)}</p></article></div>${uzatma()}<p class="not">Bir şeyi değiştirmek isterseniz <a href="https://wa.me/${WA}?text=${encodeURIComponent(`${P.ad}, ${S.no} numaralı sözleşme hakkında yazıyoruz.`)}" target="_blank" rel="noopener">bize yazın</a>.</p>${dahil()}`;
  };
  function durum() {
    const H = imzalar(); if (!H.length && S.isaret?.imza) return isaretli(); if (gizli || !H.length || (d.yeni && DV.length)) return form(); const son = H.at(-1), L = H.filter((k) => k === son || !k.odeme); // ödenmemiş eski sözleşme de ödeme bilgisiyle durur
    const wa = (m) => `https://wa.me/${WA}?text=${encodeURIComponent(m)}`, kart1 = (k, n) => { const x = k.v, h = hesap(x, x.ay), kart = taksit(x.odeme) > 0, link = S.kart?.[`${x.ay}-${x.odeme}`], iste = wa(`${P.ad}, ${x.no} numaralı sözleşmeyi imzaladık. ${x.is ? "" : `${x.ay} ay, `}toplam ${kur(h.toplam)}. ${ODEME[x.odeme]} için ödeme bağlantısını gönderir misiniz?`);
    return `<div class="szl" data-n="${n}">${L.length > 1 ? `<h3 class="szb">${x.paket ? `${x.ay} aylık devam` : "İlk ay"}</h3>` : ""}${rozet(true, k.odeme)}<ol class="adim"><li class="ok"><b>Siz imzaladınız</b><span>${saat(k.zaman)}</span></li><li class="${k.ajans ? "ok" : ""}"><b>${k.ajans ? "Four Point imzaladı" : "Four Point imzalayacak"}</b><span>${k.ajans ? saat(k.ajans.zaman) : "İmzalayınca burada görünür"}</span></li><li class="${k.odeme ? "ok" : ""}"><b>${k.odeme ? "Ödemeniz ulaştı" : "Ödeme"}</b><span>${k.odeme ? `${saat(k.odeme.zaman)}, hizmet başladı` : "Ödeme günü hizmet başlar"}</span></li></ol>
    <div class="ode">${k.odeme ? `<h3>${x.is ? "İşe başladık" : `${x.ay} aylık çalışmamız başladı`}</h3><p>Toplam ${kur(h.toplam)}, KDV dahil. ${x.is ? "" : "Haftanın işlerini bu sayfanın başında görürsünüz."}</p>` : `<div class="szt"><div><span>${x.is ? "" : `${x.ay} ay, `}KDV dahil</span><b>${kur(h.toplam)}</b></div><p>${ODEME[x.odeme]}${taksit(x.odeme) > 1 ? `, ${taksit(x.odeme)} x ${bol(h.toplam, taksit(x.odeme))}` : x.odeme === "aylik" ? `. ${h.odemeler.map((o) => `${o.ay}. ay ${kur(o.tutar)}`).join(", ")}` : ""}</p></div>
      ${kart ? (link ? `<a class="btn" href="${ka(link)}" target="_blank" rel="noopener">Kartla ödeyin</a>` : `<a class="btn" href="${iste}" target="_blank" rel="noopener">Ödeme bağlantısını WhatsApp’tan isteyin</a>`) + `<p class="not">Kart bilgisi bu sayfada istenmez, PayTR’nin güvenli sayfasına girilir.</p>`
        : `<dl><dt>Hesap sahibi</dt><dd>${ka(x.ajans.hesap)}</dd><dt>IBAN</dt><dd>${ka(x.ajans.iban)}</dd><dt>Açıklama</dt><dd>${ka(x.no)}</dd></dl><button type="button" data-ibk>IBAN’ı kopyala</button><p class="not">IBAN’ın değiştiğini söyleyen bir mesaj alırsanız ödemeden önce bizi arayın.</p>`}`}</div>
    <div class="szd"><button type="button" data-yzd>Sözleşmeyi yazdır ya da PDF kaydet</button></div><details data-met><summary>İmzalanan sözleşme</summary><div></div></details></div>`; };
    kok.innerHTML = `${L.map(kart1).join("")}${DV.length ? `<section class="uzt"><h3>${son.v.paket ? "Devam edelim mi?" : "Birlikte devam edelim mi?"}</h3><p>Uzun süre birlikte çalıştığımız müşterilerimize teşekkür için fiyatı düşürüyoruz. İstediğiniz zaman karar verebilirsiniz.</p><div class="szs">${sureler()}</div>${kampanya() && `<div class="kmp">${kampanya()}</div>`}</section>` : ""}${uzatma()}<p class="not">Bir şeyi değiştirmek isterseniz <a href="${wa(`${P.ad}, ${son.v.no} numaralı sözleşmede bir değişiklik istiyoruz.`)}" target="_blank" rel="noopener">bize yazın</a>.</p>${dahil()}`;
    kok.querySelectorAll(".szl").forEach((e) => {
      const k = L[+e.dataset.n], B = () => belge(k.v, { musteri: k, ajans: k.ajans, kod: P.musteriKodu }, k.ozet), c = e.querySelector("[data-ibk]"), m = e.querySelector("[data-met]"); e.querySelector("[data-yzd]").onclick = () => yazdir(B()); m.ontoggle = () => { if (m.open) m.lastElementChild.innerHTML = B(); };
      if (c) c.onclick = async () => { try { await navigator.clipboard.writeText(k.v.ajans.iban.replaceAll(" ", "")); c.textContent = "Kopyalandı"; } catch { getSelection().selectAllChildren(e.querySelectorAll(".ode dd")[1]); c.textContent = "Seçildi, şimdi kopyalayın"; } };
    });
  }
  durum();
}
