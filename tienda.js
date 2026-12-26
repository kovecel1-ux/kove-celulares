/* Tienda pública: muestra el catálogo y maneja el carrito */
window.Tienda=(()=>{
const $=i=>document.getElementById(i);
const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pesos=n=>'$\u00a0'+Math.round(n).toLocaleString('es-AR');
const nom=o=>[o.gb&&(o.ram?`${o.ram}/${o.gb} GB`:`${o.gb} GB`),o.color].filter(Boolean).join(', ');
const fondos=['blue','violet','navy','grad'];
const foto=f=>/^(img\/|fotos\/|\/_blob\/|blob:)[\w./:-]+$/.test(f||'')?f:'img/iso.png';
/* Marcas: primero estas, en este orden; las demás van después, por nombre */
const ORDEN=['xiaomi','samsung','motorola'],LOGOS=['xiaomi','samsung','motorola','apple','google','honor','huawei','lg','nokia','oneplus','oppo','sony','vivo'];
const lug=m=>{const i=ORDEN.indexOf(m.toLowerCase());return i<0?99:i};
const plano=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
/* Fotos por color: p.fcolor dice el color de cada foto. Si el nombre no es igual, busca uno parecido (Lila y Violeta). */
const FAM=[/negr|charcoal|carbon|black/,/azul|celeste|blue/,/verde|green|teal/,/violeta|lila|lavanda|purpura|morado/,/rosa|naranja/,/gris|plata|titan|grafito/,/dorado|beige|crema|bronce/,/rojo/,/blanco/,/amarillo/];
const fam=c=>FAM.findIndex(x=>x.test(plano(c)));
const fotos=(p,c)=>{const l=Array.isArray(p.fotos)?p.fotos:[],t=l.map((_,i)=>String(p.fcolor?.[i]||'')),K=[...new Set(t)];
 const k=(c&&(K.find(x=>x&&plano(x)===plano(c))??K.find(x=>x&&fam(x)>=0&&fam(x)===fam(c))))??t[0],r=l.filter((f,i)=>f&&t[i]===k);return r.length?r:[p.foto]};
let cat={tienda:{},productos:[]},marca='Todos',cart={},sel={},busca='',mem='',ord='rel',soloHay=false;const oyentes=[];
try{cart=JSON.parse(localStorage.getItem('kove-carrito')||'{}')||{}}catch(e){}

const t=()=>cat.tienda;
const wa=m=>`https://wa.me/${String(t().whatsapp||'').replace(/\D/g,'')}?text=${encodeURIComponent(m)}`;
const visibles=()=>cat.productos.filter(p=>p.visible!==false).sort((a,b)=>(a.orden||0)-(b.orden||0));
const cupo=o=>o.stock===''||o.stock==null?99:Math.max(0,Math.min(99,+o.stock||0));
const conPrecio=p=>(p.opciones||[]).filter(o=>+o.precio>0);
const ops=p=>conPrecio(p).filter(o=>cupo(o)>0);
const elegida=p=>ops(p).find(o=>nom(o)===sel[p.id]&&(!mem||o.gb===mem))||ops(p).find(o=>!mem||o.gb===mem)||ops(p)[0];
const desc=()=>Math.max(0,Math.min(90,+t().descuento||0));
const transf=n=>Math.floor((n*(100-desc())+50)/100);
const lineas=()=>Object.entries(cart).map(([k,q])=>{const[id,...r]=k.split('|'),n=r.join('|'),p=visibles().find(x=>x.id===id),o=p&&ops(p).find(x=>nom(x)===n);return o?{k,id,n,p,o,q:Math.max(1,Math.min(cupo(o),q|0)),precio:+o.precio}:null}).filter(Boolean);
const totales=()=>{const l=lineas();return{l,lista:l.reduce((a,x)=>a+x.precio*x.q,0),transf:l.reduce((a,x)=>a+transf(x.precio)*x.q,0),n:l.reduce((a,x)=>a+x.q,0)}};

/* Envíos: el costo sale de la zona del código postal */
const METODOS={ca_dom:['Correo Argentino','A domicilio'],ca_suc:['Correo Argentino','Retiro en sucursal'],an_dom:['Andreani','A domicilio'],an_suc:['Andreani','Retiro en sucursal']};
const leerCp=s=>(String(s??'').match(/\d{4}/)||[''])[0];
const enZona=(z,c)=>String(z.cp||'').split(',').some(r=>{const m=r.match(/(\d{4})(?:\s*-\s*(\d{4}))?/);return m&&+c>=+m[1]&&+c<=+(m[2]||m[1])});
/* Correo Argentino automático: el servidor le pregunta el precio y acá se guarda la respuesta */
const cotiz={},avisos=[];
const auto=()=>!!cat.envios?.correo&&!!window.Comprar?.cotizar;
function cotizacion(c){
 if(!auto()||c==='0000')return null;const n=Math.max(1,totales().n),k=c+'|'+n;
 if(!(k in cotiz)){cotiz[k]=undefined;Comprar.cotizar(c,n).then(r=>{cotiz[k]=r||{}},()=>{cotiz[k]={};setTimeout(()=>delete cotiz[k],60000)}).then(()=>{carrito(false);avisos.forEach(f=>f())})}
 return cotiz[k];
}
const envios=cp=>{const c=leerCp(cp);if(!c)return[];const E=cat.envios||{},z=(E.zonas||[]).find(z=>enZona(z,c));
 return Object.entries(METODOS).filter(([k])=>E.metodos?.[k]?.activo!==false).map(([k,[e,m]])=>{const p=z?.precios?.[k],q=k[0]==='c'?cotizacion(c):null,a=q?.[k];return{id:k,empresa:e,modo:m,dias:a?.dias||E.metodos?.[k]?.dias||'',precio:a?a.precio:q===undefined?undefined:p===''||p==null?null:Math.max(0,+p||0)}}).sort((a,b)=>(a.precio??1e12)-(b.precio??1e12))};
const costo=p=>p===undefined?'Calculando…':p===null?'A confirmar':p?pesos(p):'Gratis';
let cp='';try{cp=leerCp(localStorage.getItem('kove-cp'))}catch(e){}
const ponerCp=c=>{cp=leerCp(c);try{localStorage.setItem('kove-cp',cp)}catch(e){}};
function datos(){
 const x=t(),d=desc();
 $('envios').textContent=[d&&`${d}% off transferencia`,x.envios].filter(Boolean).join(' | ').toLocaleUpperCase('es-AR');
 $('arrep').href=wa('Hola Kove, quiero ejercer el derecho de arrepentimiento de mi compra. Número de pedido: ');
 $('gar').textContent=[' nuevos',x.garantia].filter(Boolean).join(', ');
 const c=(i,v,u)=>{$(i).hidden=!v;$(i).querySelector('b').textContent=v||'';$(i).href=u};
 const ig=String(x.instagram||'').replace(/[^\w.]/g,'');
 c('c-wa',x.telefono,wa('Hola Kove, tengo una consulta.'));c('c-ig',ig&&'@'+ig,'https://www.instagram.com/'+ig+'/');c('c-ma',x.mail,'mailto:'+encodeURIComponent(x.mail||'').replace('%40','@'));
 $('pie').textContent='Imágenes ilustrativas.';
 document.querySelectorAll('[data-wa]').forEach(a=>a.href=wa(a.dataset.wa));
}
function filtros(){
 const V=visibles(),m=[...new Set(V.map(p=>p.marca).filter(Boolean))].sort((a,b)=>lug(a)-lug(b)||a.localeCompare(b,'es'));if(marca!=='Todos'&&!m.includes(marca))marca='Todos';
 $('f').innerHTML=['Todos',...m].map((b,i)=>{const l=i?V.filter(p=>p.marca===b):V;return`<button type="button" data-b="${h(b)}" aria-pressed="${b===marca}"><span>${!i?'<img src="img/iso.png" alt="">':LOGOS.includes(b.toLowerCase())?`<img src="img/marcas/${b.toLowerCase()}.svg" alt="">`:`<b>${h(b[0].toUpperCase())}</b>`}</span>${h(b)}<small>${l.length}</small></button>`}).join('');
 $('mn').innerHTML=m.map(b=>`<button type="button" data-ir="${h(b)}">${h(b)}<small>${V.filter(p=>p.marca===b).length}</small></button>`).join('')+'<hr><a href="#mayorista">Mayorista</a>';
 const g=[...new Set(V.flatMap(p=>(p.opciones||[]).map(o=>o.gb)).filter(Boolean))].sort((a,b)=>a-b);if(!g.includes(mem))mem='';
 $('lmem').hidden=g.length<2;$('mem').innerHTML='<option value="">Memoria</option>'+g.map(x=>`<option value="${h(x)}"${x===mem?' selected':''}>${h(x)} GB</option>`).join('');
}
function elegidos(){
 const q=plano(busca).split(/\s+/).filter(Boolean),pr=p=>{const e=elegida(p)||conPrecio(p)[0];return e?+e.precio:null};
 const l=visibles().filter(p=>(marca==='Todos'||p.marca===marca)&&q.every(w=>plano(p.marca+' '+p.nombre).includes(w))&&(!mem||(p.opciones||[]).some(o=>o.gb===mem))&&(!soloHay||ops(p).some(o=>!mem||o.gb===mem)));
 const precio=s=>(a,b)=>{const x=pr(a),y=pr(b);return x===null||y===null?(x===null)-(y===null):s*(x-y)},nombre=s=>(a,b)=>s*a.nombre.localeCompare(b.nombre,'es',{numeric:true});
 const f={barato:precio(1),caro:precio(-1),az:nombre(1),za:nombre(-1),nuevo:(a,b)=>(b.alta||0)-(a.alta||0)}[ord];return f?l.sort(f):l;
}
// Las fotos extra se cargan recién cuando el equipo aparece en pantalla
const verFotos=new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting){verFotos.unobserve(e.target);e.target.querySelectorAll('[data-src]').forEach(i=>{i.src=i.dataset.src;i.removeAttribute('data-src')})}}),{threshold:.35});
const galeria=(p,lento,color)=>(F=>`<div class="gal${F.length>1?' v':''}">${F.map((x,i)=>`<span><img ${i?'data-':''}src="${h(foto(x))}" alt="${h(p.nombre)}${F.length>1?`, foto ${i+1} de ${F.length}`:''}" ${!i&&lento?'loading="lazy"':''}></span>`).join('')}</div>${F.length>1?`<div class="pts">${F.map((_,i)=>`<i${i?'':' class="on"'}></i>`).join('')}</div><button class="fle" type="button" data-g="-1" aria-label="Foto anterior de ${h(p.nombre)}"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button class="fle" type="button" data-g="1" aria-label="Foto siguiente de ${h(p.nombre)}"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>`:''}`)(fotos(p,color));
function lista(){
 const L=elegidos();$('nres').textContent=L.length===1?'1 equipo':`${L.length} equipos`;$('gar').hidden=L.length<2;$('lim').hidden=!(busca.trim()||mem||soloHay||marca!=='Todos');
 $('list').innerHTML=L.map((p,n)=>{
  const o=ops(p),e=elegida(p)||conPrecio(p)[0],d=desc();
  return `<article class="card"><div class="pic f-${fondos.includes(p.fondo)?p.fondo:'blue'}">${galeria(p,n>3,e?.color)}</div><h3><a href="#equipo-${h(p.id)}">${h(p.nombre)}</a></h3>`
  +(o.length>1?`<select id="op-${h(p.id)}" data-sel="${h(p.id)}" aria-label="Memoria y color de ${h(p.nombre)}">${o.map(x=>`<option${x===e?' selected':''} value="${h(nom(x))}">${h(nom(x))}</option>`).join('')}</select>`:e&&nom(e)?`<p class="una">${h(nom(e))}</p>`:'')
  +(e?`<div class="precio"><b>${pesos(e.precio)}</b>${d?`<span>${d}% Off Transferencia</span><strong>${pesos(transf(+e.precio))}</strong>`:''}${p.ejemplo?'<em>Precio de ejemplo</em>':''}</div>`:'')
  +`<div class="act">${o.length?`<button class="btn" type="button" data-add="${h(p.id+'|'+nom(e))}">Agregar al carrito</button>`:`<button class="btn" type="button" disabled>${e?'Sin stock':'Próximamente'}</button>`}</div></article>`}).join('')||(visibles().length?'<p style="grid-column:1/-1">No encontramos equipos con esos filtros.<br><button class="btn" type="button" data-limpiar style="margin-top:14px">Ver todos</button></p>':'<p>Pronto vas a ver los equipos acá.</p>');
 $('list').querySelectorAll('.gal.v').forEach(g=>verFotos.observe(g));
}
function carrito(avisar=true){
 const{l,lista,transf:tr,n}=totales();
 $('count').textContent=n;
 $('items').innerHTML=l.length?l.map(x=>`<div class="it"><img src="${h(foto(fotos(x.p,x.o.color)[0]))}" alt=""><b>${h(x.p.nombre)}<small>${h([x.n,pesos(x.precio)].filter(Boolean).join(' · '))}</small></b><div class="q"><button type="button" data-q="-1" data-i="${h(x.k)}" aria-label="Quitar un ${h(x.p.nombre)}">−</button><span>${x.q}</span><button type="button" data-q="1" data-i="${h(x.k)}" ${x.q>=cupo(x.o)?'disabled':''} aria-label="Sumar un ${h(x.p.nombre)}">+</button></div></div>`).join(''):'<p>Tu carrito está vacío.</p>';
 $('tot').innerHTML=l.length?`<div><span>Total</span><span>${pesos(lista)}</span></div>${desc()?`<div><span>Con transferencia</span><span>${pesos(tr)}</span></div>`:''}`:'';
 if(l.length){const b=envios(cp)[0];$('tot').innerHTML+=`<p style="font-weight:400;font-size:14px;color:var(--soft);margin-top:8px">${b&&b.precio!=null?`Envío ${b.precio?'desde '+pesos(b.precio):'gratis'} para el código postal ${cp}.`:'El envío lo elegís en el próximo paso.'}</p>`}
 $('send').hidden=!l.length;
 const p=visibles().find(p=>ops(p).length),e=p&&elegida(p);
 $('demo').innerHTML=e?`<div><p>${h(p.nombre)} con transferencia</p><b>${pesos(transf(+e.precio))}</b><p>${desc()?`Ahorrás ${pesos(e.precio-transf(+e.precio))}`:'Mismo precio'}${p.ejemplo?' (precio de ejemplo)':''}</p></div><div><p>Con Mercado Pago</p><b>${pesos(e.precio)}</b><p>Tarjeta o dinero en cuenta</p></div>`:'<div><p>Transferencia</p><b>'+desc()+'% off</b></div><div><p>Mercado Pago</p><b>Tarjeta o dinero en cuenta</b></div>';
 if(avisar)oyentes.forEach(f=>f());
}
const guardar=()=>{try{localStorage.setItem('kove-carrito',JSON.stringify(cart))}catch(e){}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(!b)return;const g=b.parentElement.querySelector('.gal'),n=g.children.length,i=Math.round(g.scrollLeft/g.clientWidth);g.scrollTo({left:(i+ +b.dataset.g+n)%n*g.clientWidth,behavior:'smooth'})});
document.addEventListener('scroll',e=>{const g=e.target;if(!g.classList?.contains('gal'))return;const i=Math.round(g.scrollLeft/g.clientWidth);g.parentElement.querySelectorAll('.pts i').forEach((x,k)=>x.classList.toggle('on',k===i))},{passive:true,capture:true});
const alCatalogo=()=>{if(document.querySelector('main').hidden){location.hash='equipos';return}const y=$('equipos').getBoundingClientRect().top,tope=document.querySelector('header').offsetHeight;if(y<tope-60||y>tope+140)$('equipos').scrollIntoView()};
$('q').addEventListener('input',e=>{busca=e.target.value;lista();if(busca.trim())alCatalogo()});
$('qf').addEventListener('submit',e=>{e.preventDefault();alCatalogo();$('q').blur()});
$('ord').addEventListener('change',e=>{ord=e.target.value;lista()});
$('mem').addEventListener('change',e=>{mem=e.target.value;sel={};lista()});
$('hay').addEventListener('change',e=>{soloHay=e.target.checked;lista()});
const limpiar=()=>{busca=mem='';marca='Todos';soloHay=false;$('q').value='';$('hay').checked=false;filtros();lista();$('q').focus({preventScroll:true})};
$('lim').addEventListener('click',limpiar);
$('list').addEventListener('click',e=>{if(e.target.closest('[data-limpiar]'))limpiar()});
const menu=v=>{$('mn').hidden=!v;$('mb').setAttribute('aria-expanded',v)};
$('mb').addEventListener('click',()=>menu($('mn').hidden));
$('mn').addEventListener('click',e=>{const b=e.target.closest('[data-ir]');if(b){marca=b.dataset.ir;filtros();lista();if(location.hash==='#equipos')$('equipos').scrollIntoView();else location.hash='equipos'}if(b||e.target.closest('a'))menu(false)});
addEventListener('click',e=>{if(!$('mn').hidden&&!e.target.closest('#mn,#mb')&&e.target.isConnected)menu(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('mn').hidden){menu(false);$('mb').focus()}});
$('f').addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(!b)return;marca=b.dataset.b;filtros();lista();$('f').querySelector('[aria-pressed=true]').focus()});
$('list').addEventListener('change',e=>{const s=e.target.closest('[data-sel]');if(!s)return;sel[s.dataset.sel]=s.value;lista();$(s.id).focus()});
$('list').addEventListener('click',e=>{const x=e.target.closest('.pic');if(x&&!e.target.closest('button'))x.parentElement.querySelector('h3 a').click()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(!b)return;const k=b.dataset.add;cart[k]=Math.min(99,(lineas().find(x=>x.k===k)?.q||0)+1);guardar();carrito();$('d').showModal()});
$('items').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(!b)return;const{i,q}=b.dataset,x=lineas().find(x=>x.k===i);cart[i]=(x?x.q:0)+ +q;if(cart[i]<1)delete cart[i];guardar();carrito();([...$('items').querySelectorAll('[data-q]')].find(x=>x.dataset.i===i&&x.dataset.q===q&&!x.disabled)||$('close')).focus()});
$('open').addEventListener('click',()=>$('d').showModal());
$('close').addEventListener('click',()=>$('d').close());
$('send').addEventListener('click',()=>{$('d').close();location.hash='compra'});
$('d').addEventListener('click',e=>{if(e.target===$('d')&&e.clientX<$('d').getBoundingClientRect().left)$('d').close()});
addEventListener('claude:export',e=>e.detail.setRows('#list',visibles().flatMap(p=>(conPrecio(p).length?conPrecio(p):[{}]).map(o=>({Equipo:p.nombre,Opción:nom(o),Precio:+o.precio?pesos(o.precio):'','Con transferencia':+o.precio?pesos(transf(+o.precio)):''})))));
const alM=[];
const mostrar=c=>{cat=c;datos();filtros();lista();carrito();alM.forEach(f=>f())};
const base=JSON.parse($('cat').textContent);mostrar(base);
return{galeria,fotos,fotoOk:foto,fondo:p=>fondos.includes(p.fondo)?p.fondo:'blue',nom,cupo,conPrecio,transf,elegida:p=>ops(p).find(o=>nom(o)===sel[p.id])||elegida(p)||conPrecio(p)[0],elegir(id,n){sel[id]=n;lista()},alMostrar:f=>alM.push(f),visibles,wa,foto:p=>foto(fotos(p)[0]),alCotizar:f=>avisos.push(f),mostrar,base,envios,costo,leerCp,ponerCp,cp:()=>cp,ejemploEnvio:()=>!!cat.envios?.ejemplo,h,pesos,totales,desc,tienda:t,pagos:()=>cat.pagos||{},vaciar(){cart={};guardar();carrito()},alCambiar:f=>oyentes.push(f)};
})();
