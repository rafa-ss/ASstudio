# Banco de dados — AS Studio

Banco relacional MySQL/MariaDB com Prisma ORM.

## Estrutura

```text
database/
  schema.prisma          Modelos e relacionamentos
  migrations/            Migrations versionadas do Prisma
  seeds/seed.ts          Configurações, horários, serviços e admin inicial
  scripts/               Instalação e inicialização do MariaDB local
  .data/                 Dados do banco local (ignorado pelo Git)
  .local-credentials.txt Credenciais geradas no ambiente local (ignorado)
```

## Ambiente local

Pré-requisitos: Node.js 20+, npm e `curl`. O script baixa o MariaDB oficial para `.local/mariadb`, sem exigir sudo.

```bash
npm run db:install   # baixa/inicializa o MariaDB local
npm run dev:db       # inicia o banco na porta 3306 (deixe em execução)
npm run db:migrate   # aplica migrations
npm run db:seed      # cria configurações e administrador inicial
```

O arquivo `backend/.env` contém a `DATABASE_URL` local e é ignorado pelo Git. As credenciais do administrador local ficam em `database/.local-credentials.txt`. Em produção, configure um administrador próprio por variáveis de ambiente e nunca reutilize a senha de desenvolvimento.

## Tabelas

`admin_users`, `admin_sessions`, `customers`, `services`, `appointments`, `appointment_events`, `business_hours`, `blocked_periods`, `business_settings`, `blog_categories`, `blog_posts`, `gallery_images` e `scheduling_lock`.

## Concorrência e horários

- Datas persistidas em UTC e apresentadas em `America/Belem`.
- `scheduling_lock` funciona como mutex de linha dentro de uma transação `READ COMMITTED`.
- Antes de inserir/remarcar, a API bloqueia a linha, revalida a grade e verifica sobreposição de intervalos.
- A restrição vale para agendamentos `PENDING` e `CONFIRMED`; cancelamentos e não comparecimentos liberam o horário.
- Serviços com histórico não são excluídos: devem ser desativados.

## Produção

Configure `DATABASE_URL`, `SESSION_SECRET`, `ADMIN_EMAIL` e `ADMIN_PASSWORD` no ambiente da Hostinger e execute `npx prisma migrate deploy --schema=database/schema.prisma`. Revise os valores comerciais e os horários no painel antes de abrir a agenda ao público.
