# Publicação — AS Studio

Para um passo a passo detalhado para iniciantes, consulte `docs/GUIA-HOSTINGER-PASSO-A-PASSO.md`.

## 1. Banco MySQL/MariaDB

1. Crie o banco e o usuário no painel da Hostinger.
2. Configure `DATABASE_URL` com as credenciais do ambiente, sem versioná-las.
3. Execute a migration:

```bash
npm install --prefix backend
npm run db:generate --prefix backend
npm run db:deploy --prefix backend
```

4. Execute o seed apenas uma vez, com `ADMIN_EMAIL` e `ADMIN_PASSWORD` fortes definidos no ambiente. Não reuse a senha local.

## 2. API Node.js

```bash
npm run build --prefix backend
npm start --prefix backend
```

Variáveis:

| Variável | Obrigatória | Descrição |
|---|---|---|
| `NODE_ENV` | sim | `production` |
| `PORT` | sim | porta fornecida pelo processo/reverse proxy |
| `DATABASE_URL` | sim | conexão MySQL/MariaDB |
| `SESSION_SECRET` | sim | segredo aleatório longo para sessão administrativa |
| `CORS_ORIGINS` | sim | domínios públicos/administrativos separados por vírgula |
| `APP_TIMEZONE` | sim | `America/Belem` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | seed | credenciais iniciais, somente no ambiente |

O health check é `GET /api/v1/health` e informa se o banco está conectado.

## 3. Site e API no mesmo processo

Em produção, o Express serve `frontend/dist`, as rotas do React e a API no mesmo domínio. O build completo é:

```bash
npm run install:all
npm run db:generate --prefix backend
npm run build
```

Configure a aplicação Node com `backend/dist/server.js` (ou `npm start`) e aponte o domínio para ela. O fallback das rotas do React, os assets e o Socket.IO ficam no mesmo processo.

## 4. Cloudflare

- Aponte o domínio para a hospedagem e ative HTTPS.
- Não exponha a porta do MariaDB publicamente.
- Configure cache de assets, mas mantenha `/api` e `/socket.io` sem cache.
- Preserve o `trust proxy` para que o rate limiting use o IP real.

## 5. Antes de abrir a agenda

- Trocar imagens conceituais pelos materiais autorizados.
- Preencher WhatsApp, Instagram, endereço e políticas reais no painel.
- Revisar serviços, preços, duração, horários, pausas e feriados/folgas.
- Testar reserva, conflito, confirmação, cancelamento e liberação de horário.
- Configurar rotinas de backup do banco e testar restauração.
