// Arma la web final: node empaquetar.mjs. Deja salida/kove-web.zip, listo para subir al hosting, y muestra el código de instalación.
import {readFileSync as leer,writeFileSync as escribir,rmSync,mkdirSync,cpSync} from 'node:fs';import {execFileSync as correr} from 'node:child_process';import {randomInt} from 'node:crypto';
const S='salida/web',cosas=['index.html','privacidad.html','terminos.html','404.html','panel.html','legal.css','entrar.css','tienda.js','banners.js','mayorista.js','ficha.js','compra.js','validar.js','avisos.js','panel.js','web.js','admin.js','api.php','instalar.php','.htaccess','robots.txt','sitemap.xml','favicon.ico','img','fuentes','fotos/.htaccess','privado/.htaccess','privado/lib.php','privado/tablas.sql'];
correr('node',['revisar.mjs'],{stdio:'inherit'});
rmSync(S,{recursive:true,force:true});rmSync('salida/kove-web.zip',{force:true});mkdirSync(S,{recursive:true});for(const c of cosas)cpSync(c,`${S}/${c}`,{recursive:true});rmSync(`${S}/img/subidas`,{recursive:true,force:true});
let h=leer('index.html','utf8');const n=h.replace(/<!--PREVIA-->[\s\S]*?<!--\/PREVIA-->/,'<script src="web.js"></script>');if(n===h)throw Error('No encontré el bloque PREVIA');escribir(`${S}/index.html`,n);
const L='ABCDEFGHJKMNPQRSTUVWXYZ23456789',cod=[0,1,2].map(()=>Array.from({length:4},()=>L[randomInt(L.length)]).join('')).join('-');
escribir(`${S}/privado/codigo.php`,`<?php\nreturn '${cod}';\n`);
correr('zip',['-qr','../kove-web.zip','.'],{cwd:S});console.log('salida/kove-web.zip listo. Código de instalación: '+cod);
