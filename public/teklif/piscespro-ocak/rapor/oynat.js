/* Four Point ortak oynatıcı: raporu ve teklifi sunum gibi kendiliğinden gezdirir.
   Oynat.kur({bolumler: [{ad, dur: [{sec, yazi, sure, yap(eleman, bekle)}]}], dugme: '#kutu'})
   bolumler verilmezse sayfadaki kapak ve section'lardan kendisi çıkarır.
   Adresin sonunda #oynat varsa açılınca başlar. Oynat.basla() .dur() .devam() .git(n) .kapat()
   Tam ekran: sunum tam ekran açılır, her durak tek başına ekrana sığacak kadar büyür. Çubuktaki düğme ya da F ile çıkılır; kur({tamEkran:false}) sayfa içinde oynatır.
   Ses: durakta soz (söylenen cümle, altyazı olur), mp3 (dosya) ve sn (süresi). mp3 yoksa cihazın Türkçe sesi okur; o da yoksa altyazı kalır.
   soz verilmezse başlık ve ilk paragraf okunur. kur({ses:false}) sesi hiç koymaz.
   KURAL: yap() yalnız gösterir (sekme, satır, sayfa çevirme). Onay, gönderme, seçim kaydetme, ödeme burada çağrılmaz. */
(() => {
const $ = s => document.querySelector(s), az = matchMedia('(prefers-reduced-motion:reduce)');
const S = {tam: 'M3 3h6v2H5v4H3zM11 3h6v6h-2V5h-4zM3 11h2v4h4v2H3zM15 11h2v6h-6v-2h4z', kucuk: 'M7 3h2v6H3V7h4zM11 3h2v4h4v2h-6zM3 11h6v6H7v-4H3zM11 11h6v2h-4v4h-2z', ses: 'M3 7.5v5h3l4.5 4V3.5L6 7.5zM13 6.6l1.1-1.1a6 6 0 0 1 0 9L13 13.4a4.5 4.5 0 0 0 0-6.8z', sessiz: 'M3 7.5v5h3l4.5 4V3.5L6 7.5zM12.6 8.6l1.1-1.1 1.7 1.7 1.7-1.7 1.1 1.1-1.7 1.7 1.7 1.7-1.1 1.1-1.7-1.7-1.7 1.7-1.1-1.1 1.7-1.7z', oynat: 'M6 3.8v12.4a1 1 0 0 0 1.5.86l10.3-6.2a1 1 0 0 0 0-1.72L7.5 2.94A1 1 0 0 0 6 3.8z', dur: 'M5 3h3.4v14H5zM11.6 3H15v14h-3.4z', ileri: 'M7 3.6 13.4 10 7 16.4l1.6 1.6 8-8-8-8z', geri: 'M13 3.6 6.6 10 13 16.4 11.4 18l-8-8 8-8z', kapat: 'M4.6 3 10 8.4 15.4 3 17 4.6 11.6 10l5.4 5.4-1.6 1.6L10 11.6 4.6 17 3 15.4 8.4 10 3 4.6z', bas: 'M10 3a7 7 0 1 1-6.7 9h2.2A5 5 0 1 0 10 5v3L5 4l5-4z'};
const sv = a => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${S[a]}"/></svg>`;
let D = [], B = [], n = -1, acik = false, oynuyor = false, bitti = false, kalan = 0, top = 1, son = 0, tur = 0, kaydirma = 0, secili, vid, el = {}, zaman = [], sesVar = true, sesAcik = true, konusma = null, cumle = [], ck = -1, tam = false, tamIste = true, sahne = null;
const sesci = new Audio(); sesci.preload = 'auto';
const trSes = () => { try { const l = speechSynthesis.getVoices(); return l.find(v => /^tr/i.test(v.lang)); } catch { return null; } };
try { speechSynthesis.getVoices(); speechSynthesis.addEventListener?.('voiceschanged', () => sesDugme()); } catch {}
const gorunur = e => e && e.getClientRects().length;
const kisa = e => (e?.textContent || '').replace(/\s+/g, ' ').trim();
const otomatik = () => { const r = []; const k = $('.kapak,[data-kapak]'); if (k) r.push({ad: kisa(k.querySelector('h1')) || 'Kapak', dur: [{sec: k}]});
  document.querySelectorAll('section').forEach(s => { if (s.parentElement.closest('section') || !gorunur(s)) return; const h = s.querySelector('h1,h2,h3'); if (h) r.push({ad: kisa(h), dur: [{sec: s}]}); }); return r; };
const okuma = e => Math.max(4.5, Math.min(11, kisa(e).length / 26));
const metin = d => { if (d.soz) return d.soz; const e = typeof d.sec === 'string' ? $(d.sec) : d.sec; if (!e || D.some(x => x.soz)) return d.yazi || ''; const h = kisa(e.querySelector('h1,h2,h3')), p = kisa(e.querySelector('p')); return (h + (/[.?!]$/.test(h) || !h ? ' ' : '. ') + (p.length < 280 ? p : p.slice(0, 280).replace(/[^.?!]*$/, ''))).trim(); };
const sesliMi = d => sesVar && (d?.mp3 || trSes());
function sesDugme() { const b = el.ses; if (!b) return; b.hidden = !D.some(sesliMi); b.innerHTML = sv(sesAcik ? 'ses' : 'sessiz') + (el.davet ? '<span>Sesi aç</span>' : ''); b.setAttribute('aria-label', sesAcik ? 'Sesi kapat' : 'Sesi aç'); b.classList.toggle('oy-davet', !!el.davet); }
/* tarayıcı dokunmadan ses açtırmıyorsa sunum sessiz sürer ve "Sesi aç" görünür */
const engel = x => { if (x?.name === 'NotAllowedError') { sesAcik = false; el.davet = true; sesDugme(); } };
function sesSus() { sesci.pause(); if (konusma) { konusma = null; try { speechSynthesis.cancel(); } catch {} } }
function sesCal(bas) { sesSus(); const d = D[n]; if (!sesAcik || !oynuyor || !sesVar || !d) return;
  if (d.mp3) { const u = new URL(d.mp3, document.baseURI).href; if (sesci.src !== u) sesci.src = u; if (bas < (d.sn || 1e9) - .15) { sesci.currentTime = bas; sesci.play().catch(engel); } }
  else { const v = trSes(), m = metin(d); if (!v || !m || bas > 1.5 && bas > top - 1) return; const k = konusma = new SpeechSynthesisUtterance(m); k.voice = v; k.lang = v.lang; k.onend = k.onerror = () => { if (konusma === k) konusma = null; }; speechSynthesis.speak(k); } }
const konusuyor = () => (konusma || D[n]?.mp3 && !sesci.paused && !sesci.ended) && top - kalan < top * 1.7 + 6;
function kur(o = {}) {
  sesVar = o.ses !== false; tamIste = o.tamEkran !== false;
  B = o.bolumler || otomatik(); D = []; B.forEach((b, i) => b.dur.forEach(d => D.push({...d, b: i})));
  const c = el.c = document.createElement('div'); c.className = 'oy-cubuk'; c.hidden = true; c.setAttribute('role', 'region'); c.setAttribute('aria-label', 'Sunum');
  c.innerHTML = `<button type="button" class="oy-ana"></button><button type="button" class="oy-geri" aria-label="Geri">${sv('geri')}</button><div class="oy-nokta">${B.map((b, i) => `<button type="button" data-i="${i}"></button>`).join('')}</div><button type="button" class="oy-ileri" aria-label="\u0130leri">${sv('ileri')}</button><p class="oy-yazi" aria-live="polite"></p><button type="button" class="oy-ses"></button><button type="button" class="oy-tamd"></button><button type="button" class="oy-kapat" aria-label="Sunumu kapat">${sv('kapat')}</button><span class="oy-sure" aria-hidden="true"><i></i></span>`;
  document.body.append(c); const q = s => c.querySelector(s);
  Object.assign(el, {ana: q('.oy-ana'), ses: q('.oy-ses'), tam: q('.oy-tamd'), yazi: q('.oy-yazi'), cizgi: q('.oy-sure i'), nok: [...c.querySelectorAll('.oy-nokta button')]});
  el.tam.onclick = () => tamYap(!tam); tamSimge();
  /* Esc tarayıcının tam ekranını kapatınca sunum sayfa içinde sürer */
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && tam && el.gercek) tamYap(false); });
  let zb; addEventListener('resize', () => { if (acik && tam) { clearTimeout(zb); zb = setTimeout(() => sahneKur(), 150); } });
  el.ses.onclick = () => { sesAcik = !sesAcik; el.davet = false; sesDugme(); sesAcik ? sesCal(top - kalan) : sesSus(); }; sesDugme();
  el.nok.forEach((b, i) => { b.setAttribute('aria-label', `${B[i].ad}, b\u00f6l\u00fcm ${i + 1}, toplam ${B.length}`); b.onclick = () => git(D.findIndex(d => d.b === i)); });
  el.ana.onclick = () => bitti ? git(0, true) : oynuyor ? dur() : devam(); q('.oy-geri').onclick = () => git(n - 1); q('.oy-ileri').onclick = () => git(n + 1); q('.oy-kapat').onclick = kapat;
  /* müşteri sayfaya dokunursa sunum bekler, gezmek serbesttir */
  const kes = e => { if (acik && oynuyor && e.isTrusted && !c.contains(e.target)) dur(); };
  ['wheel', 'touchmove', 'pointerdown'].forEach(t => addEventListener(t, kes, {passive: true, capture: true}));
  addEventListener('keydown', e => { if (!acik || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; const icte = c.contains(e.target);
    if (e.key === 'Escape') kapat(); else if (e.key === 'ArrowRight') { e.preventDefault(); git(n + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); git(n - 1); } else if (e.key === ' ' && !icte && e.target.tagName !== 'BUTTON') { e.preventDefault(); el.ana.onclick(); } else if (/^f$/i.test(e.key)) tamYap(!tam); else if (/^[sm]$/i.test(e.key) && !el.ses.hidden) el.ses.onclick(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && oynuyor) dur(); });
  if (o.dugme) { const k = typeof o.dugme === 'string' ? $(o.dugme) : o.dugme; if (k) { const b = document.createElement('button'); b.type = 'button'; b.className = 'oy-basla'; b.innerHTML = sv('oynat') + '<span>' + (o.dugmeYazi || 'Sunumu oynat') + '</span>'; b.onclick = basla; k.append(b); el.basla = b; } }
  if (location.hash === '#oynat') setTimeout(basla, 700);
}
const simge = () => { const a = bitti ? 'bas' : oynuyor ? 'dur' : 'oynat'; el.ana.innerHTML = sv(a); el.ana.setAttribute('aria-label', {bas: 'Ba\u015ftan oynat', dur: 'Durdur', oynat: 'Devam et'}[a]); };
const cubukUst = () => { const u = $('.ust'); return u && getComputedStyle(u).position === 'sticky' ? u.offsetHeight : 0; };
function kay(y, ms) { cancelAnimationFrame(kaydirma); const a = scrollY; y = Math.max(0, Math.min(y, document.documentElement.scrollHeight - innerHeight)); if (az.matches || Math.abs(y - a) < 2 || !ms) return scrollTo({top: y, behavior: 'instant'});
  const t0 = performance.now(), f = t => { const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; scrollTo({top: a + (y - a) * e, behavior: 'instant'}); if (k < 1) kaydirma = requestAnimationFrame(f); }; kaydirma = requestAnimationFrame(f); }
/* tam ekran: yalnız anlatılan parça görünür, zemini bölümünün rengidir */
const tamSimge = () => { el.tam.innerHTML = sv(tam ? 'kucuk' : 'tam'); el.tam.setAttribute('aria-label', tam ? 'Tam ekrandan çık' : 'Tam ekran'); };
const sahneSil = () => { if (sahne) { sahne.classList.remove('oy-sahnede'); sahne.style.translate = sahne.style.scale = sahne.style.transformOrigin = ''; sahne = null; } };
function sahneKur(e = sahne) { if (!e) return; sahneSil(); sahne = e; let z = e, renk = ''; const kok = document.documentElement; kok.classList.remove('oy-tam'); while (z && !renk) { const c = getComputedStyle(z).backgroundColor; if (!/^(transparent|rgba\(.*, 0\))$/.test(c)) renk = c; z = z.parentElement; } kok.classList.add('oy-tam');
  document.documentElement.style.setProperty('--oy-zemin', renk || '#F7F4EE'); e.classList.add('oy-sahnede'); const q0 = e.getBoundingClientRect(); scrollTo({top: scrollY + q0.top - 24, behavior: 'instant'});
  const q = e.getBoundingClientRect(), dar = innerWidth < 700, cb = el.c.offsetHeight + 40, gw = innerWidth * (dar ? .94 : .9), gh = innerHeight - cb - (dar ? 24 : 56), k = Math.min(gw / q.width, gh / q.height, 1.9), sc = Math.max(dar ? .8 : .55, k), y = q.height * sc > gh ? 24 : (innerHeight - cb - q.height * sc) / 2 + 8;
  e.style.transformOrigin = '0 0'; e.style.scale = sc; e.style.translate = `${(innerWidth - q.width * sc) / 2 - q.left}px ${y - q.top}px`; return q.height * sc - gh; }
function tamYap(a) { tam = a; document.documentElement.classList.toggle('oy-tam', a); tamSimge(); const r = document.documentElement;
  if (a) { try { r.requestFullscreen?.({navigationUI: 'hide'}).then(() => { el.gercek = true; }).catch(() => {}); } catch {} } else { el.gercek = false; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); sahneSil(); }
  if (acik && n >= 0 && D[n]) { const e = $(typeof (D[n].hedef || D[n].sec) === 'string' ? D[n].hedef || D[n].sec : null) || D[n].sec; if (a) sahneKur(e); else kay(scrollY + e.getBoundingClientRect().top - cubukUst() - 18, 0); } }
/* yap() içindeki sonraki adımlar: durunca bekler, durak değişince düşer */
const bekle = (sn, is) => zaman.push({t: sn, is, no: tur});
const birak = () => { sesSus(); sahneSil(); cancelAnimationFrame(kaydirma); zaman = []; secili?.classList.remove('oy-secili'); secili = null; if (vid) { vid.pause(); vid.muted = vid._sessiz; vid = null; } };
function git(i, oyna) {
  if (i < 0) i = 0; if (i >= D.length) return bitir();
  birak(); tur++; n = i; bitti = false; if (oyna) oynuyor = true; const d = D[i]; let e = typeof d.sec === 'string' ? $(d.sec) : d.sec; if (!gorunur(e)) return D.length > i + 1 ? git(i + 1) : bitir();
  try { d.yap?.(e, bekle); } catch (x) { console.warn('oynat\u0131c\u0131', x); }
  if (d.hedef) e = $(d.hedef) || e;
  const ilk = e.closest('section') || e, ust = cubukUst() + 18, alan = innerHeight - ust - el.c.offsetHeight - 34, q = e.getBoundingClientRect(), y0 = scrollY + q.top - ust - Math.max(0, (alan - q.height) / 2);
  const tasan = tam ? sahneKur(e) : 0; if (!tam) kay(y0, 900); if (!az.matches && !d.sabit) { const g = d.gel ? [...e.querySelectorAll(d.gel)].slice(0, 14) : [e]; g.forEach((x, j) => { x.classList.remove('oy-gel'); void x.offsetWidth; x.style.animationDelay = .18 + j * .07 + 's'; x.classList.add('oy-gel'); x.addEventListener('animationend', () => { x.classList.remove('oy-gel'); x.style.animationDelay = ''; }, {once: true}); }); }
  if (d.isaretle) { secili = $(d.isaretle); secili?.classList.add('oy-secili'); }
  const m = metin(d); top = kalan = Math.max(d.sure || (m ? 0 : okuma(e)), d.sn ? d.sn + .6 : m.length / 14 + 1, 3);
  /* ekrana sığmayan parça süre içinde aşağı kaydırılır */
  if (tam && tasan > 30) { const y1 = scrollY; bekle(Math.min(3, top * .4), () => kay(y1 + tasan + 30, Math.max(900, top * 450))); }
  if (!tam && q.height > alan + 40) { const h = Math.min(q.height - alan, innerHeight * 2.2); bekle(Math.min(3, top * .4), () => kay(y0 + h, Math.max(900, top * 450))); }
  ck = -1; cumle = []; { const l = (m || d.yazi || B[d.b].ad).match(/[^.?!]+(?:[.?!]+(?=\s|$)|$)|[.?!]/g) || []; let u = 0; const tp = l.join('').length; l.forEach(x => { cumle.push([u / tp * (d.sn || top - 1), x.trim()]); u += x.length; }); } altyazi(0); if (oynuyor) sesCal(0); { const y = D[i + 1]?.mp3; if (y && sesAcik && sesVar) fetch(y).catch(() => {}); } el.nok.forEach((b, j) => { b.className = j === d.b ? 'on' : j < d.b ? 'gecti' : ''; j === d.b ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); }); simge();
}
function altyazi(g) { let k = cumle.length - 1; while (k > 0 && cumle[k][0] > g) k--; if (k !== ck && cumle[k]) { ck = k; el.yazi.textContent = cumle[k][1]; } }
function bitir() { birak(); bitti = true; oynuyor = false; n = D.length - 1; el.cizgi.style.transform = 'scaleX(1)'; el.yazi.textContent = 'Sunum bitti. \u015eimdi istedi\u011finiz b\u00f6l\u00fcme dokunup inceleyebilirsiniz.'; simge(); if (tam) { sahneKur(typeof D[0].sec === 'string' ? $(D[0].sec) : D[0].sec); } $('.ust [data-logo]')?._np?.damla?.(); }
function dongu(t) { if (!acik) return; const s = Math.min(1, (t - son) / 1000); son = t; if (oynuyor) { kalan -= s; const g = top - kalan; zaman = zaman.filter(z => { if (z.no !== tur) return false; if (g >= z.t) { z.is(); return false; } return true; }); el.cizgi.style.transform = `scaleX(${Math.min(1, g / top)})`; altyazi(g); if (kalan <= 0 && !konusuyor()) git(n + 1); } requestAnimationFrame(dongu); }
function basla() { if (!acik) { acik = true; el.c.hidden = false; document.documentElement.classList.add('oynuyor'); son = performance.now(); requestAnimationFrame(dongu); } oynuyor = true; if (tamIste && !tam) tamYap(true); git(0, true); el.ana.focus({preventScroll: true}); }
function dur() { oynuyor = false; cancelAnimationFrame(kaydirma); sesSus(); if (vid) { vid.pause(); vid.muted = vid._sessiz; } simge(); }
function devam() { oynuyor = true; if (vid) { vid.muted = true; vid.play().catch(() => {}); } const d = D[n], e = d && (typeof d.sec === 'string' ? $(d.hedef || d.sec) : d.sec); if (e && !tam) { const q = e.getBoundingClientRect(); if (q.bottom < 80 || q.top > innerHeight - 120) return git(n, true); } sesCal(top - kalan); simge(); }
function kapat() { birak(); if (tam) tamYap(false); acik = oynuyor = false; el.c.hidden = true; document.documentElement.classList.remove('oynuyor'); el.basla?.focus({preventScroll: true}); }
/* hazır hareketler */
const say = (kutu, sec = 'b') => { if (az.matches) return; [...kutu.querySelectorAll(sec)].forEach(b => { if (b._tam) return; const m = b.textContent.match(/^(\D*)([\d.]+)(\D*)$/); if (!m) return; const h = +m[2].replace(/\./g, ''), tam = b._tam = b.textContent, t0 = performance.now() + 250; const f = t => { const k = Math.max(0, Math.min(1, (t - t0) / 1100)); b.textContent = k < 1 ? m[1] + Math.round(h * (1 - (1 - k) ** 3)).toLocaleString('tr-TR') + m[3] : tam; k < 1 ? requestAnimationFrame(f) : delete b._tam; }; requestAnimationFrame(f); }); };
const video = v => { if (!v) return; vid = v; v._sessiz = v.muted; v.muted = true; v.play().catch(() => {}); };
window.Oynat = {tamEkran: tamYap, kur, basla, dur, devam, git, kapat, say, video, get durum() { return {tam, acik, oynuyor, bitti, durak: n, toplam: D.length, bolum: D[n]?.b, sesAcik, konusuyor: !!konusuyor(), an: top - kalan, sure: top}; }};
})();
