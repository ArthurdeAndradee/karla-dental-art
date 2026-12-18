<?php
declare(strict_types=1);
require dirname(__DIR__) . '/private/app.php';

$count = 0;
function check(bool $condition, string $message): void {
    global $count;
    if (!$condition) throw new RuntimeException($message);
    $count++;
}
function rejects(array $form): void {
    try { clinic_validate($form); } catch (InvalidArgumentException $error) { check(true, 'rejected'); return; }
    throw new RuntimeException('Invalid form was accepted');
}
$input = [
    'id' => '11111111-1111-4111-8111-111111111111',
    'nome' => 'Paciente Teste', 'cpf' => '000.000.000-00', 'telefone' => '82000000000',
    'email' => 'paciente@example.com', 'profissao' => 'Teste', 'idade' => '36',
    'nascimento' => '01/01/1990', 'sexo' => 'Feminino',
    'endereco' => 'Rua <Teste> & Anexo, 123', 'bairro' => 'Bairro Exemplo',
    'cep' => '57000-000', 'cidade' => 'Maceio', 'estado' => 'AL',
    'motivo' => 'Avaliacao', 'historia' => 'Historico de teste',
    'indicado_por' => 'Profissional', 'usa_medicacao' => 'Sim',
    'medicacao_descricao' => 'Medicamento de teste', 'condicoes' => ['Artrose'],
    'dores' => ['Pergunta 1' => 'Sim', 'Pergunta 2' => 'Não', 'Pergunta 3' => 'Sim', 'Pergunta 4' => 'Não'],
    'consentimento_lgpd' => true,
];
$form = clinic_validate($input);
$html = clinic_html($form);
foreach (['nome', 'cpf', 'telefone', 'email', 'profissao', 'idade', 'nascimento', 'sexo', 'endereco', 'bairro', 'cep', 'cidade', 'estado', 'motivo', 'historia', 'indicado_por', 'usa_medicacao', 'medicacao_descricao'] as $field) {
    check(str_contains($html, htmlspecialchars($input[$field], ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8')), 'Missing email field: ' . $field);
}
check(!str_contains($html, '<Teste>'), 'HTML injection');
check(str_contains($html, 'Artrose'), 'Missing condition');
foreach ($input['dores'] as $question => $answer) check(str_contains($html, $question . '</strong>: ' . $answer), 'Missing pain answer');
check(str_contains($html, 'Consentimento LGPD'), 'Missing consent');
check(clinic_uuid($form['id']), 'Invalid UUID handling');
rejects(array_merge($input, ['consentimento_lgpd' => false]));
rejects(array_merge($input, ['consentimento_lgpd' => 'true']));
rejects(array_merge($input, ['id' => '../config.php']));
rejects(array_merge($input, ['email' => "invalid\r\nBcc: x@example.com"]));
rejects(array_merge($input, ['cpf' => '1']));
rejects(array_merge($input, ['endereco' => '']));
rejects(array_merge($input, ['nome' => ['invalid']]));
rejects(array_merge($input, ['usa_medicacao' => 'Outro']));
rejects(array_merge($input, ['medicacao_descricao' => '']));
rejects(array_merge($input, ['dores' => []]));
rejects(array_merge($input, ['condicoes' => [['bad']]]));
$none = clinic_validate(array_merge($input, ['usa_medicacao' => 'Não', 'medicacao_descricao' => 'stale']));
check($none['medicacao_descricao'] === null, 'Stale medication retained');
check(password_verify('a-long-test-password', password_hash('a-long-test-password', PASSWORD_DEFAULT)), 'Password hashing');
echo "PHP checks passed: $count\n";
