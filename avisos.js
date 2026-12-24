/* Aviso de cookies y analítica. Google Analytics se carga solo si hay código y el cliente acepta. */
{
const GA=''; // Código de Google Analytics 4, por ejemplo G-XXXXXXXXXX. Vacío: no se mide nada.
const $=i=>document.getElementById(i),caja=$('aviso'),K='kove-cookies'+(GA&&'-ga');
const leer=()=>{try{return localStorage.getItem(K)}catch(e){return null}};
let activa=false;
const cargar=()=>{if(!GA||activa)return;activa=true;
 window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};
 gtag('js',new Date());gtag('config',GA);
 const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+GA;document.head.append(s)};
window.medir=(evento,datos)=>{if(activa)gtag('event',evento,datos)};
const elegir=v=>{try{localStorage.setItem(K,v)}catch(e){}caja.hidden=true;if(v==='si')cargar();else if(activa)location.reload()};
$('av-txt').textContent=GA?'Guardamos tu carrito en este navegador. Con tu permiso, también usamos Google Analytics para saber cómo se usa la tienda.':'Usamos solo el almacenamiento necesario para recordar tu carrito y tus datos de compra en este navegador.';
$('av-no').hidden=!GA;$('av-si').textContent=GA?'Aceptar':'Entendido';
$('av-si').addEventListener('click',()=>elegir('si'));$('av-no').addEventListener('click',()=>elegir('no'));
$('vercookies').addEventListener('click',()=>{caja.hidden=false;$('av-si').focus()});
if(leer()==='si')cargar();caja.hidden=!!leer();
$('list').addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(b)medir('add_to_cart',{items:[{item_id:b.dataset.add}]})});
addEventListener('hashchange',()=>{if(location.hash==='#compra')medir('begin_checkout')});
}
