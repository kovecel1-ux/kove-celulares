/* Vista previa en Claude: los cambios se guardan en la base privada de esta página */
window.Datos=(()=>{
let db;const ini=async()=>db||(db=await window.claude?.use?.('db'))||null;
const pide=async()=>{const d=await ini();if(!d)throw Error('Para guardar, abrí esta página con tu cuenta de Claude.');return d};
const limite=p=>Promise.race([p,new Promise((_,n)=>setTimeout(()=>n(Error('Está tardando demasiado. Probá de nuevo.')),12000))]);
const limpio=o=>JSON.parse(JSON.stringify(o));
return{
 async leer(){const d=await pide(),[ps,t,en]=await limite(Promise.all([d.collection('productos').get(),d.doc('tienda/datos').get(),d.doc('tienda/envios').get()]));
  const m=new Map(Tienda.base.productos.map(p=>[p.id,p]));ps.docs.forEach(s=>m.set(s.id,{...s.data(),id:s.id}));
  return{tienda:{...Tienda.base.tienda,...(t.exists?t.data():{})},envios:limpio(en.exists?en.data():Tienda.base.envios),productos:limpio([...m.values()].filter(p=>!p.borrado))}},
 async guardarProducto(p){await limite((await pide()).doc('productos/'+p.id).set(limpio(p)))},
 async borrarProducto(p){await limite((await pide()).doc('productos/'+p.id).set({borrado:true,nombre:p.nombre}))},
 async guardarTienda(t){await limite((await pide()).doc('tienda/datos').set(t))},
 async guardarEnvios(e){await limite((await pide()).doc('tienda/envios').set(limpio(e)))},
 async subirFoto(b){const a=await window.claude?.use?.('assets');if(!a)throw Error('Solo quien edita la página puede subir fotos.');return'/_blob/'+(await a.upload(b)).id},
 async mayoristas(){const r=await limite((await pide()).collection('mayoristas').get());return r.docs.map(s=>s.data()).sort((a,b)=>b.fecha<a.fecha?-1:1)},
 async guardarMayorista(p){await limite((await pide()).doc('mayoristas/'+p.n).set(limpio(p)))},
 async estadoMayorista(n,e){await limite((await pide()).doc('mayoristas/'+n).update({estado:e}))},
 async pedidos(){const r=await limite((await pide()).collection('pedidos').get());return r.docs.map(s=>s.data()).sort((a,b)=>b.fecha<a.fecha?-1:1)},
 async guardarPedido(p){await limite((await pide()).doc('pedidos/'+p.n).set(limpio(p)))},
 async estado(n,e){await limite((await pide()).doc('pedidos/'+n).update({estado:e}))}
}})();
