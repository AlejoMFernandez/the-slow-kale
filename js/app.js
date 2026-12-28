import { initKit } from '../kit/kit.js?v=1';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const plata=n=>'$ '+Number(n).toLocaleString('es-AR');
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,R=document.documentElement;
let kit=null,prods=[],cats=[];

/* ---------- la carta manda: ingredientes y precios salen del panel ---------- */
const C={base:[],proteina:[],toppings:[],aderezo:[]},I={},COL={clasica:'#D9BE3C',nuez:'#B98148',asiatica:'#7A3A1E',yogurt:'#FFF9EC'};
function leerIngredientes(){for(const k in I)delete I[k];for(const p in C){C[p]=prods.filter(x=>x.categoria===p&&x.disponible!==false&&x.precio!=null).map(x=>{const id=x.id.replace(/^ing-/,'');return [id,x.nombre,x.precio,p==='aderezo'?(COL[id]||'#D9BE3C'):undefined]});
  for(const [id,n,pr,c] of C[p])I[id]={id,n,pr,c,p}}}
async function sincronizarPlato(){const pl=prods.find(p=>p.id==='plato');if(!pl)return;
  const ad=Object.values(C).flat().map(([id,n,pr,c])=>({id:'ing-'+id,nombre:c?'Vinagreta '+n.toLowerCase():n,precio:pr}));
  const f=a=>(a||[]).map(x=>x.id+x.nombre+x.precio).join();if(f(ad)!==f(pl.adicionales)){await kit.store.saveProducto({...pl,adicionales:ad});return true}}

function porcion(id,i,s,cont,anim){const m=new Image();m.className='porcion p'+(s===4?90:60)+(anim?' entra':'');m.alt='';m.draggable=false;m.width=s===4?900:640;m.height=660;
  m.style.setProperty('--g',(360/s*(i+.5))+'deg');m.src=`img/ing/${id}-${s===4?90:60}.webp`;cont.append(m);
  if(anim){const ya=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>m.classList.remove('entra')));m.decode?m.decode().then(ya,ya):ya()}return m}

/* WOW */
const sec=$('#plato'),caja=$('#porciones'),zonas=$('.zonas'),salsa=$('.salsa'),globo=$('#globo');
const MUESTRA=['quinoa','lomo','palta','halloumi','cherry','pickles'];
let S=6,slots=Array(6).fill(null),els=Array(6).fill(null),ade=null,paso='base',demo=true,sel=-1,auto;
const n=()=>slots.filter(Boolean).length;
function arco(i,s,r=94){const a=2*Math.PI*i/s-Math.PI/2,b=2*Math.PI*(i+1)/s-Math.PI/2,p=t=>`${100+r*Math.cos(t)} ${100+r*Math.sin(t)}`;return `M100 100L${p(a)}A${r} ${r} 0 0 1 ${p(b)}Z`}
function trazar(){ // la onda de su carta, servida como aderezo
  const N=11,J=[.8,1,.74,.96,.88,1,.7,.98,.84,1,.78,.9],X=[0,2,-3,1,3,-2,2,-1,3,-2,1,0];let d='';for(let k=0;k<=N;k++){const t=-64+128*k/N+X[k],h=Math.sqrt(76*76-t*t)*J[k],a=k%2?1:-1,c=Math.cos(-.7),z=Math.sin(-.7),q=(x,y)=>`${(100+x*c-y*z).toFixed(1)} ${(100+x*z+y*c).toFixed(1)}`,u=128/N*.5;
    d+=k?`C${q(t-2*u+u*2.6,-a*h*.3)} ${q(t-u*2.3,a*h*1.04)} ${q(t,a*h)}`:'M'+q(t,a*h)}
  $('path',salsa).setAttribute('d',d)}
trazar();
function tablero(){$('.lineas').innerHTML=Array.from({length:S},(_,i)=>{const a=2*Math.PI*i/S-Math.PI/2;return `<path d="M100 100L${100+88*Math.cos(a)} ${100+88*Math.sin(a)}"/>`}).join('');
  zonas.innerHTML=Array.from({length:S},(_,i)=>`<path d="${arco(i,S)}" data-i="${i}" role="button" tabindex="-1"/>`).join('');
  $$('.size button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.s===S))}
function fichas(){const c=$('#fichas');c.innerHTML=C[paso].map(([id,nm,pr,col])=>`<button class="ficha" type="button" data-id="${id}" aria-pressed="false"><span class="f"${col?` style="background:${col}"`:''}>${col?'':`<img src="img/ing/${id}-c.webp" alt="" width="132" height="132" loading="lazy" decoding="async">`}</span>${nm}<em>${plata(pr)}</em></button>`).join('');c.scrollLeft=0;
  if(!quieto)$$('.ficha',c).forEach((f,i)=>i<16&&f.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:380,delay:i*22,easing:'cubic-bezier(.22,.8,.2,1)',fill:'backwards'}))}
function ir(p){if(p===paso&&$('#fichas').children.length)return pintar();paso=p;sec.dataset.paso=p;fichas();pintar()}
let aviso='';
function pintar(){const k=n(),l=slots.filter(Boolean),t=l.reduce((a,x)=>a+I[x].pr,0)+(ade?I[ade].pr:0);
  $$('.pasos button').forEach(b=>b.setAttribute('aria-selected',b.dataset.p===paso));
  $$('.ficha').forEach(f=>f.setAttribute('aria-pressed',slots.includes(f.dataset.id)||ade===f.dataset.id));
  $('.huella').style.strokeDashoffset=100-100*k/S;$('#vuelta').style.transform=`rotate(${360*k/S-(k===S?0:0)}deg)`;
  const it=[...l,ade].filter(Boolean).map(x=>I[x]);
  $('#lista').innerHTML=it.map(x=>`<li><span>${x.p==='aderezo'?'Vinagreta '+x.n.toLowerCase():x.n}</span><span>${plata(x.pr)}</span></li>`).join('');
  $('#resumen').textContent=it.map(x=>x.n).join(', ')||'Tocá un ingrediente o arrastralo al plato.';
  $('#estado').textContent=aviso||(k===0?'Tu plato está vacío':k<S?`${k} de ${S} ingredientes`:ade?'¡Plato listo!':'Completo, sumale un aderezo');
  $('#total').textContent=plata(t);$('#sumar').disabled=k<2;$('#sumar').textContent='Sumar al pedido';
  $$('path',zonas).forEach((z,i)=>{const x=slots[i];z.classList.toggle('ll',!!x);z.setAttribute('tabindex',x?0:-1);z.setAttribute('aria-label',x?I[x].n+', sacar':'')});
  salsa.classList.toggle('on',!!ade);if(ade)$('path',salsa).setAttribute('stroke',I[ade].c)}
function cerrar(){sel=-1;globo.classList.remove('on')}
function poner(id,i){slots[i]=id;els[i]?.remove();els[i]=porcion(id,i,S,caja,!quieto)}
function sacar(i){const e=els[i];slots[i]=els[i]=null;if(e){e.classList.add('entra');setTimeout(()=>e.remove(),400)}cerrar()}
function vaciar(){clearTimeout(auto);demo=false;for(let i=0;i<S;i++)if(slots[i])sacar(i);ade=null;aviso='';ir('base')}
function elegir(id,donde){clearTimeout(auto);cerrar();aviso='';const x=I[id];if(demo&&x.p!=='aderezo')vaciar();
  if(x.p==='aderezo'){ade=ade===id?null:id;if(ade){salsa.classList.remove('on');salsa.getBoundingClientRect()}return pintar()}
  const ya=slots.indexOf(id);if(ya>=0){sacar(ya);return pintar()}
  let i=donde>=0?donde:slots.indexOf(null);
  if(i<0){aviso=S===4?'Lleno. Pasá a 6 o sacá uno':'Lleno. Tocá uno para sacarlo';$('#bowl').animate([{transform:'none'},{transform:'rotate(-3deg)'},{transform:'rotate(3deg)'},{transform:'none'}],{duration:320});return pintar()}
  poner(id,i);pintar();
  if(n()===S){$('#bowl').classList.remove('gol');void $('#bowl').offsetWidth;$('#bowl').classList.add('gol');if(!ade)auto=setTimeout(()=>ir('aderezo'),1100)}
  else if(paso==='base')auto=setTimeout(()=>ir('proteina'),750);else if(paso==='proteina')auto=setTimeout(()=>ir('toppings'),750)}
function talle(s){if(s===S)return;clearTimeout(auto);cerrar();const l=slots.filter(Boolean).slice(0,s);S=s;caja.textContent='';slots=Array(s).fill(null);els=Array(s).fill(null);tablero();l.forEach((x,i)=>poner(x,i));aviso='';pintar()}
$$('.size button').forEach(b=>b.onclick=()=>talle(+b.dataset.s));
$$('.pasos button').forEach(b=>b.onclick=()=>{clearTimeout(auto);cerrar();ir(b.dataset.p)});
$('#vaciar').onclick=vaciar;
function abrir(i){if(!slots[i])return;sel=i;$('span',globo).textContent=I[slots[i]].n;globo.classList.add('on')}
zonas.addEventListener('click',e=>{const z=e.target.closest('path');if(z){+z.dataset.i===sel?cerrar():abrir(+z.dataset.i)}});
zonas.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();abrir(+e.target.dataset.i);$('button',globo).focus()}});
$('button',globo).onclick=()=>{demo=false;sacar(sel);aviso='';pintar()};
addEventListener('keydown',e=>e.key==='Escape'&&cerrar());
let tSum;$('#sumar').onclick=e=>{const l=slots.filter(Boolean);if(l.length<2)return;demo=false;clearTimeout(auto);
  kit?.carrito.agregar('plato',1,{variante:String(S),extras:[...l,ade].filter(Boolean).map(x=>'ing-'+x),origen:e.currentTarget});
  $('#sumar').textContent='Sumado. ¿Repeat?';aviso='';$('#bowl').classList.remove('gol');void $('#bowl').offsetWidth;$('#bowl').classList.add('gol');clearTimeout(tSum);tSum=setTimeout(()=>$('#sumar').textContent='Sumar al pedido',2600)};
const pag=$('#pag');function pagina(n){sec.dataset.pag=n;pag.textContent=n==='0'?'Más toppings →':'← Volver a los primeros'}pagina('0');
pag.onclick=()=>{pagina(sec.dataset.pag==='0'?'1':'0');if(!quieto)$$('.ficha').filter(f=>f.offsetWidth).forEach((f,i)=>f.animate([{opacity:0,transform:'translateX(18px)'},{opacity:1,transform:'none'}],{duration:340,delay:i*20,easing:'cubic-bezier(.22,.8,.2,1)',fill:'backwards'}))};

/* arrastrar una ficha al plato (dedo o mouse) */
let g=null,salto=false;const F=$('#fichas'),mesa=$('#mesa');
F.addEventListener('pointerdown',e=>{const f=e.target.closest('.ficha');if(f&&e.button===0)g={id:f.dataset.id,x:e.clientX,y:e.clientY,p:e.pointerId,f}});
addEventListener('pointermove',e=>{if(!g||e.pointerId!==g.p)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;
  if(!g.el){if(Math.hypot(dx,dy)<9||(e.pointerType==='touch'&&Math.abs(dx)>Math.abs(dy)))return;g.el=document.createElement('div');g.el.className='fantasma';const m=$('img',g.f);if(m){const c=new Image();c.src=m.src;c.alt='';g.el.append(c)}else g.el.style.background=I[g.id].c;document.body.append(g.el)}
  g.el.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;mesa.classList.toggle('apunta',!!dentro(e))});
function dentro(e){const r=$('#bowl').getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;return Math.hypot(x,y)<r.width/2+20?{a:(Math.atan2(x,-y)+2*Math.PI)%(2*Math.PI)}:null}
addEventListener('pointerup',e=>{if(!g)return;if(g.el){salto=true;setTimeout(()=>salto=false,60);const d=dentro(e);if(d){if(demo&&I[g.id].p!=='aderezo')vaciar();const i=Math.floor(d.a/(2*Math.PI)*S);if(slots.indexOf(g.id)<0)elegir(g.id,slots[i]?-1:i)}g.el.remove();mesa.classList.remove('apunta')}g=null});
addEventListener('pointercancel',()=>{if(g){g.el?.remove();mesa.classList.remove('apunta');g=null}});
F.addEventListener('dragstart',e=>e.preventDefault());
F.addEventListener('click',e=>{const f=e.target.closest('.ficha');if(f&&!salto)elegir(f.dataset.id)});

tablero();

/* ---------- capas: menú, sección de la carta, visor ---------- */
const capas=[];let yScroll=0;
function trabar(on){if(on){yScroll=scrollY;document.body.style.cssText=`position:fixed;left:0;right:0;top:${-yScroll}px`}else{document.body.style.cssText='';R.style.scrollBehavior='auto';scrollTo(0,yScroll);R.style.scrollBehavior=''}}
function abrirCapa(el,{traba=true,cerrar}={}){const foco=document.activeElement;el.hidden=false;if(traba)trabar(true);capas.push({el,traba,cerrar,foco});pill()}
function cerrarCapa(c=capas.at(-1)){if(!c)return;capas.splice(capas.indexOf(c),1);const fin=()=>{c.el.hidden=true;c.cerrar?.();pill()};if(c.traba)trabar(false);c.foco?.focus?.({preventScroll:true});
  if(quieto)return fin();c.el.animate([{clipPath:'inset(0)'},{clipPath:c.hasta||'inset(0 0 100% 0)'}],{duration:320,easing:'cubic-bezier(.5,0,.2,1)'}).finished.then(fin,fin)}
addEventListener('keydown',e=>{if(e.key==='Escape'&&capas.length&&!$('.kit-pop,.kit-drawer,.kit-overlay'))cerrarCapa()});
document.addEventListener('click',e=>{if(e.target.closest('[data-cierra]'))cerrarCapa()});
const menu=$('#menu');
$('#abre').onclick=()=>{abrirCapa(menu,{cerrar:()=>$('#abre').setAttribute('aria-expanded','false')});$('#abre').setAttribute('aria-expanded','true');$('.cierra',menu).focus();
  if(!quieto){menu.animate([{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0)'}],{duration:460,easing:'cubic-bezier(.22,.8,.2,1)'});$$('.ml a').forEach((a,i)=>a.animate([{opacity:0,transform:'translateX(-40px)'},{opacity:1,transform:'none'}],{duration:520,delay:90+i*55,easing:'cubic-bezier(.22,.8,.2,1)',fill:'backwards'}))}};
$$('.ml a').forEach(a=>a.onclick=e=>{e.preventDefault();cerrarCapa();$(a.getAttribute('href')).scrollIntoView({behavior:'auto'})});

/* ---------- el camino ---------- */
const nav=$('#camino'),ruta=$('#ruta'),PAR=$$('a',ruta).map(a=>({a,s:$(a.getAttribute('href'))}));
let tops=[],pend=false;
function medir(){if(document.body.style.position==='fixed')return;tops=PAR.map(p=>p.s.getBoundingClientRect().top+scrollY-innerHeight*.3)}
function andar(){pend=false;if(document.body.style.position==='fixed')return;const y=scrollY;nav.classList.toggle('on',y>innerHeight*.72);
  const m=document.documentElement.scrollHeight-innerHeight,n=tops.length-1;let p=0;for(let i=0;i<=n;i++)if(y>=tops[i]){const s=i<n?tops[i+1]:Math.max(m,tops[i]+1);p=i<n?(i+Math.min(1,(y-tops[i])/(s-tops[i])))/n:1}
  ruta.style.setProperty('--p',p.toFixed(4));PAR.forEach((x,i)=>x.a.classList.toggle('ya',p>=i/n-.001));pill()}
addEventListener('scroll',()=>{if(!pend){pend=true;requestAnimationFrame(andar)}},{passive:true});
new ResizeObserver(()=>{medir();andar()}).observe($('main'));
function pill(){const y=scrollY,p=$('#plato');document.body.classList.toggle('sin-pill',capas.length>0||y<innerHeight*.72||y<p.offsetTop+p.offsetHeight-innerHeight*.45||(innerWidth<1000&&!fuera(  $('#juice'))))}
function fuera(e){const r=e.getBoundingClientRect();return r.bottom<innerHeight*.5||r.top>innerHeight*.75}

/* ---------- carta en bloques ---------- */
const ORDEN=$$('.bl').map(b=>b.dataset.cat),UNI={allday:'platos',bowls:'bowls',juice:'jugos',sandwiches:'sandwiches',wraps:'wraps',protein:'licuados',cafe:'opciones',pasteleria:'opciones',omelettes:''};
const FOTO={allday:1,bowls:1,juice:1,sandwiches:1,wraps:1,cafe:1,pasteleria:1,omelettes:1},ET={veggie:'Veggie',vegano:'Vegano',singluten:'Sin gluten',casa:'Elaboración propia'};
const extra=p=>/^Extra|^Vinagreta/.test(p.nombre);
const deCat=c=>prods.filter(p=>p.categoria===c&&p.disponible!==false);
function bloques(){$$('.bl').forEach(b=>{const l=deCat(b.dataset.cat).filter(p=>!extra(p)),pr=l.map(p=>p.precio).filter(x=>x!=null),n=b.dataset.cat==='juice'?l.filter(p=>!/, jarra$/.test(p.nombre)).length:l.length;
  $('[data-n]',b).textContent=b.dataset.cat==='omelettes'?'A tu gusto':`${n} ${UNI[b.dataset.cat]}`;const mi=Math.min(...pr);$('[data-d]',b).textContent=pr.length?(mi===Math.max(...pr)&&pr.length>1?plata(mi):'desde '+plata(mi)):'';b.hidden=!l.length})}
const hoja=$('#hoja');let cual=null,capaH=null;
function item(p){return `<li${p.foto?' class="cf"':''}>${p.foto?`<img src="${esc(p.foto)}" alt="" width="64" height="64" loading="lazy" decoding="async">`:''}<div><strong>${esc(p.nombre)}</strong>${p.descripcion?`<em>${esc(p.descripcion)}</em>`:''}<span class="pr">${p.precio!=null?plata(p.precio):'Consultar'}${p.etiquetas?.length?`<i class="et">${p.etiquetas.map(e=>ET[e]||e).join(', ')}</i>`:''}</span></div><div data-kit-qty="${esc(p.id)}"></div></li>`}
function pintarHoja(c,anim){cual=c;const b=$('.b-'+c),i=ORDEN.indexOf(c),t=$('.t',b).cloneNode(true);t.removeAttribute('style');hoja.className='hoja h-'+c;
  hoja.innerHTML=`${$('#plato .ondas').outerHTML}<div class="hc"><span class="hs">${esc($('em',b).textContent)}</span>${FOTO[c]?`<img class="hf" src="img/p-${c}.webp" alt="" width="600" height="600">`:$('.ca').outerHTML.replace('class="ca"','class="hf"')}<button class="cierra" type="button" data-cierra>Toda la carta</button></div><ul class="items">${deCat(c).map(item).join('')}</ul><div class="hn"><button type="button" data-h="${ORDEN[(i+8)%9]}">← Anterior</button><button type="button" class="car" data-kit-open="carrito">Tu dosis (<span class="cu"></span>)</button><button type="button" data-h="${ORDEN[(i+1)%9]}">Siguiente →</button></div>`;
  $('.hc',hoja).prepend(t);kit?.carrito.sync(hoja);contar();
  if(anim&&!quieto)$$('.items li',hoja).forEach((l,k)=>k<16&&l.animate([{opacity:0,transform:'translateX(-22px)'},{opacity:1,transform:'none'}],{duration:420,delay:anim+k*22,easing:'cubic-bezier(.22,.8,.2,1)',fill:'backwards'}))}
function abrirHoja(c){const b=$('.b-'+c),cel=innerWidth<900,m=cel?{left:0,top:0,width:innerWidth,height:innerHeight}:$('#tablero').getBoundingClientRect(),r=b.getBoundingClientRect();
  const desde=`inset(${Math.max(0,r.top-m.top)}px ${Math.max(0,m.left+m.width-r.right)}px ${Math.max(0,m.top+m.height-r.bottom)}px ${Math.max(0,r.left-m.left)}px round 20px)`;
  pintarHoja(c,160);if(cel)document.body.append(hoja);else $('#tablero').append(hoja);
  abrirCapa(hoja,{traba:cel,cerrar:()=>{cual=null;$('#bls').inert=false}});capas.at(-1).hasta=desde;if(!cel)$('#bls').inert=true;
  if(!quieto)hoja.animate([{clipPath:desde},{clipPath:'inset(0 round 0px)'}],{duration:520,easing:'cubic-bezier(.22,.8,.2,1)'});$('.cierra',hoja).focus({preventScroll:true})}
$('#bls').onclick=e=>{const b=e.target.closest('.bl');if(b)abrirHoja(b.dataset.cat)};
hoja.addEventListener('click',e=>{const b=e.target.closest('[data-h]');if(b){pintarHoja(b.dataset.h,20);$('.items',hoja).scrollTop=0;if(!quieto)hoja.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],{duration:420,easing:'cubic-bezier(.22,.8,.2,1)'})}});
document.addEventListener('click',e=>{const v=e.target.closest('[data-ver]');if(v){$('#carta').scrollIntoView({behavior:'auto'});requestAnimationFrame(()=>abrirHoja(v.dataset.ver))}});
let anchoAntes=innerWidth<900;addEventListener('resize',()=>{const a=innerWidth<900;if(a!==anchoAntes&&cual)cerrarCapa(capas.find(c=>c.el===hoja));anchoAntes=a});

/* ---------- juice club ---------- */
const escena=$('#escena'),J=$$('.jugo');let ji=0;
function jugar(d=0){J.forEach((j,i)=>{let k=i-ji;if(k>2)k-=5;if(k<-2)k+=5;let x=k+d,a=Math.abs(x);j.style.setProperty('--d',x.toFixed(3));j.style.setProperty('--e',(1-Math.min(1,a)*.24).toFixed(3));j.style.opacity=a>2.4?0:1;j.style.zIndex=k===0?2:1;j.tabIndex=k===0?-1:0})}
function ponerJugo(n){ji=(n+5)%5;jugar();const j=J[ji],p=prods.find(x=>x.id===j.dataset.id),s=$('#juice');s.style.setProperty('--jb',j.dataset.bg);s.style.setProperty('--jf',j.dataset.fg);if(!p)return;
  J.forEach(b=>{const q=prods.find(x=>x.id===b.dataset.id);b.setAttribute('aria-label',q?q.nombre.replace(', vaso',''):'Jugo');$('img',b).alt=q?q.nombre.replace(', vaso',''):''});
  $('#jnom').textContent=p.nombre.replace(', vaso','');$('#jing').textContent=p.descripcion||j.dataset.x;$('#jpre').textContent=p.precio!=null?plata(p.precio):'Consultar';const q=$('#jqty');q.innerHTML=`<div data-kit-qty="${p.id}"></div>`;kit?.carrito.sync(q);
  if(!quieto)$('.jd').animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.22,.8,.2,1)'})}
$$('[data-j]').forEach(b=>b.onclick=()=>ponerJugo(ji+ +b.dataset.j));
let ar=null,movio=false;escena.addEventListener('pointerdown',e=>{if(e.button)return;ar={x:e.clientX,id:e.pointerId,w:J[0].offsetWidth};movio=false});
addEventListener('pointermove',e=>{if(!ar||e.pointerId!==ar.id)return;const d=(e.clientX-ar.x)/ar.w;if(!movio&&Math.abs(e.clientX-ar.x)<7)return;movio=true;escena.classList.add('ag');ar.d=d;jugar(Math.max(-1,Math.min(1,d)))});
const soltar=()=>{if(!ar)return;const d=ar.d||0;ar=null;escena.classList.remove('ag');if(movio)Math.abs(d)>.16?ponerJugo(ji-Math.sign(d)):jugar();setTimeout(()=>movio=false,40)};
addEventListener('pointerup',soltar);addEventListener('pointercancel',soltar);
escena.addEventListener('click',e=>{const j=e.target.closest('.jugo');if(j&&!movio&&J.indexOf(j)!==ji)ponerJugo(J.indexOf(j))});escena.addEventListener('dragstart',e=>e.preventDefault());

/* ---------- galería y visor ---------- */
const visor=$('#visor'),vi=$('img',visor),G=$$('.gal button');let vk=0;
function foto(n,d=0){vk=(n+G.length)%G.length;vi.src=G[vk].dataset.f;vi.alt=$('img',G[vk]).alt;if(!quieto&&d)vi.animate([{opacity:0,transform:`translateX(${d*60}px)`},{opacity:1,transform:'none'}],{duration:340,easing:'cubic-bezier(.22,.8,.2,1)'})}
G.forEach((b,i)=>b.onclick=()=>{if(gm)return;foto(i);abrirCapa(visor);$('.cierra',visor).focus();if(!quieto)visor.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],{duration:420,easing:'cubic-bezier(.22,.8,.2,1)'})});
$$('[data-v]').forEach(b=>b.onclick=()=>foto(vk+ +b.dataset.v,+b.dataset.v));
addEventListener('keydown',e=>{if(!visor.hidden&&/Arrow(Left|Right)/.test(e.key)){const d=e.key==='ArrowRight'?1:-1;foto(vk+d,d)}});
let vx=null;vi.addEventListener('pointerdown',e=>vx=e.clientX);vi.addEventListener('pointerup',e=>{if(vx==null)return;const d=e.clientX-vx;vx=null;if(Math.abs(d)>40)foto(vk-Math.sign(d),-Math.sign(d))});vi.draggable=false;
visor.addEventListener('click',e=>{if(e.target===visor)cerrarCapa()});
const gal=$('.gal');let gx=null,gm=false;gal.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&gal.scrollWidth>gal.clientWidth+4)gx={x:e.clientX,s:gal.scrollLeft}});
addEventListener('pointermove',e=>{if(gx&&Math.abs(e.clientX-gx.x)>5){gm=true;gal.style.scrollSnapType='none';gal.scrollLeft=gx.s-(e.clientX-gx.x)}});addEventListener('pointerup',()=>{if(gx){gx=null;gal.style.scrollSnapType='';setTimeout(()=>gm=false,30)}});gal.addEventListener('dragstart',e=>e.preventDefault());

/* ---------- locales ---------- */
const S2={colegiales:{lat:-34.5788171,lng:-58.4423222,nombre:'TSK Colegiales',direccion:'Concepción Arenal 2965'},barrancas:{lat:-34.5582228,lng:-58.4474603,nombre:'TSK Barrancas',direccion:'Echeverría 1550'}};
function local(id,mover){const s=S2[id],c=kit?.config.sucursales.find(x=>x.id===id);$$('.sedes button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===id));$('#dir').textContent=s.direccion;$('#llegar').href=`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('The Slow Kale '+s.direccion+' Buenos Aires')}`;
  if(c){const h=c.horarios,f=d=>h[d]?.[0]?.join(' a ')+' hs';$('#hor').innerHTML=`<dt>Lunes a viernes</dt><dd>${f('lun')}</dd><dt>Sábados, domingos y feriados</dt><dd>${f('sab')}</dd>`;const e=kit.abierto?.(h);$('#est').textContent=e?(e.abierto?`Abierto ahora, hasta las ${e.cierra} hs`:e.abre?`Ahora cerrado, abre a las ${e.abre} hs`:'Ahora cerrado, abre mañana'):''}
  $('#pya').style.visibility=id==='barrancas'?'':'hidden';if(mover)$('.mapa').__kitMapa?.irA(s)}
$$('.sedes button').forEach(b=>b.onclick=()=>local(b.dataset.s,true));

/* ---------- entradas ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visto');io.unobserve(e.target)}}),{threshold:.16});$$('.rv').forEach(e=>io.observe(e));

/* ---------- kit ---------- */
function contar(){const n=(kit?.carrito.lineas||[]).reduce((a,l)=>a+l.cant,0);$('#cuantos').textContent=n;$$('.cu').forEach(x=>x.textContent=n)}
document.addEventListener('kit:carrito',contar);
async function refrescar(primera){[prods,cats]=await Promise.all([kit.store.getProductos(),kit.store.getCategorias()]);leerIngredientes();if(await sincronizarPlato())prods=await kit.store.getProductos();
  if(primera)ir('base');else{slots.forEach((x,i)=>{if(x&&!I[x])sacar(i)});if(ade&&!I[ade])ade=null;fichas();pintar()}bloques();ponerJugo(ji);contar();if(cual)pintarHoja(cual)}
kit=await initKit({config:'cliente.json',carrito:{fab:false},imagenes:{lqip:'img/lqip.json'},badgeTexto:'Probá el panel del dueño'});
await kit.carrito.listo;await refrescar(true);local(kit.carrito.sucursal?.id||'colegiales');medir();andar();
kit.store.onChange(()=>refrescar(false));window.kit=kit;
new IntersectionObserver((es,o)=>{if(!es[0].isIntersecting)return;o.disconnect();let i=0;(function uno(){if(!demo||i>=6||S!==6)return;if(I[MUESTRA[i]])poner(MUESTRA[i],i);i++;pintar();auto=setTimeout(i<6?uno:()=>{if(demo&&I.yogurt){ade='yogurt';pintar()}},quieto?0:300)})()},{threshold:.35}).observe(mesa);

