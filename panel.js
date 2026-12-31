/* Panel de administración: equipos, opciones, fotos y datos de la tienda */
window.Panel=(()=>{
const css=`
.pn{min-height:100%;background:#fff;color:#0b0a1f;font:16px/1.5 Inter,system-ui,sans-serif}
.pn *{box-sizing:border-box;min-width:0}
.pn h1,.pn h2{font:800 30px/1.1 Montserrat,sans-serif;margin:0}
.pn-top{position:sticky;top:0;z-index:2;background:#0d0666;color:#fff;display:flex;flex-wrap:wrap;gap:8px 20px;align-items:center;padding:10px max(16px,4vw)}
.pn-top img{width:96px;height:auto}.pn-top div{display:flex;flex-wrap:wrap;gap:6px}.pn-top div:last-child{margin-left:auto}
.pn button,.pn .lk{min-height:44px;padding:8px 18px;border:2px solid #dcdcf2;border-radius:99px;background:#fff;color:#0d0666;font:600 15px/1.2 Inter,sans-serif;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center}
.pn button:hover{border-color:#2b30ff}.pn button:disabled{opacity:.55;cursor:default}
.pn .p{background:#2b30ff;border-color:#2b30ff;color:#fff}.pn .p:hover{background:#0d0666}
.pn .del{color:#b00020}.pn-top button,.pn-top .lk{background:none;border-color:transparent;color:#fff}.pn-top [aria-current=page]{background:#fff;color:#0d0666}
.pn :focus-visible{outline:3px solid #2b30ff;outline-offset:2px;box-shadow:none}.pn-top :focus-visible{outline-color:#fff}
.pn main{max-width:980px;margin:auto;padding:28px 16px 80px}
.pn .nota{background:#f0f0ff;border-radius:14px;padding:12px 16px;margin:0 0 22px}
.pn .cab{display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;align-items:center;margin-bottom:18px}
.pn .fila{display:grid;grid-template-columns:64px minmax(0,1fr) auto;gap:14px;align-items:center;padding:12px 0;border-top:1px solid #dcdcf2}
.pn .fila>span:first-child,.pn .prev{display:block;overflow:hidden;border-radius:14px;padding:7px;width:64px;height:64px}.pn .fila img,.pn .prev img{display:block;width:100%;height:100%;object-fit:contain}
.pn .fila b{display:block;font:700 17px/1.25 Montserrat,sans-serif}.pn .fila small{font-size:14px;color:#4b4a63}.pn .fila small.f{color:#b00020;font-weight:600}
.pn .bt{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end}
.pn label{display:block;font-weight:600;font-size:15px}.pn label small{font-weight:400;color:#4b4a63;font-size:14px}
.pn input:not([type=checkbox]):not([type=file]),.pn select{width:100%;min-height:46px;margin-top:5px;padding:8px 12px;border:2px solid #c9c9e6;border-radius:10px;background:#fff;color:#0b0a1f;font:400 16px Inter,sans-serif}
.pn input[type=checkbox]{width:22px;height:22px;accent-color:#2b30ff;margin:0;flex:none}
.pn .g{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:16px;margin-bottom:20px}
.pn fieldset{border:0;padding:22px 0 0;margin:0 0 8px;border-top:1px solid #dcdcf2}.pn legend{float:left;width:100%;font:700 20px/1.2 Montserrat,sans-serif;margin-bottom:12px}.pn legend+*{clear:both}
.pn .op{display:grid;grid-template-columns:.6fr .7fr 1.3fr 1.1fr .9fr auto;gap:10px;align-items:end;margin-bottom:14px}
.pn .fo{display:flex;flex-wrap:wrap;gap:16px;align-items:center;margin-bottom:20px}.pn .prev{width:130px;height:130px;padding:12px}
.pn .fo input[type=file]{position:absolute;opacity:0;width:1px;height:1px}.pn .fo input:focus-visible+label{outline:3px solid #2b30ff;outline-offset:2px}
.pn .fo label{cursor:pointer}#fts{display:flex;flex-wrap:wrap;gap:16px;margin-bottom:16px}.pn .ft{width:130px;display:grid;gap:6px;align-content:start}.pn .ft b{min-height:44px;display:grid;place-items:center;font-size:14px;color:#2b30ff}.pn .ft button{padding:6px 8px;font-size:14px}
.pn .pie{position:sticky;bottom:0;background:#fff;border-top:1px solid #dcdcf2;padding:14px 0;display:flex;flex-wrap:wrap;gap:10px}.pn .pie .del{margin-left:auto}
.pn .zn{border:2px solid #dcdcf2;border-radius:16px;padding:16px;margin-bottom:14px}.pn .ck{display:flex;gap:10px;align-items:center;min-height:32px}.pn .zn .g{margin-bottom:12px}.pn .zn .g+.g{grid-template-columns:repeat(auto-fit,minmax(min(100%,195px),1fr));align-items:end}
.pn .ped{border-top:1px solid #dcdcf2}.pn .ped summary{display:grid;grid-template-columns:70px minmax(0,1fr) auto 170px;gap:14px;align-items:center;padding:14px 0;cursor:pointer;list-style:none}.pn .ped summary small{display:block;color:#4b4a63;font-size:14px}.pn .ped i{font:600 14px/1.2 Inter,sans-serif;background:#f0f0ff;color:#0d0666;border-radius:99px;padding:7px 12px;text-align:center}.pn .ped .s-pagado{background:#2b30ff;color:#fff}.pn .ped .s-revisar{background:#b00020;color:#fff}.pn .ped p{margin:4px 0}.pn .ped .g{background:#f7f7ff;border-radius:14px;padding:16px}
@media(max-width:700px){.pn .ped summary{grid-template-columns:60px minmax(0,1fr) auto}.pn .ped i{grid-column:2/-1;justify-self:start}}
.pn .msj{font-weight:600;min-height:24px;margin:10px 0}.pn .msj.e{color:#b00020}
@media(max-width:700px){.pn .op{grid-template-columns:1fr 1fr;padding-bottom:16px;border-bottom:1px solid #dcdcf2}.pn .fila{grid-template-columns:64px minmax(0,1fr)}.pn .fila .bt{grid-column:1/-1;justify-content:flex-start}}`;
const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pesos=n=>'$\u00a0'+Math.round(n).toLocaleString('es-AR');
const num=s=>{const n=parseInt(String(s).replace(/,\d{0,2}\s*$/,'').replace(/\D/g,''),10);return n>0?Math.min(n,999999999):0};
const foto=f=>/^(img\/|fotos\/|\/_blob\/|blob:)[\w./:-]+$/.test(f||'')?f:'img/iso.png';
const colores=Object.fromEntries([['blue','#2b30ff'],['violet','#571cd8'],['navy','#0d0666'],['grad','#3a28cf']].map(([k,c])=>[k,`${c} url(img/fondo-${k}.webp) center/cover`]));
let raiz,D,O,cat,vista='equipos',b=null,cambios=false,aviso='';

function abrir(el,datos,op={}){
 raiz=el;D=datos;O=op;vista='equipos';b=null;aviso='';
 if(!document.getElementById('pn-css')){const s=document.createElement('style');s.id='pn-css';s.textContent=css;document.head.append(s)}
 raiz.innerHTML='<div class="pn"><main><p>Cargando…</p></main></div>';
 return recargar();
}
async function recargar(){try{cat=await D.leer();ver()}catch(e){raiz.innerHTML='<div class="pn"><main><p class="msj e"></p><button class="p" data-a="reint">Reintentar</button></main></div>';raiz.querySelector('.msj').textContent=e.message||'No se pudo cargar.';raiz.onclick=x=>{if(x.target.closest('[data-a=reint]'))recargar()}}}
const orden=()=>cat.productos.sort((x,y)=>(x.orden||0)-(y.orden||0));
function resumen(p){const o=p.opciones||[],c=o.map(x=>+x.precio).filter(Boolean);if(!o.length||!c.length)return['Falta cargar el precio',1];const f=o.length-c.length;const ag=o.filter(x=>x.stock===0).length;return[`${o.length} ${o.length>1?'opciones':'opción'}, desde ${pesos(Math.min(...c))}${f?` (${f} sin precio)`:''}${ag?` (${ag} sin stock)`:''}`,f>0||ag>0]}

function marco(cuerpo){
 raiz.innerHTML=`<div class="pn"><div class="pn-top"><img src="img/logo.png" alt="Kove"><div><button data-v="equipos" ${vista==='equipos'?'aria-current="page"':''}>Equipos</button><button data-v="tienda" ${vista==='tienda'?'aria-current="page"':''}>Datos de la tienda</button><button data-v="envios" ${vista==='envios'?'aria-current="page"':''}>Envíos</button><button data-v="mayoristas" ${vista==='mayoristas'?'aria-current="page"':''}>Formularios</button>${D.pedidos?`<button data-v="pedidos" ${vista==='pedidos'?'aria-current="page"':''}>Pedidos</button>`:''}${D.cobros?`<button data-v="cobros" ${vista==='cobros'?'aria-current="page"':''}>Cobros</button>`:''}${O.clave?`<button data-v="clave" ${vista==='clave'?'aria-current="page"':''}>Contraseña</button>`:''}</div><div>${O.verTienda?'<button data-a="tienda">Ver tienda</button>':'<a class="lk" href="./" target="_blank">Ver tienda</a>'}${O.salir?'<button data-a="salir">Salir</button>':''}</div></div><main>${O.nota?`<p class="nota">${h(O.nota)}</p>`:''}${cuerpo}</main></div>`;
}
function msj(t,e){const m=raiz.querySelector('.msj');if(m){m.textContent=t;m.classList.toggle('e',!!e)}}
function ver(){
 raiz.onclick=clic;raiz.oninput=()=>{cambios=true};raiz.onchange=cambio;raiz.onsubmit=enviar;
 if(b)return editor();
 cambios=false;
 if(vista==='equipos')marco(`<div class="cab"><h1>Equipos</h1><button class="p" data-a="nuevo">Agregar equipo</button></div><p class="msj" role="status">${h(aviso)}</p>${orden().map(p=>{const[r,f]=resumen(p);return`<div class="fila"><span style="background:${colores[p.fondo]||colores.blue}"><img src="${h(foto(p.fotos?.[0]||p.foto))}" alt=""></span><div><b>${h(p.nombre)}</b><small class="${f?'f':''}">${h(r)}</small>${p.visible===false?'<br><small>Oculto en la tienda</small>':''}</div><div class="bt"><button data-ojo="${h(p.id)}">${p.visible===false?'Mostrar':'Ocultar'}</button><button class="p" data-ed="${h(p.id)}">Editar</button></div></div>`}).join('')||'<p>No hay equipos. Agregá el primero.</p>'}`);
 if(vista==='tienda'){const t=cat.tienda;marco(`<div class="cab"><h1>Datos de la tienda</h1></div><form id="ft"><div class="g">${[['descuento','Descuento por transferencia (%)','Poné 0 para sacarlo'],['garantia','Garantía','Se lee “Equipos nuevos, …”'],['envios','Texto de envíos','Va en la franja de arriba, junto al descuento'],['mayor_min','Compra mínima mayorista (equipos)','Vacío no se muestra'],['whatsapp','WhatsApp para consultas','Solo números, con 549 adelante'],['telefono','WhatsApp como se muestra',''],['instagram','Instagram','Sin @'],['mail','Mail','']].map(([k,n,a])=>`<label>${n} ${a?`<small>${a}</small>`:''}<input id="t-${k}" name="${k}" value="${h(t[k])}" ${k==='descuento'||k==='mayor_min'?'inputmode="numeric"':''} maxlength="160"></label>`).join('')}</div><p class="msj" role="status">${h(aviso)}</p><button class="p">Guardar cambios</button></form>`)}
 if(vista==='envios'){ez=structuredClone(cat.envios);enviosV();if(D.correo)correoV()}
 if(vista==='mayoristas')mayoristas();
 if(vista==='pedidos')pedidos();
 if(vista==='cobros')cobros();
 if(vista==='clave')marco(`<div class="cab"><h1>Cambiar contraseña</h1></div><form id="fc"><div class="g"><label>Contraseña actual<input type="password" name="actual" autocomplete="current-password" required></label><label>Contraseña nueva <small>10 caracteres o más</small><input type="password" name="nueva" autocomplete="new-password" minlength="10" required></label><label>Repetir la nueva<input type="password" name="otra" autocomplete="new-password" minlength="10" required></label></div><p class="msj" role="status">${h(aviso)}</p><button class="p">Cambiar contraseña</button></form>`);
 aviso='';
}
const MET={ca_dom:'Correo Argentino a domicilio',ca_suc:'Correo Argentino a sucursal',an_dom:'Andreani a domicilio',an_suc:'Andreani a sucursal'};let ez;
const miles=x=>x===''||x==null?'':(+x).toLocaleString('es-AR');
function enviosV(){
 marco(`<div class="cab"><h1>Envíos</h1></div><div id="cor">${D.correo?'':'<div class="zn"><b style="font-size:18px">Precio automático de Correo Argentino</b><p style="margin:6px 0 0">Todavía no está conectado. Se usan los costos por zona que cargues acá abajo.</p></div>'}</div><form id="fz"><h2 style="font-size:20px;margin-bottom:12px">Formas de envío</h2><div class="g">${Object.entries(MET).map(([k,m])=>`<div class="zn" style="margin:0"><label class="ck"><input type="checkbox" id="m-${k}" name="a-${k}" ${ez.metodos[k]?.activo===false?'':'checked'}>${m}</label><label style="margin-top:10px">Demora <small>desde el despacho</small><input id="d-${k}" name="d-${k}" value="${h(ez.metodos[k]?.dias)}" maxlength="40" placeholder="3 a 6 días hábiles"></label></div>`).join('')}</div><h2 style="font-size:20px;margin:28px 0 6px">Costo por zona</h2><p style="margin:0 0 14px;color:#4b4a63">El costo es por compra. Vacío se muestra “A confirmar” y 0 es gratis. Si Correo Argentino está conectado, sus costos por zona se usan solo cuando Correo no responde.</p><div id="zs">${ez.zonas.map((z,i)=>`<div class="zn" data-z="${i}"><div class="g" style="margin-bottom:12px"><label>Zona<input id="z${i}-n" name="nombre" value="${h(z.nombre)}" maxlength="60"></label><label>Códigos postales<input id="z${i}-c" name="cp" value="${h(z.cp)}" maxlength="300" placeholder="1000-1999, 7000-7999"></label></div><div class="g">${Object.entries(MET).map(([k,m])=>`<label>${m}<input id="z${i}-${k}" name="${k}" value="${miles(z.precios?.[k])}" inputmode="numeric" placeholder="A confirmar"></label>`).join('')}</div><button type="button" class="del" data-qz="${i}">Quitar zona</button></div>`).join('')}</div><button type="button" data-a="zona">Agregar zona</button><p class="msj" role="status">${h(aviso)}</p><div class="pie"><button class="p">Guardar envíos</button></div></form>`);aviso='';
}
async function correoV(av){
 const z=()=>raiz.querySelector('#cor');let c;try{c=await D.correo()}catch(e){if(z())z().textContent=e.message;return}
 if(!z())return;const k=c.conectado,x=(n,t,a='',at='')=>`<label>${t} ${a?`<small>${a}</small>`:''}<input id="co-${n}" name="${n}" value="${h(c[n]??'')}" ${at} autocomplete="off"></label>`;c.origen??='7600';c.peso??=600;c.largo??=20;c.ancho??=15;c.alto??=8;c.recargo??=0;
 z().innerHTML=`<details class="zn" ${k&&!av?'':'open'}><summary style="cursor:pointer"><b style="font-size:18px">Precio automático de Correo Argentino: ${k?'conectado':'sin conectar'}</b></summary><form id="fk" style="margin-top:14px"><div class="g">${x('usuario','Usuario de la API','te lo da Correo','maxlength="150"')}<label>Clave de la API <small>${k?'vacía mantiene la actual':'te la da Correo'}</small><input id="co-clave" type="password" name="clave" autocomplete="new-password" maxlength="200"></label>${x('cliente','Número de cliente','si no lo sabés, dejalo vacío','maxlength="20"')}</div><div class="g"><label>Mail de MiCorreo <small>solo para buscar tu número de cliente</small><input id="co-mail" type="email" name="mail" autocomplete="off"></label><label>Contraseña de MiCorreo <small>se usa una vez y no se guarda</small><input id="co-clavemi" type="password" name="clavemi" autocomplete="new-password"></label></div><div class="g">${x('origen','Código postal de despacho','','inputmode="numeric" maxlength="4"')}${x('peso','Peso (gramos)','un celular embalado','inputmode="numeric"')}${x('largo','Largo (cm)','','inputmode="numeric"')}${x('ancho','Ancho (cm)','','inputmode="numeric"')}${x('alto','Alto (cm)','','inputmode="numeric"')}${x('recargo','Recargo (%)','0 es el precio de Correo','inputmode="numeric"')}</div><p class="msj" role="status">${h(av||'')}</p><button class="p">${k?'Guardar conexión':'Conectar y probar'}</button> ${k?'<button type="button" class="del" data-a="corfuera">Desconectar</button>':''}</form></details>`;
}
const precioZ=s=>/\d/.test(s)?(num(s)||0):'';
function juntarZ(){const f=raiz.querySelector('#fz');for(const k in MET)ez.metodos[k]={activo:f.elements['a-'+k].checked,dias:f.elements['d-'+k].value.trim()};
 ez.zonas=[...f.querySelectorAll('[data-z]')].map(r=>{const g=n=>r.querySelector(`[name=${n}]`).value.trim();return{nombre:g('nombre'),cp:g('cp'),precios:Object.fromEntries(Object.keys(MET).map(k=>[k,precioZ(g(k))]))}})}
const estados={pendiente:'Falta el pago',pagado:'Pagado, para enviar',enviado:'Enviado',entregado:'Entregado',revisar:'Revisar pago',cancelado:'Cancelado'};
const estM={nueva:'Nuevo',contactada:'Contactado',vendida:'Vendido',descartada:'Descartado'};
const linkWa=t=>{let n=String(t).replace(/\D/g,'').replace(/^0/,'');if(n.length===10)n='549'+n;return/^54\d{10,11}$/.test(n)?'https://wa.me/'+n:''};
async function mayoristas(){
 const a=aviso,T='<div class="cab"><h1>Formularios mayoristas</h1></div>';marco(T+'<p>Cargando…</p>');
 let l;try{l=await D.mayoristas()}catch(e){if(vista==='mayoristas'&&!b){marco(T+'<p class="msj e"></p>');msj(e.message,1)}return}
 if(vista!=='mayoristas'||b)return;
 marco(`<div class="cab"><h1>Formularios mayoristas</h1><button data-v="mayoristas">Actualizar</button></div><p class="msj" role="status">${h(a)}</p>${l.map(m=>{const w=linkWa(m.tel);return`<details class="ped"><summary><b>${h(m.n)}</b><span>${h(m.nombre)}<small>${h([m.negocio,m.ciudad].filter(Boolean).join(', '))}</small></span><span>${h(m.tipo)}</span><i class="${m.estado==='nueva'?'s-pagado':''}">${h(estM[m.estado]||m.estado)}</i></summary><div class="g"><div><b>Qué busca</b>${(m.items||[]).map(i=>`<p>${+i.q} × ${h(i.nombre)}</p>`).join('')}<p style="overflow-wrap:anywhere">${h(m.nota)||'No lo indicó.'}</p></div><div><b>Datos</b><p>${h(m.nombre)}</p>${m.negocio?`<p>${h(m.negocio)}</p>`:''}<p>${h(m.ciudad)}</p><p>${h(m.tel)}</p><p>${h(new Date(m.fecha).toLocaleString('es-AR',{dateStyle:'short',timeStyle:'short'}))}</p>${w?`<p><a class="lk" href="${w}" target="_blank" rel="noopener">Escribirle por WhatsApp</a></p>`:''}</div><label>Estado<select data-estm="${h(m.n)}" id="estm-${h(m.n)}">${Object.entries(estM).map(([k,t])=>`<option value="${k}" ${m.estado===k?'selected':''}>${t}</option>`).join('')}</select></label></div></details>`}).join('')||'<p>Todavía no hay formularios. Van a aparecer acá cuando alguien pida precios por mayor.</p>'}`);
}
// Una transferencia sin pagar tiene el equipo reservado hasta que se cancele
const sinPagar=p=>{const d=Math.floor((Date.now()-new Date(p.fecha))/864e5);return p.estado==='pendiente'&&p.pago!=='mp'&&d>=2?`. Sin pagar hace ${d} días`:''};
async function pedidos(){
 const a=aviso;marco('<div class="cab"><h1>Pedidos</h1></div><p>Cargando…</p>');
 let l;try{l=await D.pedidos()}catch(e){if(vista==='pedidos'&&!b){marco('<div class="cab"><h1>Pedidos</h1></div><p class="msj e"></p>');msj(e.message,1)}return}
 if(vista!=='pedidos'||b)return;
 marco(`<div class="cab"><h1>Pedidos</h1><button data-v="pedidos">Actualizar</button></div><p class="msj" role="status">${h(a)}</p>${l.map(p=>{const c=p.cliente;return`<details class="ped"><summary><b>${h(p.n)}</b><span>${h(c.nombre)}<small>${h(new Date(p.fecha).toLocaleString('es-AR',{dateStyle:'short',timeStyle:'short'}))}${sinPagar(p)}</small></span><span>${pesos(p.total)}</span><i class="s-${h(p.estado)}">${h(estados[p.estado]||p.estado)}</i></summary><div class="g"><div><b>Equipos</b>${p.items.map(i=>`<p>${+i.q} × ${h(i.nombre)}${i.op?` (${h(i.op)})`:''}</p>`).join('')}<p>${p.pago==='mp'?'Mercado Pago':'Transferencia'}</p><p>${h(p.metodo||'Envío')}: ${p.envio===null||p.envio===''?'a confirmar':p.envio?pesos(p.envio):'gratis'}</p></div><div><b>Enviar a</b><p>${h(c.nombre)}, DNI ${h(c.dni)}</p><p>${/sucursal/.test(p.metodo||'')?'Retira en sucursal: '+h(c.sucursal||'la más cercana'):`${h(c.calle)} ${h(c.numero)} ${h(c.piso)}`}</p><p>${h(c.ciudad)} (${h(c.cp)}), ${h(c.prov)}</p></div><div><b>Contacto</b><p>${h(c.tel)}</p><p style="overflow-wrap:anywhere">${h(c.mail)}</p></div><label>Estado<select data-est="${h(p.n)}" id="est-${h(p.n)}">${Object.entries(estados).map(([k,n])=>`<option value="${k}" ${p.estado===k?'selected':''}>${n}</option>`).join('')}</select></label></div></details>`}).join('')||'<p>Todavía no hay pedidos. Van a aparecer acá apenas alguien compre.</p>'}`);
}
async function cobros(){
 const a=aviso;marco('<div class="cab"><h1>Cobros</h1></div><p>Cargando…</p>');
 let c;try{c=await D.cobros()}catch(e){if(vista==='cobros'){marco('<div class="cab"><h1>Cobros</h1></div><p class="msj e"></p>');msj(e.message,1)}return}
 if(vista!=='cobros')return;
 marco(`<div class="cab"><h1>Cobros</h1></div><form id="fp"><fieldset style="border:0;padding-top:0"><legend>Transferencia</legend><div class="g"><label>Alias o CBU<input id="p-alias" name="alias" value="${h(c.alias)}" maxlength="60" autocomplete="off"></label><label>Titular de la cuenta<input id="p-titular" name="titular" value="${h(c.titular)}" maxlength="80" autocomplete="off"></label><label>Banco<input id="p-banco" name="banco" value="${h(c.banco)}" maxlength="60" autocomplete="off"></label></div></fieldset><fieldset><legend>Mercado Pago</legend><p style="margin:0 0 14px">${c.mp?`Conectado con la cuenta ${h(c.mp)}.`:'Todavía no está conectado.'}</p><label>Access Token de producción <small>${c.mp?'Dejalo vacío para mantener el actual':'Lo sacás de Mercado Pago Developers, en “Tus integraciones”'}</small><input id="p-token" type="password" name="token" autocomplete="off" maxlength="200"></label>${c.mp?'<p><button type="button" class="del" data-a="mpfuera">Desconectar Mercado Pago</button></p>':''}</fieldset><p class="msj" role="status">${h(a)}</p><button class="p">Guardar cobros</button></form>`);
}
const filaOp=(o,i)=>`<div class="op" data-i="${i}"><label>RAM<input name="ram" id="o${i}-ram" value="${h(o.ram)}" placeholder="8" inputmode="numeric" maxlength="6"></label><label>GB<input name="gb" id="o${i}-gb" value="${h(o.gb)}" placeholder="256" inputmode="numeric" maxlength="6"></label><label>Color<input name="color" id="o${i}-color" value="${h(o.color)}" placeholder="Negro" list="coloresf" maxlength="40"></label><label>Precio de lista<input name="precio" id="o${i}-precio" value="${o.precio?Math.round(o.precio).toLocaleString('es-AR'):''}" placeholder="0" inputmode="numeric"></label><label>Stock<input name="stock" id="o${i}-stock" value="${h(o.stock)}" placeholder="Sin límite" inputmode="numeric" maxlength="4"></label><button type="button" class="del" data-qop="${i}">Quitar</button></div>`;
const MAXF=40;
const fotosH=()=>b.fotos.length?b.fotos.map((f,i)=>`<div class="ft"><span class="prev" style="background:${colores[b.fondo]||colores.blue}"><img src="${h(foto(f))}" alt="Foto ${i+1}"></span><input name="fc${i}" data-fc="${i}" value="${h(b.fcolor[i])}" list="coloresf" placeholder="Color" maxlength="40" aria-label="Color de la foto ${i+1}" style="width:100%">${i?`<button type="button" data-fp="${i}">Hacer principal</button>`:'<b>Foto principal</b>'}<button type="button" class="del" data-fq="${i}" aria-label="Quitar foto ${i+1}">Quitar</button></div>`).join(''):'<p style="color:#4b4a63">Todavía no hay fotos.</p>';
const verFotos=()=>{raiz.querySelector('#fts').innerHTML=fotosH();cambios=true};
function editor(){
 const n=!cat.productos.some(p=>p.id===b.id);
 marco(`<form id="fe"><div class="cab"><h1>${n?'Agregar equipo':h(b.nombre)}</h1></div>
 <fieldset style="border:0;padding-top:0"><legend>Fotos</legend><div id="fts">${fotosH()}</div><div class="fo"><div><input type="file" id="e-foto" accept="image/png,image/jpeg,image/webp" multiple><label for="e-foto"><span class="lk" style="border:2px solid #dcdcf2">Agregar fotos</span></label></div><p style="margin:0;font-size:14px;color:#4b4a63">Podés elegir varias juntas, hasta ${MAXF}. Quedan mejor en PNG con fondo transparente. Escribí el color debajo de cada foto: cuando el cliente elige ese color, ve esas fotos.</p></div></fieldset><datalist id="coloresf">${[...new Set([...b.fcolor,...b.opciones.map(o=>o.color)].filter(Boolean))].map(c=>`<option value="${h(c)}">`).join('')}</datalist>
 <div class="g"><label>Nombre<input id="e-nombre" name="nombre" value="${h(b.nombre)}" required maxlength="80" placeholder="Samsung Galaxy A17"></label><label>Marca<input id="e-marca" name="marca" value="${h(b.marca)}" list="marcas" required maxlength="30"></label><label>Color de fondo<select id="e-fondo" name="fondo">${[['blue','Azul'],['violet','Violeta'],['navy','Azul oscuro'],['grad','Degradado']].map(x=>`<option value="${x[0]}" ${b.fondo===x[0]?'selected':''}>${x[1]}</option>`).join('')}</select></label><label>Posición en la tienda<input id="e-orden" name="orden" value="${h(b.orden)}" inputmode="numeric" maxlength="4"></label></div>
 <datalist id="marcas">${[...new Set(['Samsung','Motorola','Xiaomi','POCO',...cat.productos.map(p=>p.marca)])].map(m=>`<option value="${h(m)}">`).join('')}</datalist>
 <fieldset><legend>Memoria, color y precio</legend><p style="margin:0 0 16px;color:#4b4a63">Una fila por cada combinación que vendas. En stock poné cuántos tenés: baja solo con cada venta. Vacío es sin límite y 0 es agotado.${+cat.tienda.descuento?` El precio con ${h(cat.tienda.descuento)}% off por transferencia se calcula solo.`:''}</p><div id="ops">${b.opciones.map(filaOp).join('')}</div><button type="button" data-a="op">Agregar opción</button></fieldset>
 <fieldset><legend>Características</legend><label>Una por línea, con dos puntos en el medio<textarea id="e-ficha" name="ficha" rows="14" maxlength="6000" placeholder="Pantalla: 6,7 pulgadas&#10;Batería: 5.000 mAh" style="display:block;width:100%;margin-top:6px;padding:12px;border:2px solid #c9c9e6;border-radius:10px;font:16px/1.6 Inter,sans-serif">${h((b.ficha||[]).map(x=>x.n+': '+x.v).join('\n'))}</textarea></label></fieldset>
 <p class="msj" role="status"></p><div class="pie"><button class="p" id="e-ok">Guardar</button><button type="button" data-a="cancelar">Cancelar</button>${n?'':'<button type="button" class="del" data-a="borrar">Eliminar equipo</button>'}</div></form>`);
}
function juntar(){
 const f=raiz.querySelector('#fe');if(!f)return;
 for(const k of['nombre','marca','fondo'])b[k]=f.elements[k].value.trim();
 f.querySelectorAll('[data-fc]').forEach(i=>{b.fcolor[+i.dataset.fc]=i.value.trim()});
 b.ficha=f.elements.ficha.value.split('\n').map(l=>l.trim()).filter(Boolean).slice(0,50).map(l=>{const i=l.indexOf(':');return i<0?{n:l,v:''}:{n:l.slice(0,i).trim(),v:l.slice(i+1).trim()}});
 b.orden=num(f.elements.orden.value)||cat.productos.length+1;
 b.opciones=[...f.querySelectorAll('.op')].map(r=>{const v=n=>r.querySelector(`[name=${n}]`);return{ram:v('ram').value.trim(),gb:v('gb').value.trim(),color:v('color').value.trim(),precio:num(v('precio').value),stock:/\d/.test(v('stock').value)?Math.min(9999,parseInt(v('stock').value.replace(/\D/g,''),10)):''}});
}
async function hacer(btn,f){if(btn)btn.disabled=true;msj('Guardando…');try{await f()}catch(e){msj(e.message||'No se pudo guardar. Probá de nuevo.',1);if(btn)btn.disabled=false}}
function clic(e){
 const x=e.target.closest('button');if(!x)return;const d=x.dataset;
 if(d.v||d.a==='tienda'||d.a==='salir'||d.a==='cancelar'){
  if(cambios&&!x.dataset.si){x.dataset.si=1;const t=x.textContent;x.textContent='¿Salir sin guardar?';setTimeout(()=>{if(x.isConnected){x.textContent=t;delete x.dataset.si}},4000);return}
  cambios=false;
  if(d.a==='tienda'){b=null;return O.verTienda()}
  if(d.a==='salir')return O.salir();
  b=null;if(d.v)vista=d.v;return ver();
 }
 if(d.a==='nuevo'){b={id:'e'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),orden:cat.productos.length+1,alta:Date.now(),marca:'',nombre:'',fondo:'blue',foto:'',fotos:[],fcolor:[],visible:true,opciones:[{}]};ver();raiz.querySelector('#e-nombre').focus()}
 if(d.ed){b=structuredClone(cat.productos.find(p=>p.id===d.ed));b.opciones=[...(b.opciones||[])];{const F=b.fotos?.length?b.fotos:[b.foto],C=b.fcolor||[],k=F.map((f,i)=>[f,C[i]||'']).filter(x=>x[0]);b.fotos=k.map(x=>x[0]);b.fcolor=k.map(x=>x[1])}if(!b.opciones.length)b.opciones=[{}];ver();scrollTo(0,0);raiz.scrollTop=0}
 if(d.ojo){const p=structuredClone(cat.productos.find(p=>p.id===d.ojo));p.visible=p.visible===false;hacer(x,async()=>{await D.guardarProducto(p);aviso=p.visible?`${p.nombre} ya se ve en la tienda.`:`${p.nombre} quedó oculto.`;await recargar()})}
 if(d.a==='corfuera'){x.disabled=true;D.guardarCorreo({quitar:true}).then(()=>correoV('Correo Argentino se desconectó.'),e=>{x.disabled=false;x.textContent=e.message})}
 if(d.a==='mpfuera')hacer(x,async()=>{await D.guardarCobros({quitar:true});aviso='Mercado Pago se desconectó.';ver()});
 if(d.a==='zona'){juntarZ();ez.zonas.push({nombre:'',cp:'',precios:{}});enviosV();cambios=true;raiz.querySelector(`#z${ez.zonas.length-1}-n`).focus()}
 if(d.qz){juntarZ();ez.zonas.splice(+d.qz,1);enviosV();cambios=true}
 if(d.fp){juntar();for(const l of[b.fotos,b.fcolor])l.unshift(...l.splice(+d.fp,1));verFotos();msj('Falta tocar Guardar.')}
 if(d.fq){juntar();b.fotos.splice(+d.fq,1);b.fcolor.splice(+d.fq,1);verFotos();msj('Falta tocar Guardar.')}
 if(d.a==='op'){juntar();const u=b.opciones.at(-1)||{};b.opciones.push({ram:u.ram,gb:u.gb,color:'',precio:u.precio,stock:''});raiz.querySelector('#ops').innerHTML=b.opciones.map(filaOp).join('');cambios=true;raiz.querySelector(`#o${b.opciones.length-1}-color`).focus()}
 if(d.qop){juntar();b.opciones.splice(+d.qop,1);raiz.querySelector('#ops').innerHTML=b.opciones.map(filaOp).join('');cambios=true}
 if(d.a==='borrar'){if(!d.si){x.dataset.si=1;x.textContent='Tocá otra vez para eliminar';setTimeout(()=>{if(x.isConnected){x.textContent='Eliminar equipo';delete x.dataset.si}},4000);return}const n=b.nombre;hacer(x,async()=>{await D.borrarProducto(b);b=null;aviso=`${n} se eliminó.`;await recargar()})}
}
function cambio(e){
 const i=e.target;
 if(i.dataset.estm){cambios=false;const n=i.dataset.estm;i.disabled=true;D.estadoMayorista(n,i.value).then(()=>{aviso=`${n}: ${estM[i.value].toLowerCase()}.`;ver()},x=>{i.disabled=false;msj(x.message,1)});return}
 if(i.dataset.est){cambios=false;const n=i.dataset.est;i.disabled=true;D.estado(n,i.value).then(()=>{aviso=`${n}: ${estados[i.value].toLowerCase()}.`;ver()},x=>{i.disabled=false;msj(x.message,1)});return}
 if(MET[i.name])i.value=miles(precioZ(i.value));
 if(i.name==='precio'){const n=num(i.value);i.value=n?n.toLocaleString('es-AR'):''}
 if(i.name==='fondo')raiz.querySelectorAll('.prev').forEach(x=>x.style.background=colores[i.value]),b.fondo=i.value;
 if(i.id==='e-foto'&&i.files.length){const F=[...i.files],ok=raiz.querySelector('#e-ok'),de=b;i.value='';hacer(ok,async()=>{
  const sobra=Math.max(0,b.fotos.length+F.length-MAXF),L=F.slice(0,F.length-sobra);let mal=0;
  for(let k=0;k<L.length;k++){msj(L.length>1?`Subiendo foto ${k+1} de ${L.length}…`:'Subiendo foto…');try{const u=await D.subirFoto(await achicar(L[k]));if(b!==de)return;juntar();b.fotos.push(u);b.fcolor.push('');verFotos()}catch(e){mal++;if(L.length===1)throw e}}
  msj([mal?`${mal} ${mal>1?'fotos no se pudieron':'foto no se pudo'} subir.`:'',sobra?`El máximo es ${MAXF} fotos por celular.`:'','Falta tocar Guardar.'].filter(Boolean).join(' '),mal);ok.disabled=false})}
}
async function achicar(f){
 let m;try{m=await createImageBitmap(f)}catch(e){throw Error('No pude abrir esa imagen. Usá PNG, JPG o WebP.')}
 const k=Math.min(1,900/Math.max(m.width,m.height)),c=document.createElement('canvas');c.width=Math.max(1,m.width*k);c.height=Math.max(1,m.height*k);
 const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(m,0,0,c.width,c.height);
 return new Promise((s,n)=>c.toBlob(x=>x?s(x):n(Error('No pude preparar la imagen.')),'image/webp',.88));
}
function enviar(e){
 e.preventDefault();const f=e.target,btn=f.querySelector('button.p');
 if(f.id==='fe'){juntar();
  const p=structuredClone(b);p.foto=p.fotos[0]||'';p.opciones=p.opciones.filter(o=>o.ram||o.gb||o.color||o.precio);
  const c=p.opciones.map(o=>[o.ram,o.gb,o.color.toLowerCase()].join('|'));
  if(new Set(c).size<c.length)return msj('Hay dos opciones iguales. Cambiá la memoria o el color de una.',1);
  const y=p.ficha.find(x=>!x.n||!x.v);if(y)return msj(`En Características, revisá la línea “${y.n||y.v}”. Se escribe así: Pantalla: 6,7 pulgadas.`,1);
  hacer(btn,async()=>{await D.guardarProducto(p);b=null;aviso=`${p.nombre} se guardó.`;await recargar()})}
 if(f.id==='ft'){const t=Object.fromEntries([...new FormData(f)].map(([k,v])=>[k,v.trim()]));t.descuento=Math.min(90,num(t.descuento));t.mayor_min=num(t.mayor_min)||'';t.whatsapp=t.whatsapp.replace(/\D/g,'');t.instagram=t.instagram.replace(/^@/,'');
  if(t.whatsapp.length<10)return msj('Revisá el número de WhatsApp: tiene que incluir 549 y la característica.',1);
  hacer(btn,async()=>{await D.guardarTienda(t);aviso='Los datos se guardaron.';await recargar()})}
 if(f.id==='fk'){const m=f.querySelector('.msj'),t=(s,e)=>{m.textContent=s;m.classList.toggle('e',!!e)};btn.disabled=true;t('Probando la conexión con Correo Argentino…');D.guardarCorreo(Object.fromEntries(new FormData(f))).then(r=>{const j=r.ejemplo,y=[j.ca_dom&&`${pesos(j.ca_dom.precio)} a domicilio`,j.ca_suc&&`${pesos(j.ca_suc.precio)} a sucursal`].filter(Boolean).join(' y ');cambios=false;correoV(`Conectado. Prueba a CABA (1000): ${y}. Comparalo con lo que cotiza MiCorreo.`)},e=>{btn.disabled=false;t(e.message,1)})}
 if(f.id==='fz'){juntarZ();const mala=ez.zonas.find(z=>!z.cp||!z.cp.split(',').every(r=>/^\s*\d{4}(\s*-\s*\d{4})?\s*$/.test(r)));if(mala)return msj(`Revisá los códigos postales de ${mala.nombre||'la zona nueva'}. Se escriben así: 1000-1999, 7600.`,1);
  if(!Object.values(ez.metodos).some(m=>m.activo))return msj('Dejá activada al menos una forma de envío.',1);
  hacer(btn,async()=>{await D.guardarEnvios(ez);aviso='Los envíos se guardaron.';await recargar()})}
 if(f.id==='fp')hacer(btn,async()=>{await D.guardarCobros({alias:f.alias.value.trim(),titular:f.titular.value.trim(),banco:f.banco.value.trim(),token:f.token.value.trim()});aviso='Los cobros se guardaron.';ver()});
 if(f.id==='fc'){if(f.nueva.value!==f.otra.value)return msj('Las contraseñas nuevas no coinciden.',1);hacer(btn,async()=>{await O.clave(f.actual.value,f.nueva.value);aviso='La contraseña se cambió.';ver()})}
}
return{abrir};
})();
