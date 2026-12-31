<?php
/* Servidor de Kove: base de datos, precios, stock, pedidos y Mercado Pago */
declare(strict_types=1);
class Aviso extends Exception {} // Mensaje para mostrar al usuario; el código es el estado HTTP

function config(): array { static $c; return $c ??= require __DIR__ . '/config.php'; }
function conectar(array $c): PDO {
    return new PDO("mysql:host={$c['host']};dbname={$c['base']};charset=utf8mb4", $c['usuario'], $c['clave'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_EMULATE_PREPARES => false, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
}
function db(): PDO { static $d; return $d ??= conectar(config()); }
function q(string $sql, array $v = []): PDOStatement { $s = db()->prepare($sql); $s->execute($v); return $s; }
function json($x): string { return json_encode($x, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR); }
function transaccion(callable $f) {
    db()->beginTransaction();
    try { $r = $f(); db()->commit(); return $r; } catch (Throwable $e) { if (db()->inTransaction()) db()->rollBack(); throw $e; }
}

/* Ajustes guardados: tienda, envios, cobros */
function ajuste(string $k): array { $r = q('SELECT valor FROM ajustes WHERE clave=?', [$k])->fetchColumn(); return $r ? json_decode($r, true) : []; }
function ponerAjuste(string $k, array $v): void { q('REPLACE INTO ajustes (clave, valor) VALUES (?, ?)', [$k, json($v)]); }
function cifrar(string $t): string {
    $iv = random_bytes(12); $c = openssl_encrypt($t, 'aes-256-gcm', hex2bin(config()['secreto']), OPENSSL_RAW_DATA, $iv, $tag);
    return base64_encode($iv . $tag . $c);
}
function descifrar(string $t): string {
    $b = base64_decode($t);
    return (string) openssl_decrypt(substr($b, 28), 'aes-256-gcm', hex2bin(config()['secreto']), OPENSSL_RAW_DATA, substr($b, 0, 12), substr($b, 12, 16));
}

/* Freno por visitante: no guarda la IP, solo una huella */
function huella(string $accion, ?string $quien): string {
    if ($quien === null) { $quien = inet_pton($_SERVER['REMOTE_ADDR'] ?? '') ?: ''; if (strlen($quien) === 16) $quien = substr($quien, 0, 8); }
    return hash_hmac('sha256', $accion . $quien, config()['secreto']);
}
function intentos(string $accion, int $seg, ?string $quien = null): int { return (int) q('SELECT COUNT(*) FROM intentos WHERE quien=? AND cuando>?', [huella($accion, $quien), time() - $seg])->fetchColumn(); }
/* Sin $quien cuenta por conexión; con $quien, por cuenta */
function limite(string $accion, int $max, int $seg, string $msj = 'Hiciste demasiados intentos. Esperá unos minutos y probá de nuevo.', ?string $quien = null): void {
    if (random_int(1, 50) === 1) q('DELETE FROM intentos WHERE cuando < ?', [time() - 86400]);
    q('INSERT INTO intentos (quien, cuando) VALUES (?, ?)', [huella($accion, $quien), time()]);
    if (intentos($accion, $seg, $quien) > $max) throw new Aviso($msj, 429);
}

/* Las mismas cuentas que hace la página (tienda.js) */
const METODOS = ['ca_dom' => 'Correo Argentino, a domicilio', 'ca_suc' => 'Correo Argentino, retiro en sucursal', 'an_dom' => 'Andreani, a domicilio', 'an_suc' => 'Andreani, retiro en sucursal'];
const PROVINCIAS = ['Buenos Aires', 'CABA', 'Catamarca', 'Chaco', 'Chubut', 'Córdoba', 'Corrientes', 'Entre Ríos', 'Formosa', 'Jujuy', 'La Pampa', 'La Rioja', 'Mendoza', 'Misiones', 'Neuquén', 'Río Negro', 'Salta', 'San Juan', 'San Luis', 'Santa Cruz', 'Santa Fe', 'Santiago del Estero', 'Tierra del Fuego', 'Tucumán'];
function sinLimite($s): bool { return $s === '' || $s === null; }
function cupo(array $o): int { return sinLimite($o['stock'] ?? '') ? 99 : max(0, min(99, (int) $o['stock'])); }
function nombreOpcion(array $o): string {
    $gb = $o['gb'] ?? ''; $ram = $o['ram'] ?? '';
    return implode(', ', array_filter([$gb !== '' ? ($ram !== '' ? "$ram/$gb GB" : "$gb GB") : '', $o['color'] ?? ''], fn($x) => $x !== ''));
}
function buscarOpcion(array $p, string $nombre, bool $conStock = true): ?int {
    foreach ($p['opciones'] ?? [] as $i => $o) if ((int) ($o['precio'] ?? 0) > 0 && nombreOpcion($o) === $nombre && (!$conStock || cupo($o) > 0)) return $i;
    return null;
}
function descuento(): int { return max(0, min(90, (int) (ajuste('tienda')['descuento'] ?? 0))); }
function conDescuento(int $n, int $d): int { return intdiv($n * (100 - $d) + 50, 100); }
/* null: a confirmar. false: esa forma de envío no está disponible */
function costoEnvio(string $cp, string $metodo) {
    $e = ajuste('envios');
    if (!isset(METODOS[$metodo]) || ($e['metodos'][$metodo]['activo'] ?? true) === false) return false;
    foreach ($e['zonas'] ?? [] as $z) foreach (explode(',', (string) ($z['cp'] ?? '')) as $r)
        if (preg_match('/(\d{4})(?:\s*-\s*(\d{4}))?/', $r, $m) && (int) $cp >= (int) $m[1] && (int) $cp <= (int) ($m[2] ?? $m[1])) {
            $p = $z['precios'][$metodo] ?? ''; return sinLimite($p) ? null : max(0, (int) $p);
        }
    return null;
}

/* Productos */
function productos(string $extra = '', array $v = []): array {
    return array_map(fn($r) => ['v' => (int) $r['v'], 'id' => $r['id']] + json_decode($r['datos'], true), q('SELECT id, v, datos FROM productos WHERE borrado=0 ' . $extra, $v)->fetchAll());
}
function guardarFila(array $p): void { $id = $p['id']; unset($p['id'], $p['v']); q('UPDATE productos SET datos=?, v=v+1 WHERE id=?', [json($p), $id]); }
/* $signo -1 descuenta y +1 devuelve. Se llama dentro de una transacción; el orden por id evita trabas entre compras simultáneas. */
function moverStock(array $items, int $signo): void {
    $ids = array_values(array_unique(array_column($items, 'id'))); if (!$ids) return;
    $P = array_column(productos('AND id IN (' . implode(',', array_fill(0, count($ids), '?')) . ') ORDER BY id FOR UPDATE', $ids), null, 'id');
    foreach ($items as $i) {
        $k = isset($P[$i['id']]) ? buscarOpcion($P[$i['id']], $i['op'], false) : null;
        if ($k === null) { if ($signo < 0) throw new Aviso("{$i['nombre']} ya no está disponible.", 409); continue; }
        $o = &$P[$i['id']]['opciones'][$k];
        if (!sinLimite($o['stock'] ?? '')) {
            if ($signo < 0 && $o['stock'] < $i['q']) throw new Aviso("No queda stock suficiente de {$i['nombre']}.", 409);
            $o['stock'] = (int) $o['stock'] + $signo * $i['q'];
        }
        unset($o);
    }
    foreach ($P as $p) guardarFila($p);
}

/* Datos del comprador */
function texto($v, int $max): string { return is_string($v) ? mb_substr(trim(preg_replace('/[\p{Cc}\p{Zl}\p{Zp}]+/u', ' ', $v) ?? ''), 0, $max) : ''; }
function digitos(string $s): string { return preg_replace('/\D/', '', $s); }
function cuitValido(string $d): bool {
    if (strlen($d) !== 11) return false; $s = 0; foreach ([5, 4, 3, 2, 7, 6, 5, 4, 3, 2] as $i => $p) $s += $p * (int) $d[$i];
    $r = 11 - $s % 11; return ($r === 11 ? 0 : $r) === (int) $d[10];
}
function exigir(bool $ok, string $msj): void { if (!$ok) throw new Aviso($msj, 400); }
function validarTel(string $t): void { $n = strlen(digitos($t)); exigir((bool) preg_match('/^[\d +()-]+$/', $t) && $n >= 10 && $n <= 13, 'Escribí el celular con característica. Ejemplo: 223 555-0100'); }
function validarNombre(string $n): void { exigir((bool) preg_match('/\p{L}\s+\p{L}/u', $n), 'Escribí tu nombre y apellido.'); }
function validarCliente($c, bool $sucursal): array {
    $c = is_array($c) ? $c : []; $r = [];
    foreach (['nombre' => 80, 'mail' => 120, 'tel' => 30, 'dni' => 13, 'cp' => 8, 'calle' => 80, 'numero' => 10, 'piso' => 20, 'ciudad' => 60, 'prov' => 30, 'sucursal' => 80] as $k => $m) $r[$k] = texto($c[$k] ?? '', $m);
    validarNombre($r['nombre']); validarTel($r['tel']);
    exigir((bool) filter_var($r['mail'], FILTER_VALIDATE_EMAIL), 'Revisá el mail.');
    $d = digitos($r['dni']); exigir((bool) preg_match('/^\d{7,8}$/', $d) || cuitValido($d), 'Revisá el DNI (7 u 8 números) o el CUIT (11 números).');
    exigir((bool) preg_match('/\d{4}/', $r['cp'], $m), 'Escribí los 4 números de tu código postal.'); $r['cp'] = $m[0];
    exigir($r['ciudad'] !== '' && in_array($r['prov'], PROVINCIAS, true), 'Completá la ciudad y la provincia.');
    if ($sucursal) $r['calle'] = $r['numero'] = $r['piso'] = ''; else { $r['sucursal'] = ''; exigir($r['calle'] !== '' && $r['numero'] !== '', 'Completá la calle y el número.'); }
    return $r;
}

/* Pedidos */
const MAX_EQUIPOS = 5; // por compra
const MAX_SIN_PAGAR = 3; // pedidos por transferencia abiertos de una misma persona
function pedido(string $n, bool $trabar = false): ?array {
    $r = q('SELECT * FROM pedidos WHERE n=?' . ($trabar ? ' FOR UPDATE' : ''), [$n])->fetch(); if (!$r) return null;
    return ['n' => $r['n'], 'estado' => $r['estado'], 'pago' => $r['pago'], 'total' => (int) $r['total'], 'fecha' => gmdate('c', (int) $r['fecha']), 'token' => $r['token'], 'repuesto' => (bool) $r['repuesto']] + json_decode($r['datos'], true);
}
/* Cancelar devuelve el stock; reactivar un pedido cancelado lo vuelve a descontar */
function cambiarEstado(array $p, string $e): void {
    if ($p['estado'] === $e) return;
    $rep = $p['repuesto'];
    if ($e === 'cancelado' && !$rep) { moverStock($p['items'], 1); $rep = true; } elseif ($rep && $e !== 'cancelado' && $e !== 'revisar') { moverStock($p['items'], -1); $rep = false; }
    q('UPDATE pedidos SET estado=?, repuesto=? WHERE n=?', [$e, (int) $rep, $p['n']]);
}
function paraCliente(array $p): array {
    $c = ajuste('cobros'); $espera = $p['estado'] === 'pendiente';
    return ['n' => $p['n'], 'pago' => $p['pago'], 'estado' => $p['estado'], 'total' => $p['total'],
        'datos' => $p['pago'] === 'transferencia' && $espera ? ['alias' => $c['alias'] ?? '', 'titular' => $c['titular'] ?? '', 'banco' => $c['banco'] ?? ''] : [],
        'nota' => $p['envio'] === null ? 'El costo de envío no está incluido: te lo confirmamos antes de despachar.' : '',
        'link' => $espera ? ($p['link'] ?? '') : ''];
}
function comprar(array $d): array {
    exigir(empty($d['web']), 'No pudimos enviar el formulario. Escribinos por WhatsApp.');
    limite('compra', 8, 3600);
    $cobros = ajuste('cobros'); $pago = $d['pago'] ?? ''; $metodo = is_string($d['metodo'] ?? 0) ? $d['metodo'] : '';
    exigir(($pago === 'transferencia' && !empty($cobros['alias'])) || ($pago === 'mp' && !empty($cobros['token'])), 'Esa forma de pago no está disponible.');
    $cliente = validarCliente($d['cliente'] ?? null, str_ends_with($metodo, '_suc'));
    $envio = costoEnvio($cliente['cp'], $metodo); exigir($envio !== false, 'Elegí una forma de envío.');
    $pedidos = []; exigir(is_array($d['items'] ?? 0) && count($d['items']) >= 1 && count($d['items']) <= 30, 'Tu carrito está vacío.');
    foreach ($d['items'] as $i) {
        exigir(is_array($i) && is_string($i['id'] ?? 0) && is_string($i['op'] ?? 0) && is_int($i['q'] ?? 0) && $i['q'] >= 1 && $i['q'] <= 99, 'Revisá tu carrito.');
        $k = $i['id'] . '|' . $i['op']; $pedidos[$k] = ['id' => $i['id'], 'op' => $i['op'], 'q' => ($pedidos[$k]['q'] ?? 0) + $i['q']];
    }
    exigir(array_sum(array_column($pedidos, 'q')) <= MAX_EQUIPOS, 'Podés llevar hasta ' . MAX_EQUIPOS . ' equipos por compra. Para más cantidad, escribinos por WhatsApp.');
    // Un pedido por transferencia reserva stock sin pagar: se limita cuántos puede tener abiertos la misma persona
    $abiertos = 0; foreach (q("SELECT datos FROM pedidos WHERE estado='pendiente' AND pago='transferencia'")->fetchAll(PDO::FETCH_COLUMN) as $x) { $x = json_decode($x, true)['cliente'] ?? []; if (digitos($x['dni'] ?? '') === digitos($cliente['dni']) || mb_strtolower($x['mail'] ?? '') === mb_strtolower($cliente['mail']) || digitos($x['tel'] ?? '') === digitos($cliente['tel'])) $abiertos++; }
    if ($abiertos >= MAX_SIN_PAGAR) throw new Aviso('Ya tenés ' . MAX_SIN_PAGAR . ' pedidos sin pagar. Mandanos el comprobante o escribinos por WhatsApp.', 429);
    $desc = $pago === 'transferencia' ? descuento() : 0;
    $p = transaccion(function () use ($pedidos, $desc, $envio, $metodo, $cliente, $pago, $d) {
        $ids = array_values(array_unique(array_column($pedidos, 'id'))); $items = []; $sub = 0;
        $P = array_column(productos('AND id IN (' . implode(',', array_fill(0, count($ids), '?')) . ') ORDER BY id FOR UPDATE', $ids), null, 'id');
        foreach ($pedidos as $i) {
            $x = $P[$i['id']] ?? null; $k = $x && ($x['visible'] ?? true) !== false ? buscarOpcion($x, $i['op']) : null;
            if ($k === null) throw new Aviso('Un equipo de tu carrito ya no está disponible. Revisalo y probá de nuevo.', 409);
            $precio = (int) $x['opciones'][$k]['precio']; $sub += conDescuento($precio, $desc) * $i['q'];
            $items[] = $i + ['nombre' => $x['nombre'], 'precio' => $precio];
        }
        moverStock($items, -1);
        $total = $sub + ($envio ?? 0);
        if (($d['total'] ?? null) !== $total) throw new Aviso('Cambió un precio mientras comprabas. Revisá el total y confirmá de nuevo.', 409);
        $token = bin2hex(random_bytes(16)); $datos = json(['cliente' => $cliente, 'items' => $items, 'envio' => $envio, 'metodo' => METODOS[$metodo]]);
        for ($v = 0; ; $v++) {
            $n = 'P' . random_int(100000, 999999);
            try { q('INSERT INTO pedidos (n, token, estado, pago, total, fecha, revisado, datos) VALUES (?,?,?,?,?,?,?,?)', [$n, $token, 'pendiente', $pago, $total, time(), time(), $datos]); break; }
            catch (PDOException $e) { if ($v > 8 || $e->getCode() !== '23000') throw $e; }
        }
        return pedido($n);
    });
    if ($pago === 'mp') {
        try { $link = crearPago($p); } catch (Throwable $e) {
            error_log('Kove, Mercado Pago: ' . $e->getMessage());
            transaccion(fn() => cambiarEstado(pedido($p['n'], true), 'cancelado'));
            throw new Aviso('No pudimos abrir Mercado Pago. Probá de nuevo o elegí transferencia.', 502);
        }
        q("UPDATE pedidos SET datos=JSON_SET(datos, '$.link', ?) WHERE n=?", [$link, $p['n']]);
        return ['pagar' => $link];
    }
    correo("Pedido nuevo {$p['n']}", "Entró un pedido por transferencia de " . plata($p['total']) . ".\nMiralo en el panel, en Pedidos.");
    return paraCliente($p);
}

/* Mercado Pago. Nunca se confía en lo que dice el navegador ni el aviso: siempre se consulta el pago con el token de Kove. */
const VENCE = 7200; // segundos para pagar
function mp(string $metodo, string $ruta, ?array $cuerpo = null, ?string $token = null): array {
    $token ??= descifrar(ajuste('cobros')['token'] ?? ''); if ($token === '') throw new RuntimeException('sin token');
    $c = curl_init((config()['mp'] ?? 'https://api.mercadopago.com') . $ruta);
    curl_setopt_array($c, [CURLOPT_CUSTOMREQUEST => $metodo, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 12, CURLOPT_CONNECTTIMEOUT => 6,
        CURLOPT_HTTPHEADER => ["Authorization: Bearer $token", 'Content-Type: application/json', 'X-Idempotency-Key: ' . bin2hex(random_bytes(16))]] + ($cuerpo ? [CURLOPT_POSTFIELDS => json($cuerpo)] : []));
    $r = curl_exec($c); $h = curl_getinfo($c, CURLINFO_HTTP_CODE);
    if ($r === false || $h >= 300) throw new RuntimeException("respuesta $h " . curl_error($c), $h);
    return json_decode($r, true) ?: [];
}
function crearPago(array $p): string {
    $u = config()['url']; $vuelta = "$u/?pedido={$p['n']}&k={$p['token']}";
    $items = array_map(fn($i) => ['id' => $i['id'], 'title' => trim("{$i['nombre']} {$i['op']}"), 'quantity' => $i['q'], 'unit_price' => $i['precio'], 'currency_id' => 'ARS'], $p['items']);
    if ($p['envio']) $items[] = ['id' => 'envio', 'title' => 'Envío', 'quantity' => 1, 'unit_price' => $p['envio'], 'currency_id' => 'ARS'];
    // Sin pago en efectivo (Rapipago, Pago Fácil): tarda días en acreditarse y el stock queda reservado solo 2 horas.
    $r = mp('POST', '/checkout/preferences', ['items' => $items, 'external_reference' => $p['n'], 'payer' => ['email' => $p['cliente']['mail']],
        'back_urls' => ['success' => $vuelta, 'pending' => $vuelta, 'failure' => $vuelta], 'auto_return' => 'approved', 'notification_url' => "$u/api.php?a=aviso",
        'payment_methods' => ['excluded_payment_types' => [['id' => 'ticket'], ['id' => 'atm']]], 'statement_descriptor' => 'KOVE',
        'expires' => true, 'expiration_date_to' => gmdate('Y-m-d\TH:i:s.000P', time() + VENCE)]);
    if (empty($r['init_point'])) throw new RuntimeException('sin init_point');
    return $r['init_point'];
}
function aplicarPago(array $x): void {
    $n = $x['external_reference'] ?? ''; $id = (string) ($x['id'] ?? ''); if (!is_string($n) || !preg_match('/^P\d{6}$/', $n) || $id === '') return;
    $aviso = transaccion(function () use ($x, $n, $id) {
        $p = pedido($n, true); if (!$p || $p['pago'] !== 'mp') return null;
        $vistos = $p['pagos'] ?? []; $antes = $vistos[$id] ?? ''; $s = $x['status'] ?? ''; if ($antes === $s) return null;
        $vistos[$id] = $s; q("UPDATE pedidos SET datos=JSON_SET(datos, '$.pagos', JSON_EXTRACT(?, '$')) WHERE n=?", [json($vistos), $n]);
        if ($s === 'approved') {
            $bien = ($x['currency_id'] ?? '') === 'ARS' && (float) ($x['transaction_amount'] ?? 0) >= $p['total'];
            if ($p['estado'] === 'pendiente') { cambiarEstado($p, $bien ? 'pagado' : 'revisar'); return $bien ? "Pago aprobado de " . plata($p['total']) . '. Ya podés preparar el envío.' : 'Llegó un pago por un importe distinto. Revisalo en Mercado Pago.'; }
            if ($p['estado'] === 'cancelado') { cambiarEstado($p, 'revisar'); return 'Llegó un pago de un pedido que ya estaba cancelado, y su stock se había liberado. Revisá si tenés el equipo o devolvé la plata.'; }
            return 'Este pedido tiene más de un pago aprobado. Revisalo en Mercado Pago.';
        }
        if (in_array($s, ['refunded', 'charged_back'], true) || ($s === 'in_mediation')) {
            if (in_array($p['estado'], ['pagado', 'enviado', 'entregado'], true)) cambiarEstado($p, 'revisar');
            return 'Mercado Pago informa una devolución o un reclamo de este pago.';
        }
        return null;
    });
    if ($aviso) correo("Pedido $n", $aviso);
}
function consultarPagos(string $n): void { foreach (mp('GET', "/v1/payments/search?external_reference=$n&sort=date_created&criteria=desc")['results'] ?? [] as $x) aplicarPago($x); }
/* Pedidos de Mercado Pago sin pagar: se consulta una última vez y se libera el stock */
function vencer(int $cuantos): void {
    $viejo = time() - VENCE - 1800;
    foreach (q("SELECT n FROM pedidos WHERE estado='pendiente' AND pago='mp' AND fecha<? AND revisado<? ORDER BY fecha LIMIT $cuantos", [$viejo, time() - 900])->fetchAll(PDO::FETCH_COLUMN) as $n) {
        if (!q("UPDATE pedidos SET revisado=? WHERE n=? AND revisado<?", [time(), $n, time() - 900])->rowCount()) continue;
        try { consultarPagos($n); } catch (Throwable $e) { error_log('Kove, vencer: ' . $e->getMessage()); continue; }
        transaccion(function () use ($n) {
            $p = pedido($n, true); if ($p['estado'] !== 'pendiente') return;
            if (array_intersect($p['pagos'] ?? [], ['pending', 'in_process', 'authorized'])) return; // Mercado Pago todavía lo está revisando
            cambiarEstado($p, 'cancelado');
        });
    }
}
function plata(int $n): string { return '$ ' . number_format($n, 0, ',', '.'); }
function correo(string $asunto, string $cuerpo): void {
    $a = ajuste('tienda')['mail'] ?? ''; if (!filter_var($a, FILTER_VALIDATE_EMAIL)) return;
    $de = 'tienda@' . preg_replace('/^www\./', '', (string) parse_url(config()['url'], PHP_URL_HOST));
    @mail($a, mb_encode_mimeheader($asunto, 'UTF-8'), $cuerpo . "\n\n" . config()['url'] . '/panel.html', "From: Kove <$de>\r\nContent-Type: text/plain; charset=UTF-8\r\nMIME-Version: 1.0");
}
