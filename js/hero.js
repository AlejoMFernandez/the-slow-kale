/* hero: Eat well. Move. Repeat. + intro del caracol */
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,R=document.documentElement;R.classList.add('js');
let hb=0,tb;const lema=$$('.lema button'),tiras=$$('.tira');
function ver(n){hb=n;lema.forEach((b,i)=>b.classList.toggle('on',i===n));tiras.forEach((t,i)=>t.classList.toggle('on',i===n))}
function rueda(){clearInterval(tb);if(!quieto)tb=setInterval(()=>{if(!document.hidden&&scrollY<innerHeight)ver((hb+1)%3)},3400)}
lema.forEach((b,i)=>{b.onclick=()=>{ver(i);rueda()};b.onpointerenter=e=>{if(e.pointerType==='mouse'){ver(i);clearInterval(tb)}};b.onpointerleave=rueda});
tiras.forEach((b,i)=>b.onpointerenter=e=>{if(e.pointerType==='mouse'){ver(i);rueda()}});ver(0);
// lo que no es la primera foto baja después: la primera pantalla aparece antes
function resto(){$$('.tira img[data-srcset]').forEach(i=>i.srcset=i.dataset.srcset);$$('.tira i').forEach(i=>i.style.backgroundImage=`url(${i.dataset.bg})`);$$('use[data-href]').forEach(u=>u.setAttribute('href',u.dataset.href));import('./app.js?v=1')}
const img=$('.tira img'),lista=img.decode?img.decode().catch(()=>{}):Promise.resolve();Promise.race([lista,new Promise(r=>setTimeout(r,2500))]).then(resto);
if(quieto){R.classList.add('listo');return}
if(location.hash&&location.hash!=='#arriba'){R.classList.remove('con-intro');R.classList.add('listo');rueda();return}
Promise.all([new Promise(r=>setTimeout(r,950)),Promise.race([Promise.all([document.fonts.ready,lista]),new Promise(r=>setTimeout(r,1300))])]).then(()=>{
  const i=$('#intro');i.animate([{clipPath:'inset(0)'},{clipPath:'inset(0 0 100% 0)'}],{duration:560,easing:'cubic-bezier(.6,0,.2,1)',fill:'forwards'}).finished.then(()=>{R.classList.remove('con-intro');R.classList.add('listo');rueda()})});
})();
