/* Conexión con el servidor de Kove. En la tienda carga el catálogo real y envía las compras. */
window.Servidor=async(a,datos,cuerpo)=>{
 let r,j;const post=datos!==undefined||cuerpo;
 try{r=await fetch('api.php?a='+a,post?{method:'POST',headers:{'X-Kove':'1','Content-Type':cuerpo?cuerpo.type:'application/json'},body:cuerpo||JSON.stringify(datos)}:{cache:'no-store'});j=await r.json()}
 catch(e){throw Error('No pudimos conectarnos. Revisá tu internet y probá de nuevo.')}
 if(!r.ok)throw Object.assign(Error(j.error||'Tuvimos un problema. Probá de nuevo.'),{codigo:r.status});
 return j;
};
if(window.Tienda){
 const traer=()=>Servidor('catalogo').then(c=>Tienda.mostrar(c));
 traer().catch(()=>setTimeout(()=>traer().catch(()=>{}),4000));
 window.Comprar={
  abrir(u){const a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';document.body.append(a);a.click();a.remove()},
  mayorista:d=>Servidor('mayorista',d),
  async enviar(d){try{return await Servidor('comprar',{pago:d.pago,metodo:d.metodo,total:d.total,web:d.web,cliente:d.cliente,items:d.items.map(({id,op,q})=>({id,op,q}))})}catch(e){if(e.codigo===409)await traer().catch(()=>{});throw e}},
  // Vuelta de Mercado Pago: el estado lo dice el servidor, no la dirección
  async volver(){const p=new URLSearchParams(location.search),n=p.get('pedido'),k=p.get('k');if(!n||!k)return;
   history.replaceState(null,'',location.pathname);
   try{const r=await Servidor(`pedido&n=${encodeURIComponent(n)}&k=${encodeURIComponent(k)}`);Compra.fin(r);if(r.estado==='pagado')Tienda.vaciar()}
   catch(e){Compra.fin({n,pago:'mp',estado:'pendiente',nota:e.message})}}
 };
}
