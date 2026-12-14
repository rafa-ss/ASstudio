# Entrega 007 — Preparação para publicação na Hostinger

Data: 2026-12-14

## Alterações

- O backend passou a servir `frontend/dist` em produção, incluindo assets e fallback das rotas do React.
- Site, API, painel e Socket.IO podem ser publicados em uma única aplicação Node e no mesmo domínio.
- O rate limit geral foi limitado à API para não bloquear os arquivos estáticos.
- O CORS passou a aceitar automaticamente a mesma origem, mantendo a allowlist para origens externas.
- O `backend/.env` passou a ser carregado a partir do próprio diretório `backend`, independentemente do diretório de execução.
- Adicionado `npm start` na raiz para iniciar `backend/dist/server.js`.
- Criado `docs/GUIA-HOSTINGER-PASSO-A-PASSO.md`, com verificação de Node.js, variáveis, banco, build, migrations, seed, inicialização, testes, erros comuns e observações para VPS.
- `docs/DEPLOY.md` e `README.md` atualizados para o modelo de processo único.
- Seed tornado seguro para reexecução no deploy: serviços, horários e configurações existentes não são sobrescritos.

## Validação

- Typecheck e build do backend aprovados.
- Build do frontend aprovado.
- Processo local em `NODE_ENV=production` testado em Chromium:
  - home carregada com quatro serviços;
  - `/agendamento` e `/admin/login` funcionando pelo fallback;
  - health check com `database.status=connected`;
  - nenhum erro de página ou requisição falha;
  - API desconhecida continua retornando 404 JSON.
- O teste inicial detectou bloqueio CORS dos assets com `Origin` same-origin; corrigido e retestado.
