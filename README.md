# AS Studio — Plataforma Web para Barbearia

Aplicação full stack em desenvolvimento por fases: site institucional, agendamento com prevenção de conflitos, painel administrativo, blog e galeria, preparada para publicação na Hostinger com MySQL/MariaDB.

## Stack

| Camada | Tecnologias |
| --- | --- |
| Frontend | React 19, Vite 8, TypeScript 7, Tailwind CSS 3, React Router 7, Lucide React |
| Backend | Node.js 20, Express 4, TypeScript 5, Zod, Helmet, CORS, rate limiting |
| Dados (FASE 3) | MySQL/MariaDB Hostinger, Prisma ORM, migrations e seed |
| Infra (FASE 10) | Hostinger Business, Cloudflare (DNS/SSL/CDN), GitHub |

## Estrutura

```text
frontend/    Aplicação React (componentes, layouts, páginas, hooks, serviços)
backend/     API REST Express (config, controllers, middlewares, routes, services)
database/    Migrations e seeds (preparado para o Prisma na FASE 3)
docs/        Arquitetura, registro de entregas e evidências de teste
```

## Como executar localmente

Pré-requisitos: Node.js 20+ e npm 10+.

**Guias completos:** [VS Code e GitHub](docs/GUIA-VSCODE-GITHUB.md) · [Publicação na Hostinger](docs/GUIA-HOSTINGER-PASSO-A-PASSO.md).

Resumo para o ambiente já configurado:

```bash
npm run install:all   # instala frontend e backend
npm run db:install    # prepara o MariaDB local (sem sudo)
npm run dev:db        # inicia o banco local (deixe em execução)
npm run db:migrate    # aplica as migrations
npm run db:seed       # cria configurações e administrador inicial
npm run dev           # API em http://localhost:3333 e web em http://localhost:5173
```

O Vite faz proxy de `/api` para a API, eliminando problemas de CORS em desenvolvimento. Também é possível iniciar cada parte separadamente:

```bash
npm run dev:backend
npm run dev:frontend
```

## Acesso ao painel

O header possui o botão **Entrar** no desktop e **Acesso administrativo** no menu mobile. Ambos abrem `/admin/login`.

## Scripts úteis

- `npm run build` — build de produção do frontend e do backend.
- `npm run typecheck` — checagem TypeScript dos dois pacotes.
- `npm run lint --prefix frontend` — lint do frontend (Oxlint).

## Configuração

- `backend/.env.example` — variáveis da API (`PORT`, `CORS_ORIGINS`, `APP_TIMEZONE`, `DATABASE_URL`, `SESSION_SECRET`).
- `frontend/.env.example` — variáveis públicas de build (`VITE_API_URL`, `VITE_WHATSAPP_NUMBER`, `VITE_INSTAGRAM_URL`).
- Nenhuma credencial real deve ser versionada. Os arquivos `.env` são ignorados pelo Git.

## Estado atual

A base, a homepage conceitual, o agendamento público, o painel administrativo, a agenda, os serviços, os clientes e o blog estão implementados. Consulte `docs/ARQUITETURA.md` e `docs/entregas/` para o histórico completo.
