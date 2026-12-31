// Antes de publicar: node revisar.mjs. Busca enlaces rotos, imágenes sin texto alternativo y datos sin completar.
import {readFileSync as leer,existsSync as hay,readdirSync} from 'node:fs';import {createHash} from 'node:crypto';
const html=readdirSync('.').filter(f=>f.endsWith('.html')),mal=[],falta=new Set();
for(const f of [...html,'robots.txt','sitemap.xml']){const t=leer(f,'utf8');if(t.includes('https://DOMINIO'))falta.add(`${f}: dominio`);for(const m of t.matchAll(/\[COMPLETAR: ([^\]]+)\]/g))falta.add(`${f}: ${m[1]}`)}
for(const f of html){
 const t=leer(f,'utf8');
 for(const [,x] of t.matchAll(/<script>([\s\S]*?)<\/script>/g))if(!leer('.htaccess','utf8').includes(createHash('sha256').update(x).digest('base64')))mal.push(`${f}: el script escrito adentro no está permitido en la CSP de .htaccess`);
 if(!/<title>[^<]+</.test(t)||!/name="description"/.test(t))mal.push(`${f}: falta título o descripción`);
 for(const [img] of t.matchAll(/<img[^>]*>/g))if(!/\salt="/.test(img))mal.push(`${f}: imagen sin alt ${img}`);
 const usos=[...t.matchAll(/\s(?:href|src)="([^"]+)"/g)].map(m=>m[1]).concat([...t.matchAll(/srcset="([^"]+)"/g)].flatMap(m=>m[1].split(',').map(x=>x.trim().split(' ')[0])));
 for(const u of usos){if(/^(https?:|mailto:|data:)/.test(u))continue;
  const [r,id]=u.replace(/^\/|^\.\//,'').replace(/\?[^#]*/,'').split('#'),d=r||(u.startsWith('#')?f:'index.html');
  if(!hay(d))mal.push(`${f}: enlace roto ${u}`);else if(id&&!leer(d,'utf8').includes(`id="${id}"`))mal.push(`${f}: no existe #${id} en ${d}`)}
}
if(falta.size)console.log('Falta completar:\n '+[...falta].join('\n '));
console.log(mal.length?'Errores:\n '+mal.join('\n '):'Sin enlaces rotos ni imágenes sin texto alternativo.');
process.exit(mal.length||falta.size?1:0);
