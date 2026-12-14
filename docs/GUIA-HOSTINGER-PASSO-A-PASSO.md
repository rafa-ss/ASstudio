# Hostinger — guia completo para colocar a AS Studio no ar

Este guia assume que você já fez duas coisas:

- [x] o código está no GitHub e a Hostinger está conectada ao repositório;
- [x] o banco de dados MySQL/MariaDB já foi criado na Hostinger.

Agora faltam quatro coisas:

1. confirmar que a hospedagem executa **Node.js**;
2. informar as configurações secretas da aplicação;
3. criar as tabelas e o administrador;
4. iniciar e testar o site.

> **Não pule a Etapa 1.** Se o plano não executar Node.js, o backend não funcionará apenas com Git e MySQL.

O projeto foi preparado para rodar em produção como **uma única aplicação**: o mesmo processo Node entrega o site, a API, as rotas do painel e o Socket.IO. Não é necessário publicar o frontend separadamente.

---

## Etapa 1 — Verificar se existe Node.js na hospedagem

1. Entre na [Hostinger](https://www.hostinger.com.br/).
2. Abra **Sites** ou **Websites**.
3. Clique em **Gerenciar/Administrar** no site da AS Studio.
4. Use a busca do painel e procure por:
   - `Node.js`;
   - ou `Setup Node.js App`;
   - ou `Aplicação Node.js`.

### Se você encontrou essa opção

Continue para a Etapa 2.

### Se você não encontrou

Seu plano pode ser uma hospedagem compartilhada que aceita somente sites estáticos/PHP. Nesse caso:

- o GitHub e o MySQL, sozinhos, não executam o backend Express;
- não adianta executar os comandos das próximas etapas;
- será necessário usar uma VPS/ambiente Node.js ou contratar um plano compatível.

**Pare aqui e anote o nome do seu plano.** Esse nome aparece em **Hospedagem → Detalhes do plano**. Com ele é possível definir o caminho correto.

### Se você contratou uma VPS

O caminho usa SSH, PM2 e Nginx. Não siga a configuração de “Node.js App” deste guia. Vá até a seção **“Se for VPS”** no final.

---

## Etapa 2 — Anotar os dados do banco

1. No hPanel, abra **Bancos de dados → Bancos de dados MySQL**.
2. Localize o banco que você criou.
3. Anote estas cinco informações em um bloco de notas temporário:

```text
HOST: normalmente aparece como localhost ou um endereço fornecido pela Hostinger
PORTA: 3306
NOME DO BANCO: exemplo u123456789_as_studio
USUÁRIO: exemplo u123456789_admin
SENHA: a senha definida para esse usuário
```

Se você não sabe a senha, use a opção do painel para redefini-la.

> Não envie essa senha pelo chat. Você só precisa colocá-la no campo `DATABASE_URL` da Hostinger.

Você **não precisa criar tabelas pelo phpMyAdmin**. As migrations do projeto farão isso.

---

## Etapa 3 — Criar/configurar a aplicação Node.js

Na área **Node.js** do hPanel, clique para criar uma aplicação ou editar a aplicação existente.

Use estes valores:

| Campo | Valor |
|---|---|
| Versão do Node | **20** ou superior |
| Modo | **Production** |
| URL da aplicação | seu domínio, por exemplo `https://asstudio.com.br` |
| Pasta raiz da aplicação | a pasta do repositório que contém `frontend`, `backend` e `package.json` |
| Arquivo de inicialização | `backend/dist/server.js` |
| Comando de inicialização alternativo | `npm start` |

Se o painel mostrar **Comando de construção/Build command**, use:

```bash
npm run install:all && npm run db:generate --prefix backend && npm run build && npm run db:deploy --prefix backend && npm run db:seed
```

Esse comando instala as dependências de frontend/backend, gera o Prisma Client, compila o site e a API, aplica as migrations e cria o administrador. O seed foi preparado para não sobrescrever serviços, horários e configurações já editados no painel.

Se aparecer o campo **Arquivo de entrada/Entry file**, preencha:

```text
backend/dist/server.js
```

Se aparecer **Diretório de saída/Output directory**, deixe sem preenchimento ou como “não se aplica”: esta é uma aplicação de servidor, não um site estático.

Salve. Ainda não se preocupe se a aplicação mostrar erro antes do build: o arquivo `backend/dist/server.js` só existirá depois do build.

---

## Etapa 4 — Cadastrar as variáveis de ambiente

Dentro da configuração da aplicação Node.js, procure **Environment Variables/Variáveis de ambiente**. Cadastre uma por uma:

```dotenv
NODE_ENV=production
DATABASE_URL=mysql://USUARIO:SENHA@HOST:3306/NOME_DO_BANCO
SESSION_SECRET=COLE_UM_SEGREDO_LONGO_AQUI
CORS_ORIGINS=https://seudominio.com.br,https://www.seudominio.com.br
APP_TIMEZONE=America/Belem
ADMIN_EMAIL=seu-email@exemplo.com
ADMIN_PASSWORD=UMA_SENHA_FORTE_PARA_O_PAINEL
```

### Como preencher cada uma

- **PORT**: a Hostinger normalmente fornece essa variável automaticamente. Não cadastre uma porta manualmente; se o painel informar uma porta específica, use-a.
- **DATABASE_URL**: substitua `USUARIO`, `SENHA`, `HOST` e `NOME_DO_BANCO` pelos dados da Etapa 2.
- **SESSION_SECRET**: gere um valor aleatório. No seu computador, com Node instalado, execute:

  ```bash
  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  ```

  Copie o resultado para o campo.

- **CORS_ORIGINS**: coloque o endereço real do site, com `https://` e sem barra no final. Se usar `www`, mantenha os dois endereços separados por vírgula.
- **ADMIN_EMAIL**: será o usuário do login em `/admin/login`.
- **ADMIN_PASSWORD**: será a senha inicial do painel. Use uma senha exclusiva, diferente da senha do banco.

### Cuidado com a senha do banco na URL

Se a senha tiver caracteres como `@`, `#`, `/`, `:`, `%` ou espaços, ela pode quebrar a `DATABASE_URL`. Para simplificar, gere uma senha longa apenas com letras e números no painel do banco e use essa nova senha na URL.

Exemplo fictício de formato:

```text
mysql://u123_admin:MinhaSenhaLocal123@localhost:3306/u123_as_studio
```

Não copie esse exemplo literalmente.

---

## Etapa 5 — Abrir o terminal da Hostinger

Você precisa de um terminal para gerar o build e criar as tabelas.

### Opção A — Terminal no hPanel

Procure por **Terminal** ou **Acesso SSH** no hPanel.

### Opção B — SSH pelo VS Code/computador

1. No hPanel, abra **Acesso SSH**.
2. Anote usuário, endereço, porta e senha.
3. No terminal do seu computador:

   ```bash
   ssh USUARIO@ENDERECO -p PORTA
   ```

4. Confirme a conexão e informe a senha quando solicitado.

### Encontrar a pasta do projeto

Depois de entrar no terminal:

```bash
pwd
ls
```

Você precisa estar na pasta que mostra:

```text
frontend
backend
database
package.json
```

Se não estiver, tente:

```bash
cd public_html
ls
```

Se ainda não aparecerem essas pastas, localize a pasta escolhida na integração Git. Não execute o restante fora do projeto.

---

## Etapa 6 — Gerar o build e criar as tabelas

Ainda no terminal, dentro da pasta do projeto, execute **um comando por vez**:

```bash
node -v
```

O resultado precisa começar com `v20` ou superior. Se aparecer uma versão antiga, volte à Etapa 3 e selecione Node 20.

Agora execute:

```bash
npm install
npm run install:all
npm run db:generate --prefix backend
npm run build
npm run db:deploy --prefix backend
npm run db:seed
```

### O que cada comando faz

| Comando | Função |
|---|---|
| `npm install` | instala as ferramentas da raiz |
| `npm run install:all` | instala frontend e backend |
| `db:generate` | gera o cliente Prisma |
| `npm run build` | gera o site e compila a API |
| `db:deploy` | cria/atualiza as tabelas no banco da Hostinger |
| `db:seed` | cria horários, serviços e o administrador |

O seed deve mostrar o e-mail do administrador. Se aparecer que `ADMIN_EMAIL/ADMIN_PASSWORD` não foram definidos, volte à Etapa 4, salve as variáveis e execute o seed novamente.

> Execute o seed na primeira instalação. Não apague o banco para repetir esse processo.

---

## Etapa 7 — Iniciar ou reiniciar a aplicação

Volte para a área **Node.js** do hPanel e clique em **Restart/Reiniciar**.

Nos logs, o esperado é algo semelhante a:

```text
[api] AS Studio API ouvindo...
[api] Ambiente: production
[api] Socket.IO autenticado para o painel administrativo.
```

Se houver erro, não tente adivinhar: copie a mensagem do log e consulte a seção de erros abaixo.

---

## Etapa 8 — Testar o site

Substitua `seudominio.com.br` pelo domínio real.

### Teste 1 — API e banco

Abra:

```text
https://seudominio.com.br/api/v1/health
```

O resultado deve conter:

```json
{
  "status": "ok",
  "database": {
    "configured": true,
    "status": "connected"
  }
}
```

Se `database.status` estiver `not-configured` ou `disconnected`, o problema está nas variáveis ou na conexão do banco.

### Teste 2 — Página inicial

Abra:

```text
https://seudominio.com.br/
```

A home precisa aparecer com serviços e imagens. Se aparecer somente uma resposta da API ou uma página padrão da Hostinger, a aplicação Node não está associada corretamente ao domínio.

### Teste 3 — Atualização de rotas

Abra diretamente e pressione F5:

```text
https://seudominio.com.br/agendamento
https://seudominio.com.br/admin/login
```

As duas páginas precisam carregar, sem erro 404 da hospedagem.

### Teste 4 — Login

Entre em `/admin/login` com o `ADMIN_EMAIL` e a `ADMIN_PASSWORD` cadastrados.

Se receber “credenciais inválidas”:

- confirme que o seed foi executado;
- confira o e-mail;
- confira se as variáveis foram salvas antes do seed;
- reinicie a aplicação depois de alterar variáveis.

### Teste 5 — Agendamento completo

1. Abra `/agendamento` em uma janela anônima.
2. Escolha serviço, data e horário.
3. Informe nome e WhatsApp de teste.
4. Envie o pedido.
5. Abra o painel em outra janela.
6. Confira se o pedido aparece.
7. Confirme o agendamento e teste o botão de WhatsApp.
8. Cancele o teste para liberar o horário.

---

## Etapa 9 — Depois que tudo funcionar

No painel administrativo:

1. Preencha WhatsApp, Instagram, telefone e endereço reais.
2. Revise serviços, preços e durações.
3. Revise funcionamento, pausas, folgas e bloqueios.
4. Troque os conteúdos iniciais provisórios.
5. Teste novamente uma reserva.

Só depois disso configure o Cloudflare:

- SSL/TLS em **Full (strict)** quando o certificado da Hostinger estiver válido;
- HTTPS ativo;
- `/api` e `/socket.io` sem cache;
- banco de dados sem acesso público.

---

## Atualizações futuras pelo GitHub

Depois de enviar alterações ao GitHub, a Hostinger pode fazer o deploy automaticamente, conforme a integração configurada. O deploy dos arquivos **não substitui** os comandos de migration.

Quando houver alteração no banco, execute no terminal da hospedagem:

```bash
npm run db:generate --prefix backend
npm run db:deploy --prefix backend
npm run build
```

Depois reinicie a aplicação Node.

---

## Erros comuns

| Mensagem/sintoma | O que fazer |
|---|---|
| `Cannot find module backend/dist/server.js` | o build não foi executado ou o arquivo de inicialização está errado |
| `database.status: not-configured` | `DATABASE_URL` não foi cadastrada ou a aplicação não foi reiniciada |
| `database.status: disconnected` | confira host, banco, usuário, senha e porta |
| `P1000: Authentication failed` | usuário ou senha do banco incorretos |
| `P1001: Can't reach database server` | host/porta incorretos ou banco indisponível |
| `P3014` ou shadow database | use `db:deploy`, não `db:migrate`, para aplicar as migrations existentes |
| Login retorna `401` | seed não criou o admin ou e-mail/senha não correspondem |
| Seed não criou administrador | `ADMIN_EMAIL` e `ADMIN_PASSWORD` precisam estar no ambiente antes do seed |
| Erro de CORS | `CORS_ORIGINS` precisa conter exatamente o domínio com `https://` |
| Página inicial da Hostinger aparece | domínio não está apontando para a aplicação Node |
| `/agendamento` funciona na home, mas F5 dá 404 | as requisições não estão passando pela aplicação Node configurada |
| Site sem CSS/JS | execute `npm run build` novamente e confira os logs; não aponte o domínio para `backend/dist` |
| Alterou variável e nada mudou | salve e reinicie a aplicação Node |

---

## Se for VPS

Em uma VPS, a aplicação precisa ficar ativa mesmo depois de fechar o SSH. O fluxo resumido é:

```bash
npm install
npm run install:all
npm run db:generate --prefix backend
npm run build
npm run db:deploy --prefix backend
npm run db:seed
npm install -g pm2
pm2 start backend/dist/server.js --name as-studio
pm2 save
```

Depois é necessário configurar Nginx como proxy reverso para a porta da aplicação, encaminhando também WebSocket, e ativar HTTPS. Não exponha a porta do MySQL publicamente.

Como a configuração da VPS varia conforme o sistema instalado, não execute essa parte sem confirmar o acesso SSH e o sistema operacional.

---

## O que informar para receber ajuda precisa

Responda apenas:

1. **Nome do plano Hostinger**: compartilhado, cloud ou VPS?
2. **Aparece “Node.js” no hPanel?** Sim ou não.
3. **Aparece “Terminal” ou “Acesso SSH”?** Sim ou não.
4. Se já tentou iniciar, **qual mensagem aparece no log?**

Não envie senha do banco, senha do painel, token do GitHub ou conteúdo do `.env`.
