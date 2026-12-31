# TRASPASO — Kove celulares

Documento para continuar el trabajo en una sesión nueva sin perder nada.
Última actualización: 2026-12-30.

---

## 1. Qué es el proyecto

**Kove celulares** es una tienda online de celulares (venta minorista y
mayorista), de Argentina (zona Mar del Plata). La atiende una sola persona.

- **Front** estático: `index.html` + JavaScript. El catálogo va dentro de
  `index.html`, en `<script type="application/json" id="cat">`.
- **Servidor** PHP 8 / MySQL (MariaDB). Entrada única `api.php?a=accion`,
  biblioteca en `privado/lib.php`, configuración generada al instalar en
  `privado/config.php` (no está en el repo).
- **Empaquetado**: `node empaquetar.mjs` genera `salida/web` y
  `salida/kove-web.zip` (lo que se sube al hosting) e imprime un código de
  instalación nuevo cada vez.
- **Hosting**: DonWeb (panel Ferozo). Dominio **kovecel.com.ar**.
- **Repo**: https://github.com/kovecel1-ux/kove-celulares (rama principal `main`).

---

## 2. Estado: qué está hecho

- Tienda completa: 17 productos, página propia por equipo, galería de fotos,
  foto que cambia según el color elegido, carrito, formulario mayorista y panel
  de administración.
- Se agregó el **Moto G17** y se sacaron las opciones de memoria/color de abajo
  del título en las tarjetas (ahora van en la página del producto).
- **El sitio está PUBLICADO y funcionando en https://kovecel.com.ar**, con el
  candado (SSL de Let's Encrypt) activo y el instalador ya borrado.
  La tienda está instalada (hay `privado/config.php` en el servidor).
- Se sumó al `.htaccess` una regla que puso el hosting para forzar HTTPS
  (commit `13cb56e` en `main`). El `.htaccess` del repo coincide con el del
  servidor (1258 bytes).
- Se hizo una **prueba de seguridad** (copia local + sitio en vivo): sin fallas.
  Archivos privados bloqueados, SQLi/XSS rechazados, CSRF y rate-limit OK,
  cookies seguras. Detalle más abajo.
- **Planilla de precios de venta** con comparación de Mercado Libre:
  `precios_smartphones_kove.xlsx` (ya no está en el repositorio: tiene precios de compra).
- Se activó la skill **Instagram Posting Agent (Ryze)** en la cuenta (crea
  posts, carruseles, Reels, historias, plan semanal; todavía no publica sola).

### Último estado del sitio en vivo (al 2026-12-30)
- 17 productos, pero **todos con opciones vacías**: todavía no tienen precio ni
  stock cargados.
- Envíos: precios vacíos en las 5 zonas.
- Pagos: transferencia y Mercado Pago **sin activar**.

---

## 3. Pendientes (en orden)

1. **Cargar precios y stock de los 9 celulares en el panel.** Hay un comando
   listo para pegarle a Claude en Chrome (ver sección 7). Regla: **stock solo en
   el color que aparece en el nombre**; los demás colores quedan sin stock.
2. **Cargar costos de envío** por zona en el panel.
3. **Activar formas de pago**: transferencia y Mercado Pago. El token de Mercado
   Pago se carga **solo desde el panel**, nunca en el chat ni en el repo.
4. **Compra de prueba** con monto chico: verificar que funcionen el cobro de
   Mercado Pago y los mails (todavía no se probaron de verdad; necesitan la
   tienda online con pagos activos).
5. (Opcional) Armar la **semana de Instagram** con Ryze, usando las fotos que ya
   están en `img/`.
6. (Opcional) **Google Analytics** en la página y **Perfil de Empresa en Google**.

---

## 4. Decisiones tomadas y por qué

- **Precio de venta = (precio de compra en US$ × 1780) + 12.000 + 60.000.**
  Fórmula que dio la persona. El resultado queda en **pesos argentinos**
  (se verificó que los montos cierran como ARS, no como guaraníes).
- **Mercado Libre**: para comparar se usa el **"Mejor precio"** de vendedores con
  reputación o FULL, **no** las ofertas más baratas de vendedores flojos (eso
  infla falsamente lo barato). El Poco C71 quedó confirmado desde una captura
  de la persona ($331.199).
- **Stock solo en el color del nombre**: si el equipo dice "black", solo se
  habilita negro; el resto de colores queda sin stock / no disponible.
- **Samsung A37 = verde** (lo confirmó la persona; en el sistema del proveedor
  figuraba como "GREY GREEN").
- Se **sacó memoria y color de las tarjetas** del catálogo (van en la página del
  producto) para que el botón no agregue un color al azar al carrito.
- **No se commitean secretos**: `privado/config.php` y `privado/codigo.php` están
  en `.gitignore`; en el repo solo va el esquema `privado/tablas.sql`.
- La planilla de precios se rehízo **varias veces** a pedido de la persona
  (columna de Mercado Libre con mejores precios reales y con hipervínculos).

---

## 5. Preferencias de la persona

- Escribe en **español rioplatense**. Prefiere respuestas **cortas, claras y en
  trato neutro (they/them)**.
- **Carga a mano** los precios, el stock y los envíos desde el panel (no se
  hardcodean en el repo).
- Mantiene el **diseño y los banners originales**: no rediseñar.
- Fondos de fotos variados sin repetir mucho.
- Fotos por **modelo + color** compuestas sobre los **fondos texturados de Kove**.
- **Nunca inventar ni recolorear un color**; nunca sacar la marca de agua de
  otra web.
- En los textos legales, **razón social, CUIT y domicilio van quitados**.
- Pidió instalar skills de Instagram / "agente". Se activó **Ryze**. Un control
  de seguridad frenó la instalación de `find-skills` por `npx`/subida; quedó sin
  instalar (ver sección 8).

---

## 6. Links importantes

- **Tienda (en vivo)**: https://kovecel.com.ar
- **Panel de administración**: https://kovecel.com.ar/panel.html
- **Repo**: https://github.com/kovecel1-ux/kove-celulares
- **Artefacto "Kove vista previa"** (vista previa en Claude, privada del dueño):
  https://claude.ai/artifact/7nYRW3QbQnqH6AHJJh7rhW
  (slug `36f2aa97-1911-4965-b8ac-eb8167f63161`). Tiene base de datos con
  colecciones `productos` y `tienda` (ambas estaban vacías).
- **Hosting**: DonWeb → panel Ferozo (administrador de archivos, SSL, base de datos).

---

## 7. Cómo probar la tienda

### En vivo
- Abrir https://kovecel.com.ar (catálogo) y https://kovecel.com.ar/panel.html
  (entra el dueño con su mail y contraseña).

### Local (desarrollo)
1. `node revisar.mjs` — chequea enlaces rotos / imágenes sin alt.
2. `node empaquetar.mjs` — genera `salida/web` y `salida/kove-web.zip`, e imprime
   un **código de instalación nuevo**.
3. Servir `salida/web` con PHP 8 + MySQL. Crear una base vacía y un usuario.
4. Abrir `instalar.php` **una sola vez** con ese código; elegir mail y contraseña.
5. Usar `api.php?a=catalogo`, el panel, etc.

### Pruebas automáticas
Están en la carpeta **`pruebas/`** (ver `pruebas/README.md`). Son rigs de
Playwright + PHP/MariaDB. **Tienen rutas absolutas de la sesión en la nube**;
ajustarlas antes de correrlas en otra máquina.
- `s.js`: 62 pruebas del servidor (SQLi, precios/stock, CSRF, login, Mercado Pago
  simulado, subida de fotos). Pasaban 62/62.
- `fic.js`, `pan.js`, `nue.js`: página del producto, panel y catálogo nuevo.
- `corre.sh`: corre la batería del servidor.

### Resumen de la prueba de seguridad (sin fallas encontradas)
Archivos privados (config.php, codigo.php, lib.php, .git, backups) → bloqueados
(403/404). SQLi/XSS → rechazados o escapados. POST sin cabecera `X-Kove` → 403.
Fuerza bruta de login → corta a los 8 intentos (429). Precios negativos /
descuentos imposibles → recortados. Subir PHP disfrazado de foto → rechazado o
reescrito sin código. Cookies con Secure+HttpOnly+SameSite. Métodos PUT/DELETE/
TRACE → 405. Catálogo público no filtra el token de Mercado Pago.
Nota honesta: se probó el **código** del sitio, no la infraestructura del hosting
(eso es de DonWeb). El cobro real de Mercado Pago y los mails no se probaron en
vivo (necesitan la tienda con pagos activos).

---

## 8. Accesos que hacen falta (NO guardar los valores acá)

Para seguir, la próxima sesión / la persona necesita tener a mano (sin pegarlos
en el chat ni en el repo):

- **DonWeb (panel Ferozo)**: usuario y contraseña del hosting. Para subir
  archivos, SSL y base de datos. Lo opera la persona o Claude en Chrome.
- **Panel de la tienda**: mail + contraseña del dueño (https://kovecel.com.ar/panel.html).
- **Mercado Pago**: access token de producción. Se carga **solo en el panel**.
- **Base de datos MySQL**: usuario y clave (quedan en `privado/config.php`,
  generado al instalar, fuera del repo).
- **Código de instalación**: lo imprime `empaquetar.mjs` al correr. No se guarda
  en el repo. Solo hace falta si se reinstala desde cero.
- **Google Drive**: carpeta con los **fondos texturados de Kove**, necesaria para
  regenerar fotos de producto.
- **Cuenta de Instagram** de Kove: para que las skills de Instagram publiquen
  (hoy Ryze solo arma el contenido).

### Sobre skills de Instagram
- **Ryze** (Instagram Posting Agent) quedó **activada** en la cuenta.
- Se evaluaron otras del directorio de Claude (RIA Systems para DMs, Metricool,
  etc.) — quedaron como opción, sin instalar.
- `find-skills` (de Vercel, para buscar/instalar skills): **no se instaló**. Un
  control de seguridad frenó la instalación automática. Si se quiere, la agrega
  la persona desde su cuenta de Claude (subir la skill) o en su propia compu.

---

## 9. Estado del repositorio y archivos

### Incluido en esta rama (`traspaso-tienda`)
- `TRASPASO.md` (este archivo).
- `precios_smartphones_kove.xlsx` (planilla de precios + Mercado Libre; la guarda la persona, no va al repositorio).
- `pruebas/` (rigs de prueba + README).
- Todo lo que ya estaba en `main` (el sitio completo, fotos en `img/`, etc.).

### Quedó AFUERA del repo (y por qué)
Todo esto está en `salida/`, que está en `.gitignore` (son archivos generados):
- `salida/kove-web.zip` — paquete instalable. **Se regenera** con
  `empaquetar.mjs`. Ya se le envió a la persona por el chat.
- `salida/fotos-1..5-*.zip` — 5 zips con la biblioteca de fotos. **Ya enviados**
  a la persona por el chat.
- `salida/fotos-celulares/` — biblioteca de ~332 fotos compuestas de ~148
  modelos (más de los 17 que están en la tienda). Las que usa la tienda **ya
  están en `img/`** (sí están en el repo). Esta biblioteca extra es grande y
  regenerable con el pipeline de fotos (necesita los fondos de Google Drive);
  **no se commiteó por tamaño y por ser material generado**. `FALTAN.txt` adentro
  lista ~90 modelos sin foto.
- `salida/web/`, `salida/muestras/`, `salida/*.png/.jpg` — generados.

> Nota: lo que está solo en `salida/` **se pierde cuando se cierra la sesión en
> la nube**, salvo lo que ya se descargó. Lo importante (el sitio, las fotos en
> uso y las pruebas) sí quedó en el repo.
