# Migracao da clinica para HostGator

O site publicado continua usando Supabase ate a troca dos arquivos. Nao publique
o novo site antes de configurar e testar a API. Nao apague o projeto antigo.

## Estrutura

```text
/home1/drakar76/
  clinic-private/             FORA de public_html
    app.php
    config.php               senhas e chave do Resend; nunca enviar ao Git
    manage.php
    schema.sql
    backups/                 criado pelo comando de backup
  public_html/
    api/index.php
    api/.htaccess
    index.html
    assets/...
```

O caminho real deve ser confirmado no cPanel. A API procura clinic-private ao
lado de public_html. Nunca colocar configuracoes ou exportacoes dentro do site.

## 1. Preparar o servidor sem alterar o site atual

1. No cPanel, selecionar PHP 8.1 ou mais recente, com cURL e PDO MySQL ativos.
   Manter HTTPS ativo e redirecionar www para https://drakarlaamaral.com.br.
2. Em Bancos de Dados MySQL, criar banco e usuario exclusivos da clinica.
   Associar o usuario ao banco. Guardar os nomes completos com prefixo do cPanel.
3. No gerenciador, um nivel acima de public_html, criar clinic-private.
   Enviar para ela app.php, manage.php e schema.sql de hostgator/private.
4. Copiar config.example.php para essa pasta e renomear para config.php.
   Preencher dados MySQL e Resend diretamente no servidor. Nenhuma dessas
   credenciais pertence ao frontend ou a variaveis VITE_.
5. No Terminal/SSH da HostGator, gerar a senha administrativa e chave de limite:

```sh
cd /home1/drakar76/clinic-private
php manage.php password
php manage.php key
```

Colocar o hash retornado em admin_password_hash e a chave em rate_key.
A senha nova e exclusiva nao e automaticamente a antiga senha do Supabase.
O unico login autorizado e admin_email; nao existe cadastro publico.
Nao colar as credenciais em conversas. Permissoes recomendadas: pasta 0700,
config.php 0600, desde que o processo PHP da conta consiga ler esses arquivos.

```sh
php manage.php init
php manage.php check
```

Se php nao estiver disponivel no terminal, confirmar com a HostGator o caminho
do executavel da versao PHP selecionada. Nao substituir por uma versao antiga.

## 2. Recuperar as fichas antigas

Reativar Supabase antes de exportar. O script usa a chave service_role apenas no
Mac do responsavel, nunca no site, Git ou historico de comandos.
No terminal do projeto (zsh), preencher interativamente:

```sh
export SUPABASE_URL=https://pzlwljsfqvxidgyvnebp.supabase.co
read -rs 'SUPABASE_SERVICE_ROLE_KEY?Chave service_role (oculta): '; echo
export SUPABASE_SERVICE_ROLE_KEY
node hostgator/export-supabase.mjs
unset SUPABASE_SERVICE_ROLE_KEY
```

O script cria um JSON privado em hostgator/migration-data, ignorado pelo Git.
Ele inclui todos os campos, IDs, consentimentos e datas, mas nao as senhas do
Supabase. Enviar o JSON para clinic-private e executar na HostGator:

```sh
php manage.php import patient-forms-ARQUIVO.json
php manage.php check
php manage.php backup
```

A importacao e transacional, preserva IDs e datas e nao dispara emails. Uma
nova importacao pula IDs existentes, sem sobrescrever fichas ou duplicar emails.
Conferir quantidade e amostras no admin apos instalar o frontend. Valores
historicos vazios sao preservados, mesmo se hoje o formulario os exige.

## 3. Testar antes da troca

### Alternativa de importacao sem SSH

No SQL Editor do Supabase, executar a consulta abaixo com o limite de resultados
desativado e exportar os resultados em CSV:

```sql
select row_to_json(ficha) as ficha
from public.patient_forms as ficha
order by ficha.created_at, ficha.id;
```

No Mac, converter o CSV localmente com Python 3 (apenas biblioteca padrao):

```sh
python3 -B hostgator/convert-export.py /CAMINHO/arquivo.csv
```

A saida fica em hostgator/migration-data, com permissao 0600 e ignorada pelo Git.
Selecionar drakar76_fichas no phpMyAdmin e importar o SQL gerado pela aba Importar.
Nunca enviar o arquivo para public_html: ele contem dados pessoais, mesmo usando
base64. O arquivo preserva o JSON original, IDs e datas; nao sobrescreve IDs
existentes e marca o email como imported, sem reenviar emails historicos.
Comparar a quantidade exportada com o total do Supabase e conferir amostras apos
a importacao. O procedimento de bloqueio e exportacao final do passo 4 continua
necessario, pois o formulario antigo pode receber fichas durante a migracao.

Enviar somente a pasta public/api para public_html/api primeiro. O site antigo
nao usa essa rota, entao ainda nao muda de comportamento.

Abrir https://drakarlaamaral.com.br/api/index.php?action=session: deve retornar
session null e um token, sem dados de pacientes. A rota action=forms sem login
deve retornar 401. POSTs de outras origens devem retornar 403.

Os testes PHP locais estao em hostgator/tests/unit.php e podem ser executados com:

```sh
php /CAMINHO_DO_PROJETO/hostgator/tests/unit.php
```

Antes da troca, testar em uma copia de homologacao com banco, origem e login
proprios. Se nao houver homologacao, reservar uma janela curta sem pacientes
preenchendo fichas, guardar os arquivos atuais para rollback e testar logo apos
a troca. Nao considerar a migracao concluida apenas porque o build passou.

## 4. Trocar o site e validar

Antes da troca, adicionar o bloco de hostgator/ajuste-cache.txt ao .htaccess de
public_html, preservando todas as regras existentes, inclusive o handler PHP
criado pelo cPanel. Ele impede armazenamento do HTML antigo para novos acessos;
os assets com hash continuam podendo usar cache. No site ja publicado, aplicar
tambem essa regra e acessar /formulario?atualizacao=hostgator-v2 e
/admin/fichas?atualizacao=hostgator-v2 para evitar uma entrada de HTML previamente
armazenada. Fechar abas antigas antes de enviar uma nova ficha. A regra nao apaga
retroativamente paginas ja guardadas nem atualiza codigo em abas abertas.

1. Gerar o frontend com npm run build; enviar o CONTEUDO de dist para public_html,
   incluindo api e .htaccess. Nao enviar .env, hostgator/private ou codigo-fonte.
2. Testar /formulario com dados ficticios, incluindo endereco, medicacao e dores.
3. Conferir email e PDF na conta da doutora e a mesma ficha em /admin/fichas.
4. Testar login incorreto, logout, acesso sem login, pesquisa por nome/CPF,
   download do PDF e exclusao apenas da ficha ficticia.
5. Em homologacao, simular chave Resend invalida: ficha deve ficar salva com email
   pendente. Restaurar a chave e reenviar pelo admin ou retry-emails. O PDF
   temporario e removido do banco depois que o Resend aceita o envio.
6. Confirmar expiracao da sessao apos 30 minutos sem uso. A conta administrativa
   tem acesso as fichas; quem possui credenciais do cPanel/banco tambem tem acesso
   tecnico e deve ser uma pessoa autorizada.
7. Depois que o novo formulario estiver validado, impedir novas gravacoes de
   abas antigas removendo no SQL Editor a policy de insert do formulario antigo.
   Pedir que pacientes com abas antigas abertas atualizem a pagina:

```sql
drop policy if exists "Allow anonymous patient form inserts" on public.patient_forms;
```

SO DEPOIS de bloquear as gravacoes antigas, fazer uma exportacao final do
Supabase e importar os IDs novos no MySQL. Conferir novamente as contagens para
que nenhuma ficha recebida durante a migracao fique apenas no banco antigo.

Manter o Supabase e seu backup ate confirmar a migracao. Em rollback, restaurar
os arquivos antigos e recriar a policy conforme supabase-setup.sql. Exportar e
conciliar qualquer ficha recebida no MySQL durante a janela; ela nao aparece
automaticamente no banco antigo.

## 5. Backups e entrega de emails

No Cron Jobs do cPanel, configurar (confirmar o caminho do PHP com o provedor):

```cron
15 3 * * * /usr/local/bin/php /home1/drakar76/clinic-private/manage.php backup
*/15 * * * * /usr/local/bin/php /home1/drakar76/clinic-private/manage.php retry-emails
```

Os backups de fichas e emails pendentes ficam em clinic-private/backups por 30
dias, fora da web. Guardar tambem uma copia periodica fora da hospedagem em local
restrito da clinica: uma copia na mesma conta nao protege contra perda da conta.
Nao redirecionar falhas de cron para /dev/null; acompanhar avisos do cPanel.
Testar restauracao em OUTRO banco vazio com init e import antes de depender do
backup. Guardar config.php separadamente em armazenamento seguro.

O Resend aceitar um email nao garante entrega na caixa de entrada. Acompanhar
falhas/bounces no painel do Resend. Reenvios usam o mesmo PDF e a mesma chave de
idempotencia; o provedor limita a duracao dessa protecao. O admin nao reenvia
fichas ja marcadas como enviadas. Importacoes historicas nao reenviam emails.

Os PDFs ficam no banco somente enquanto o email esta pendente; depois sao
gerados a partir da ficha no admin, como antes. A API nunca devolve a chave
Resend nem imprime dados de pacientes nos logs. Manter PHP e hospedagem
atualizados, senhas fortes e acesso ao cPanel restrito.

## Verificacao local

Os testes de frontend verificam envio completo, token CSRF, sessao expirada e
falhas de conexao. Os testes PHP verificam validacao, HTML do email e bloqueios
sem login, de origem e CSRF. O teste Playwright da area administrativa usa uma
API simulada; ele nao comprova a conexao com MySQL ou a entrega do Resend.

A checagem completa TypeScript encontra pendencias preexistentes: acesso ao
campo date removido em TestimonialsSection e referencias Deno no teste da
funcao antiga. O build de producao e os testes executaveis sao independentes
dessa checagem. Nenhuma conexao real com banco ou email de producao deve ser
considerada validada antes dos passos acima.

Referencias: [API de envio do Resend](https://resend.com/docs/api-reference/emails/send-email)
e [cookies de sessao PHP](https://www.php.net/manual/en/function.session-set-cookie-params.php).
