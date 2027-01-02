/* Four Point ortak anlatım: ekrana sabitlenen, kaydırdıkça adım adım ilerleyen sesli bölüm. Bütün müşteri sayfalarında kullanılır.
   Anlatim.kur({kok:'#adimlar', adimlar:[{ad,b,p,ses,sn,ciz(el,dur)}], dosya:f=>url ya da Promise, davet:'#kutu', bekle:6000})
   ad: çizgideki kısa ad. b: başlık. p: ekrandaki ve seslendirilen metin. ses/sn: kayıt ve süresi. ciz: adımın görselini kurar.
   Zaman çizgisi her zaman kaydırmadır: ses çalarken sayfayı ses kaydırır, ses kapalıyken ziyaretçi. İkisi aynı çubuğu ilerletir.
   Sayfa açılınca ses denenir. Tarayıcı izin vermezse sessiz ilerler, ilk dokunuşta ses açılır. Ziyaretçi kaydırırsa otomatik ilerleme durur,
   ses açıksa geldiği adım yine okunur. KURAL: anlatım hiçbir şey seçmez, göndermez, onaylamaz; onu yalnız ziyaretçi yapar. */
(()=>{
const az=matchMedia('(prefers-reduced-motion:reduce)'),SV={oynat:'M6 3.8v12.4a1 1 0 0 0 1.5.86l10.3-6.2a1 1 0 0 0 0-1.72L7.5 2.94A1 1 0 0 0 6 3.8z',dur:'M5 3h3.4v14H5zM11.6 3H15v14h-3.4z',ses:'M3 7.5v5h3l4.5 4V3.5L6 7.5zM13 6.6l1.1-1.1a6 6 0 0 1 0 9L13 13.4a4.5 4.5 0 0 0 0-6.8z',sessiz:'M3 7.5v5h3l4.5 4V3.5L6 7.5zM12.6 8.6l1.1-1.1 1.7 1.7 1.7-1.7 1.1 1.1-1.7 1.7 1.7 1.7-1.1 1.1-1.7-1.7-1.7 1.7-1.1-1.1 1.7-1.7z'},sv=a=>`<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${SV[a]}"/></svg>`;
/* iPhone sesi yalnız dokunuşla açar; kayıt henüz inmediyse aynı dokunuşta sessiz bir ses çalınır */
const bosSes=()=>{const n=800,b=new DataView(new ArrayBuffer(44+n)),y=(o,s)=>[...s].forEach((c,i)=>b.setUint8(o+i,c.charCodeAt(0)));y(0,'RIFF');b.setUint32(4,36+n,true);y(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,8000,true);b.setUint32(28,8000,true);b.setUint16(32,1,true);b.setUint16(34,8,true);y(36,'data');b.setUint32(40,n,true);for(let i=0;i<n;i++)b.setUint8(44+i,128);return URL.createObjectURL(new Blob([b],{type:'audio/wav'}))};
function kur(o){
 const kok=document.querySelector(o.kok),A=o.adimlar,n=A.length,dosya=o.dosya||(f=>f);kok.classList.add('an');kok.style.setProperty('--n',n);
 kok.innerHTML=`<div class="an-s"><div class="an-p">${A.map((a,i)=>`<article data-i="${i}"><div class="an-y"><p class="an-no">${i+1}. adım, toplam ${n}</p><h2>${a.b}</h2><p class="an-t">${a.p}</p></div><div class="an-g"></div></article>`).join('')}</div><div class="an-c" role="group" aria-label="Anlatım"><button type="button" class="an-o"></button><button type="button" class="an-d"></button><div class="an-z">${A.map((a,i)=>`<button type="button" data-a="${i}" aria-label="${i+1}. adım, ${a.ad}"><i><u></u></i><span>${a.ad}</span></button>`).join('')}</div></div></div>`;
 const q=s=>kok.querySelector(s),P=[...kok.querySelectorAll('article')],Z=[...kok.querySelectorAll('.an-z button')],U=Z.map(z=>z.querySelector('u')),bO=q('.an-o'),bS=q('.an-d'),ses=new Audio(),url=[];ses.preload='auto';
 let i=-1,ot=0,oto=false,sesli=false,davet=false,t=0,son=0,cal=-1,ilk=true,bitti=false,kare=0;
 A.forEach((a,k)=>a.ciz?.(P[k].querySelector('.an-g'),()=>dur()));
 const ust=()=>kok.getBoundingClientRect().top+scrollY,boy=()=>kok.offsetHeight-innerHeight,yer=(k,f=0)=>Math.ceil(ust()+boy()*(k+Math.min(.985,f))/n)+1,sahnede=()=>{const r=kok.getBoundingClientRect();return r.top<innerHeight*.35&&r.bottom>innerHeight*.65};
 const yukle=k=>url[k]??=A[k]?.ses?Promise.resolve(dosya(A[k].ses)).then(u=>(url[k].u=u),e=>{url[k]=null;throw e}):Promise.reject();
 const simge=()=>{bO.innerHTML=sv(oto?'dur':'oynat')+`<span>${oto?'Durdur':bitti?'Baştan oynat':'Oynat'}</span>`;bS.innerHTML=sv(sesli?'ses':'sessiz')+`<span>${sesli?'Ses açık':davet?'Ses için dokunun':'Sesi aç'}</span>`;bS.classList.toggle('an-davet',davet&&!sesli);bS.setAttribute('aria-pressed',sesli);kok.classList.toggle('an-oto',oto);if(D)D.querySelector('span').textContent=oto?'Anlatımı durdurun':'Sesli anlatımı başlatın'};
 const engel=x=>{if(x?.name=='NotAllowedError'){sesli=false;davet=true;cal=-1;simge()}};
 const sus=()=>{cal=-1;ses.pause()};
 /* k adımını okur; bas: kaçıncı saniyeden */
 const oku=(k,bas=0)=>{if(!sesli||!A[k]?.ses)return;cal=k;const c=()=>{if(cal!=k||!sesli)return;if(ses.src!=url[k].u)ses.src=url[k].u;const b=()=>{try{ses.currentTime=bas}catch{}};ses.readyState?b():ses.addEventListener('loadedmetadata',b,{once:true});ses.play().catch(engel)};
  if(url[k]?.u)return c();yukle(k).then(c,()=>{if(cal==k)cal=-1});yukle(k+1).catch(()=>{})};
 const sesAc=()=>{sesli=true;davet=false;if(!url[i<0?0:i]?.u){ses.src=bosSes();ses.play().catch(()=>{})}simge()};
 function adim(k){if(k==i)return;i=k;P.forEach((p,j)=>{p.classList.toggle('on',j==k);p.classList.toggle('gec',j<k);p.inert=j!=k});Z.forEach((z,j)=>j==k?z.setAttribute('aria-current','step'):z.removeAttribute('aria-current'));A[k].gel?.(P[k].querySelector('.an-g'))}
 function kaydi(){const x=(scrollY-ust())/boy()*n,f=Math.max(0,Math.min(n-.001,x)),k=f|0,es=i;adim(oto?ot:k);U.forEach((u,j)=>{u.style.transform=`scaleX(${j<k?1:j>k?0:x>=n-.02?1:f-k})`});
  const ic=sahnede();kok.classList.toggle('an-ic',ic);if(!oto&&sesli){if(!ic){if(cal>=0)sus()}else if(k!=es&&cal!=k&&!ilk)oku(k)}}
 const sure=k=>(A[k].sn||Math.max(4,A[k].p.length/14))+.5;
 function don(s){if(!oto)return;const g=Math.min(.1,(s-son)/1e3);son=s;
  /* ses varsa saat sestir, yoksa kaydın süresi kadar sayılır */
  if(cal==ot&&sesli&&!ses.ended&&ses.src==url[ot]?.u){if(!ses.paused)t=ses.currentTime}else if(!(sesli&&cal==ot&&!url[ot]?.u))t+=g;
  const k=ot;if(t>=sure(k)){if(k==n-1){bitti=true;oto=false;scrollTo({top:yer(k,1),behavior:'instant'});simge();return}t=0;cal=-1;ot=k+1;scrollTo({top:yer(k+1),behavior:'instant'});adim(k+1);oku(k+1)}else scrollTo({top:yer(k,t/sure(k)),behavior:'instant'});
  kare=requestAnimationFrame(don)}
 function kay(y,is){const a=scrollY,t0=performance.now(),no=++kay.no;if(az.matches||Math.abs(y-a)<4){scrollTo({top:y,behavior:'instant'});return is?.()}const f=s=>{if(no!=kay.no)return;const k=Math.min(1,Math.max(0,(s-t0)/700)),e=k<.5?2*k*k:1-2*(1-k)**2;scrollTo({top:a+(y-a)*e,behavior:'instant'});k<1?requestAnimationFrame(f):is?.()};requestAnimationFrame(f)}kay.no=0;
 function oynat(k,bas=0){bitti=false;ilk=false;oto=false;cancelAnimationFrame(kare);sus();oto=true;ot=k;simge();const no=kay.no+1;oku(k,bas);kay(yer(k,bas/sure(k)),()=>{if(!oto||no>kay.no)return;t=bas;adim(k);son=performance.now();kare=requestAnimationFrame(don)})}
 /* otomatik ilerleme durur; susma=false ise cümle yarım kalmaz */
 function dur(s=true){kay.no++;if(!oto&&!s)return;oto=false;cancelAnimationFrame(kare);if(s)sus();simge()}
 const nerede=()=>{const x=Math.max(0,Math.min(n-.001,(scrollY-ust())/boy()*n)),k=x|0;return sahnede()?[k,(x-k)*sure(k)]:[0,0]};
 bO.onclick=()=>{if(oto)return dur();ilk=false;if(bitti)return oynat(0);oynat(...nerede())};
 bS.onclick=()=>{ilk=false;if(sesli){sesli=davet=false;sus();simge();return}sesAc();const[k,b]=nerede();if(oto)oku(ot,t);else{oku(k,b)}};
 Z.forEach((z,k)=>z.onclick=()=>{ilk=false;if(oto)oynat(k);else{kay(yer(k,.02));if(sesli)oku(k)}});
 let D=null;if(o.davet){D=document.createElement('button');D.type='button';D.className='an-b';D.innerHTML=sv('oynat')+'<span></span>';document.querySelector(o.davet).prepend(D);D.onclick=()=>{if(oto)return dur();sesAc();oynat(0)}}
 /* el değince kendi ilerlemesi durur, kaydırma ziyaretçiye geçer */
 const benim=e=>e.target instanceof Element&&(e.target.closest('.an-c,.an-b'));
 for(const y of['wheel','touchmove'])addEventListener(y,e=>{birak();ilk=false;if(oto&&e.isTrusted)dur(false)},{passive:true});
 addEventListener('keydown',e=>{if(/^(Arrow|Page|Home|End|Space|Escape|Tab)/.test(e.code)&&!benim(e)){birak();ilk=false;if(oto)dur(false)}});
 addEventListener('mousedown',e=>{if(e.clientX>document.documentElement.clientWidth&&oto)dur(false)});
 document.addEventListener('click',e=>{if(!e.isTrusted||benim(e))return;birak();const ic=e.target instanceof Element&&e.target.closest('button,a,input,label,select,textarea,summary,canvas:not([data-bos]),dialog');
  if(ic){if(oto)dur(!!e.target.closest('[data-v]'))}else if(oto&&davet&&!sesli){sesAc();oku(ot,t)}},true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(oto)dur();else sus()}});
 document.addEventListener('play',e=>{if(e.target.tagName=='VIDEO')dur()},true);
 addEventListener('scroll',kaydi,{passive:true});addEventListener('resize',kaydi);
 /* hiç dokunulmazsa kendi başlar, oturumda bir kez */
 let saat=0;const ANAHTAR='anlatim-'+location.pathname,birak=()=>{clearTimeout(saat);saat=0};let gor=false;try{gor=!!sessionStorage.getItem(ANAHTAR)}catch{}
 const onyukle=()=>A.forEach((_,k)=>setTimeout(()=>yukle(k).catch(()=>{}),k*250));
 if(document.readyState=='complete')setTimeout(onyukle,1500);else addEventListener('load',()=>setTimeout(onyukle,1500));
 if(!gor&&!az.matches&&!location.hash&&o.bekle!==0)saat=setTimeout(()=>{if(scrollY>20||document.hidden||document.querySelector('dialog[open]'))return;try{sessionStorage.setItem(ANAHTAR,1)}catch{}
  /* önce sesle dener */
  yukle(0).then(u=>{if(scrollY>20)return;ses.src=u;return ses.play().then(()=>{ses.pause();sesli=true})}).catch(x=>{if(x?.name=='NotAllowedError')davet=true}).then(()=>{if(scrollY<=20&&!oto)oynat(0)})},o.bekle??6000);
 simge();kaydi();
 return {oynat,dur,git:k=>kay(yer(k,.02)),get durum(){return{oto,sesli,davet,adim:i,cal,t,bitti,calan:!ses.paused}}}}
window.Anlatim={kur};
})();
