/* Solo en la vista previa: precios de ejemplo, compra simulada y botón Panel para quien puede editar */
const enviosEj=E=>E.zonas.some(z=>Object.values(z.precios).some(x=>x!==''))?E:{...E,ejemplo:true,zonas:E.zonas.map((z,i)=>({...z,precios:{ca_suc:10000+i*2000,an_suc:11000+i*2000,ca_dom:14000+i*2000,an_dom:15000+i*2000}}))};
const EJ={"note15pro":["8/256 8/512","Negro,Titanio,Celeste"],"a17":["4/128","Negro,Gris,Celeste"],"a16-5g":["4/128 8/256","Verde claro,Negro,Gris"],"g15":["4/128","Gris,Verde,Naranja"],"note17":["6/128 8/256","Negro,Celeste,Violeta"],"a37":["8/256","Verde,Negro,Violeta,Blanco"],"note15":["6/128 8/256","Negro,Celeste,Violeta,Verde"],"g05":["4/64","Verde,Rojo"],"a07":["4/64 4/128","Negro,Violeta,Verde"],"redmi15c":["4/128 4/256","Negro,Azul,Verde,Rosa"],"a06":["4/64 4/128","Celeste,Negro,Verde"],"c85":["6/128 8/256","Negro,Verde,Violeta"],"a16":["4/128","Negro,Gris,Verde"],"c71":["3/64 4/128","Negro,Azul,Dorado"],"pad2":["4/128 8/256","Gris grafito,Verde,Violeta"],"g17":["4/128 4/256","Azul,Celeste,Rosa"],"g06":["4/64","Verde azulado,Naranja,Verde"]};
const opcionesEj=(id,precio)=>{const[m,c]=EJ[id]||['4/128','Negro'];return m.split(' ').flatMap((x,i)=>c.split(',').map(color=>({ram:x.split('/')[0],gb:x.split('/')[1],color,precio:precio+i*60000,stock:''})))};
const conEjemplos=c=>({...c,envios:enviosEj(c.envios),pagos:{transferencia:true,mp:true,previa:true},productos:c.productos.map((p,i)=>(p.opciones||[]).some(o=>+o.precio)?p:{...p,ejemplo:true,opciones:opcionesEj(p.id,[900000,600000,700000,800000,500000,650000,400000,450000][i%8])})});
Tienda.mostrar(conEjemplos(Tienda.base));
window.Comprar={edita:false,abrir(u){const a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';document.body.append(a);a.click();a.remove()},async mayorista(d){
 const p={...d,items:[],n:'M'+String(Date.now()).slice(-5),fecha:new Date().toISOString(),estado:'nueva'};delete p.web;if(Comprar.edita)await Datos.guardarMayorista(p);
 return{n:p.n}},async enviar(d){
 const p={n:'P'+String(Date.now()).slice(-6),fecha:new Date().toISOString(),estado:d.pago==='mp'?'pagado':'pendiente',pago:d.pago,total:d.total,envio:d.envio,metodo:d.envioNombre,cliente:d.cliente,items:d.items};
 if(Comprar.edita)await Datos.guardarPedido(p);
 return{...p,datos:{alias:'Acá va el alias de Kove'},nota:d.pago==='mp'?'Compra de prueba. En la web final, antes de esta pantalla se abre Mercado Pago para pagar.':'Compra de prueba: no hay que transferir nada.'};
}};
(async()=>{
const $=i=>document.getElementById(i),tienda=['.tira','header','main','footer','#wa-fijo'].map(q=>document.querySelector(q));
const traer=async()=>{try{Tienda.mostrar(conEjemplos(await Datos.leer()))}catch(e){}};
traer();
const u=await window.claude?.use?.('user');
if(!((await u?.canEdit?.())??false))return;
Comprar.edita=true;$('irpanel').hidden=false;
$('irpanel').addEventListener('click',async()=>{if(!window.Panel)await new Promise((s,n)=>{const e=document.createElement('script');e.src='panel.js';e.onload=s;e.onerror=n;document.head.append(e)});tienda.forEach(x=>x.hidden=true);$('compra').hidden=$('mayorista').hidden=$('ficha').hidden=true;$('panel').hidden=false;scrollTo({top:0,behavior:'instant'});
 Panel.abrir($('panel'),Datos,{nota:'Vista de prueba: acá entrás directo porque sos el dueño de la página. En la web final, esta pantalla pide mail y contraseña.',verTienda(){$('panel').hidden=true;$('panel').innerHTML='';tienda.forEach(x=>x.hidden=false);if(['#compra','#mayorista'].includes(location.hash))location.hash='equipos';else Compra.ruta();scrollTo({top:0,behavior:'instant'});traer()}})});
})();
