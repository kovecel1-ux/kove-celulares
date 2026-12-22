/* Banners: rotan solos cada 5 segundos. En el celular también se pueden deslizar con el dedo. */
{
const p=document.getElementById('pista'),n=p.children.length,quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
const copia=p.children[0].cloneNode(true);copia.setAttribute('aria-hidden','true');copia.tabIndex=-1;p.append(copia);
let ultimo=Date.now(),t;
const aca=()=>Math.round(p.scrollLeft/(p.clientWidth||1));
const ir=(i,suave)=>p.scrollTo({left:i*p.clientWidth,behavior:suave&&!quieto?'smooth':'instant'});
p.addEventListener('scroll',()=>{clearTimeout(t);t=setTimeout(()=>{if(aca()===n)ir(0)},140)},{passive:true});
for(const e of['touchstart','touchend'])p.addEventListener(e,()=>{ultimo=Date.now()},{passive:true});
addEventListener('resize',()=>ir(aca()%n));
setInterval(()=>{if(document.hidden||!p.clientWidth||Date.now()-ultimo<5000)return;ultimo=Date.now();if(aca()>=n)ir(0);ir(aca()+1,true)},200);
}
