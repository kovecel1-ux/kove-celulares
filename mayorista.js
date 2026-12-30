/* Página mayorista: guarda el formulario para el panel y abre WhatsApp con el pedido escrito */
{
const $=i=>document.getElementById(i),{h}=Tienda,f=$('mf'),campos=['nombre','negocio','tipo','tel','ciudad','nota'];let enviando=false;
try{const v=JSON.parse(sessionStorage.getItem('kove-mayor')||'{}');campos.forEach(k=>{if(v[k])f.elements[k].value=v[k]})}catch(e){}
const guardar=()=>{try{sessionStorage.setItem('kove-mayor',JSON.stringify(Object.fromEntries(campos.map(k=>[k,f.elements[k].value]))))}catch(e){}};
const minimo=()=>{const m=+Tienda.tienda().mayor_min||0;$('mmin').hidden=!m;$('mmin').textContent=m?`Compra mínima: ${m} equipos`:''};
const texto=d=>`Hola Kove, quiero precios por mayor.\nNombre: ${d.nombre}\n${d.negocio?`Negocio: ${d.negocio}\n`:''}Tipo: ${d.tipo}\nCiudad: ${d.ciudad}\nCelular: ${d.tel}${d.nota?`\nBusco: ${d.nota}`:''}`;
f.addEventListener('input',guardar);
f.addEventListener('submit',async e=>{
 e.preventDefault();if(enviando)return;const b=f.querySelector('.btn'),t=b.querySelector('span'),er=$('me');er.textContent='';
 const d={...Object.fromEntries(campos.map(k=>[k,f.elements[k].value.trim()])),web:f.elements.web.value},url=Tienda.wa(texto(d));
 enviando=true;b.disabled=true;t.textContent='Abriendo WhatsApp…';let mal='';
 // Si los datos están mal, se avisa. Si falla otra cosa, igual se abre WhatsApp para no perder al cliente.
 try{await Comprar.mayorista(d)}catch(x){if(x.codigo===400)mal=x.message}
 enviando=false;b.disabled=false;t.textContent='Pedir precios';
 if(mal){er.textContent=mal;return}
 window.medir?.('generate_lead',{tipo:'mayorista'});
 $('mok').innerHTML=`<h1>¡Gracias, ${h(d.nombre.split(' ')[0])}!</h1><p>Se abrió WhatsApp con tu pedido escrito: solo falta que toques enviar. Si no se abrió, usá este botón.</p><div class="mb"><a class="btn" target="_blank" rel="noopener" href="${h(url)}">Abrir WhatsApp</a><button class="btn o" type="button" id="motra">Volver al formulario</button></div>`;
 f.hidden=true;$('mok').hidden=false;scrollTo({top:0,behavior:'instant'});f.elements.nota.value='';guardar();
 $('motra').addEventListener('click',()=>{$('mok').hidden=true;f.hidden=false});
 Comprar.abrir(url);
});
$('mv').addEventListener('click',()=>{location.hash='equipos'});
addEventListener('hashchange',()=>{if(location.hash==='#mayorista'){$('mok').hidden=true;f.hidden=false}});
Tienda.alMostrar(minimo);minimo();
}
