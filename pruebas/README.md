# Pruebas (test rigs)

Scripts de prueba automática escritos durante el desarrollo. Son **herramientas de sesión**, no parte del sitio. Usan Playwright (Chromium) y, para las del servidor, PHP + MariaDB.

> Ojo: algunos archivos tienen rutas absolutas de la sesión en la nube
> (`/tmp/claude-0/.../scratchpad` y `/home/user/kove-celulares`). Antes de
> correrlos en otra máquina, ajustá esas rutas.

| Archivo | Qué prueba | Necesita |
|---|---|---|
| `s.js` | Servidor: 62 pruebas (SQLi, precios negativos, stock, CSRF `X-Kove`, login, concurrencia, Mercado Pago simulado, subida de fotos) | `node s.js <carpeta salida>`, con `salida/web` ya armado, MariaDB corriendo y base `kove_t` |
| `fic.js` | Página del producto (ficha): fotos por color, specs, enlaces | sirve el repo en un puerto local |
| `pan.js` | Panel de administración | idem |
| `nue.js` | Catálogo nuevo: 17 equipos, tarjetas sin memoria/color, orden por precio, G17 | idem |
| `cab.js` | Cabeceras (HSTS, CSP) y archivos bloqueados en Apache real | Apache con `AllowOverride All` sirviendo una copia ya instalada por `s.js` |
| `corre.sh` | Corre toda la batería del servidor | mariadbd + `salida/web` + base `kove_t` |

Para armar `salida/web`: `node empaquetar.mjs` desde la raíz del repo.
