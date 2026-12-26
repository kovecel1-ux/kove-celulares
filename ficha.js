/* Página de cada equipo: fotos, memoria, color, precio, envío y características. Dirección: #equipo-<id> */
window.Ficha=(()=>{
const $=i=>document.getElementById(i),{h,pesos}=Tienda,titulo=document.title;
let act=null,vuelta=null,propia=false,cp=Tienda.cp();
const id=()=>(location.hash.match(/^#equipo-([\w-]{1,40})$/)||[])[1]||'';
const equipo=()=>Tienda.visibles().find(p=>p.id===act);
// Lo que se ofrece: opciones con precio o, si todavía no hay ninguna, las cargadas sin precio
const opciones=p=>{const c=Tienda.conPrecio(p);return c.length?c:p.opciones||[]};
const mem=o=>o.gb?(o.ram?`${o.ram} GB RAM + ${o.gb} GB`:`${o.gb} GB`):'';
const actual=p=>Tienda.elegida(p)||opciones(p)[0]||{};
const unicos=l=>[...new Set(l.filter(Boolean))];
function grupo(p,t,k,vals,e){
 if(!vals.length)return'';
 return`<fieldset class="elige"><legend>${t}</legend><div>${vals.map(v=>{const l=opciones(p).filter(o=>k(o)===v),hay=l.some(o=>Tienda.cupo(o)>0);return`<button type="button" data-k="${t}" data-v="${h(v)}" aria-pressed="${k(e)===v}"${hay?'':' disabled'}>${h(v)}${hay?'':'<small>Sin stock</small>'}</button>`}).join('')}</div></fieldset>`;
}
function lado(){
 const p=equipo(),c=$('fi-lado');if(!p||!c)return;
 const O=opciones(p),e=actual(p),d=Tienda.desc(),hay=+e.precio>0&&Tienda.cupo(e)>0,col=(p.ficha||[]).find(x=>x.n==='Color')?.v,cols=unicos(O.map(o=>o.color));
 c.innerHTML=`<p class="marca">${h(p.marca)}</p><h1 tabindex="-1">${h(p.nombre)}</h1>`
 +(+e.precio>0?`<div class="precio"><b>${pesos(e.precio)}</b>${d?`<span>${d}% Off Transferencia</span><strong>${pesos(Tienda.transf(+e.precio))}</strong>`:''}${p.ejemplo?'<em>Precio y opciones de ejemplo</em>':''}</div>`:'<div class="precio"><span>Todavía no tiene precio publicado.</span></div>')
 +grupo(p,'Memoria',mem,unicos(O.map(mem)),e)+(cols.length?grupo(p,'Color',o=>o.color,cols,e):col?`<p style="margin-bottom:18px"><b>Color:</b> ${h(col)}</p>`:'')
 +`<button class="btn" id="fi-add" type="button" ${hay?`data-add="${h(p.id+'|'+Tienda.nom(e))}"`:'disabled'}>${hay?'Agregar al carrito':+e.precio>0?'Sin stock':'Próximamente'}</button><a class="btn o preg" target="_blank" rel="noopener" href="${h(Tienda.wa(`Hola Kove, quiero consultar por el ${p.nombre}${Tienda.nom(e)?` (${Tienda.nom(e)})`:''}.`))}">Consultar por WhatsApp</a>`;
}
function envio(){
 const c=$('fi-met');if(!c)return;const l=Tienda.envios(cp);
 c.innerHTML=l.length?l.map(m=>`<p><span>${h(m.empresa)}<small>${h([m.modo,m.dias].filter(Boolean).join(' · '))}</small></span><b>${Tienda.costo(m.precio)}</b></p>`).join('')+(Tienda.ejemploEnvio()?'<em>Costos de envío de ejemplo</em>':''):cp?'<p>Coordinamos el envío por WhatsApp.</p>':'';
}
// Muestra las fotos del color elegido
let vistas='';
function fotosDe(){
 const p=equipo(),c=$('fi-fot');if(!p||!c)return;const col=actual(p).color,F=Tienda.fotos(p,col);if(c.innerHTML&&vistas===F.join())return;vistas=F.join();
 c.innerHTML=`<div class="pic f-${Tienda.fondo(p)}">${Tienda.galeria(p,false,col).replaceAll('data-src=','src=')}</div>${F.length>1?`<div class="mini">${F.map((f,i)=>`<button type="button" class="f-${Tienda.fondo(p)}${i?'':' on'}" data-mini="${i}" aria-label="Ver foto ${i+1}"><img src="${h(Tienda.fotoOk(f))}" alt=""></button>`).join('')}</div>`:''}`;
}
function marcar(){const g=$('fi').querySelector('.gal');if(!g)return;const i=Math.round(g.scrollLeft/(g.clientWidth||1));$('fi').querySelectorAll('.mini button').forEach((b,k)=>b.classList.toggle('on',k===i))}
function pintar(){
 const p=equipo();
 if(!p){$('fi').innerHTML='<button class="volver" type="button">Volver a los equipos</button><h1 style="margin-top:20px">Este equipo no está disponible</h1><p style="margin-top:12px">Puede que ya no lo tengamos. Mirá los otros equipos de la tienda.</p>';return}
 const O=opciones(p),cols=unicos(O.map(o=>o.color)),mems=unicos(O.map(mem));
 const filas=[mems.length&&{n:'Memoria',v:mems.join(' / ')},cols.length&&{n:cols.length>1?'Colores':'Color',v:cols.join(', ')},...(p.ficha||[]).filter(x=>!(cols.length&&/^color(es)?$/i.test(x.n)))].filter(Boolean);
 $('fi').innerHTML=`<button class="volver" type="button">Volver a los equipos</button><div class="dos"><div id="fi-fot"></div><div><div id="fi-lado"></div><div id="fi-env"><label>Calculá tu envío<input id="fi-cp" value="${h(cp)}" inputmode="numeric" autocomplete="postal-code" maxlength="8" placeholder="Código postal"></label><div id="fi-met" aria-live="polite"></div></div></div></div>${filas.length?`<div id="fi-car"><h2>Características</h2><dl>${filas.map(x=>`<div><dt>${h(x.n)}</dt><dd>${h(x.v)}</dd></div>`).join('')}</dl><p>Datos del fabricante. Pueden variar según la versión.</p></div>`:''}`;
 document.title=`${p.nombre} | Kove`;fotosDe();lado();envio();
}
$('fi').addEventListener('click',e=>{
 if(e.target.closest('.volver')){if(propia)history.back();else location.hash='equipos';return}
 const m=e.target.closest('[data-mini]');if(m){const g=$('fi').querySelector('.gal');g.scrollTo({left:+m.dataset.mini*g.clientWidth,behavior:'smooth'});return}
 const b=e.target.closest('[data-k]');if(!b)return;
 const p=equipo(),a=actual(p),{k,v}=b.dataset,esMem=k==='Memoria',L=opciones(p).filter(o=>(esMem?mem(o):o.color)===v),igual=o=>esMem?o.color===a.color:mem(o)===mem(a);
 // Mantiene lo otro que ya estaba elegido, si existe y hay stock
 const n=L.find(o=>igual(o)&&Tienda.cupo(o)>0)||L.find(o=>Tienda.cupo(o)>0);if(!n)return;
 Tienda.elegir(p.id,Tienda.nom(n));fotosDe();lado();[...$('fi').querySelectorAll('[data-k]')].find(x=>x.dataset.k===k&&x.dataset.v===v)?.focus();
});
document.addEventListener('scroll',e=>{if(e.target.closest?.('#ficha'))marcar()},{passive:true,capture:true});
$('fi').addEventListener('input',e=>{if(e.target.id!=='fi-cp')return;const c=Tienda.leerCp(e.target.value);if(c!==cp){cp=c;if(c)Tienda.ponerCp(c);envio()}});
$('fi').addEventListener('submit',e=>e.preventDefault());
Tienda.alCotizar(envio);
Tienda.alMostrar(()=>{if(act&&!$('ficha').hidden)pintar()});
// Se guarda el lugar de la lista para volver al mismo equipo
document.addEventListener('click',e=>{if(e.target.closest('#list a[href^="#equipo-"]'))vuelta=scrollY;else if(e.target.closest('header'))vuelta=null},true);
return{id,ver(i){
 if(i){if(act!==i||$('ficha').hidden){propia=vuelta!==null;act=i;cp=Tienda.cp();$('ficha').hidden=false;pintar();scrollTo({top:0,behavior:'instant'});$('fi').querySelector('h1')?.focus({preventScroll:true})}return true}
 if($('ficha').hidden)return false;
 $('ficha').hidden=true;act=null;document.title=titulo;
 if(['','#equipos','#inicio'].includes(location.hash)&&vuelta!==null){scrollTo({top:vuelta,behavior:'instant'});vuelta=null;return true}
 vuelta=null;if(!/^#(compra|mayorista)$/.test(location.hash))(location.hash==='#equipos'||location.hash==='#contacto')&&$(location.hash.slice(1)).scrollIntoView();return false}};
})();
