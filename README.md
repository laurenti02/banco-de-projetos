# Banco de Projetos

> App com login individual em que cada pessoa organiza os próprios projetos.

![Next.js](https://img.shields.io/badge/Next.js-000000?logo=nextdotjs&logoColor=white) ![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?logo=supabase&logoColor=white) ![Vercel](https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white)

App web com login individual: cada pessoa cria sua conta e só enxerga os próprios projetos.
Construído com **Next.js** (front-end) + **Supabase** (login e banco de dados) + **Vercel** (hospedagem).

Nenhuma das etapas abaixo custa nada nos planos gratuitos.

---

## Parte 1 — Criar o banco de dados no Supabase

1. Acesse **https://supabase.com** e crie uma conta gratuita (dá pra usar login do GitHub ou Google).
2. Clique em **New Project**.
   - Escolha um nome (ex: `banco-de-projetos`).
   - Crie uma senha de banco de dados forte e **guarde ela em algum lugar seguro** (você provavelmente não vai precisar dela de novo, mas é bom ter).
   - Escolha a região mais próxima de você/seus usuários.
   - Clique em **Create new project** e aguarde alguns minutos.
3. Depois que o projeto estiver pronto, vá no menu lateral em **SQL Editor**.
4. Clique em **New query**.
5. Abra o arquivo `supabase/schema.sql` (está aqui na pasta do projeto), copie todo o conteúdo e cole no editor.
6. Clique em **Run**. Isso cria a tabela `projects` já com a regra de que cada pessoa só vê os próprios dados.
7. Vá em **Authentication > Providers**, clique em **Email** e **desative a opção "Confirm email"**.
   - Isso permite que a pessoa crie a conta e já entre direto, sem precisar configurar um servidor de e-mail.
   - Se preferir manter a confirmação por e-mail ativada, o Supabase tem um provedor de e-mail próprio de teste, mas para uso rápido é mais simples desativar isso.
8. Vá em **Project Settings > API**. Você vai precisar de dois valores nessa página:
   - **Project URL**
   - **anon public key**

Guarde essas duas informações, você vai usar na Parte 3.

---

## Parte 2 — Preparar o projeto no seu computador

Pré-requisito: ter o **Node.js** instalado (baixe em https://nodejs.org, versão LTS).

1. Extraia o `.zip` deste projeto em uma pasta no seu computador.
2. Abra o terminal (Prompt de Comando, PowerShell ou Terminal do Mac) dentro dessa pasta.
3. Rode:
   ```
   npm install
   ```
   Isso baixa as bibliotecas que o projeto usa (pode demorar um pouco).
4. Copie o arquivo `.env.local.example` e renomeie a cópia para `.env.local`.
5. Abra o `.env.local` num editor de texto e preencha com os valores que você pegou no Supabase (Parte 1, passo 8):
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://SEU-PROJETO.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anon-aqui
   ```
6. (Opcional, mas recomendado) Teste localmente antes de publicar:
   ```
   npm run dev
   ```
   Abra **http://localhost:3000** no navegador. Crie uma conta de teste e veja se consegue adicionar projetos.

---

## Parte 3 — Publicar o código no GitHub

A Vercel (próxima etapa) publica o site direto a partir de um repositório do GitHub.

1. Crie uma conta gratuita em **https://github.com**, se ainda não tiver.
2. No GitHub, clique em **New repository**. Dê um nome (ex: `banco-de-projetos`) e deixe como **Private** ou **Public**, como preferir. Não marque nenhuma opção de criar README/gitignore (o projeto já tem os seus).
3. De volta no terminal, dentro da pasta do projeto, rode um por um:
   ```
   git init
   git add .
   git commit -m "primeira versão"
   git branch -M main
   git remote add origin https://github.com/SEU-USUARIO/banco-de-projetos.git
   git push -u origin main
   ```
   (troque `SEU-USUARIO` pelo seu usuário do GitHub — o link exato aparece na página do repositório recém-criado, em "…or push an existing repository from the command line").

Como o `.env.local` está no `.gitignore`, suas chaves não vão parar no GitHub — isso é o esperado e o correto.

---

## Parte 4 — Publicar na Vercel

1. Acesse **https://vercel.com** e crie uma conta (dá pra entrar direto com o GitHub).
2. Clique em **Add New... > Project**.
3. Escolha o repositório `banco-de-projetos` que você acabou de subir e clique em **Import**.
4. Antes de clicar em Deploy, abra a seção **Environment Variables** e adicione as mesmas duas variáveis do `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Clique em **Deploy** e aguarde. Em 1-2 minutos a Vercel te dá um link público (algo como `banco-de-projetos.vercel.app`).

Pronto — esse link já pode ser compartilhado com qualquer pessoa. Cada uma cria sua própria conta e só vê os próprios projetos.

---

## Atualizando o site no futuro

Sempre que quiser mudar algo no código (peça pra mim ajustar e me envie de volta os arquivos, ou edite você mesmo), é só repetir:
```
git add .
git commit -m "descreva o que mudou"
git push
```
A Vercel publica a nova versão automaticamente a cada `push`.

---

## Estrutura do projeto

```
app/
  layout.tsx          → estrutura base de todas as páginas
  globals.css          → todo o visual (tema escuro "tecnológico")
  page.tsx              → tela inicial (redireciona pro login ou pro painel)
  login/page.tsx         → tela de entrar / criar conta
  dashboard/page.tsx     → o quadro de projetos em si
lib/
  supabaseClient.ts      → conexão com o Supabase
  types.ts                 → formato de um "projeto"
supabase/
  schema.sql                → comando que cria a tabela e as regras de acesso
```

---

## Autoria

Desenvolvido por **Daiane Caroline Laurenti**, estudante de Análise e Desenvolvimento de Sistemas.

[Portfólio](https://portfolio-daiane-wheat.vercel.app) · [GitHub](https://github.com/laurenti02) · laurentidaianec@gmail.com
