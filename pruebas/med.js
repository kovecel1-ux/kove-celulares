// Medición (avisos.js) con códigos de mentira y servidor simulado: node pruebas/med.js. No sale nada a internet.
const {chromium,devices}=require('playwright'),fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..'),O='https://kovecel.com.ar',lee=f=>fs.readFileSync(path.join(R,f));
const TIPO={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',png:'image/png',svg:'image/svg+xml',woff2:'font/woff2'};
let mal=0;const ok=(c,t,x='')=>{if(!c)mal++;console.log(c?'  ok ':'  MAL',t,c?'':JSON.stringify(x))};
const base=JSON.parse(lee('index.html').toString().match(/id="cat">([\s\S]*?)<\/script>/)[1]);
const catalogo=stock=>{const c=structuredClone(base);c.pagos={transferencia:true,mp:true};for(const p of c.productos)if(p.id==='a07')p.opciones=[{ram:'4',gb:'64',color:'Negro',precio:387920,stock}];return c};
async function abrir(b,ids,opc={}){
 const cx=await b.newContext(opc),st={stock:1,afuera:[],err:[],pedido:null};
 await cx.route('**/*',r=>{const u=new URL(r.request().url());
  if(u.origin!==O){st.afuera.push(u.href);return u.hostname.includes('mercadopago')?r.fulfill({contentType:'text/html',body:'MP'}):r.abort()}
  if(u.pathname==='/api.php'){const a=u.search.slice(3).split('&')[0],j=x=>r.fulfill({json:x});
   if(a==='catalogo')return j(catalogo(st.stock));if(a==='mayorista')return j({ok:true});
   if(a==='comprar'){const d=r.request().postDataJSON();st.stock=0;return j(d.pago==='mp'?{pagar:'https://www.mercadopago.com.ar/checkout'}:{n:'P111111',pago:'transferencia',estado:'pendiente',total:d.total,datos:{alias:'kove'}})}
   if(a==='pedido')return j({n:'P222222',pago:'mp',estado:st.pedido||'pagado',total:387920});return r.fulfill({status:404,json:{}})}
  let f=u.pathname==='/'?'index.html':u.pathname.slice(1);if(!fs.existsSync(path.join(R,f)))return r.fulfill({status:404,body:''});
  let t=lee(f);if(f==='index.html')t=t.toString().replace(/<!--PREVIA-->[\s\S]*?<!--\/PREVIA-->/,'<script src="web.js"></script>');
  if(f==='avisos.js')t=t.toString().replace("GA=''",`GA='${ids[0]}'`).replace("PIXEL=''",`PIXEL='${ids[1]}'`);
  return r.fulfill({contentType:TIPO[f.split('.').pop()]||'application/octet-stream',body:t})});
 const p=await cx.newPage();p.setDefaultTimeout(6000);p.on('pageerror',e=>st.err.push(e.message));
 const ga=()=>p.evaluate(()=>(window.dataLayer||[]).map(a=>[...a]).filter(a=>a[0]==='event').map(a=>[a[1],a[2]]));
 const px=()=>p.evaluate(()=>(window.fbq?.queue||[]).map(a=>[...a]));
 const ir=async u=>{await p.goto(O+u);await p.waitForFunction(()=>Tienda.pagos().mp)};
 return{cx,p,st,ga,px,ir};
}
const nombres=l=>l.map(x=>x[0]).join();
async function comprar(p,pago){
 await p.evaluate(()=>location.hash='equipo-a07');await p.click('#fi-add');await p.click('#send');await p.waitForSelector('#x-form');
 for(const[k,v]of Object.entries({nombre:'Ana Prueba',mail:'ana@example.com',tel:'223 555 0100',dni:'30111222',cp:'7600',calle:'Falsa',numero:'123',ciudad:'Mar del Plata'}))await p.fill('#x-'+k,v);
 await p.selectOption('#x-prov','Buenos Aires');await p.check('#x-pg-'+pago);await p.waitForTimeout(3100); /* freno antispam */await p.click('#x-ok');
}
const fin=async p=>{try{await p.waitForSelector('.fin')}catch(e){throw Error('no terminó la compra: '+await p.locator('.err').allInnerTexts()+' / '+await p.evaluate(()=>[...document.querySelectorAll('#x-form :invalid')].map(x=>x.id+':'+x.validationMessage).join()))}};
const PERS=/ana|example|0100|30111222|Falsa|secreto/i;
(async()=>{const b=await chromium.launch();
for(const[n,o]of[['pc',{viewport:{width:1280,height:900}}],['cel',devices['iPhone 13']]]){
 let s=await abrir(b,['',''],o);await s.ir('/');ok(await s.p.locator('#av-no').isHidden()&&(await s.p.innerText('#av-si'))==='Entendido',n+' sin códigos: aviso de siempre');
 await s.p.click('#av-si');await comprar(s.p,'transferencia');await fin(s.p);const wa=new URL(await s.p.locator('.fin a.btn',{hasText:'Enviar comprobante'}).getAttribute('href'));ok(wa.host==='wa.me'&&wa.pathname==='/'+base.tienda.whatsapp&&/pedido P111111 por \$\s290\.940/.test(wa.searchParams.get('text')),n+' Enviar comprobante abre WhatsApp con el pedido',wa.href);await s.p.screenshot({path:`${process.env.FOTOS||require('os').tmpdir()}/fin-${n}.png`});ok(!s.st.afuera.length,n+' sin códigos: no carga nada de afuera',s.st.afuera);ok(!s.st.err.length,n+' sin errores',s.st.err);await s.cx.close();

 s=await abrir(b,['G-PRUEBA','123'],o);await s.ir('/');ok((await s.p.innerText('#av-txt')).includes('Google Analytics y el píxel de Meta'),n+' el aviso nombra las dos');
 await s.p.screenshot({path:`${process.env.FOTOS||require('os').tmpdir()}/aviso-${n}.png`});
 await s.p.click('#av-no');await comprar(s.p,'transferencia');await fin(s.p);ok(!s.st.afuera.length,n+' si rechaza no se mide nada',s.st.afuera);await s.cx.close();

 s=await abrir(b,['G-PRUEBA','123'],o);await s.ir('/#equipo-a07');ok(!s.st.afuera.length,n+' antes de aceptar no se carga nada');await s.p.click('#av-si');
 ok(nombres(await s.ga())==='view_item',n+' al aceptar cuenta el equipo abierto',await s.ga());await comprar(s.p,'transferencia');await fin(s.p);
 let g=await s.ga(),x=await s.px();ok(nombres(g)==='view_item,add_to_cart,begin_checkout,add_payment_info,purchase',n+' transferencia: recorrido completo',nombres(g));
 const c=g.at(-1)[1];ok(c.transaction_id==='P111111'&&c.currency==='ARS'&&c.value===290940&&c.items[0]?.item_id==='a07',n+' la venta lleva pedido, importe y equipo',c);
 ok(x.filter(e=>e[0]==='track').map(e=>e[1]).join()==='PageView,ViewContent,AddToCart,InitiateCheckout,AddPaymentInfo,Purchase',n+' Meta recibe lo mismo',x);
 ok(x[0].join()==='set,autoConfig,false,123',n+' píxel sin lectura automática',x[0]);ok(!PERS.test(JSON.stringify([g,x])),n+' sin datos personales');ok(!s.st.err.length,n+' sin errores',s.st.err);await s.cx.close();

 s=await abrir(b,['G-PRUEBA','123'],o);await s.ir('/');await s.p.click('#av-si');await comprar(s.p,'mp');await s.p.waitForURL(/mercadopago/);
 s.st.pedido='pendiente';await s.ir('/?pedido=P222222&k=secreto');await fin(s.p);ok(!nombres(await s.ga()).includes('purchase'),n+' MP sin aprobar no cuenta como venta');
 s.st.pedido='pagado';await s.ir('/?pedido=P222222&k=secreto');await fin(s.p);g=await s.ga();const m=g.find(e=>e[0]==='purchase')?.[1];
 ok(m?.value===387920&&m.items[0]?.item_id==='a07',n+' MP aprobado lleva el equipo aunque quede sin stock',m);ok(!(await s.p.evaluate(()=>location.href)).includes('secreto'),n+' la clave del pedido no queda en la dirección');
 await s.ir('/?pedido=P222222&k=secreto');await fin(s.p);ok(!nombres(await s.ga()).includes('purchase'),n+' volver a abrir el pedido no lo cuenta dos veces');
 await s.ir('/#mayorista');for(const[k,v]of Object.entries({nombre:'Ana Prueba',tel:'2235550100',ciudad:'Mar del Plata'}))await s.p.fill(`#mf [name=${k}]`,v);
 await s.p.evaluate(()=>{const t=document.querySelector('#mf [name=tipo]');if(t.tagName==='SELECT')t.value=[...t.options].find(o=>o.value).value});await s.p.waitForTimeout(3100);await s.p.click('#mf .btn');await s.p.waitForSelector('#mok h1');
 ok(nombres(await s.ga())==='generate_lead',n+' mayorista cuenta una sola consulta',await s.ga());ok(!s.st.err.length,n+' sin errores',s.st.err);await s.cx.close();
}
await b.close();console.log('MAL:',mal);process.exit(mal?1:0)})().catch(e=>{console.log(e.message);process.exit(1)});
