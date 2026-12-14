# Entrega 006 — Acesso pelo header e guia de execução/GitHub

Data: 2026-12-14

## Alterações

- Adicionado o botão **Entrar** ao header desktop, apontando para `/admin/login`.
- Adicionado o botão **Acesso administrativo** ao menu mobile.
- Mantido o CTA público **Agendar horário** como ação principal.
- Criado `docs/GUIA-VSCODE-GITHUB.md`, cobrindo:
  - abertura no VS Code e extensões úteis;
  - execução neste workspace já configurado;
  - instalação do zero em outro computador;
  - Node.js, npm, Git, MySQL/MariaDB e WSL;
  - criação de banco/usuário, `.env`, migrations e seed;
  - comandos de desenvolvimento, typecheck, lint e build;
  - criação do repositório no GitHub, autenticação e push;
  - fluxo de commits, pull/rebase e solução de erros comuns;
  - checklist de segurança antes de tornar o repositório público.
- README atualizado com link para o guia e explicação do acesso ao painel.

## Validação

- Typecheck aprovado.
- Build de frontend e backend aprovado.
- Oxlint sem erros (13 warnings preexistentes de React Compiler).
- Chromium desktop: botão “Entrar” visível e abrindo `/admin/login`.
- Chromium mobile: menu aberto, botão “Acesso administrativo” visível e abrindo `/admin/login`.
- Sem erros de página durante a navegação.

## Observação

Nenhum repositório remoto está configurado neste workspace. O push deve ser feito pelo titular da conta GitHub seguindo `docs/GUIA-VSCODE-GITHUB.md`; nenhuma credencial foi solicitada ou armazenada.
