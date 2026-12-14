# Arquitetura — AS Studio

## Visão geral

Monorepo com dois pacotes independentes e comunicação via API REST sob o prefixo `/api/v1`.

```text
Navegador ──> Vite (dev :5173) ──proxy /api──> Express (API :3333) ──> MySQL (FASE 3)
                                  └── build estático em produção (Hostinger)
```

## Frontend (`frontend/src`)

- `components/brand` — identidade visual (logotipo AS).
- `components/layout` — header responsivo, footer e estrutura de páginas.
- `components/ui` — primitivos reutilizáveis (botões, container, títulos de seção).
- `components/home` — seções da homepage (hero, casa, serviços, barbeiro, galeria, depoimentos, contato).
- `content/site.ts` — conteúdo inicial e canais configuráveis. Não contém telefone, endereço ou dados pessoais fictícios.
- `hooks` — comportamento reutilizável (scroll spy, health check da API).
- `services/api.ts` — cliente HTTP tipado, preparado para cookies HttpOnly (`credentials: "include"`).
- `routes` e `pages` — roteamento real com React Router, incluindo 404 e página de agendamento.
- `styles/index.css` — tokens da identidade (preto, branco e tons creme), tipografia, animações discretas e suporte a `prefers-reduced-motion`.

## Backend (`backend/src`)

- `config/env.ts` — validação de variáveis com Zod; configuração inválida encerra a inicialização.
- `app.ts` — Helmet, CORS restrito em produção, JSON limitado, logs, rate limit e tratamento de erros.
- `controllers` — entrada/saída HTTP, sem regra de negócio.
- `routes` — contrato versionado `/api/v1`.
- `services` — regras de negócio, incluindo cálculo de disponibilidade, reservas transacionais e autenticação.
- `controllers` — entrada/saída HTTP de rotas públicas e administrativas.
- `realtime` — Socket.IO autenticado para eventos de agendamento no painel.
- `validators` — contratos Zod de entrada.
- `middlewares` — 404 padronizado e error handler sem vazamento de detalhes em produção.

## Convenções

- Datas persistidas em UTC e apresentadas em `America/Belem`.
- Sem credenciais em código; `.env` local e variáveis de ambiente na Hostinger.
- Conteúdo comercial definitivo virá do banco e do painel; nada de dados fictícios apresentados como reais.
- Cada fase deve compilar, passar typecheck e ser validada antes da próxima.

## Segurança já aplicada

Helmet, CORS com allowlist em produção, rate limiting, limite de payload, `x-powered-by` desativado, error handler seguro e variáveis validadas. Autenticação com cookies HttpOnly/Secure/SameSite, hash de senha, logs de auditoria e proteção de rotas entram na FASE 6.

## Painel e agendamento

- Frontend administrativo em `/admin`, com rotas protegidas e layout próprio.
- Sessões administrativas persistidas por hash de token em `admin_sessions`.
- Agenda calculada em `America/Belem` e persistida em UTC.
- Reserva transacional com mutex de linha em `scheduling_lock` para impedir conflitos de horário.
- Eventos em `appointment_events` para auditoria de status, remarcação e pagamento.
- Socket.IO emite eventos somente para administradores autenticados.

## Próximas decisões de dados

Entidades previstas: `admin_users`, `customers`, `services`, `appointments`, `business_hours`, `blocked_periods`, `business_settings`, `blog_posts`, `blog_categories`, `gallery_images`, `appointment_events`. A prevenção de conflitos será feita no backend com transação e restrição de sobreposição no banco, nunca apenas na interface.
