# Karla Dental Art

Site institucional da **Dra. Karla Amaral**, desenvolvido com foco em apresentação profissional, conversão de pacientes e experiência visual moderna.

## Visão geral

Este projeto é um website institucional para clínica/consultório odontológico, com layout elegante, responsivo e seções voltadas para autoridade profissional, apresentação de especialidades, contato e conversão via WhatsApp.

## Tecnologias utilizadas

- **React**
- **TypeScript**
- **Vite**
- **Tailwind CSS**
- **Framer Motion**
- **Lucide React**

## Fichas e administracao

A nova versao usa uma API PHP/MySQL na HostGator e Resend para os emails.
O formulario fica em `/formulario` e o acesso administrativo em `/admin/fichas`.
Configuracao, credenciais e backups ficam fora de `public_html`.

O procedimento de instalacao, migracao das fichas antigas, testes e rollback
esta em [hostgator/INSTALACAO.md](hostgator/INSTALACAO.md).
Nao publicar o novo frontend antes de configurar a API. O servidor Vite sozinho
nao executa PHP; o envio real precisa do servidor configurado. Os arquivos
Supabase permanecem no repositorio para consulta e rollback, sem uso pelo
novo formulario ou admin.

## Publicacao do repositorio

O codigo pode ser versionado sem os dados da operacao. O arquivo
`hostgator/private/config.example.php` contem somente exemplos: copie-o para
`config.php` e preencha os valores reais fora do repositorio e de `public_html`.

O `.gitignore` exclui credenciais, exportacoes de pacientes, backups, pacotes
ZIP, metadados locais do Supabase e os diretorios de arquivos gerados `tmp/`
e `output/`. Os modelos `.env.example`, `config.example.php` e `schema.sql`
continuam disponiveis para permitir a instalacao do projeto.

Antes de cada commit, confira `git status` e o conteudo selecionado. Nao use
`git add -f` para incluir arquivos protegidos. Se uma credencial ja tiver sido
publicada em algum commit, apenas adiciona-la ao `.gitignore` nao a remove do
historico: ela precisa ser revogada e o historico tratado separadamente.

Nome, identidade visual, fotos e depoimentos da clinica permanecem no projeto.
A publicacao e a reutilizacao desses materiais dependem de autorizacao dos
respectivos titulares; disponibilizar o codigo nao concede essa autorizacao.

## Funcionalidades

- Hero section com destaque visual
- Seção “Sobre” da Dra. Karla Amaral
- Cards de credenciais e especialidades
- Layout responsivo para desktop e mobile
- Animações suaves com Framer Motion
- Botões de ação para agendamento e contato
- Estrutura preparada para expansão com novas seções

## Estrutura do projeto

```bash
src/
  assets/          # imagens e arquivos visuais
  components/      # componentes reutilizáveis e seções da página
  pages/           # páginas da aplicação, se houver
  App.tsx          # composição principal da interface
  main.tsx         # ponto de entrada da aplicação
```

## Como rodar o projeto

### 1. Clone o repositório

```bash
git clone <url-do-repositorio>
```

### 2. Acesse a pasta do projeto

```bash
cd karla-dental-art
```

### 3. Instale as dependências

```bash
npm install
```

### 4. Rode o projeto em ambiente de desenvolvimento

```bash
npm run dev
```

### 5. Gere a versão de produção

```bash
npm run build
```

### 6. Visualize a build localmente

```bash
npm run preview
```

## Personalização

Para adaptar o projeto, você pode alterar:

- **Imagens** em `src/assets`
- **Textos e seções** em `src/components`
- **Cores, fontes e espaçamentos** via Tailwind/CSS do projeto
- **Links de WhatsApp, redes sociais e contato** diretamente nos componentes

## Seções principais esperadas

- Início / Hero
- Sobre
- Especialidades
- Diferenciais
- Depoimentos
- Contato

##
