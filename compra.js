/* Compra dentro de la página: datos, forma de pago y confirmación. Comprar.enviar la resuelve cada versión. */
{
const $=i=>document.getElementById(i),{h,pesos}=Tienda,sec=$('compra');
const provs=['Buenos Aires','CABA','Catamarca','Chaco','Chubut','Córdoba','Corrientes','Entre Ríos','Formosa','Jujuy','La Pampa','La Rioja','Mendoza','Misiones','Neuquén','Río Negro','Salta','San Juan','San Luis','Santa Cruz','Santa Fe','Santiago del Estero','Tierra del Fuego','Tucumán'];
const campos=[['nombre','Nombre y apellido','c6','autocomplete="name" maxlength="80"'],['mail','Mail','','type="email" autocomplete="email" maxlength="120"'],['tel','Celular','','type="tel" autocomplete="tel" maxlength="30" pattern="[0-9 +\\-\\(\\)]{8,30}" title="Con característica, por ejemplo 223 555-0100"'],['dni','DNI o CUIT','','inputmode="numeric" maxlength="13" pattern="[0-9.\\-]{7,13}" title="Solo números"']];
const dir=[['calle','Calle','c4','autocomplete="address-line1" maxlength="80"'],['numero','Número','c2','maxlength="10"'],['piso','Piso o depto. (opcional)','','maxlength="20"'],['ciudad','Ciudad','','autocomplete="address-level2" maxlength="60"']];
let v={},enviando=false,terminado=false,dibujado='';
try{v=JSON.parse(sessionStorage.getItem('kove-compra')||'{}')||{}}catch(e){}
const metodo=()=>Tienda.envios(v.cp).find(m=>m.id===v.metodo);
const envio=()=>{const m=metodo();return m?m.precio:null};
const suc=()=>/_suc$/.test(v.metodo||'');
const inp=([k,n,c,a])=>`<label class="${c}">${n}<input id="x-${k}" name="${k}" value="${h(v[k])}" ${a} ${k==='piso'?'':'required'}></label>`;
const pg=()=>Tienda.pagos();
function metodos(){
 const c=$('x-met');if(!c)return;const l=Tienda.envios(v.cp);
 if(l.length&&(!v.tocado||!l.some(m=>m.id===v.metodo)))v.metodo=l[0].id;
 const s=l.map(m=>[m.id,String(m.precio),m.dias].join()).join()+v.metodo;
 if(c.dataset.s!==s||!l.length){c.dataset.s=s;
  c.innerHTML=l.length?l.map((m,i)=>`<label class="pg"><input type="radio" name="metodo" id="x-m-${m.id}" value="${m.id}" ${v.metodo===m.id?'checked':''}><span>${i===0&&m.precio!=null&&l.every(y=>y.precio!==undefined)?'<span class="ec">Más económico</span><br>':''}${m.empresa}<small>${m.modo}${m.dias?`, ${h(m.dias)} desde el despacho`:''}</small></span><b>${Tienda.costo(m.precio)}</b></label>`).join('')+(Tienda.ejemploEnvio()?'<p>Costos de ejemplo.</p>':''):'<p>Escribí tu código postal para ver las opciones de envío. <a href="https://www.correoargentino.com.ar/formularios/cpa" target="_blank" rel="noopener">No sé mi código postal</a></p>'}
 const su=suc();$('x-dom').hidden=su;$('x-suc').hidden=!su;$('x-dom').querySelectorAll('input').forEach(i=>i.disabled=su);$('x-sucursal').disabled=!su;
 $('x-dirt').textContent=su?'¿Dónde lo retirás?':'Dirección de entrega';
}
function resumen(){
 metodos();
 const T=Tienda.totales(),tr=v.pago==='transferencia',e=envio(),sub=tr?T.transf:T.lista;
 const c=$('x-res');if(!c)return;
 c.innerHTML=T.l.map(x=>`<p><span>${x.q} × ${h(x.p.nombre)}${x.n?`<small style="margin:0">${h(x.n)}</small>`:''}</span><span>${pesos(x.precio*x.q)}</span></p>`).join('')+(tr&&T.lista>T.transf?`<p><span>${Tienda.desc()}% off transferencia</span><span>−${pesos(T.lista-T.transf)}</span></p>`:'')+`<p><span>Envío${metodo()?`<small style="margin:0">${metodo().empresa}, ${metodo().modo.toLowerCase()}</small>`:''}</span><span>${metodo()?Tienda.costo(e):'Falta el código postal'}</span></p><p class="t"><span>Total</span><span>${pesos(sub+(e||0))}</span></p>`;
 $('x-conf').hidden=!(metodo()&&e===null);
 $('x-ok').textContent=v.pago==='mp'?'Pagar con Mercado Pago':'Confirmar compra';
 for(const[k,n]of[['transferencia',T.transf],['mp',T.lista]]){const b=$('x-p-'+k);if(b)b.textContent=pesos(n+(e||0))}
}
function form(){
 const T=Tienda.totales(),P=pg(),hay=[P.transferencia&&'transferencia',P.mp&&'mp'].filter(Boolean);
 if(!T.l.length){sec.innerHTML='<button class="volver" type="button">Volver a la tienda</button><h2>Tu carrito está vacío</h2>';return}
 if(!hay.length){sec.innerHTML='<button class="volver" type="button">Volver a la tienda</button><h2>Estamos terminando de activar los pagos</h2><p style="margin-top:14px">Tu carrito queda guardado. Volvé a intentar en un rato.</p>';return}
 if(!hay.includes(v.pago))v.pago=hay[0];
 v.cp??=Tienda.cp();
 const op={transferencia:['Transferencia bancaria',Tienda.desc()?`${Tienda.desc()}% off. Te damos los datos al confirmar.`:'Te damos los datos al confirmar.'],mp:['Mercado Pago','Tarjeta o dinero en cuenta. Pagás en la página segura de Mercado Pago.']};
 sec.innerHTML=`<button class="volver" type="button">Seguir comprando</button><h2>Finalizar compra</h2><form class="dos" id="x-form"><div><fieldset><legend>Tus datos</legend><div class="g">${campos.map(inp).join('')}</div></fieldset><fieldset><legend>Envío</legend><div class="g" style="margin-bottom:14px"><label>Código postal<input id="x-cp" name="cp" value="${h(v.cp)}" inputmode="numeric" autocomplete="postal-code" maxlength="8" pattern=".*[0-9]{4}.*" title="Los 4 números de tu código postal" required></label></div><div id="x-met"></div></fieldset><fieldset><legend id="x-dirt">Dirección de entrega</legend><div class="g" id="x-dom">${dir.slice(0,3).map(inp).join('')}</div><div id="x-suc" hidden><label>Sucursal que preferís (opcional)<input id="x-sucursal" name="sucursal" value="${h(v.sucursal)}" maxlength="80" placeholder="Barrio o dirección"></label><p style="margin-top:6px;font-size:14px;color:var(--soft)">Si no sabés cuál, lo mandamos a la más cercana y te avisamos.</p></div><div class="g" style="margin-top:14px">${dir.slice(3).map(inp).join('')}<label>Provincia<select id="x-prov" name="prov" autocomplete="address-level1" required><option value="">Elegí</option>${provs.map(p=>`<option${v.prov===p?' selected':''}>${p}</option>`).join('')}</select></label></div></fieldset><fieldset><legend>Forma de pago</legend>${hay.map(k=>`<label class="pg"><input type="radio" name="pago" id="x-pg-${k}" value="${k}" ${v.pago===k?'checked':''}><span>${op[k][0]}<small>${op[k][1]}</small></span><b id="x-p-${k}"></b></label>`).join('')}</fieldset><label class="trampa" aria-hidden="true">No completar<input name="web" tabindex="-1" autocomplete="off"></label></div><aside class="res"><h2>Tu compra</h2><div id="x-res"></div><small id="x-conf" hidden>Te confirmamos el costo de envío por mail o teléfono antes de despachar.</small><button class="btn" id="x-ok"></button><p class="err" id="x-err" role="alert" style="display:block;border:0"></p><small>Al confirmar aceptás los <a href="terminos.html" target="_blank">términos y condiciones</a> y la <a href="privacidad.html" target="_blank">política de privacidad</a>. Podés arrepentirte hasta 10 días corridos después de recibir el equipo.</small></aside></form>`;
 if(P.previa){const n=document.createElement('small');n.textContent='Vista de prueba: no se cobra nada.';sec.querySelector('.res').append(n)}
 $('x-err').textContent='';resumen();
}
function fin(p){
 terminado=true;if(!pg().previa&&(p.pago==='transferencia'||p.estado==='pagado'))window.medir?.('purchase',{transaction_id:p.n,value:p.total,currency:'ARS'});
 const tr=p.pago==='transferencia',d=p.datos||{},pago=p.estado==='pagado'||p.estado==='enviado'||p.estado==='entregado';
 // Compra terminada: los datos personales no quedan en el navegador. Si falta pagar en Mercado Pago se conservan para reintentar.
 if(tr||pago){v={};try{sessionStorage.removeItem('kove-compra')}catch(e){}}
 const tit=pago?'¡Gracias por tu compra!':p.estado==='cancelado'?'Este pedido está cancelado':tr?'Recibimos tu pedido':'Tu pago todavía no figura aprobado';
 const txt=pago?`Recibimos el pago de ${pesos(p.total)}. Te avisamos cuando despachemos tu equipo.`:p.estado==='cancelado'?'Si necesitás ayuda, escribinos.':tr?'Para terminar, hacé la transferencia con estos datos y mandanos el comprobante.':'Si ya pagaste, puede tardar unos minutos en confirmarse. Si no terminaste el pago, podés volver a intentarlo.';
 const f=tr&&!pago&&p.estado!=='cancelado'?[['Total a transferir',pesos(p.total)],['Alias o CBU',d.alias],['Titular',d.titular],['Banco',d.banco]].filter(x=>x[1]):[];
 const m=Tienda.tienda().mail;
 sec.innerHTML=`<div class="fin"><h2>${tit}</h2><p>${h(txt)}</p><dl><div><dt>Número de pedido</dt><dd>${h(p.n)}</dd></div>${f.map(x=>`<div><dt>${x[0]}</dt><dd>${h(x[1])}</dd></div>`).join('')}</dl>${f.length&&Tienda.tienda().whatsapp?`<p><a class="btn" target="_blank" rel="noopener" href="${h(Tienda.wa(`Hola Kove, te mando el comprobante de la transferencia de mi pedido ${p.n} por ${pesos(p.total)}.`))}">Enviar comprobante</a></p>`:''}${f.length&&m?`<p>También podés mandarlo a <a href="mailto:${h(m)}?subject=${encodeURIComponent('Comprobante '+p.n)}">${h(m)}</a> con tu número de pedido.</p>`:''}<p>Podés arrepentirte de la compra sin costo hasta 10 días corridos después de recibir el equipo. <a href="terminos.html#arrepentimiento" target="_blank">Cómo hacerlo</a></p>${p.nota?`<p>${h(p.nota)}</p>`:''}${p.link&&!pago&&/^https:\/\//.test(p.link)?`<a class="btn" href="${h(p.link)}">Ir a pagar</a> `:''}<button class="btn o volver-b" type="button">Volver a la tienda</button></div>`;
 scrollTo({top:0,behavior:'instant'});
}
const partes=[document.querySelector('main'),$('contacto')],may=$('mayorista');
function ruta(){
 const c=location.hash==='#compra',m=location.hash==='#mayorista',f=Ficha.id(),antes=!sec.hidden||!may.hidden;
 if(!$('panel').hidden)return;
 partes[0].hidden=c||m||!!f;partes[1].hidden=c;sec.hidden=!c;may.hidden=!m;$('wa-fijo').style.display=m?'none':'';
 if(Ficha.ver(f)){terminado=false;return}
 if(c){if(!terminado)form();scrollTo({top:0,behavior:'instant'})}else if(m){terminado=false;scrollTo({top:0,behavior:'instant'})}else{terminado=false;if(antes)$(location.hash.slice(1))?.scrollIntoView()}
}
const salir=()=>{terminado=false;location.hash='equipos'};
const recordar=()=>{const f=$('x-form');if(!f)return;for(const e of f.elements)if(e.name&&e.name!=='web'&&(e.type!=='radio'||e.checked))v[e.name]=e.value;try{sessionStorage.setItem('kove-compra',JSON.stringify(v))}catch(e){}};
sec.addEventListener('click',e=>{if(e.target.closest('.volver,.volver-b'))salir()});
sec.addEventListener('input',e=>{if(e.target.name==='metodo')v.tocado='1';recordar();resumen()});
Tienda.alCotizar(()=>{if(!sec.hidden&&$('x-form')&&!enviando){recordar();resumen()}});
sec.addEventListener('submit',async e=>{
 e.preventDefault();if(enviando)return;recordar();
 const T=Tienda.totales(),b=$('x-ok'),tr=v.pago==='transferencia';enviando=true;b.disabled=true;b.textContent='Procesando…';$('x-err').textContent='';
 try{
  const m=metodo();if(!m)throw Error('Escribí tu código postal y elegí el envío.');if(m.precio===undefined)throw Error('Estamos calculando el envío. Probá de nuevo en unos segundos.');Tienda.ponerCp(v.cp);if(!pg().previa)window.medir?.('add_payment_info',{payment_type:v.pago});
  const{pago,metodo:_,tocado:__,...cliente}=v,r=await Comprar.enviar({items:T.l.map(x=>({id:x.id,op:x.n,q:x.q,nombre:x.p.nombre,precio:x.precio})),cliente,pago,metodo:m.id,envioNombre:`${m.empresa}, ${m.modo.toLowerCase()}`,envio:m.precio,total:(tr?T.transf:T.lista)+(envio()||0),web:e.target.elements.web.value});
  if(r.pagar){if(!/^https:\/\/([\w-]+\.)*mercadopago\.com(\.ar)?\//.test(r.pagar))throw Error('No pudimos abrir Mercado Pago. Probá de nuevo.');location.href=r.pagar;return}
  terminado=true;Tienda.vaciar();fin(r);
 }catch(x){if($('x-err'))$('x-err').textContent=x.message||'No pudimos completar la compra. Probá de nuevo.'}
 enviando=false;if($('x-ok')){$('x-ok').disabled=false;resumen()}
});
Tienda.alCambiar(()=>{if(!sec.hidden&&!terminado&&!enviando){recordar();form()}});
addEventListener('hashchange',ruta);
document.querySelectorAll('header nav a,header .logo').forEach(a=>a.addEventListener('click',()=>{terminado=false}));
window.Compra={ruta,fin(p){partes.forEach(x=>x.hidden=true);may.hidden=$('ficha').hidden=true;sec.hidden=false;fin(p)}};
ruta();
window.Comprar?.volver?.();
}
