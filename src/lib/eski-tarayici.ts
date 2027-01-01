/**
 * <head> içinde, her şeyden önce çalışan küçük betik (layout.tsx basar).
 * ES5 yazılır: en eski telefon da okuyabilsin diye derleyiciden geçmez.
 *
 * 1. Eski tarayıcı (color-mix yok: Chrome 111, Safari 16.2 öncesi) ise
 *    /eski/eski.css ve /eski/eski.js yüklenir. Yeni tarayıcı bunları indirmez.
 *    İkisini de araclar/eski-tarayici/uret.mjs her derlemede üretir.
 * 2. Cihaz zayıf, bağlantı yavaş ya da veri tasarrufu açıksa
 *    <html data-hafif data-fx="off">: 3B sahneler yerine resim, giriş
 *    hareketleri yerine hazır içerik (globals.css, hafifMi()).
 *    globalThis bilmeyen tarayıcıda (Chrome 71, Safari 12.1 öncesi) sayfanın
 *    betikleri bu betikten önce koşup düşebilir: hepsi yüklenince (ve düşünce)
 *    eksikler tamamlanır, betikler sırayla yeniden çalıştırılır.
 * 3. Sayfanın asıl betiği hiç çalışmazsa telefon menüsü ve iletişim formu yine
 *    iş görür, içerik de görünür kalır.
 */
export const ESKI_TARAYICI_BETIGI = `(function(w,d){
var h=d.documentElement,n=navigator,c=n.connection||{},s=w.CSS&&CSS.supports;
var dunyasiz=typeof globalThis==='undefined';
var eski=!(s&&CSS.supports('color','color-mix(in lab,red,red)'));
if(eski||c.saveData||/2g/.test(c.effectiveType||'')||(c.effectiveType==='3g'&&!(w.matchMedia&&matchMedia('(pointer:fine)').matches))||(n.deviceMemory||8)<=2||(n.hardwareConcurrency||8)<=2){h.setAttribute('data-hafif','');h.setAttribute('data-fx','off')}
if(eski){
if(!(s&&CSS.supports('aspect-ratio','1')))h.className+=' oran-yok';
d.write('<link rel="stylesheet" href="/eski/eski.css">'+(dunyasiz?'':'<script src="/eski/eski.js"><\\/script>'));
var k=d.createElement('div');k.style.cssText='position:absolute;visibility:hidden;display:flex;flex-direction:column;row-gap:1px';
k.appendChild(d.createElement('i'));k.appendChild(d.createElement('i'));h.appendChild(k);
if(k.scrollHeight!==1)h.className+=' aralik-yok';h.removeChild(k);
}
if(dunyasiz)w.addEventListener('load',function(){
w.globalThis=w;var l=[].slice.call(d.querySelectorAll('script[src*="/_next/"]:not([nomodule]),script[id="_R_"]')),q=['/eski/eski.js'],i;
for(i=0;i<l.length;i++)q.push(l[i].getAttribute('src')||l[i]);
(function sonra(){var x=q.shift(),y;if(!x)return;y=d.createElement('script');if(typeof x==='string'){y.onload=y.onerror=sonra;y.src=x;d.head.appendChild(y)}else{y.text=x.text;d.head.appendChild(y);sonra()}})();
});
function canli(){var e=d.getElementById('site-header'),k;if(e)for(k in e)if(k.indexOf('__react')===0)return true;return false}
function yakin(e,q){while(e&&e!==d){if((e.matches||e.webkitMatchesSelector||e.msMatchesSelector).call(e,q))return e;e=e.parentNode}return null}
function menu(ac){var m=d.getElementById('mobil-menu');if(!m)return;h.className=h.className.replace(/ ?menu-acik/g,'')+(ac?' menu-acik':'');if(ac)m.removeAttribute('inert');else if(!canli())m.setAttribute('inert','')}
d.addEventListener('click',function(o){var t=o.target;
if(/menu-acik/.test(h.className)&&yakin(t,'#mobile-menu-close,#mobil-menu a')){menu(false);return}
if(canli())return;
if(yakin(t,'[aria-controls="mobil-menu"]')){menu(true);return}
var b=yakin(t,'#contact-form button'),f=d.getElementById('contact-form');
if(b&&b.type==='button'){o.preventDefault();var a=f.querySelectorAll('[data-step]'),i;for(i=0;i<a.length;i++)a[i].hidden=false;b.type='submit';b.textContent='\\u00dccretsiz G\\u00f6r\\u00fc\\u015fme Al';return}
},true);
d.addEventListener('submit',function(o){var f=o.target;if(canli()||f.id!=='contact-form')return;
var r=f.querySelector('input[name=service]:checked'),m=f.querySelector('input[name=message]'),y=f.querySelector('#note');
if(r&&m)m.value='\\u0130lgilenilen hizmet: '+r.parentNode.textContent.trim()+(y&&y.value?' \\u2014 Not: '+y.value:'')},true);
w.addEventListener('load',function(){setTimeout(function(){if(!canli())h.setAttribute('data-hafif','')},dunyasiz?20000:5000)});
})(window,document)`;

/** Ağır süslemeler (3B sahne) bu cihazda atlansın mı? Yalnızca tarayıcıda çağrılır. */
export const hafifMi = () => document.documentElement.hasAttribute("data-hafif");
