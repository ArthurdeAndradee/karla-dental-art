<?php
// Copy to /home/YOUR_CPANEL_USER/clinic-private/config.php, outside public_html.
return [
    'origin' => 'https://seu-dominio.com.br',
    'db_dsn' => 'mysql:host=localhost;dbname=CPANEL_clinic;charset=utf8mb4',
    'db_user' => 'CPANEL_clinic',
    'db_password' => 'REPLACE',
    'admin_email' => 'admin@example.com',
    'admin_password_hash' => 'REPLACE_WITH_HASH_FROM_MANAGE_PHP',
    'rate_key' => 'REPLACE_WITH_RANDOM_KEY_FROM_MANAGE_PHP',
    'resend_api_key' => 'REPLACE',
    'recipient_email' => 'clinica@example.com',
    'from_email' => 'Ficha de Paciente <fichas@seu-dominio.com.br>',
];
