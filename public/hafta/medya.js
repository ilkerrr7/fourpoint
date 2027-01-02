// Medya havuzu: müşteri dosya gönderir, sesli ya da görüntülü not kaydeder, havuzdakileri yazarak ya da söyleyerek arar. Dosyalar sunucuda 72 saat durur (araclar/dosya).
// Dosya dosya-sakla.js ile tarayıcıda şifrelenip yüklenir. Kayıt: { tur: "medya", L: [{ ad, tur, boyut, bag, not, konu, kayit? }] }, silinince { tur: "medyasil", bag }. CRM'de public/panel/crm/yanit.js okur.
// Web sayfası telefondaki dosyaların hepsini göremez. Müşteri bir klasör seçerse o klasör yalnız cihazda okunur ve aranır; gönder denmeden hiçbir dosya yüklenmez.
import { WA } from "/rapor/veri.js";
import { dosyaBag, dosyaTur } from "./cevapla.js";
import { EN_BUYUK, SAAT, ac, sil, yukle } from "./dosya-sakla.js";
const ka = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), TZ = "Europe/Istanbul";
const KONU = ["Genel", "Haftalık rapor", "Bütçe ve reklam", "Gönderi ve video", "Sözleşme ve ödeme"], SINIR = { ses: 300, video: 120 };
const tarih = (t, o) => new Date(t).toLocaleString("tr-TR", { timeZone: TZ, ...o }), gunu = (t) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date(t));
const boy = (b) => (b < 1e6 ? `${Math.max(1, Math.round(b / 1e3))} KB` : `${(b / 1e6).toLocaleString("tr-TR", { maximumFractionDigits: 1 })} MB`), sure = (s) => `${Math.floor(s / 60)}.${String(Math.floor(s % 60)).padStart(2, "0")}`;
const UZ = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", heic: "image/heic", mp4: "video/mp4", mov: "video/quicktime", m4v: "video/mp4", webm: "video/webm", m4a: "audio/mp4", mp3: "audio/mpeg", wav: "audio/wav", ogg: "audio/ogg", pdf: "application/pdf" };
const turu = (f) => f.type || UZ[f.name.split(".").pop().toLowerCase()] || "application/octet-stream";

/* ---------- arama ---------- */
const sade = (s) => String(s ?? "").toLocaleLowerCase("tr").replace(/[^a-zçğıöşüâîû0-9]+/g, " ").trim();
const BOS = /^(bul|bana|benim|ara|aç|göster|getir|nerede|dosya.*|gönder.*|attı.*|yükle.*|olan|ile|ve|bir|şu|bu|tüm|hepsi|hepsini|çekti.*|tarih.*)$/;
const TURAD = (t) => (t.startsWith("image/") ? "fotoğraf görsel resim" : t.startsWith("video/") ? "video görüntü" : t.startsWith("audio/") ? "ses kaydı sesli" : t.includes("pdf") ? "pdf belge" : "belge");
/** Bir dosyanın aranan metni: adı, notu, türü ve günü ("2 ocak cumartesi bugün"). */
function metni(ad, tur, t, ek = "") {
  const g = gunu(t), f = Math.round((Date.parse(gunu(Date.now())) - Date.parse(g)) / 864e5);
  return sade(`${ad} ${ek} ${TURAD(tur)} ${tarih(t, { day: "numeric", month: "long", year: "numeric", weekday: "long" })} ${f === 0 ? "bugün" : f === 1 ? "dün" : ""}`);
}
/** Ekli söylenen kelimeler de bulunur: "fotoğrafları" → "fotoğraf", "mutfağın" → "mutfak". */
function uyar(metin, aranan) {
  const K = sade(aranan).split(" ").filter((k) => k && !BOS.test(k)), W = metin.split(" ");
  return K.every((k) => (/^\d+$/.test(k) ? W.includes(k) : metin.includes(k) || W.some((w) => (w.length > 2 && !/^\d+$/.test(w) && k.startsWith(w)) || (w.length > 4 && k.length > 4 && w.slice(0, 5) === k.slice(0, 5)))));
}

/* ---------- cihazdaki klasör ---------- */
async function klasorOku(d, say) {
  const H = [], sira = [[d, "", 0]];
  while (sira.length && H.length < 5000) { const [k, yol, der] = sira.shift(); try { for await (const e of k.values()) { if (e.name.startsWith(".")) continue; if (e.kind === "file") H.push([e, yol]); else if (der < 6) sira.push([e, `${yol}${e.name}/`, der + 1]); if (H.length >= 5000) break; } } catch { /* okunamayan alt klasör atlanır */ } say(H.length); }
  const F = []; for (let i = 0; i < H.length; i += 60) F.push(...(await Promise.all(H.slice(i, i + 60).map(async ([e, yol]) => { try { return { f: await e.getFile(), yol }; } catch { return null; } }))).filter(Boolean));
  return F;
}

/** bolum: sayfanın bölüm kalıbı. sonra: bölümün ardına konacağı seçiciler. gonder: şifreli kayıt yazar ve Y'ye ekler. */
export function medyaKur({ P, Y, kod, gonder, bolum, deneme, once = "#kayit" }) {
  const dokunma = matchMedia("(pointer:coarse)").matches, yer = document.createElement("template");
  yer.innerHTML = bolum("medya", "krem", "Medya havuzu", `Fotoğraf, video, belge ya da notunuzu buradan gönderin. Dosyalar bu sayfada ${SAAT} saat durur, biz bu sürede arşivimize alırız.`, "kamera", `<div class="mdy">
    <div class="mg"><button type="button" class="mb birinci" data-m="sec"><b>Dosya gönderin</b><span>Birden çok seçebilirsiniz</span></button><button type="button" class="mb" data-m="ses"><b>Sesli not</b><span>En çok 5 dakika</span></button><button type="button" class="mb" data-m="video"><b>Görüntülü not</b><span>En çok 2 dakika</span></button></div>
    ${dokunma ? `<div class="mk"><button type="button" data-m="cek">Fotoğraf çekin</button><button type="button" data-m="film">Video çekin</button></div>` : ""}
    <div id="m-kyt" class="mr" hidden></div><div class="mn"><label>Neyle ilgili?<select id="m-konu">${KONU.map((k) => `<option>${k}</option>`).join("")}</select></label><label>Kısa açıklama, isterseniz<input id="m-not" type="text" maxlength="160" autocomplete="off" placeholder="Örneğin: yeni salonun girişi"></label></div>
    <input type="file" id="m-f" multiple hidden><input type="file" id="m-f1" accept="image/*" capture="environment" hidden><input type="file" id="m-f2" accept="video/*" capture="environment" hidden><input type="file" id="m-fs" accept="audio/*" capture hidden><input type="file" id="m-fv" accept="video/*" capture="user" hidden><input type="file" id="m-k" webkitdirectory multiple hidden>
    <ul id="m-yuk" class="ml"></ul><p id="m-d" role="status"></p>
    <div class="ma"><label for="m-a">Dosyalarınızda arayın</label><div><input id="m-a" type="search" autocomplete="off" enterkeyhint="search" placeholder="Adı, günü ya da türü"><button type="button" data-m="soyle" aria-pressed="false"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg><span>Söyleyin</span></button></div><p id="m-ad" role="status"></p>
    <button type="button" data-m="klasor">${dokunma ? "Telefonunuzdaki" : "Bilgisayarınızdaki"} bir klasörde arayın</button><p class="not">Seçtiğiniz klasörü yalnız bu cihazda tararız. Siz göndermeden hiçbir dosya yüklenmez.</p></div>
    <div id="m-c"></div><div id="m-l"></div></div>`);
  document.querySelector(once).before(yer.content);
  const $ = (s) => document.querySelector(s), kutu = $("#medya"), durum = (m, h) => { const p = $("#m-d"); p.className = h ? "hatali" : ""; p.innerHTML = m; };
  const git = (ad, konu) => `<a href="#medya" data-mg="${ad}"${konu ? ` data-konu="${konu}"` : ""}>${{ sec: "Dosya gönderin", ses: "Sesli not bırakın", video: "Görüntülü not bırakın" }[ad]}</a>`;
  $("#bugun")?.insertAdjacentHTML("beforeend", `<div class="w hzl">${["sec", "ses", "video"].map((a) => git(a)).join("")}</div>`);
  const rp = $("#raporlar .bb") ?? $("#satis .bb"); rp?.insertAdjacentHTML("afterend", `<div class="hzl">${git("ses", "Haftalık rapor")}${git("video", "Haftalık rapor")}</div>`);

  /* ---------- havuz ---------- */
  const RES = new Map(), ACIK = new Map(); let hepsi = false;
  const havuz = () => {
    const S = new Set(Y.filter((y) => y.tur === "medyasil").map((y) => y.bag)), sinir = Date.now() - SAAT * 36e5;
    return Y.filter((y) => (y.tur === "medya" || y.tur === "cevap") && Date.parse(y.zaman) > sinir).flatMap((y) => (y.tur === "medya" ? y.L.map((d) => ({ ...d, zaman: y.zaman, bizim: true })) : y.L.flatMap((x) => (x.dosya ?? []).filter((d) => d.bag).map((d) => ({ ...d, zaman: y.zaman, konu: x.ad, not: x.not }))))).filter((d) => !S.has(d.bag)).reverse();
  };
  const kalan = (z) => { const s = (Date.parse(z) + SAAT * 36e5 - Date.now()) / 36e5; return s < 1 ? "1 saatten az kaldı" : `${Math.min(SAAT, Math.ceil(s))} saat kaldı`; };
  const resim = (src, t) => `<span class="mt">${src ? `<img src="${ka(src)}" alt="" loading="lazy">` : ka({ "Görsel": "Foto", "Ses kaydı": "Ses" }[dosyaTur(t)] ?? dosyaTur(t))}</span>`;
  function ciz() {
    const q = $("#m-a").value.trim(), T = havuz(), L = q ? T.filter((d) => uyar(metni(d.ad, d.tur, d.zaman, `${d.not ?? ""} ${d.konu ?? ""}`), q)) : T, G = hepsi || q ? L.slice(0, 200) : L.slice(0, 20);
    $("#m-l").innerHTML = `<h3>Havuzdaki dosyalar${T.length ? ` <small>${q ? `${L.length} sonuç` : T.length}</small>` : ""}</h3>${G.length ? `<ul class="ml">${G.map((d) => `<li data-bag="${ka(d.bag)}">${resim(RES.get(d.bag), d.tur)}<div><b>${ka(d.kayit ? d.ad.replace(/\.\w+$/, "") : d.ad)}</b>${d.not ? `<p>${ka(d.not)}</p>` : ""}<small>${[d.konu !== "Genel" && d.konu, tarih(d.zaman, { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }), kalan(d.zaman)].filter(Boolean).map(ka).join(", ")}</small></div><div class="mi"><button type="button" data-ma>Açın</button>${d.bizim ? `<button type="button" data-ms aria-label="${ka(d.ad)} dosyasını silin">Silin</button>` : ""}</div><div class="mo" hidden></div></li>`).join("")}</ul>${G.length < L.length ? `<button type="button" data-m="hepsi">Kalan ${L.length - G.length} dosyayı gösterin</button>` : ""}` : `<p class="bosk">${q ? "Havuzda bu aramaya uyan dosya yok." : "Havuz şu an boş. Gönderdiğiniz dosyalar burada sıralanır."}</p>`}`;
    resimle();
  }
  // Küçük resimler liste göründükten sonra, dörder dörder gelir.
  async function resimle() {
    if (kutu.hidden) return; const B = havuz().filter((d) => /^(image|video)\//.test(d.tur) && !RES.has(d.bag)).slice(0, 40); B.forEach((d) => RES.set(d.bag, null));
    await Promise.all([0, 1, 2, 3].map(async () => { while (B.length) { const d = B.shift(); try { const k = (await ac(d.bag, undefined, true)).kucuk; if (/^data:image\/jpeg;base64,[\w+/=]+$/.test(k ?? "")) { RES.set(d.bag, k); const e = kutu.querySelector(`[data-bag="${d.bag}"] .mt`); if (e) e.innerHTML = `<img src="${k}" alt="">`; } } catch { /* resimsiz kalır */ } } }));
  }
  async function gosterDosya(li, d) {
    const o = li.querySelector(".mo"), b = li.querySelector("[data-ma]"); if (!o.hidden) { o.hidden = true; o.querySelector("video,audio")?.pause(); b.textContent = "Açın"; return; }
    o.hidden = false; b.textContent = "Kapatın"; if (o.firstChild) return;
    try {
      let u = ACIK.get(d.bag); const g = /^image\/(jpeg|png|webp|gif|avif)$/.test(d.tur), v = d.tur.startsWith("video/"), s = d.tur.startsWith("audio/");
      if (!u) { const x = await ac(d.bag, (n) => { if (!o.querySelector("a")) o.textContent = `Açılıyor, yüzde ${Math.round(n * 100)}`; }); u = URL.createObjectURL(new Blob(x.veri, { type: g || v || s ? d.tur : "application/octet-stream" })); ACIK.set(d.bag, u); }
      o.innerHTML = `${g ? `<img src="${u}" alt="${ka(d.ad)}">` : v ? `<video src="${u}" controls playsinline></video>` : s ? `<audio src="${u}" controls></audio>` : ""}<a href="${u}" download="${ka(d.ad)}">Cihazınıza indirin</a>`;
      o.querySelector("video,audio")?.play().catch(() => {});
    } catch (e) { o.textContent = e.message === "yok" ? "Bu dosyanın süresi doldu." : "Dosya açılamadı. Bağlantınızı kontrol edip yeniden deneyin."; b.textContent = "Kapatın"; setTimeout(() => { if (!o.querySelector("a")) { o.textContent = ""; o.hidden = true; b.textContent = "Açın"; } }, 4000); }
  }

  /* ---------- yükleme ---------- */
  const SIRA = [], HAZIR = []; let calisan = 0, toplam = 0, son = [];
  const yukCiz = () => { $("#m-yuk").innerHTML = SIRA.map((y) => `<li data-y="${y.no}"><span class="mt">${Math.round(y.o * 100)}%</span><div><b>${ka(y.ad)}</b><progress max="1" value="${y.o}"></progress></div></li>`).join(""); };
  const yazHazir = async (zorla) => { while (HAZIR.length >= 12 || (zorla && HAZIR.length)) { const p = HAZIR.splice(0, 12); try { await gonder({ tur: "medya", L: p }); son.push(...p); } catch { HAZIR.unshift(...p); throw new Error("kayit"); } } };
  async function gonderF(F, ek = {}) {
    if (!F.length) return; if (deneme) return durum("Ön izlemede dosya gönderilmez.");
    const not = $("#m-not").value.trim(), konu = $("#m-konu").value, bekle = F.map((f) => ({ no: ++toplam, f, ad: f.name, o: 0, not, konu, ...ek })); if (!SIRA.length) { son = []; hata.length = 0; }
    $("#m-not").value = ""; SIRA.push(...bekle); durum(""); yukCiz(); KUYRUK.push(...bekle); const kol = KUYRUK.length > 1 ? 3 : 6; while (calisan < 3 && KUYRUK.length) isle(kol);
  }
  const KUYRUK = [], hata = [];
  async function isle(kol) {
    calisan++;
    while (KUYRUK.length) {
      const y = KUYRUK.shift();
      try { const f = y.f.type ? y.f : new File([y.f], y.f.name, { type: turu(y.f) }), d = await yukle(kod, f, (o) => { y.o = o; const li = $(`[data-y="${y.no}"]`); if (li) { li.querySelector(".mt").textContent = `${Math.round(o * 100)}%`; li.querySelector("progress").value = o; } }, kol); HAZIR.push({ ...d, not: y.not, konu: y.konu, ...(y.kayit ? { kayit: y.kayit } : {}) }); }
      catch (e) { hata.push([e.message, y]); }
      SIRA.splice(SIRA.indexOf(y), 1); yukCiz(); yazHazir().catch(() => {});
    }
    if (--calisan) return;
    try { await yazHazir(true); } catch { hata.push(["kayit", { ad: "Son dosyalar" }]); }
    const wa = (m) => `https://wa.me/${WA}?text=${encodeURIComponent(m)}`, B = hata.filter(([h]) => h === "buyuk" || h === "dolu"), A = hata.filter(([h]) => h !== "buyuk" && h !== "dolu"), M = [];
    if (son.length) M.push(`<b>${son.length === 1 ? (son[0].kayit ? "Notunuz" : "Dosyanız") : `${son.length} dosyanız`} bize ulaştı.</b> <a href="${ka(wa(`${P.ad}, medya havuzuna ekledim:\n${son.slice(0, 12).map((d) => `${dosyaTur(d.tur)}: ${d.not || d.ad}\n${dosyaBag(d)}`).join("\n")}`))}" target="_blank" rel="noopener">WhatsApp’tan da haber verin</a>`);
    if (B.length) M.push(`${B.map(([, y]) => ka(y.ad)).join(", ")} ${B[0][0] === "buyuk" ? `${boy(EN_BUYUK)} sınırını aşıyor` : "için şu an yer yok"}. <a href="https://wa.me/${WA}" target="_blank" rel="noopener">WhatsApp sohbetimize ekleyin</a>.`);
    if (A.length) M.push(`${A.map(([, y]) => ka(y.ad)).join(", ")} yüklenemedi. Bağlantınızı kontrol edip yeniden deneyin.${A.some(([, y]) => y.f) ? ` <button type="button" data-m="yeniden">Yeniden deneyin</button>` : ""}`);
    durum(M.join("<br>"), !son.length); ciz();
  }
  addEventListener("beforeunload", (e) => { if (SIRA.length || HAZIR.length || ak) e.preventDefault(); });

  /* ---------- sesli ve görüntülü not ---------- */
  let ak = null; // { tur, akis, kaydedici, parca, bas, sayac, blob, sn }
  const bicim = (v) => (v ? ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4", "video/webm;codecs=vp8,opus", "video/webm"] : ["audio/mp4;codecs=mp4a.40.2", "audio/webm;codecs=opus", "audio/mp4", "audio/webm"]).find((x) => MediaRecorder.isTypeSupported?.(x));
  const kapat = () => { if (!ak) return; clearInterval(ak.sayac); ak.iptal = true; if (ak.kaydedici?.state === "recording") ak.kaydedici.stop(); ak.akis?.getTracks().forEach((t) => t.stop()); if (ak.url) URL.revokeObjectURL(ak.url); ak = null; const k = $("#m-kyt"); k.hidden = true; k.innerHTML = ""; };
  async function notAc(tur) {
    kapat(); const v = tur === "video", k = $("#m-kyt"), yedek = () => $(v ? "#m-fv" : "#m-fs").click(); durum("");
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return yedek();
    const bu = (ak = { tur }); k.hidden = false; k.innerHTML = `<p role="status">${v ? "Kamera ve mikrofon" : "Mikrofon"} izni isteniyor</p>`; k.scrollIntoView({ block: "center", behavior: "smooth" });
    try { const akis = await navigator.mediaDevices.getUserMedia(v ? { audio: true, video: { facingMode: "user", width: { ideal: 720 }, height: { ideal: 1280 } } } : { audio: { echoCancellation: true, noiseSuppression: true } }); if (ak !== bu) return akis.getTracks().forEach((t) => t.stop()); bu.akis = akis; }
    catch (e) { if (ak !== bu) return; kapat(); return durum(e.name === "NotAllowedError" ? `${v ? "Kamera ya da mikrofon" : "Mikrofon"} izni kapalı. Tarayıcı ayarlarından izin verin ya da telefonunuzda kaydedip “Dosya gönderin”e dokunun.` : `Kayıt açılamadı. <button type="button" data-m="${v ? "yedekv" : "yedeks"}">Telefonun kaydedicisini açın</button>`, true); }
    k.innerHTML = `${v ? `<video muted playsinline autoplay></video>` : `<div class="mse" aria-hidden="true">${"<i></i>".repeat(5)}</div>`}<p class="msu"><b id="m-sn">0.00</b> <span role="status">${v ? "Hazır olunca başlatın" : "Dinliyoruz"}</span></p><div class="mk"><button type="button" class="birinci" data-m="${v ? "basla" : "bitir"}">${v ? "Kaydı başlatın" : "Bitirin"}</button><button type="button" data-m="vazgec">Vazgeçin</button></div>`;
    if (v) k.querySelector("video").srcObject = bu.akis; else basla();
  }
  function basla() {
    const bu = ak, v = bu.tur === "video", m = bicim(v), R = (bu.kaydedici = new MediaRecorder(bu.akis, { ...(m ? { mimeType: m } : {}), audioBitsPerSecond: 64_000, ...(v ? { videoBitsPerSecond: 1_800_000 } : {}) })); bu.parca = []; bu.bas = performance.now();
    R.ondataavailable = (e) => e.data.size && bu.parca.push(e.data); R.onstop = () => { if (!bu.iptal) bitti(bu, R.mimeType || m || (v ? "video/mp4" : "audio/mp4")); }; R.start(1000);
    const k = $("#m-kyt"); k.classList.add("kyd"); if (v) { const b = k.querySelector("[data-m=basla]"); b.dataset.m = "bitir"; b.textContent = "Bitirin"; k.querySelector(".msu span").textContent = "Kaydediliyor"; }
    bu.sayac = setInterval(() => { const s = (performance.now() - bu.bas) / 1000, e = $("#m-sn"); if (e) e.textContent = sure(s); if (s >= SINIR[bu.tur] || kutu.hidden) bitir(); }, 250);
  }
  const bitir = () => { if (ak?.kaydedici?.state !== "recording") return; clearInterval(ak.sayac); ak.sn = (performance.now() - ak.bas) / 1000; ak.kaydedici.stop(); };
  function bitti(bu, tur) {
    bu.akis.getTracks().forEach((t) => t.stop()); bu.sn ??= (performance.now() - bu.bas) / 1000; clearInterval(bu.sayac); const t = tur.split(";")[0], v = bu.tur === "video", uz = t.includes("webm") ? "webm" : t.includes("ogg") ? "ogg" : v ? "mp4" : "m4a", k = $("#m-kyt"); k.classList.remove("kyd");
    bu.dosya = new File(bu.parca, `${v ? "Görüntülü" : "Sesli"} not, ${tarih(Date.now(), { day: "numeric", month: "long" })} ${tarih(Date.now(), { hour: "2-digit", minute: "2-digit" }).replace(":", ".")}.${uz}`, { type: t }); bu.url = URL.createObjectURL(bu.dosya);
    k.innerHTML = `<${v ? "video playsinline" : "audio"} controls src="${bu.url}"></${v ? "video" : "audio"}><p class="msu"><b>${sure(bu.sn)}</b> <span role="status">Dinleyip gönderebilirsiniz</span></p><div class="mk"><button type="button" class="birinci" data-m="yolla">Gönderin</button><button type="button" data-m="bastan">Baştan alın</button><button type="button" data-m="vazgec">Vazgeçin</button></div>`;
    if (v) k.querySelector(".msu span").textContent = "İzleyip gönderebilirsiniz";
  }

  /* ---------- sesle arama ---------- */
  const SR = window.SpeechRecognition ?? window.webkitSpeechRecognition; let dinle = null;
  function soyle() {
    const b = $("[data-m=soyle]"), p = $("#m-ad"), a = $("#m-a"), klavye = "Sesle arama bu cihazda açılmadı. Klavyenizdeki mikrofon simgesiyle söyleyebilirsiniz.";
    if (dinle) return dinle.stop(); if (!SR) { p.textContent = klavye; return a.focus(); }
    const r = (dinle = new SR()); r.lang = "tr-TR"; r.interimResults = true; r.maxAlternatives = 1; b.setAttribute("aria-pressed", "true"); p.textContent = "Dinliyoruz, ne aradığınızı söyleyin"; let h = "";
    r.onresult = (e) => { a.value = [...e.results].map((x) => x[0].transcript).join(" ").trim(); ara(); };
    r.onerror = (e) => { h = e.error === "no-speech" ? "Ses duyulmadı, yeniden deneyin." : e.error === "not-allowed" ? "Mikrofon izni kapalı. Aramayı yazabilirsiniz." : e.error === "aborted" ? "" : klavye; };
    r.onend = () => { dinle = null; b.setAttribute("aria-pressed", "false"); p.textContent = h; ara(); };
    try { r.start(); } catch { dinle = null; b.setAttribute("aria-pressed", "false"); p.textContent = klavye; }
  }

  /* ---------- cihazdaki dosyalar ---------- */
  let CIHAZ = null, URLS = [];
  const cihazAl = (F) => { CIHAZ = F.filter(({ f }) => f.size && !f.name.startsWith(".")).map(({ f, yol }, i) => ({ i, f, yol, tur: turu(f), m: metni(f.name, turu(f), f.lastModified, yol) })).sort((a, b) => b.f.lastModified - a.f.lastModified); CIHAZ.forEach((x, i) => (x.i = i)); cihazCiz(); };
  function cihazCiz() {
    const k = $("#m-c"); URLS.forEach((u) => URL.revokeObjectURL(u)); URLS = []; if (!CIHAZ) return (k.innerHTML = "");
    const q = $("#m-a").value.trim(), L = q ? CIHAZ.filter((x) => uyar(x.m, q)) : CIHAZ, G = L.slice(0, 24), u = (x) => { if (!/^image\/(jpeg|png|webp|gif)$/.test(x.tur) || x.f.size > 15e6) return null; const a = URL.createObjectURL(x.f); URLS.push(a); return a; };
    k.innerHTML = `<h3>Seçtiğiniz klasör <small>${q ? `${L.length} sonuç` : `${CIHAZ.length.toLocaleString("tr-TR")} dosya`}</small></h3>${G.length ? `<ul class="ml">${G.map((x) => `<li>${resim(u(x), x.tur)}<div><b>${ka(x.f.name)}</b><small>${ka([tarih(x.f.lastModified, { day: "numeric", month: "long", year: "numeric" }), boy(x.f.size)].join(", "))}</small></div><div class="mi"><button type="button" data-mc="${x.i}">Gönderin</button></div></li>`).join("")}</ul>${L.length > G.length ? `<p class="not">İlk 24 dosya görünüyor. Arayarak daraltın.</p>` : ""}` : `<p class="bosk">Bu klasörde aramanıza uyan dosya yok.</p>`}`;
  }
  async function klasor() {
    const p = $("#m-ad"); if (!window.showDirectoryPicker) return $("#m-k").click();
    try { const d = await window.showDirectoryPicker({ mode: "read" }); p.textContent = "Klasör okunuyor"; cihazAl(await klasorOku(d, (n) => (p.textContent = `Klasör okunuyor, ${n.toLocaleString("tr-TR")} dosya`))); p.textContent = ""; $("#m-a").focus({ preventScroll: true }); }
    catch (e) { p.textContent = e.name === "AbortError" ? "" : "Klasör açılamadı. “Dosya gönderin”e dokunup dosyayı oradan seçin."; }
  }
  let bek; const ara = () => { clearTimeout(bek); bek = setTimeout(() => { ciz(); cihazCiz(); }, 120); };

  /* ---------- olaylar ---------- */
  const IS = { sec: () => $("#m-f").click(), cek: () => $("#m-f1").click(), film: () => $("#m-f2").click(), yedeks: () => $("#m-fs").click(), yedekv: () => $("#m-fv").click(), ses: () => notAc("ses"), video: () => notAc("video"), basla, bitir, vazgec: kapat, bastan: () => notAc(ak.tur), soyle, klasor, hepsi: () => { hepsi = true; ciz(); },
    yolla: () => { const { dosya, sn } = ak; kapat(); gonderF([dosya], { kayit: Math.round(sn) }); }, yeniden: () => { const F = hata.filter(([h, y]) => y.f && h !== "buyuk" && h !== "dolu").map(([, y]) => y.f); gonderF(F); } };
  kutu.addEventListener("click", async (e) => {
    const b = e.target.closest("button"); if (!b) return; if (b.dataset.m) return IS[b.dataset.m]();
    if (b.dataset.mc) { b.disabled = true; b.textContent = "Gönderiliyor"; return gonderF([CIHAZ[+b.dataset.mc].f]); }
    const li = b.closest("[data-bag]"), d = li && havuz().find((x) => x.bag === li.dataset.bag); if (!d) return;
    if (b.hasAttribute("data-ma")) return gosterDosya(li, d);
    if (!b.dataset.emin) { b.dataset.emin = 1; b.textContent = "Silinsin mi?"; setTimeout(() => { delete b.dataset.emin; b.textContent = "Silin"; }, 4000); return; }
    b.disabled = true; try { if (!deneme) { await sil(kod, d.bag); await gonder({ tur: "medyasil", bag: d.bag, ad: d.ad }); } ciz(); } catch { b.disabled = false; durum("Dosya silinemedi, yeniden deneyin.", true); }
  });
  for (const id of ["m-f", "m-f1", "m-f2", "m-fs", "m-fv"]) $(`#${id}`).addEventListener("change", (e) => { const F = [...e.target.files]; e.target.value = ""; gonderF(F); });
  $("#m-k").addEventListener("change", (e) => { cihazAl([...e.target.files].map((f) => ({ f, yol: f.webkitRelativePath ?? "" }))); e.target.value = ""; });
  $("#m-a").addEventListener("input", ara);
  // Bugün ve Rapor sekmelerindeki kısa yollar. Dosya penceresi dokunuşun içinde açılmalı.
  document.addEventListener("click", (e) => { const a = e.target.closest("[data-mg]"); if (!a) return; if (a.dataset.konu) $("#m-konu").value = a.dataset.konu; if (a.dataset.mg === "sec") IS.sec(); else setTimeout(() => IS[a.dataset.mg](), 60); });
  if (!dokunma) { kutu.addEventListener("dragover", (e) => { e.preventDefault(); kutu.classList.add("brk"); }); kutu.addEventListener("dragleave", (e) => { if (!kutu.contains(e.relatedTarget)) kutu.classList.remove("brk"); }); kutu.addEventListener("drop", (e) => { e.preventDefault(); kutu.classList.remove("brk"); gonderF([...e.dataTransfer.files]); }); }
  new MutationObserver(() => { if (!kutu.hidden) ciz(); else if (ak && !ak.kaydedici) kapat(); }).observe(kutu, { attributes: true, attributeFilter: ["hidden"] });
  ciz(); return { ciz };
}
