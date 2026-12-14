# Entrega 002 — Paleta preto, branco e tons creme

Data: 2026-12-14

## Solicitação

Substituir a identidade preto/dourado/grafite por uma paleta monocromática com preto, branco e tons creme.

## Alterações

- Token semântico `gold` renomeado para `cream` em toda a base, eliminando referências conceituais ao dourado.
- Novos tokens em `frontend/tailwind.config.js`:
  - preto/grafite: `#090909`, `#050505`, `#0D0D0D`, `#141414`, `#1C1C1C`, `#262626`;
  - creme: `#D6C7A7` (base), `#F2E8D8` (claro), `#A49376` (escuro);
  - branco quente: `#FAF8F3`; texto secundário: `#B4AFA6`.
- Gradientes, seleção de texto, foco, scrollbar, sombras e brilhos convertidos para os novos valores.
- Favicon atualizado para o monograma creme sobre preto.
- Acervo fotográfico regenerado com iluminação neutra/marfim, removendo a dominante dourada das imagens.
- Textos alternativos e documentação atualizados.

## Validação

- Lint e typecheck sem erros; build de produção concluído.
- Bundle final sem nenhuma ocorrência dos antigos hexadecimais dourados.
- Navegador headless: fundo `rgb(9,9,9)`, texto `rgb(250,248,243)`, CTA `rgb(214,199,167)` e gradiente creme confirmados via CSS computado.
- Desktop e mobile sem overflow; galeria, lightbox, menu e agendamento funcionais; sem erros de console e sem imagens quebradas.
- Screenshots atualizados em `docs/screenshots/`.
