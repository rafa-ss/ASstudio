# Entrega 004 — Conceito visual para apresentação ao cliente

Data: 2026-12-14

## Solicitação

Não utilizar a fotografia enviada. O objetivo é apresentar esboços/conceitos de como o site ficaria caso o cliente contrate o projeto.

## Alterações

- Fotografia enviada removida do site e dos assets publicados.
- Hero passou a usar uma imagem ilustrativa gerada para o conceito (`hero-conceito.jpg`), com selo discreto "Imagem conceitual".
- `og:image` atualizado para a nova imagem conceitual.
- Mantida apenas a direção visual preto, branco e tons creme; nenhuma fotografia ou dado real do cliente é apresentado como se fosse definitivo.
- Arquivo original enviado pelo usuário permanece preservado em `uploads/`, fora do build e sem qualquer referência no site.
- A entrega 003 fica registrada apenas como histórico e foi substituída por esta decisão.

## Apresentação

O site funciona como protótipo navegável de proposta: identidade visual, seções, interações e futura jornada de agendamento podem ser demonstradas sem comprometer a barbearia com imagens, textos ou informações ainda não aprovadas.

## Validação

- Nenhuma referência a `as-studio-cliente.jpg` no código ou nos assets publicados.
- Lint, typecheck e build sem erros.
- Navegador headless: imagem conceitual carregada, sem imagens quebradas, sem overflow e sem erros de console.
- Screenshots atualizados em `docs/screenshots/`.
