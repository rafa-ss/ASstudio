# Entrega 005 — Painel administrativo, agenda e agendamento público

Data: 2026-12-14

## Escopo implementado

### Banco e API

- MariaDB 11.4.5 local e Prisma ORM com migration versionada em `database/migrations`.
- Tabelas de administradores, sessões, clientes, serviços, agendamentos, eventos, horários, bloqueios, configurações, blog, categorias, galeria e trava de concorrência.
- Autenticação administrativa com bcrypt e sessão opaca em cookie HttpOnly/SameSite (Secure em produção).
- Rotas públicas e administrativas separadas, validação Zod, rate limiting, Helmet e tratamento de erros.
- Socket.IO autenticado para atualização do painel em tempo real.

### Agendamento

- Fluxo público: serviço → data/horário → nome/WhatsApp → pedido pendente → pré-reserva.
- Horários calculados por serviço, duração, intervalo, funcionamento, pausas, bloqueios, antecedência mínima e limite futuro.
- Prevenção de conflito no banco com `SELECT ... FOR UPDATE` em transação, não apenas na interface.
- Confirmação, cancelamento, remarcação, conclusão, não comparecimento e pagamento presencial.
- Mensagem de confirmação com data, hora e serviço, aberta em `wa.me` quando o WhatsApp está configurado; caso contrário, é copiada para a área de transferência.

### Painel

- Login e layout responsivo com dashboard, agenda, agendamentos, serviços, clientes, publicações e configurações.
- Agenda diária com slots disponíveis, ocupados, bloqueados e passados; visões semanal e mensal; bloqueios manuais e cadastro manual.
- CRUD de serviços com preço/duração e desativação quando há histórico.
- CRUD de publicações com rascunho/publicação, categorias e campos de SEO.
- Clientes com pesquisa, edição e histórico.
- Configurações de negócio, WhatsApp, regras da agenda, horários/pausas e bloqueios.

### Site público

- Serviços e posts passam a vir da API/banco.
- Blog com listagem, categorias, artigo individual, SEO básico e compartilhamento.
- Contato e rodapé usam os canais configurados no painel.

## Validação executada

- Typecheck, lint e build de frontend/backend.
- Fluxo E2E em Chromium: login, dashboard, agenda, criação de serviço, publicação, blog público, agendamento público e visualização do pedido no painel.
- Teste de duplicidade: segunda reserva do mesmo horário retorna HTTP 409 e o horário deixa de aparecer como disponível.
- Teste de tempo real: pedido criado pela API pública apareceu na agenda aberta sem recarregar a página.
- Todas as telas administrativas verificadas em desktop e mobile, sem erros de console ou imagens quebradas.
- Dados de teste removidos ao final.

## Pendências conscientes

- Envio automático de WhatsApp depende da API oficial e de credenciais; a versão atual usa confirmação manual assistida.
- Upload de arquivos de imagem ainda não foi implementado: o painel aceita URL de imagem. A galeria pública segue como conteúdo conceitual até o módulo de uploads.
- Em produção, é necessário fornecer MySQL, segredos e dados reais de contato/horários. Nenhuma credencial fictícia foi versionada.
- O roteiro de publicação para Hostinger, Cloudflare e variáveis de ambiente está em `docs/DEPLOY.md`.
