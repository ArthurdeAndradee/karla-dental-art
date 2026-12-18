<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}
require __DIR__ . '/app.php';
umask(0077);
$command = $argv[1] ?? '';
try {
    if ($command === 'key') {
        echo bin2hex(random_bytes(32)) . PHP_EOL;
        exit;
    }
    if ($command === 'password') {
        if (!function_exists('stream_isatty') || !stream_isatty(STDIN)) throw new RuntimeException('Run this command in an interactive terminal.');
        fwrite(STDERR, 'New admin password (at least 14 characters; hidden): ');
        system('stty -echo');
        try {
            $password = rtrim(fgets(STDIN), "\r\n");
        } finally {
            system('stty echo');
            fwrite(STDERR, PHP_EOL);
        }
        if (strlen($password) < 14) throw new RuntimeException('Password must have at least 14 characters.');
        echo password_hash($password, PASSWORD_DEFAULT) . PHP_EOL;
        exit;
    }
    $config = require __DIR__ . '/config.php';
    $db = clinic_db($config);
    if ($command === 'init') {
        foreach (explode(';', file_get_contents(__DIR__ . '/schema.sql')) as $sql) {
            if (trim($sql) !== '') $db->exec($sql);
        }
        echo "Database ready.\n";
    } elseif ($command === 'check') {
        if (PHP_VERSION_ID < 80100 || !function_exists('curl_init') || !extension_loaded('pdo_mysql')) throw new RuntimeException('PHP 8.1+, cURL and pdo_mysql are required.');
        if (str_contains(json_encode($config), 'REPLACE')) throw new RuntimeException('Complete config.php first.');
        if (strlen($config['rate_key']) < 32 || !password_get_info($config['admin_password_hash'])['algo']) throw new RuntimeException('Invalid rate key or password hash.');
        $count = $db->query('SELECT COUNT(*) FROM patient_forms')->fetchColumn();
        echo "Configuration and database OK. Forms: " . $count . ". No emails sent.\n";
    } elseif ($command === 'import') {
        $path = $argv[2] ?? '';
        $forms = json_decode(file_get_contents($path), true, 64, JSON_THROW_ON_ERROR);
        if (!is_array($forms) || !array_is_list($forms)) throw new RuntimeException('Expected a JSON array of patient forms.');
        $db->beginTransaction();
        $insert = $db->prepare('INSERT INTO patient_forms (id, created_at, payload, email_status, pdf_pending) VALUES (?, ?, ?, ?, ?)');
        $exists = $db->prepare('SELECT payload FROM patient_forms WHERE id = ?');
        $inserted = 0;
        $skipped = 0;
        foreach ($forms as $form) {
            if (!is_array($form) || !clinic_uuid($form['id'] ?? null) || !is_string($form['nome'] ?? null) || !isset($form['created_at'])) throw new RuntimeException('Invalid imported record; import rolled back.');
            // Retain historical fields and consent exactly; do not apply today's form validation.
            $created = new DateTimeImmutable($form['created_at']);
            $exists->execute([$form['id']]);
            if ($exists->fetch()) { $skipped++; continue; }
            $status = $form['_backup_email_status'] ?? 'imported';
            $pending = $form['_backup_pdf_pending'] ?? null;
            unset($form['_backup_email_status'], $form['_backup_pdf_pending']);
            $insert->execute([$form['id'], $created->setTimezone(new DateTimeZone('UTC'))->format('Y-m-d H:i:s'), json_encode($form, JSON_THROW_ON_ERROR), $status, $pending]);
            $inserted++;
        }
        $db->commit();
        echo "Imported: $inserted; existing IDs skipped: $skipped. No emails sent.\n";
    } elseif ($command === 'retry-emails') {
        $sent = 0;
        $pending = $db->query("SELECT id, payload, pdf_pending FROM patient_forms WHERE email_status IN ('pending', 'failed') AND pdf_pending IS NOT NULL ORDER BY created_at LIMIT 5")->fetchAll();
        foreach ($pending as $row) {
            $form = json_decode($row['payload'], true, 32, JSON_THROW_ON_ERROR);
            if (clinic_email($config, $form, $row['pdf_pending'])) {
                $db->prepare("UPDATE patient_forms SET email_status = 'sent', pdf_pending = NULL WHERE id = ?")->execute([$row['id']]);
                $sent++;
            }
        }
        if (count($pending) > 0) echo "Pending emails processed: " . count($pending) . "; sent: $sent.\n";
        if ($sent < count($pending)) throw new RuntimeException('Some emails remain pending.');
    } elseif ($command === 'backup') {
        $directory = __DIR__ . '/backups';
        if (!is_dir($directory) && !mkdir($directory, 0700, true)) throw new RuntimeException('Cannot create private backup directory.');
        $forms = [];
        foreach ($db->query('SELECT payload, email_status, pdf_pending FROM patient_forms ORDER BY created_at, id') as $row) {
            $form = json_decode($row['payload'], true, 64, JSON_THROW_ON_ERROR);
            $form['_backup_email_status'] = $row['email_status'];
            $form['_backup_pdf_pending'] = $row['pdf_pending'];
            $forms[] = $form;
        }
        $file = $directory . '/clinic-' . gmdate('Y-m-d-His') . '-' . bin2hex(random_bytes(4)) . '.json';
        if (file_put_contents($file, json_encode($forms, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR), LOCK_EX) === false) throw new RuntimeException('Backup failed.');
        chmod($file, 0600);
        foreach (glob($directory . '/clinic-*.json') as $old) {
            if (filemtime($old) < time() - 30 * 86400) unlink($old);
        }
        echo "Private backup created. Forms: " . count($forms) . ". Retention: 30 days.\n";
    } else {
        throw new RuntimeException('Usage: php manage.php init|check|key|password|import FILE.json|backup|retry-emails');
    }
} catch (Throwable $error) {
    if (isset($db) && $db->inTransaction()) $db->rollBack();
    fwrite(STDERR, 'Operation failed (' . get_class($error) . '). Check configuration and input; no patient values are printed.' . PHP_EOL);
    exit(1);
}
