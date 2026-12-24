/* Entrada al panel con mail y contraseña */
{
const $=i=>document.getElementById(i),lista=r=>Array.isArray(r)?r:[];
const pedir=async(...x)=>{try{return await Servidor(...x)}catch(e){if(e.codigo===401&&x[0]!=='entrar')login(e.message);throw e}};
const login=m=>{$('panel').innerHTML='';$('entrar').hidden=false;$('le').textContent=m||'';$('fl').elements.mail.focus()};
const Datos={
 leer:()=>pedir('panel').then(c=>({...c,productos:lista(c.productos)})),
 guardarProducto:p=>pedir('producto',p),borrarProducto:p=>pedir('borrar',{id:p.id}),guardarTienda:t=>pedir('tienda',t),guardarEnvios:e=>pedir('envios',e),
 subirFoto:b=>pedir('foto',undefined,b).then(r=>r.foto),
 mayoristas:()=>pedir('mayoristas').then(lista),estadoMayorista:(n,estado)=>pedir('estadom',{n,estado}),
 pedidos:()=>pedir('pedidos').then(lista),estado:(n,estado)=>pedir('estado',{n,estado}),
 cobros:()=>pedir('vercobros'),guardarCobros:c=>pedir('cobros',c)
};
const abrir=()=>{$('entrar').hidden=true;return Panel.abrir($('panel'),Datos,{clave:(actual,nueva)=>pedir('clave',{actual,nueva}),salir:()=>pedir('salir',{}).then(()=>login())})};
$('fl').addEventListener('submit',async e=>{e.preventDefault();const f=e.target,b=f.querySelector('button');b.disabled=true;$('le').textContent='';
 try{await Servidor('entrar',{mail:f.elements.mail.value,clave:f.elements.clave.value});f.reset();await abrir()}catch(x){$('le').textContent=x.message}b.disabled=false});
Servidor('panel').then(abrir,e=>login(e.codigo===401?'':e.message));
}
