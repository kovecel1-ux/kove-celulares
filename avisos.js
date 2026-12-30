/* Aviso de cookies y medición. Google Analytics y el píxel de Meta se cargan solo si hay código y el cliente acepta. */
{
const GA='';    // Google Analytics 4, por ejemplo G-XXXXXXXXXX. Vacío: apagado.
const PIXEL=''; // Píxel de Meta, solo números. Vacío: apagado.
const $=i=>document.getElementById(i),caja=$('aviso'),mide=!!(GA||PIXEL);
// Si se suma una herramienta nueva, se vuelve a pedir permiso
const K='kove-cookies'+(GA&&'-ga')+(PIXEL&&'-px');
const leer=k=>{try{return localStorage.getItem(k)}catch(e){return null}},anotar=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const script=u=>{const s=document.createElement('script');s.async=true;s.src=u;document.head.append(s)};
let activa=false,visto='';

/* Eventos. Se usan los nombres de Google y acá se traducen a los de Meta. Nunca llevan datos personales. */
const META={view_item:'ViewContent',add_to_cart:'AddToCart',begin_checkout:'InitiateCheckout',add_payment_info:'AddPaymentInfo',purchase:'Purchase',generate_lead:'Lead',contacto_whatsapp:'Contact'};
const art=(p,o,q=1)=>({item_id:p.id,item_name:p.nombre,item_brand:p.marca,item_variant:Tienda.nom(o||{}),price:+o?.precio||0,quantity:q});
const carro=()=>Tienda.totales().l.map(x=>art(x.p,x.o,x.q));
const enviar=(evento,d={})=>{
 if(!activa)return;
 if(d.items)d={currency:'ARS',value:d.items.reduce((a,i)=>a+i.price*i.quantity,0),...d};
 if(GA)gtag('event',evento,d);
 if(PIXEL&&META[evento])fbq('track',META[evento],d.value===undefined?{}:{currency:d.currency,value:d.value,...(d.items?.length?{content_type:'product',content_ids:d.items.map(i=>i.item_id),contents:d.items.map(i=>({id:i.item_id,quantity:i.quantity}))}:{})},d.transaction_id?{eventID:d.transaction_id}:{});
};
window.medir=(evento,d={})=>{
 if(!activa)return;
 // Al volver de Mercado Pago el equipo vendido puede figurar sin stock: por eso los artículos se anotan antes de pagar
 if(evento==='add_payment_info'){d={...d,items:carro()};anotar('kove-medida',JSON.stringify(d.items))}
 if(evento==='purchase'){
  if(leer('kove-medido')===d.transaction_id)return; // la misma compra se cuenta una sola vez
  anotar('kove-medido',d.transaction_id);try{d={...d,items:JSON.parse(leer('kove-medida'))||[]}}catch(e){}
 }
 enviar(evento,d);
};
const verEquipo=()=>{
 const id=Ficha.id(),p=id&&Tienda.visibles().find(x=>x.id===id);if(!p){visto='';return}
 if(!activa||visto===id)return;visto=id;enviar('view_item',{items:[art(p,Tienda.elegida(p))]});
};

const cargar=()=>{
 if(!mide||activa)return;activa=true;
 if(GA){window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};
  gtag('js',new Date());gtag('config',GA);script('https://www.googletagmanager.com/gtag/js?id='+GA)}
 if(PIXEL){const f=window.fbq=function(){f.callMethod?f.callMethod.apply(f,arguments):f.queue.push(arguments)};window._fbq=f;f.push=f;f.loaded=true;f.version='2.0';f.queue=[];
  // autoConfig apagado: el píxel no lee solo los botones ni los formularios
  fbq('set','autoConfig',false,PIXEL);fbq('init',PIXEL);fbq('track','PageView');script('https://connect.facebook.net/en_US/fbevents.js')}
};
const elegir=v=>{anotar(K,v);caja.hidden=true;if(v==='si'){cargar();verEquipo()}else if(activa)location.reload()};
const quienes=[GA&&'Google Analytics',PIXEL&&'el píxel de Meta'].filter(Boolean).join(' y ');
$('av-txt').textContent=mide?`Guardamos tu carrito en este navegador. Con tu permiso, también usamos ${quienes} para saber cómo se usa la tienda${PIXEL?' y medir nuestros anuncios':''}.`:'Usamos solo el almacenamiento necesario para recordar tu carrito y tus datos de compra en este navegador.';
$('av-no').hidden=!mide;$('av-si').textContent=mide?'Aceptar':'Entendido';
$('av-si').addEventListener('click',()=>elegir('si'));$('av-no').addEventListener('click',()=>elegir('no'));
$('vercookies').addEventListener('click',()=>{caja.hidden=false;$('av-si').focus()});
if(leer(K)==='si')cargar();caja.hidden=!!leer(K);

document.addEventListener('click',e=>{
 const b=e.target.closest('[data-add]');
 if(b){const[id,...r]=b.dataset.add.split('|'),p=Tienda.visibles().find(x=>x.id===id),o=p?.opciones.find(x=>Tienda.nom(x)===r.join('|'));if(o)enviar('add_to_cart',{items:[art(p,o)]})}
 // isTrusted: el formulario mayorista también abre WhatsApp y ya se cuenta aparte
 if(e.isTrusted&&e.target.closest('a[href^="https://wa.me/"]'))enviar('contacto_whatsapp');
});
addEventListener('hashchange',()=>{verEquipo();if(location.hash==='#compra'){const items=carro();if(items.length)enviar('begin_checkout',{items})}});
Tienda.alMostrar(verEquipo);
}
