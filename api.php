<?php
/* Entrada única del servidor: api.php?a=accion */
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store'); header('X-Content-Type-Options: nosniff');
ini_set('display_errors', '0');
if (!is_file(__DIR__ . '/privado/config.php')) { http_response_code(503); exit('{"error":"Falta instalar la tienda."}'); }
require __DIR__ . '/privado/lib.php';

$seguro = ($_SERVER['HTTPS'] ?? '') === 'on' || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
const SIN_USO = 14400, TOPE = 86400; // la sesión del panel se cierra a las 4 horas sin uso, y siempre a las 24
function sesion(): void {
    global $seguro; if (session_status() === PHP_SESSION_ACTIVE) return;
    ini_set('session.use_strict_mode', '1'); ini_set('session.gc_maxlifetime', (string) TOPE);
    session_name('kove'); session_set_cookie_params(['path' => '/', 'httponly' => true, 'secure' => $seguro, 'samesite' => 'Strict']); session_start();
}
function dueno(): array {
    sesion(); $a = isset($_SESSION['id']) ? q('SELECT * FROM admin WHERE id=?', [$_SESSION['id']])->fetch() : null;
    // Cambiar la contraseña cierra las demás sesiones
    if (!$a || !hash_equals(substr($a['clave'], -20), $_SESSION['marca'] ?? '') || time() - ($_SESSION['uso'] ?? 0) > SIN_USO || time() - ($_SESSION['desde'] ?? 0) > TOPE) throw new Aviso('Tu sesión terminó. Volvé a entrar.', 401);
    $_SESSION['uso'] = time(); return $a;
}
function abrirSesion(array $a): void { session_regenerate_id(true); $_SESSION = ['id' => $a['id'], 'marca' => substr($a['clave'], -20), 'uso' => time(), 'desde' => time()]; }
function entero($v, int $max = 999999999): int { return max(0, min($max, (int) (is_scalar($v) ? $v : 0))); }

function limpiarProducto(array $p): array {
    exigir(is_string($p['id'] ?? 0) && preg_match('/^[\w-]{1,40}$/', $p['id']), 'Ese equipo no es válido.');
    $r = ['id' => $p['id'], 'visible' => ($p['visible'] ?? true) !== false, 'orden' => entero($p['orden'] ?? 0, 9999), 'alta' => entero($p['alta'] ?? 0, PHP_INT_MAX), 'fondo' => in_array($p['fondo'] ?? '', ['blue', 'violet', 'navy', 'grad'], true) ? $p['fondo'] : 'blue'];
    foreach (['nombre' => 80, 'marca' => 30, 'pantalla' => 40, 'camara' => 40, 'bateria' => 40] as $k => $m) $r[$k] = texto($p[$k] ?? '', $m);
    exigir($r['nombre'] !== '' && $r['marca'] !== '', 'Completá el nombre y la marca.');
    $foto = fn($f) => is_string($f) && preg_match('#^(img|fotos)/[\w./-]+$#', $f) && !str_contains($f, '..');
    $r['fotos'] = $r['fcolor'] = [];
    foreach (is_array($p['fotos'] ?? 0) ? array_values($p['fotos']) : [$p['foto'] ?? ''] as $i => $f) if ($foto($f) && count($r['fotos']) < 40) { $r['fotos'][] = $f; $r['fcolor'][] = texto($p['fcolor'][$i] ?? '', 40); }
    $r['foto'] = $r['fotos'][0] ?? '';
    $r['ficha'] = [];
    foreach (array_slice(is_array($p['ficha'] ?? 0) ? $p['ficha'] : [], 0, 50) as $x) if (is_array($x) && ($k = texto($x['n'] ?? '', 40)) !== '' && ($v = texto($x['v'] ?? '', 200)) !== '') $r['ficha'][] = ['n' => $k, 'v' => $v];
    $r['opciones'] = [];
    foreach (array_slice(is_array($p['opciones'] ?? 0) ? $p['opciones'] : [], 0, 60) as $o) if (is_array($o))
        $r['opciones'][] = ['ram' => texto(is_scalar($o['ram'] ?? '') ? (string) ($o['ram'] ?? '') : '', 6), 'gb' => texto(is_scalar($o['gb'] ?? '') ? (string) ($o['gb'] ?? '') : '', 6), 'color' => texto($o['color'] ?? '', 40), 'precio' => entero($o['precio'] ?? 0), 'stock' => sinLimite($o['stock'] ?? '') ? '' : entero($o['stock'], 9999)];
    return $r;
}
function guardarProducto(array $p): array {
    $l = limpiarProducto($p); $id = $l['id']; unset($l['id']);
    transaccion(function () use ($p, $l, $id) {
        $v = q('SELECT v FROM productos WHERE id=? FOR UPDATE', [$id])->fetchColumn();
        if ($v === false) { q('INSERT INTO productos (id, v, datos) VALUES (?, 1, ?)', [$id, json($l)]); return; }
        if ((int) $v !== (int) ($p['v'] ?? 0)) throw new Aviso('Entró una venta o un cambio de este equipo mientras lo editabas. Volvé a abrirlo para ver el stock actual.', 409);
        q('UPDATE productos SET datos=?, v=v+1, borrado=0 WHERE id=?', [json($l), $id]);
    });
    return [];
}
function subirFoto(): array {
    $b = file_get_contents('php://input', false, null, 0, 4000001); exigir($b !== false && $b !== '' && strlen($b) <= 4000000, 'La foto es muy pesada.');
    $i = @getimagesizefromstring($b); $ext = [IMAGETYPE_WEBP => 'webp', IMAGETYPE_PNG => 'png', IMAGETYPE_JPEG => 'jpg'][$i[2] ?? 0] ?? null;
    exigir($ext !== null && $i[0] <= 3000 && $i[1] <= 3000, 'Usá una foto PNG, JPG o WebP.');
    // Se vuelve a dibujar para descartar cualquier cosa escondida en el archivo
    if (function_exists('imagewebp') && ($g = @imagecreatefromstring($b))) { imagepalettetotruecolor($g); imagealphablending($g, false); imagesavealpha($g, true); ob_start(); imagewebp($g, null, 88); $b = ob_get_clean(); $ext = 'webp'; }
    $f = 'fotos/' . bin2hex(random_bytes(10)) . ".$ext"; exigir(@file_put_contents(__DIR__ . "/$f", $b) !== false, 'No se pudo guardar la foto. Revisá los permisos de la carpeta fotos.');
    return ['foto' => $f];
}
function guardarTienda(array $t): array {
    $r = ['descuento' => entero($t['descuento'] ?? 0, 90), 'mayor_min' => entero($t['mayor_min'] ?? 0, 9999) ?: '', 'whatsapp' => digitos(texto($t['whatsapp'] ?? '', 20)), 'instagram' => preg_replace('/[^\w.]/', '', texto($t['instagram'] ?? '', 40))];
    foreach (['garantia', 'envios', 'telefono', 'mail'] as $k) $r[$k] = texto($t[$k] ?? '', 160);
    exigir($r['mail'] === '' || filter_var($r['mail'], FILTER_VALIDATE_EMAIL) !== false, 'Revisá el mail.'); ponerAjuste('tienda', $r); return [];
}
function guardarEnvios(array $e): array {
    // Si llega mal formado se rechaza: no se pisan los costos cargados con datos vacíos
    exigir(is_array($e['metodos'] ?? 0) && is_array($e['zonas'] ?? 0), 'Datos de envío no válidos.'); foreach ([...$e['metodos'], ...$e['zonas']] as $x) exigir(is_array($x) && is_array($x['precios'] ?? []), 'Datos de envío no válidos.');
    $r = ['metodos' => [], 'zonas' => []]; $precio = fn($p) => sinLimite($p) ? '' : entero($p);
    foreach (METODOS as $k => $_) $r['metodos'][$k] = ['activo' => ($e['metodos'][$k]['activo'] ?? true) !== false, 'dias' => texto($e['metodos'][$k]['dias'] ?? '', 40)];
    foreach (array_slice($e['zonas'], 0, 60) as $z) $r['zonas'][] = ['nombre' => texto($z['nombre'] ?? '', 60), 'cp' => texto($z['cp'] ?? '', 300), 'precios' => array_combine(array_keys(METODOS), array_map(fn($k) => $precio($z['precios'][$k] ?? ''), array_keys(METODOS)))];
    ponerAjuste('envios', $r); return [];
}
function guardarCobros(array $d): array {
    $c = ajuste('cobros'); if (!empty($d['quitar'])) { unset($c['token'], $c['mp']); ponerAjuste('cobros', $c); return []; }
    foreach (['alias' => 60, 'titular' => 80, 'banco' => 60] as $k => $m) $c[$k] = texto($d[$k] ?? '', $m);
    $t = texto($d['token'] ?? '', 200);
    if ($t !== '') {
        exigir((bool) preg_match('/^(APP_USR|TEST)-[\w-]+$/', $t), 'Ese Access Token no es válido. Empieza con APP_USR.');
        try { $u = mp('GET', '/users/me', null, $t); } catch (Throwable $e) { throw new Aviso(in_array($e->getCode(), [400, 401, 403], true) ? 'Mercado Pago no reconoce ese Access Token.' : 'No pudimos conectar con Mercado Pago. Probá de nuevo.', 400); }
        $c['token'] = cifrar($t); $c['mp'] = texto((string) ($u['nickname'] ?? $u['id'] ?? 'conectada'), 80);
    }
    ponerAjuste('cobros', $c); return [];
}
function entrar(array $d): array {
    global $seguro; limite('entrar', 8, 900); $m = mb_strtolower(texto($d['mail'] ?? '', 120)); $c = is_string($d['clave'] ?? 0) ? $d['clave'] : '';
    $a = q('SELECT * FROM admin WHERE mail=?', [$m])->fetch();
    // Tope por cuenta, aunque los intentos vengan de muchas conexiones. Un equipo desde el que ya se entró no queda trabado por los intentos de otros.
    $marca = fn($x) => hash_hmac('sha256', "equipo|{$x['id']}|{$x['clave']}", config()['secreto']); $conocido = $a && hash_equals($marca($a), is_string($_COOKIE['kove_eq'] ?? 0) ? $_COOKIE['kove_eq'] : '');
    $falla = function () use ($m, $conocido) { if (!$conocido) limite('cuenta', 30, 3600, quien: $m); };
    if (!$conocido && intentos('cuenta', 3600, $m) >= 30) throw new Aviso('Hubo demasiados intentos con esta cuenta. Esperá una hora y probá de nuevo.', 429);
    // Se verifica siempre, para que la demora no revele si el mail existe
    $ok = password_verify($c, $a['clave'] ?? '$2y$12$abcdefghijklmnopqrstuuOhWpnE2tJZKPDvCWMV0N3cEYQqGYvLG'); if (!$a || !$ok) { $falla(); throw new Aviso('El mail o la contraseña no coinciden.', 401); }
    setcookie('kove_eq', $marca($a), ['expires' => time() + 15552000, 'path' => '/', 'httponly' => true, 'secure' => $seguro, 'samesite' => 'Strict']);
    sesion(); abrirSesion($a); return [];
}
function cambiarClave(array $a, array $d): array {
    limite('clave', 8, 900); $n = is_string($d['nueva'] ?? 0) ? $d['nueva'] : '';
    exigir(is_string($d['actual'] ?? 0) && password_verify($d['actual'], $a['clave']), 'La contraseña actual no coincide.'); exigir(mb_strlen($n) >= 10 && strlen($n) <= 72, 'La contraseña nueva tiene que tener 10 caracteres o más.');
    $a['clave'] = password_hash($n, PASSWORD_BCRYPT, ['cost' => 12]); q('UPDATE admin SET clave=? WHERE id=?', [$a['clave'], $a['id']]); abrirSesion($a); return [];
}
function mayorista(array $d): array {
    exigir(empty($d['web']), 'No pudimos enviar el formulario. Escribinos por WhatsApp.'); limite('mayorista', 6, 3600);
    $r = []; foreach (['nombre' => 80, 'negocio' => 80, 'tipo' => 40, 'tel' => 30, 'ciudad' => 80, 'nota' => 600] as $k => $m) $r[$k] = texto($d[$k] ?? '', $m);
    validarNombre($r['nombre']); validarTel($r['tel']); exigir($r['ciudad'] !== '', 'Completá la ciudad.');
    q("INSERT INTO mayoristas (estado, fecha, datos) VALUES ('nueva', ?, ?)", [time(), json($r)]); $n = 'M' . db()->lastInsertId();
    correo('Consulta mayorista', "Una persona pidió precios por mayor.\nMirala en el panel, en Formularios."); return ['n' => $n];
}

try {
    $a = is_string($_GET['a'] ?? 0) ? $_GET['a'] : ''; $post = $_SERVER['REQUEST_METHOD'] === 'POST';
    if ($a === 'aviso') { // Mercado Pago
        limite('aviso', 300, 600); $b = json_decode((string) file_get_contents('php://input', false, null, 0, 20000), true) ?: [];
        $id = (string) ($_GET['data_id'] ?? $b['data']['id'] ?? $_GET['id'] ?? ''); $tipo = $_GET['type'] ?? $_GET['topic'] ?? $b['type'] ?? '';
        if ($tipo === 'payment' && preg_match('/^\d{1,20}$/', $id)) { try { aplicarPago(mp('GET', "/v1/payments/$id")); } catch (RuntimeException $e) { if ($e->getCode() !== 404) throw $e; } }
        exit('{}');
    }
    // Este encabezado no lo puede mandar otra web: frena pedidos falsos desde otros sitios
    if ($post && ($_SERVER['HTTP_X_KOVE'] ?? '') !== '1') throw new Aviso('Pedido no permitido.', 403);
    $d = []; if ($post && $a !== 'foto') { $d = json_decode((string) file_get_contents('php://input', false, null, 0, 500000), true); if (!is_array($d)) throw new Aviso('Datos no válidos.', 400); }
    $soloPost = ['comprar', 'mayorista', 'entrar', 'salir', 'producto', 'borrar', 'tienda', 'envios', 'foto', 'estado', 'estadom', 'clave', 'cobros'];
    if (in_array($a, $soloPost, true) && !$post) throw new Aviso('Pedido no permitido.', 405);
    $r = match ($a) {
        'catalogo' => (function () {
            limite('catalogo', 1200, 600); try { vencer(1); } catch (Throwable $e) { error_log((string) $e); } $c = ajuste('cobros');
            return ['tienda' => ajuste('tienda'), 'envios' => ajuste('envios'), 'pagos' => ['transferencia' => !empty($c['alias']), 'mp' => !empty($c['token'])],
                'productos' => array_values(array_filter(productos(), fn($p) => ($p['visible'] ?? true) !== false))];
        })(),
        'comprar' => comprar($d),
        'mayorista' => mayorista($d),
        'pedido' => (function () {
            limite('pedido', 60, 600); $n = is_string($_GET['n'] ?? 0) ? $_GET['n'] : ''; $k = is_string($_GET['k'] ?? 0) ? $_GET['k'] : ''; $p = pedido($n);
            if (!$p || !hash_equals($p['token'], $k)) throw new Aviso('No encontramos ese pedido.', 404);
            if ($p['pago'] === 'mp' && in_array($p['estado'], ['pendiente', 'cancelado'], true)) { try { consultarPagos($n); $p = pedido($n); } catch (RuntimeException $e) { error_log('Kove, pedido: ' . $e->getMessage()); } }
            return paraCliente($p);
        })(),
        'entrar' => entrar($d),
        'salir' => (function () { sesion(); $_SESSION = []; session_destroy(); return []; })(),
        default => (function () use ($a, $d) {
            $yo = dueno(); limite('panel', 900, 600);
            return match ($a) {
                'panel' => ['tienda' => ajuste('tienda'), 'envios' => ajuste('envios'), 'productos' => productos()],
                'producto' => guardarProducto($d),
                'borrar' => (function () use ($d) { q('UPDATE productos SET borrado=1, v=v+1 WHERE id=?', [is_string($d['id'] ?? 0) ? $d['id'] : '']); return []; })(),
                'foto' => subirFoto(), 'tienda' => guardarTienda($d), 'envios' => guardarEnvios($d), 'cobros' => guardarCobros($d), 'clave' => cambiarClave($yo, $d),
                'vercobros' => (function () { $c = ajuste('cobros'); return ['alias' => $c['alias'] ?? '', 'titular' => $c['titular'] ?? '', 'banco' => $c['banco'] ?? '', 'mp' => empty($c['token']) ? '' : $c['mp']]; })(),
                'pedidos' => (function () { try { vencer(5); } catch (Throwable $e) { error_log((string) $e); } return array_map(function ($n) { $p = pedido($n); unset($p['token'], $p['link'], $p['pagos']); return $p; }, q('SELECT n FROM pedidos ORDER BY fecha DESC, id DESC LIMIT 300')->fetchAll(PDO::FETCH_COLUMN)); })(),
                'estado' => (function () use ($d) {
                    exigir(in_array($d['estado'] ?? '', ['pendiente', 'pagado', 'enviado', 'entregado', 'revisar', 'cancelado'], true), 'Ese estado no existe.');
                    transaccion(function () use ($d) { $p = pedido(is_string($d['n'] ?? 0) ? $d['n'] : '', true); exigir((bool) $p, 'No encontramos ese pedido.'); cambiarEstado($p, $d['estado']); }); return [];
                })(),
                'mayoristas' => array_map(fn($r) => ['n' => 'M' . $r['id'], 'estado' => $r['estado'], 'fecha' => gmdate('c', (int) $r['fecha'])] + json_decode($r['datos'], true), q('SELECT * FROM mayoristas ORDER BY id DESC LIMIT 300')->fetchAll()),
                'estadom' => (function () use ($d) { exigir(in_array($d['estado'] ?? '', ['nueva', 'contactada', 'vendida', 'descartada'], true), 'Ese estado no existe.'); q('UPDATE mayoristas SET estado=? WHERE id=?', [$d['estado'], (int) substr(is_string($d['n'] ?? 0) ? $d['n'] : '', 1)]); return []; })(),
                default => throw new Aviso('No existe.', 404),
            };
        })(),
    };
    echo json($r ?: new stdClass);
} catch (Aviso $e) { http_response_code($e->getCode()); echo json(['error' => $e->getMessage()]); }
catch (Throwable $e) { error_log('Kove: ' . $e); http_response_code(500); echo '{"error":"Tuvimos un problema. Probá de nuevo en unos minutos."}'; }
