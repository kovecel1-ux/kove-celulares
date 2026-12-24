<?php
/* Se usa una sola vez: conecta la base de datos y crea la cuenta del panel. Al terminar se borra solo. */
declare(strict_types=1);
ini_set('display_errors', '0'); header('X-Robots-Tag: noindex'); header('Cache-Control: no-store'); header('X-Frame-Options: DENY');
require __DIR__ . '/privado/lib.php';
$h = fn($s) => htmlspecialchars((string) $s, ENT_QUOTES); $v = fn($k) => is_string($_POST[$k] ?? null) ? trim($_POST[$k]) : ''; $error = ''; $listo = false;
$conf = __DIR__ . '/privado/config.php'; $cod = __DIR__ . '/privado/codigo.php';
if (is_file($conf) || !is_file($cod)) { http_response_code(404); exit('La tienda ya está instalada.'); }
$faltan = array_filter(['pdo_mysql', 'curl', 'mbstring', 'openssl'], fn($x) => !extension_loaded($x));
if ($faltan) $error = 'Al hosting le falta activar: ' . implode(', ', $faltan) . '. Pedíselo al soporte.';
elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        if (!hash_equals((string) require $cod, strtoupper($v('codigo')))) { sleep(2); throw new Aviso('El código de instalación no coincide.'); }
        $mail = mb_strtolower($v('mail')); $clave = is_string($_POST['clave'] ?? null) ? $_POST['clave'] : '';
        if (!filter_var($mail, FILTER_VALIDATE_EMAIL)) throw new Aviso('Revisá el mail.');
        if (mb_strlen($clave) < 10 || strlen($clave) > 72) throw new Aviso('La contraseña del panel tiene que tener 10 caracteres o más.');
        if ($clave !== ($_POST['otra'] ?? '')) throw new Aviso('Las contraseñas del panel no coinciden.');
        if (!preg_match('/^[\w.-]+$/', $v('host')) || !preg_match('/^[\w-]+$/', $v('base'))) throw new Aviso('Revisá el servidor y el nombre de la base de datos.');
        $inicio = file_get_contents(__DIR__ . '/index.html');
        if (!preg_match('#<script type="application/json" id="cat">(.*?)</script>#s', $inicio, $m) || !preg_match('#rel="canonical" href="(https://[^/"]+)#', $inicio, $u)) throw new Aviso('Falta el archivo index.html.');
        $c = ['host' => $v('host'), 'base' => $v('base'), 'usuario' => $v('usuario'), 'clave' => (string) ($_POST['clavebase'] ?? ''), 'secreto' => bin2hex(random_bytes(32)), 'url' => $u[1]];
        try { $d = conectar($c); } catch (PDOException $e) { throw new Aviso('No pude entrar a la base de datos. Revisá el servidor, el nombre, el usuario y la contraseña.'); }
        foreach (array_filter(array_map('trim', explode(';', file_get_contents(__DIR__ . '/privado/tablas.sql')))) as $t) $d->exec($t);
        $cat = json_decode($m[1], true, 512, JSON_THROW_ON_ERROR); $s = $d->prepare('INSERT IGNORE INTO ajustes (clave, valor) VALUES (?, ?)');
        $s->execute(['tienda', json($cat['tienda'])]); $s->execute(['envios', json($cat['envios'])]);
        if (!$d->query('SELECT COUNT(*) FROM productos')->fetchColumn()) { $s = $d->prepare('INSERT INTO productos (id, datos) VALUES (?, ?)'); foreach ($cat['productos'] as $p) { $id = $p['id']; unset($p['id']); $s->execute([$id, json($p)]); } }
        $d->exec('DELETE FROM admin'); $d->prepare('INSERT INTO admin (mail, clave) VALUES (?, ?)')->execute([$mail, password_hash($clave, PASSWORD_BCRYPT, ['cost' => 12])]);
        if (@file_put_contents($conf, "<?php\nreturn " . var_export($c, true) . ";\n") === false) throw new Aviso('No pude guardar la configuración. Dale permiso de escritura a la carpeta "privado".');
        @chmod($conf, 0600); @unlink($cod); $listo = true; $borrado = @unlink(__FILE__);
    } catch (Aviso $e) { $error = $e->getMessage(); } catch (Throwable $e) { error_log('Kove, instalar: ' . $e); $error = 'Algo falló al instalar. Mandale una captura de esta pantalla a quien te ayuda.'; }
}
$https = ($_SERVER['HTTPS'] ?? '') === 'on' || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
?><!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Instalar la tienda | Kove</title><link rel="stylesheet" href="entrar.css"></head>
<body><main class="caja"><img src="img/logo.png" alt="Kove" width="120">
<?php if ($listo): ?><h1>¡Listo!</h1><p>La tienda quedó conectada. Ahora entrá al panel para cargar precios, envíos y cobros.</p><?php if (!$borrado): ?><p class="mal">Borrá el archivo instalar.php del hosting.</p><?php endif ?><p><a class="btn" href="panel.html">Entrar al panel</a></p>
<?php else: ?><h1>Instalar la tienda</h1><?php if (!$https): ?><p class="mal">Esta conexión no es segura. Activá el certificado SSL en el hosting y entrá con https:// antes de escribir contraseñas.</p><?php endif ?>
<form method="post" autocomplete="off">
<label>Código de instalación<input name="codigo" value="<?= $h($v('codigo')) ?>" required></label>
<h2>Base de datos <small>Te la da el hosting</small></h2>
<label>Servidor<input name="host" value="<?= $h($v('host') ?: 'localhost') ?>" required></label><label>Nombre de la base<input name="base" value="<?= $h($v('base')) ?>" required></label><label>Usuario<input name="usuario" value="<?= $h($v('usuario')) ?>" required></label><label>Contraseña de la base<input type="password" name="clavebase" autocomplete="new-password"></label>
<h2>Tu cuenta del panel <small>La elegís vos</small></h2>
<label>Mail<input type="email" name="mail" value="<?= $h($v('mail')) ?>" required></label><label>Contraseña nueva <small>10 caracteres o más</small><input type="password" name="clave" minlength="10" autocomplete="new-password" required></label><label>Repetir la contraseña<input type="password" name="otra" minlength="10" autocomplete="new-password" required></label>
<p class="mal" role="alert"><?= $h($error) ?></p><button class="btn">Instalar</button></form><?php endif ?>
</main></body></html>
