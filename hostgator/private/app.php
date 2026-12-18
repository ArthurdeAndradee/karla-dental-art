<?php
declare(strict_types=1);

function clinic_json(array $data, int $status = 200): void {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    exit;
}

function clinic_db(array $config): PDO {
    return new PDO($config['db_dsn'], $config['db_user'], $config['db_password'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_EMULATE_PREPARES => false,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
}

function clinic_rate(PDO $db, array $config, string $action, int $limit, int $window): void {
    $now = time();
    $bucket = hash_hmac('sha256', $action . ':' . ($_SERVER['REMOTE_ADDR'] ?? 'unknown') . ':' . intdiv($now, $window), $config['rate_key']);
    $db->prepare('DELETE FROM rate_limits WHERE expires_at < ?')->execute([$now]);
    $db->prepare('INSERT INTO rate_limits (bucket, expires_at) VALUES (?, ?) ON DUPLICATE KEY UPDATE attempts = attempts + 1')->execute([$bucket, $now + $window]);
    $query = $db->prepare('SELECT attempts FROM rate_limits WHERE bucket = ?');
    $query->execute([$bucket]);
    if ((int) $query->fetchColumn() > $limit) {
        header('Retry-After: ' . $window);
        clinic_json(['error' => 'Muitas tentativas. Aguarde alguns minutos antes de tentar novamente.'], 429);
    }
}

function clinic_uuid($id): bool {
    return is_string($id) && preg_match('/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iD', $id) === 1;
}

function clinic_validate(array $input): array {
    if (!clinic_uuid($input['id'] ?? null) || ($input['consentimento_lgpd'] ?? false) !== true) {
        throw new InvalidArgumentException('Identificação ou consentimento inválido.');
    }
    $fields = ['nome', 'cpf', 'telefone', 'email', 'profissao', 'idade', 'nascimento', 'sexo', 'endereco', 'bairro', 'cep', 'cidade', 'estado', 'motivo', 'historia', 'usa_medicacao'];
    $form = ['id' => $input['id']];
    foreach ($fields as $field) {
        $value = $input[$field] ?? null;
        if (!is_string($value) || trim($value) === '' || strlen($value) > 10000) {
            throw new InvalidArgumentException('Preencha corretamente o campo: ' . $field);
        }
        $form[$field] = trim($value);
    }
    if (!filter_var($form['email'], FILTER_VALIDATE_EMAIL) || strlen(preg_replace('/\D/', '', $form['cpf'])) !== 11) {
        throw new InvalidArgumentException('Confira o email e o CPF.');
    }
    if (!in_array($form['usa_medicacao'], ['Sim', 'Não'], true)) {
        throw new InvalidArgumentException('Informe se está tomando medicação.');
    }
    foreach (['indicado_por', 'medicacao_descricao'] as $field) {
        $value = $input[$field] ?? null;
        if ($value !== null && (!is_string($value) || strlen($value) > 10000)) {
            throw new InvalidArgumentException('Informação inválida: ' . $field);
        }
        $form[$field] = $value;
    }
    if ($form['usa_medicacao'] === 'Sim' && trim($form['medicacao_descricao'] ?? '') === '') {
        throw new InvalidArgumentException('Informe qual medicação está tomando.');
    }
    if ($form['usa_medicacao'] === 'Não') $form['medicacao_descricao'] = null;
    $conditions = $input['condicoes'] ?? [];
    $pains = $input['dores'] ?? [];
    if (!is_array($conditions) || count($conditions) > 30 || !is_array($pains) || count($pains) !== 4) {
        throw new InvalidArgumentException('Confira as condições e respostas sobre dores.');
    }
    foreach ($conditions as $value) {
        if (!is_string($value) || strlen($value) > 200) throw new InvalidArgumentException('Condição inválida.');
    }
    foreach ($pains as $question => $answer) {
        if (!is_string($question) || strlen($question) > 500 || !in_array($answer, ['Sim', 'Não'], true)) {
            throw new InvalidArgumentException('Responda todas as perguntas sobre dores.');
        }
    }
    $form['condicoes'] = array_values($conditions);
    $form['dores'] = $pains;
    $form['consentimento_lgpd'] = true;
    $form['consentimento_lgpd_em'] = gmdate('c');
    $form['pdf_path'] = null;
    return $form;
}

function clinic_html(array $form): string {
    $escape = static fn($value) => htmlspecialchars((string) ($value ?? ''), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    $sections = [
        'Dados pessoais' => ['Nome completo' => 'nome', 'CPF' => 'cpf', 'Telefone' => 'telefone', 'Email' => 'email', 'Profissão' => 'profissao', 'Idade' => 'idade', 'Data de nascimento' => 'nascimento', 'Sexo' => 'sexo'],
        'Endereço' => ['Endereço' => 'endereco', 'Bairro' => 'bairro', 'CEP' => 'cep', 'Cidade' => 'cidade', 'Estado' => 'estado'],
        'Consulta' => ['Motivo' => 'motivo', 'Indicado por' => 'indicado_por', 'História clínica' => 'historia', 'Está tomando medicação?' => 'usa_medicacao', 'Qual medicação?' => 'medicacao_descricao'],
    ];
    $html = '<div style="font-family:Arial,sans-serif;line-height:1.5"><h1>Nova ficha de paciente</h1><p>A ficha completa em PDF está anexada.</p>';
    foreach ($sections as $title => $fields) {
        $html .= '<h2>' . $escape($title) . '</h2><table>';
        foreach ($fields as $label => $key) {
            $value = $form[$key] ?? '';
            if ($key === 'medicacao_descricao' && $form['usa_medicacao'] !== 'Sim') $value = 'Não se aplica';
            $html .= '<tr><th style="text-align:left;vertical-align:top;padding:8px">' . $escape($label) . '</th><td style="white-space:pre-wrap;padding:8px">' . $escape(trim((string) $value) !== '' ? $value : 'Não informado') . '</td></tr>';
        }
        $html .= '</table>';
    }
    $html .= '<p><strong>Condições:</strong> ' . $escape(implode(', ', $form['condicoes']) ?: 'Nenhuma marcada') . '</p><h2>Dores e sintomas</h2>';
    foreach ($form['dores'] as $question => $answer) $html .= '<p><strong>' . $escape($question) . '</strong>: ' . $escape($answer) . '</p>';
    return $html . '<p>Consentimento LGPD registrado em ' . $escape($form['consentimento_lgpd_em']) . '</p></div>';
}

function clinic_email(array $config, array $form, string $pdf): bool {
    $curl = curl_init('https://api.resend.com/emails');
    curl_setopt_array($curl, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 10,
        CURLOPT_TIMEOUT => 30,
        CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $config['resend_api_key'], 'Content-Type: application/json', 'Idempotency-Key: patient-form-' . $form['id']],
        CURLOPT_POSTFIELDS => json_encode([
            'from' => $config['from_email'], 'to' => [$config['recipient_email']],
            'subject' => 'Nova ficha de paciente - ' . $form['nome'],
            'html' => clinic_html($form),
            'attachments' => [['filename' => 'ficha-' . $form['id'] . '.pdf', 'content' => $pdf]],
        ], JSON_THROW_ON_ERROR),
    ]);
    $result = curl_exec($curl);
    $status = curl_getinfo($curl, CURLINFO_HTTP_CODE);
    curl_close($curl);
    // Never log request bodies, patient data, API keys or Resend responses.
    return $result !== false && $status >= 200 && $status < 300;
}

function clinic_main(array $config): void {
    try {
        $method = $_SERVER['REQUEST_METHOD'] ?? '';
        $action = $_GET['action'] ?? '';
        $routes = ['session' => 'GET', 'forms' => 'GET', 'login' => 'POST', 'logout' => 'POST', 'submit' => 'POST', 'delete' => 'POST', 'resend' => 'POST'];
        if (!isset($routes[$action]) || $routes[$action] !== $method) clinic_json(['error' => 'Rota ou método inválido.'], 405);
        if ($method === 'POST') {
            if (($_SERVER['HTTP_ORIGIN'] ?? '') !== $config['origin']) clinic_json(['error' => 'Origem não autorizada.'], 403);
            if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) clinic_json(['error' => 'Formato inválido.'], 415);
            if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 8000000) clinic_json(['error' => 'Ficha muito grande.'], 413);
        }
        ini_set('session.use_strict_mode', '1');
        ini_set('session.use_only_cookies', '1');
        session_name('clinic_session');
        session_set_cookie_params(['lifetime' => 0, 'path' => '/api', 'secure' => true, 'httponly' => true, 'samesite' => 'Strict']);
        if (!session_start()) throw new RuntimeException('Cannot initialize the session.');
        if (isset($_SESSION['last_seen']) && time() - $_SESSION['last_seen'] > 1800) $_SESSION = [];
        $_SESSION['csrf'] = $_SESSION['csrf'] ?? bin2hex(random_bytes(32));
        if ($action === 'session') clinic_json(['session' => isset($_SESSION['admin']) ? ['email' => $_SESSION['admin']] : null, 'csrfToken' => $_SESSION['csrf']]);
        if (!in_array($action, ['submit', 'login'], true) && !isset($_SESSION['admin'])) clinic_json(['error' => 'Sua sessão expirou. Entre novamente.'], 401);
        if ($method === 'POST' && $action !== 'submit' && !hash_equals($_SESSION['csrf'], $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '')) clinic_json(['error' => 'Atualize a página e tente novamente.'], 403);
        $input = [];
        if ($method === 'POST') {
            $raw = file_get_contents('php://input', false, null, 0, 8000001);
            if (strlen($raw) > 8000000) clinic_json(['error' => 'Ficha muito grande.'], 413);
            $input = json_decode($raw, true, 32, JSON_THROW_ON_ERROR);
            if (!is_array($input)) clinic_json(['error' => 'Ficha inválida.'], 400);
        }
        $db = clinic_db($config);
        if ($action === 'login') {
            clinic_rate($db, $config, 'login', 10, 900);
            $email = $input['email'] ?? '';
            $password = $input['password'] ?? '';
            if (!is_string($email) || !is_string($password) || strlen($password) > 1024) clinic_json(['error' => 'Credenciais inválidas.'], 400);
            $validPassword = password_verify($password, $config['admin_password_hash']);
            if (!$validPassword || strtolower(trim($email)) !== strtolower($config['admin_email'])) clinic_json(['error' => 'Não foi possível entrar. Confira email e senha.'], 401);
            session_regenerate_id(true);
            $_SESSION = ['admin' => $config['admin_email'], 'last_seen' => time(), 'csrf' => bin2hex(random_bytes(32))];
            clinic_json(['session' => ['email' => $_SESSION['admin']], 'csrfToken' => $_SESSION['csrf']]);
        }
        if (isset($_SESSION['admin'])) $_SESSION['last_seen'] = time();
        if ($action === 'logout') {
            $_SESSION = [];
            session_destroy();
            clinic_json(['ok' => true]);
        }
        if ($action === 'forms') {
            $rows = $db->query('SELECT id, created_at, payload, email_status FROM patient_forms ORDER BY created_at DESC')->fetchAll();
            $forms = array_map(static function ($row) {
                $form = json_decode($row['payload'], true, 32, JSON_THROW_ON_ERROR);
                return array_merge($form, ['id' => $row['id'], 'created_at' => str_replace(' ', 'T', $row['created_at']) . 'Z', 'email_status' => $row['email_status']]);
            }, $rows);
            clinic_json(['forms' => $forms]);
        }
        if ($action === 'delete') {
            if (!clinic_uuid($input['id'] ?? null)) clinic_json(['error' => 'Ficha inválida.'], 400);
            $db->prepare('DELETE FROM patient_forms WHERE id = ?')->execute([$input['id']]);
            clinic_json(['ok' => true]);
        }
        if ($action === 'submit' || $action === 'resend') {
            clinic_rate($db, $config, $action, $action === 'submit' ? 20 : 30, 3600);
            if ($action === 'submit') {
                $pdf = $input['pdfBase64'] ?? null;
                $decoded = is_string($pdf) && strlen($pdf) <= 7000000 ? base64_decode($pdf, true) : false;
                if ($decoded === false || strncmp($decoded, '%PDF-', 5) !== 0) clinic_json(['error' => 'PDF inválido. Tente novamente.'], 400);
                if (!is_array($input['form'] ?? null)) clinic_json(['error' => 'Ficha inválida.'], 400);
                $form = clinic_validate($input['form']);
                $query = $db->prepare('SELECT payload, email_status FROM patient_forms WHERE id = ?');
                $query->execute([$form['id']]);
                $existing = $query->fetch();
                if ($existing) clinic_json(['ok' => true, 'alreadyReceived' => true, 'emailSent' => $existing['email_status'] === 'sent']);
                $form['created_at'] = gmdate('c');
                $db->prepare('INSERT INTO patient_forms (id, created_at, payload, pdf_pending) VALUES (?, ?, ?, ?)')->execute([$form['id'], gmdate('Y-m-d H:i:s'), json_encode($form, JSON_THROW_ON_ERROR), $pdf]);
            } else {
                if (!clinic_uuid($input['id'] ?? null)) clinic_json(['error' => 'Ficha inválida.'], 400);
                $query = $db->prepare('SELECT payload, email_status, pdf_pending FROM patient_forms WHERE id = ?');
                $query->execute([$input['id']]);
                $row = $query->fetch();
                if (!$row) clinic_json(['error' => 'Ficha não encontrada.'], 404);
                if ($row['email_status'] === 'sent') clinic_json(['ok' => true, 'emailSent' => true]);
                if (!$row['pdf_pending']) clinic_json(['error' => 'Não há email pendente para essa ficha.'], 400);
                $pdf = $row['pdf_pending'];
                $form = json_decode($row['payload'], true, 32, JSON_THROW_ON_ERROR);
            }
            // Release the session lock before contacting the email provider.
            session_write_close();
            try {
                $sent = clinic_email($config, $form, $pdf);
            } catch (Throwable $error) {
                $sent = false;
                error_log('Clinic email transport failure: ' . get_class($error));
            }
            $db->prepare('UPDATE patient_forms SET email_status = ?, pdf_pending = ? WHERE id = ?')->execute([$sent ? 'sent' : 'failed', $sent ? null : $pdf, $form['id']]);
            clinic_json(['ok' => true, 'emailSent' => $sent]);
        }
    } catch (InvalidArgumentException | JsonException $error) {
        clinic_json(['error' => $error instanceof InvalidArgumentException ? $error->getMessage() : 'Dados inválidos.'], 400);
    } catch (Throwable $error) {
        error_log('Clinic API failure: ' . get_class($error));
        clinic_json(['error' => 'Serviço temporariamente indisponível. Se já enviou a ficha, confirme com a clínica antes de reenviar.'], 503);
    }
}
