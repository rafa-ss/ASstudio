> **Substituída pela entrega 004:** a foto enviada não deve ser usada; o site voltou a ser um conceito com imagens ilustrativas.

# Entrega 003 — Foto e paleta reais do cliente

Data: 2026-12-14

## Solicitação

Usar a fotografia enviada como referência do estilo da barbearia, deixando a apresentação mais próxima da identidade desse cliente.

## Alterações

- Foto recebida por WhatsApp otimizada, sem metadados, e publicada em `frontend/public/images/as-studio-cliente.jpg`.
- Hero redesenhado em composição editorial: texto à esquerda e a fotografia real do cliente emoldurada à direita, com versão responsiva para mobile.
- Imagem também definida como `og:image` para compartilhamento.
- Paleta ajustada a partir das cores predominantes da fotografia:
  - carvão/preto `#292630` como referência de profundidade;
  - creme `#D4BEA2`, `#EDE0CC` e `#958068`;
  - branco quente `#F7F1E7` e texto secundário `#B6AA9B`.
- Gradientes, favicon, foco, seleção e sombras harmonizados com a fotografia.
- Antiga imagem de fundo gerada por IA removida por não ser mais utilizada.

## Validação

- Lint, typecheck e build sem erros; nenhuma paleta anterior no bundle.
- Navegador headless: foto do cliente carregada no hero, cores computadas conferidas, nenhuma imagem quebrada, nenhum erro de console e nenhum overflow em desktop/mobile.
- Menu, galeria, lightbox e rota de agendamento continuam funcionais.
- Screenshots atualizados em `docs/screenshots/`.
