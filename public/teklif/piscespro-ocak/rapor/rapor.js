/* Four Point ortak rapor davranışı. Sayfa yalnız işaretler koyar:
   data-logo="acik|koyu"  hareketli logo   data-sahne  kapaktaki büyük sahne   data-bicim="oynat"  bölümün biçimi
   İçerikten biçim değiştirmek için: Rapor.panel(kutu, secici, onceki) */
(() => {
const F = window.FourPoint, $$ = (s, k = document) => [...k.querySelectorAll(s)], az = matchMedia('(prefers-reduced-motion:reduce)');
if (!F) { window.Rapor = {panel() {}}; return; }
$$('[data-logo]').forEach(e => F.mount(e, {yazi: 'yan', renk: e.dataset.logo}));
/* kapak: elle çevrilir, haplar biçimi değiştirir */
$$('[data-sahne]').forEach(e => {
  const v = F.mount(e, {bicim: 'logo', renk: 'acik', tut: true, y: .09, boy: .78, dizi: e.dataset.sahne.split(' '), bekle: 3.4});
  $$('.haps a', e.parentElement).forEach(a => ['pointerenter', 'focus'].forEach(o => a.addEventListener(o, () => v.git(a.dataset.b))));
});
/* bölüm biçimleri: logo olarak gelir, görününce konusuna döner */
$$('[data-bicim]').forEach(e => {
  const v = F.mount(e, {bicim: az.matches ? e.dataset.bicim : 'logo', renk: e.dataset.renk || 'acik', bekle: 1e9});
  new IntersectionObserver((l, o) => { if (l[0].isIntersecting) { o.disconnect(); setTimeout(() => v.git(e.dataset.bicim), 450); } }, {threshold: .6}).observe(e);
});
/* panel: içeriği yeniden yazılan kutunun köşesinde duran, seçime göre dönüşen biçim */
const panel = (kutu, sec, once) => {
  const e = document.createElement('div'); e.className = 'sk'; e.setAttribute('aria-hidden', 'true');
  let v; const koy = () => { if (kutu.hidden || kutu.contains(e) || !kutu.firstElementChild) return; kutu.insertBefore(e, once && kutu.querySelector(once) || kutu.firstElementChild); const b = sec(kutu); if (!v) v = F.mount(e, {bicim: b, renk: 'acik', bekle: 1e9}); else if (v.b !== b) v.git(b); };
  new MutationObserver(koy).observe(kutu, {childList: true}); koy();
};
/* üst çubukta bulunulan bölüm */
const bag = $$('.ust nav a'), hedef = bag.map(a => document.querySelector(a.getAttribute('href')));
const bak = () => { let i = -1; hedef.forEach((h, j) => { if (h && h.getBoundingClientRect().top < innerHeight * .4) i = j; }); bag.forEach((a, j) => { const s = i === j; if (s && a.getAttribute('aria-current') !== 'true') { const n = a.parentElement; n.scrollLeft = a.offsetLeft - n.offsetLeft - 24; } a.setAttribute('aria-current', s); }); };
addEventListener('scroll', bak, {passive: true}); bak();
/* sayı kartları imlece doğru hafifçe döner */
if (!az.matches) $$('.ozs li').forEach(k => { k.addEventListener('pointermove', o => { if (o.pointerType !== 'mouse') return; const q = k.getBoundingClientRect(); k.style.transform = `perspective(700px) rotateY(${((o.clientX - q.left) / q.width - .5) * 12}deg) rotateX(${-((o.clientY - q.top) / q.height - .5) * 12}deg)`; }); k.addEventListener('pointerleave', () => k.style.transform = ''); });
window.Rapor = {panel};
})();
