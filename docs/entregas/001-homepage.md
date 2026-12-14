# Entrega 001 — Ambiente e primeira versão da homepage

Data: 2026-12-14

## Escopo

FASE 1 (análise/ambiente), FASE 2 (React/Vite/Express) e primeira versão visual da página inicial.

## Ambiente identificado

- Workspace inicialmente vazio, sem projeto pré-existente.
- Node.js v20.20.2, npm 10.8.2, Git 2.47.3.
- Sem MySQL/MariaDB local e sem privilégios de instalação de serviços. Por isso, o banco não foi simulado: a persistência será configurada na FASE 3 com Prisma/MySQL da Hostinger.

## O que foi desenvolvido

- Monorepo com `frontend/`, `backend/`, `database/` e `docs/`.
- Scripts na raiz: `npm run dev` (API + web), `npm run build`, `npm run typecheck`.
- API Express com health check real em `GET /api/v1/health`, segurança básica e estrutura para as rotas futuras.
- Identidade visual própria AS Studio: preto, branco e tons creme, monograma AS, tipografia editorial, grid assimétrico e animações suaves com suporte a movimento reduzido.
- Homepage responsiva com header fixo/mobile, hero, diferenciais, apresentação, serviços, barbeiro, galeria com filtros e lightbox, depoimentos e chamada de agendamento.
- Página real de agendamento com status transparente da implantação e link de WhatsApp condicionado à configuração oficial.
- Página 404 e indicador de API apenas em desenvolvimento.
- Acervo fotográfico autoral gerado para o projeto em `frontend/public/images`.

## Validações executadas

- `npm run typecheck` (frontend e backend) — sem erros.
- `npm run build` (frontend e backend) — sucesso.
- Navegador headless (Chromium/Playwright), desktop 1440px e mobile 390px:
  - título e seções renderizados; nenhuma imagem quebrada após rolagem;
  - sem overflow horizontal e sem erros de console;
  - menu mobile abre/fecha e fecha ao navegar;
  - filtros da galeria e lightbox (inclusive tecla Escape) funcionais;
  - navegação para `/agendamento` funcional;
  - proxy `/api/v1/health` respondendo pelo Vite.
- Host externo do preview liberado no Vite (`allowedHosts`) e resposta HTTP 200 validada.

Evidências: `docs/screenshots/`.

## Pendências conscientes (não são defeitos)

- Serviços, preços, horários, endereço, WhatsApp e Instagram definitivos serão configurados no painel/banco. Nenhum dado fictício de contato foi inserido.
- Depoimentos são conteúdo editorial de demonstração, sem nomes, e devem ser substituídos por avaliações reais com consentimento.
- Blog e páginas internas entram nas fases específicas.

## Próxima etapa

FASE 3 — modelagem Prisma/MySQL: schema, relacionamentos, índices, migration inicial e seed seguro. Em seguida, FASE 4/5: conteúdo vindo da API e agendamento real com transações e bloqueio de conflitos.
