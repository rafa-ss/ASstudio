# Guia completo — VS Code, execução local e GitHub

Este guia cobre três situações:

1. abrir e executar **este workspace** que já está configurado;
2. preparar o projeto em outro computador depois de baixá-lo;
3. enviar o código para um repositório no GitHub e manter as próximas atualizações.

> Nunca envie `.env`, senhas, tokens, dados do banco ou a pasta `uploads/` para o GitHub. O `.gitignore` do projeto já bloqueia esses arquivos.

---

## 1. Programas necessários

Instale antes de começar:

| Programa | Versão recomendada | Verificação |
|---|---|---|
| [Visual Studio Code](https://code.visualstudio.com/) | atual | abrir o VS Code |
| [Node.js](https://nodejs.org/) | 20 LTS ou superior | `node -v` |
| npm | 10 ou superior | `npm -v` |
| [Git](https://git-scm.com/downloads) | atual | `git --version` |
| MySQL 8+ ou MariaDB 11+ | somente fora deste workspace | `mysql --version` ou `mariadb --version` |

No **Windows**, recomenda-se usar o **WSL2 com Ubuntu** para executar os scripts de banco incluídos no projeto. A instalação do WSL pode ser feita em um PowerShell como administrador:

```powershell
wsl --install
```

Reinicie o computador se o instalador solicitar. Depois, abra o Ubuntu pelo menu Iniciar e instale Node.js, npm e Git dentro do WSL.

> O script `database/scripts/install-local.sh` baixa um binário **Linux**. Ele funciona em Linux x86_64 e no WSL, não no PowerShell nativo nem no macOS.

### Extensões úteis no VS Code

- **Tailwind CSS IntelliSense** — autocomplete das classes;
- **Prisma** — destaque e formatação do schema;
- **Oxc** — integração com o lint utilizado no frontend.

As extensões são opcionais; o projeto compila sem elas.

---

## 2. Abrir o projeto no VS Code

### Se a pasta já está no computador

1. Abra o VS Code.
2. Clique em **File → Open Folder**.
3. Selecione a pasta raiz `as-studio`, aquela que contém `frontend`, `backend`, `database` e `package.json`.
4. Abra o terminal integrado com **Terminal → New Terminal** ou `` Ctrl+` ``.

Se o comando `code` estiver disponível:

```bash
cd caminho/para/as-studio
code .
```

### Se o projeto ainda será clonado do GitHub

```bash
git clone https://github.com/SEU_USUARIO/as-studio.git
cd as-studio
code .
```

Substitua `SEU_USUARIO` pelo usuário ou organização real.

---

## 3. Caminho rápido — este workspace já configurado

Neste ambiente, MariaDB, dependências, migration, seed e arquivos `.env` já foram preparados. Não é necessário instalar o banco novamente.

Em um terminal, confirme que o banco está ativo:

```bash
npm run dev:db
```

Se aparecer a mensagem de que o MariaDB já está em execução, o banco está pronto.

Em outro terminal, inicie a aplicação:

```bash
npm run dev
```

Endereços:

- site: `http://localhost:5173`;
- agendamento: `http://localhost:5173/agendamento`;
- login: `http://localhost:5173/admin/login`;
- API: `http://localhost:3333/api/v1`;
- health check: `http://localhost:3333/api/v1/health`.

Neste workspace, as credenciais locais geradas anteriormente ficam em:

```text
database/.local-credentials.txt
```

Esse arquivo não vai para o GitHub. Em outro computador, o login será aquele definido em `ADMIN_EMAIL` e `ADMIN_PASSWORD` antes do seed.

---

## 4. Instalação do zero em outro computador

### 4.1 Instalar as dependências

Na raiz do projeto:

```bash
npm install
npm run install:all
```

O primeiro comando instala as ferramentas da raiz. O segundo instala frontend e backend.

### 4.2 Preparar o banco

Escolha **uma** das opções abaixo.

#### Opção A — MariaDB local do projeto (Linux ou WSL)

Instale e inicialize o banco:

```bash
npm run db:install
```

Inicie o MariaDB e deixe este terminal aberto:

```bash
npm run dev:db
```

Abra um segundo terminal na raiz do projeto, conecte-se ao banco local:

```bash
.local/mariadb/bin/mariadb --socket=database/.data/mysql.sock -uroot
```

No console do MariaDB, execute os comandos abaixo. Troque `UMA_SENHA_LOCAL_FORTE` por uma senha local e use a mesma senha no `.env`.

```sql
CREATE DATABASE IF NOT EXISTS as_studio
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'as_studio'@'localhost'
  IDENTIFIED BY 'UMA_SENHA_LOCAL_FORTE';
CREATE USER IF NOT EXISTS 'as_studio'@'127.0.0.1'
  IDENTIFIED BY 'UMA_SENHA_LOCAL_FORTE';

-- Permissões amplas somente para o ambiente local de desenvolvimento.
-- Não utilize esse padrão em produção.
GRANT ALL PRIVILEGES ON *.* TO 'as_studio'@'localhost';
GRANT ALL PRIVILEGES ON *.* TO 'as_studio'@'127.0.0.1';
FLUSH PRIVILEGES;
EXIT;
```

#### Opção B — MySQL/MariaDB já instalado no Windows, macOS ou Linux

Inicie o serviço pelo sistema operacional ou Docker e crie o banco/usuário com o cliente administrativo:

```sql
CREATE DATABASE IF NOT EXISTS as_studio
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'as_studio'@'localhost'
  IDENTIFIED BY 'UMA_SENHA_LOCAL_FORTE';
CREATE USER IF NOT EXISTS 'as_studio'@'127.0.0.1'
  IDENTIFIED BY 'UMA_SENHA_LOCAL_FORTE';

GRANT ALL PRIVILEGES ON *.* TO 'as_studio'@'localhost';
GRANT ALL PRIVILEGES ON *.* TO 'as_studio'@'127.0.0.1';
FLUSH PRIVILEGES;
```

A porta padrão esperada pela configuração é `3306`.

### 4.3 Criar os arquivos de ambiente

Os arquivos `.env` guardam configurações locais e **não são versionados**. Se eles já existirem, não sobrescreva.

Linux, macOS ou WSL:

```bash
cp -n backend/.env.example backend/.env
cp -n frontend/.env.example frontend/.env
```

PowerShell:

```powershell
if (!(Test-Path backend/.env)) { Copy-Item backend/.env.example backend/.env }
if (!(Test-Path frontend/.env)) { Copy-Item frontend/.env.example frontend/.env }
```

Abra o arquivo da API:

```bash
code backend/.env
```

Configure pelo menos:

```dotenv
NODE_ENV=development
PORT=3333
CORS_ORIGINS=http://localhost:5173
APP_TIMEZONE=America/Belem
DATABASE_URL="mysql://as_studio:UMA_SENHA_LOCAL_FORTE@127.0.0.1:3306/as_studio"
SESSION_SECRET="COLE_AQUI_UM_SEGREDO_ALEATORIO"
ADMIN_EMAIL="seu-email@exemplo.com"
ADMIN_PASSWORD="UMA_SENHA_ADMINISTRATIVA_FORTE"
```

Para gerar o `SESSION_SECRET`, execute:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Se a senha do banco tiver caracteres especiais como `@`, `#`, `/` ou `:`, prefira gerar uma senha local alfanumérica ou codifique esses caracteres para uso na URL.

No `frontend/.env`, o padrão de desenvolvimento é:

```dotenv
VITE_API_URL=/api/v1
```

Não coloque senhas, tokens ou segredos no `frontend/.env`: variáveis `VITE_` ficam visíveis no navegador.

### 4.4 Aplicar migrations e seed

Com o banco em execução:

```bash
npm run db:generate --prefix backend
npm run db:deploy --prefix backend
npm run db:seed
```

- `db:generate` gera o Prisma Client;
- `db:deploy` aplica as migrations já existentes;
- `db:seed` cria configurações, horários, serviços, conteúdo inicial e o administrador definido no `.env`.

Durante o desenvolvimento de **novas alterações no schema**, use `npm run db:migrate` para criar uma nova migration. Para apenas aplicar migrations existentes, prefira `db:deploy`.

### 4.5 Executar a aplicação

Mantenha o terminal do banco aberto e, em outro terminal, execute:

```bash
npm run dev
```

O script inicia simultaneamente:

- API Express em `http://localhost:3333`;
- frontend Vite em `http://localhost:5173`.

Também é possível iniciar separadamente:

```bash
npm run dev:backend
npm run dev:frontend
```

---

## 5. Primeiro acesso e teste funcional

1. Abra `http://localhost:5173`.
2. Clique em **Entrar**, no header desktop, ou em **Acesso administrativo**, no menu mobile.
3. Informe o `ADMIN_EMAIL` e a `ADMIN_PASSWORD` usados no seed.
4. No painel, revise:
   - **Configurações**: WhatsApp, Instagram, endereço, regras e horários;
   - **Serviços**: preços, duração e disponibilidade;
   - **Agenda**: horários livres, ocupados e bloqueios;
   - **Publicações**: rascunhos e artigos publicados.
5. Abra `/agendamento` em uma janela anônima e faça uma reserva de teste.
6. Confira o pedido na agenda/painel e teste confirmar e cancelar.
7. Exclua ou cancele os testes antes de usar dados reais.

O pagamento é presencial. Não há pagamento online nesta versão.

---

## 6. Comandos de desenvolvimento

| Comando | Função |
|---|---|
| `npm run dev` | inicia frontend e backend |
| `npm run dev:frontend` | inicia somente o Vite |
| `npm run dev:backend` | inicia somente a API |
| `npm run dev:db` | inicia o MariaDB local do projeto |
| `npm run typecheck` | verifica os tipos de frontend e backend |
| `npm run lint` | executa o lint do frontend |
| `npm run build` | gera os builds de produção |
| `npm run db:generate --prefix backend` | gera o Prisma Client |
| `npm run db:deploy --prefix backend` | aplica migrations existentes |
| `npm run db:migrate` | cria/aplica migration durante o desenvolvimento |
| `npm run db:seed` | aplica configurações e conteúdo inicial |
| `npm run db:studio --prefix backend` | abre o Prisma Studio |

Antes de enviar alterações ao GitHub:

```bash
npm run typecheck
npm run lint
npm run build
```

---

## 7. Publicar o projeto no GitHub

### 7.1 Conferir os arquivos protegidos

Na raiz do projeto:

```bash
git status
```

Confirme que estes caminhos **não aparecem** como arquivos a serem enviados:

```text
backend/.env
frontend/.env
database/.data/
database/.local-credentials.txt
.local/
node_modules/
uploads/
```

Para testar as regras de ignore:

```bash
git check-ignore -v backend/.env frontend/.env database/.data database/.local-credentials.txt .local uploads
```

Cada caminho existente deve ser associado a uma regra do `.gitignore`. Não use `git add -f` para contornar essa proteção.

### 7.2 Criar o repositório no GitHub

1. Entre em [github.com](https://github.com/).
2. Clique em **New repository**.
3. Nome sugerido: `as-studio`.
4. Para um projeto com dados e configurações privadas, escolha **Private**.
5. Não marque “Add a README”, “.gitignore” ou licença, pois o projeto local já possui esses arquivos.
6. Clique em **Create repository**.

### 7.3 Preparar o Git local

Se o projeto já possui histórico Git, não execute `git init` novamente. Verifique:

```bash
git rev-parse --is-inside-work-tree
```

Se retornar `true`, o repositório já existe. Caso contrário:

```bash
git init
git add .
git commit -m "feat: estrutura inicial da plataforma AS Studio"
git branch -M main
```

Se já houver commits, basta garantir a branch principal:

```bash
git branch -M main
```

Configure sua identidade apenas se o Git ainda não tiver esses dados:

```bash
git config --global user.name "Seu Nome"
git config --global user.email "seu-email@exemplo.com"
```

### 7.4 Conectar e enviar

Usando HTTPS:

```bash
git remote add origin https://github.com/SEU_USUARIO/as-studio.git
git push -u origin main
```

Se o remoto `origin` já existir:

```bash
git remote set-url origin https://github.com/SEU_USUARIO/as-studio.git
git push -u origin main
```

Na autenticação, use o navegador/Git Credential Manager quando disponível. O GitHub **não aceita a senha da conta como senha do Git**: se for solicitado um token, use um Personal Access Token com permissão de escrita no repositório.

#### Alternativa com GitHub CLI

Com o [GitHub CLI](https://cli.github.com/) instalado e autenticado:

```bash
gh auth login
gh repo create as-studio --private --source=. --remote=origin --push
```

Se o repositório já tiver sido criado pelo site, não execute `gh repo create`; use `git remote add`/`set-url` e `git push`.

---

## 8. Enviar atualizações futuras

Fluxo recomendado:

```bash
git status
git add .
git commit -m "feat: descreva objetivamente a alteração"
git pull --rebase origin main
git push
```

Exemplos de mensagens:

```text
feat: adiciona botão de login ao header
docs: atualiza guia de execução local
fix: corrige conflito ao remarcar agendamento
```

Em caso de conflito durante o `pull --rebase`:

1. abra os arquivos indicados pelo Git;
2. resolva os trechos marcados;
3. execute `git add .`;
4. execute `git rebase --continue`;
5. finalize com `git push`.

Evite `git push --force` em branches compartilhadas.

---

## 9. Problemas comuns

| Erro/sintoma | Como resolver |
|---|---|
| `Missing script: "dev"` | você está fora da pasta raiz; execute `cd as-studio` |
| Node incompatível | instale Node.js 20 LTS ou superior e reabra o terminal |
| `P1001: Can't reach database server` | inicie o banco e confira host/porta em `DATABASE_URL` |
| `P1000: Authentication failed` | confira usuário/senha da `DATABASE_URL` e os privilégios do banco |
| `P3014` ou erro de shadow database | para aplicar migrations existentes, use `db:deploy`; para `migrate dev`, conceda ao usuário local permissão para criar o shadow database |
| `EADDRINUSE: 3333` ou `5173` | encerre o processo que usa a porta ou ajuste a configuração |
| Login retorna `401` | confira e-mail/senha e execute o seed com `ADMIN_EMAIL` e `ADMIN_PASSWORD` definidos |
| Seed informa que o administrador não foi criado | as duas variáveis `ADMIN_*` não foram carregadas; revise `backend/.env` |
| Erro de CORS | inclua a origem do frontend em `CORS_ORIGINS`, separada por vírgula |
| Frontend não alcança a API | mantenha a API ativa e `VITE_API_URL=/api/v1` em desenvolvimento |
| `remote origin already exists` | use `git remote set-url origin URL` |
| `src refspec main does not match any` | crie o primeiro commit antes do push |
| `non-fast-forward` no push | execute `git pull --rebase origin main`, resolva eventuais conflitos e tente novamente |
| Prisma Client desatualizado | execute `npm run db:generate --prefix backend` |
| Alteração de Tailwind não aparece | reinicie `npm run dev` para recarregar a configuração |

---

## 10. Checklist antes de tornar o repositório público

- [ ] Nenhum `.env`, senha, token ou dump de banco no histórico.
- [ ] Imagens conceituais identificadas e materiais do cliente com autorização de uso.
- [ ] WhatsApp, Instagram, endereço, preços e horários revisados no painel.
- [ ] Dados de teste removidos.
- [ ] Typecheck, lint e build executados.
- [ ] Backups e variáveis de produção configurados.

Se uma credencial já tiver sido enviada ao GitHub por engano, removê-la do último commit não é suficiente: revogue/rotacione a credencial imediatamente e revise o histórico.
