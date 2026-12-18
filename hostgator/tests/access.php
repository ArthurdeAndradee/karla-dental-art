<?php
declare(strict_types=1);
require dirname(__DIR__) . '/private/app.php';
if (!is_dir('/tmp/clinic-access-test')) mkdir('/tmp/clinic-access-test', 0700, true);
session_save_path('/tmp/clinic-access-test');
$case = $argv[1] ?? 'forms';
$config = ['origin' => 'https://clinic.example.com'];
$_SERVER['REQUEST_METHOD'] = 'GET';
$_GET['action'] = 'forms';
$expected = 401;
if ($case === 'origin' || $case === 'csrf') {
    $_SERVER['REQUEST_METHOD'] = 'POST';
    $_SERVER['CONTENT_TYPE'] = 'application/json';
    $_SERVER['HTTP_ORIGIN'] = $case === 'origin' ? 'https://attacker.example.com' : $config['origin'];
    $_GET['action'] = 'login';
    $expected = 403;
} elseif ($case === 'delete') {
    $_SERVER['REQUEST_METHOD'] = 'POST';
    $_SERVER['CONTENT_TYPE'] = 'application/json';
    $_SERVER['HTTP_ORIGIN'] = $config['origin'];
    $_GET['action'] = 'delete';
} elseif ($case === 'method') {
    $_GET['action'] = 'delete';
    $expected = 405;
}
register_shutdown_function(static function () use ($expected): void {
    if (http_response_code() !== $expected) {
        fwrite(STDERR, 'Access control check failed');
        exit(1);
    }
});
clinic_main($config);
