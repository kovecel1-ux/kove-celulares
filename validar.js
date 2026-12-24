/* Validación y freno antispam de los formularios de compra y mayorista. El servidor tiene que repetir estos controles. */
{
const num=s=>s.replace(/\D/g,'');
const cuit=s=>{const d=num(s);if(d.length!==11)return false;const r=11-[5,4,3,2,7,6,5,4,3,2].reduce((a,p,i)=>a+p*d[i],0)%11;return(r===11?0:r)===+d[10]};
const reglas={
 nombre:v=>/\p{L}\s+\p{L}/u.test(v)||'Escribí tu nombre y apellido.',
 mail:v=>/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(v)||'Revisá el mail: tiene que tener una arroba y un punto después.',
 tel:v=>/^[\d +()-]+$/.test(v)&&num(v).length>=10&&num(v).length<=13||'Escribí el celular con característica. Ejemplo: 223 555-0100',
 dni:v=>/^[\d.-]+$/.test(v)&&(/^\d{7,8}$/.test(num(v))||cuit(v))||'Revisá el DNI (7 u 8 números) o el CUIT (11 números).',
 cp:v=>/\d{4}/.test(v)||'Escribí los 4 números de tu código postal.'
};
const revisar=c=>{if(!c.name||!c.setCustomValidity||c.type==='radio')return;const v=c.value.trim(),r=v&&reglas[c.name]?.(v);
 c.setCustomValidity(!v&&c.required?'Completá este dato.':typeof r==='string'?r:'')};
const nuestro=f=>f&&(f.id==='x-form'||f.id==='mf');
document.addEventListener('input',e=>{if(nuestro(e.target.form))revisar(e.target)},true);
document.addEventListener('change',e=>{if(nuestro(e.target.form))revisar(e.target)},true);
// Enter también pasa por acá: el navegador hace clic en el botón de enviar.
document.addEventListener('click',e=>{const b=e.target.closest?.('button');if(b?.type==='submit'&&nuestro(b.form))[...b.form.elements].forEach(revisar)},true);

let desde=Date.now(),envios=[];addEventListener('hashchange',()=>{desde=Date.now()});
document.addEventListener('submit',e=>{
 const f=e.target;if(!nuestro(f))return;const a=Date.now();envios=envios.filter(t=>a-t<600000);
 const mal=f.elements.web?.value?'No pudimos enviar el formulario. Escribinos por WhatsApp.':a-desde<3000?'Esperá unos segundos y probá de nuevo.':envios.length>=5?'Hiciste varios intentos seguidos. Esperá unos minutos o escribinos por WhatsApp.':'';
 if(mal){e.preventDefault();e.stopImmediatePropagation();document.getElementById(f.id==='mf'?'me':'x-err').textContent=mal;return}
 envios.push(a);
},true);
}
