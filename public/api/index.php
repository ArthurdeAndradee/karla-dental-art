<?php
declare(strict_types=1);
ini_set('display_errors', '0');
ini_set('log_errors', '1');

// Both files must live outside public_html.
$private = dirname(__DIR__, 2) . '/clinic-private';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
if (!is_file($private . '/config.php') || !is_file($private . '/app.php')) {
    http_response_code(503);
    echo json_encode(['error' => 'Serviço da clínica ainda não configurado.']);
    exit;
}
require $private . '/app.php';
clinic_main(require $private . '/config.php');
