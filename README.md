# EAU: site e sistema de gestão

Site público e painel interno da EAU Escritório Ltda., em um só projeto Next.js com Supabase.

## Primeira vez

Precisa do [Node.js](https://nodejs.org) 22.12 ou mais novo. No terminal, dentro desta pasta:

1. `npm install`
2. Em [supabase.com](https://supabase.com/dashboard), crie um projeto na região **South America (São Paulo)**. O plano grátis serve para desenvolver.
3. No **SQL Editor**, cole e execute os arquivos de `supabase/migrations/`, um por vez, na ordem do nome.
4. Em **Authentication**, nas configurações de cadastro, desligue a opção que permite novos cadastros. Defina a senha mínima em 10 caracteres e a validade do código de e-mail (Email OTP Expiration) em 86400 segundos, para o link de convite valer 24 horas.
5. Copie `.env.example` para `.env.local` e preencha com a URL e as chaves do projeto (**Project Settings > API Keys**). Não envie a chave secreta a ninguém.
6. Crie o primeiro administrador: `npm run criar-admin -- "Seu Nome" voce@exemplo.com`
7. `npm run dev` e abra o link que o passo 6 mostrou para definir a senha.

Depois, convide a equipe em **Painel > Equipe**. O sistema mostra um link para você enviar a cada pessoa.

Para guardar o histórico do código: `git init`, `git add .` e `git commit -m "Fases 1 a 5"`.

## Comandos

| Comando | Para que serve |
| --- | --- |
| `npm run dev` | Desenvolver em http://localhost:3000 |
| `npm run verificar` | Tipos, lint e testes das regras de acesso |
| `npm run tipos:banco` | Refazer os tipos do banco depois de criar uma migração |
| `npm run backup -- "D:\Copias EAU"` | Copiar todos os registros e arquivos para uma pasta |
| `npm run build` | Conferir a versão de produção |
| `npm run test:e2e` | Testar no navegador (Edge). Exige um Supabase local, que roda com Docker |

## Google Drive

O administrador conecta o Drive da empresa em **Painel > Configurações > Google Drive**, sem mexer no código nem no `.env.local`. A tela traz o passo a passo: criar uma conta de serviço no Google Cloud, enviar o arquivo da chave, compartilhar a pasta de projetos com essa conta como Leitor e colar o link.

- O sistema só lê o Drive. Cada projeto mostra a pasta ligada a ele, e dá para importar projetos a partir das pastas ou de uma Planilha Google.
- A chave fica cifrada no banco com um segredo derivado de `SUPABASE_SECRET_KEY`. Se essa variável mudar, envie a chave do Google de novo.
- A cópia de segurança não inclui a conexão. Depois de restaurar, conecte de novo.

## Portfólio, fotos e 3D

O portfólio começa vazio e a página Projetos avisa isso ao visitante. Quando o material chegar, abra **Painel > Conteúdo do site > Novo projeto do portfólio**, envie as fotos e as imagens em 3D e mude a situação para Publicado. Também há um campo para o link de um modelo em 3D navegável. Não é preciso mexer no código.

## Publicar sem mensalidade

O plano grátis da Netlify aceita sites comerciais (conferido no contrato em 30/12/2026). São 300 créditos por mês, e cada publicação gasta 15. Se acabarem, o site sai do ar até o mês seguinte.

1. Na Netlify, importe este repositório e escolha o ramo `demonstracao` para publicar. Assim, enviar código à `master` não gasta créditos.
2. Antes de publicar, cadastre as variáveis do `.env.example`. Marque `SUPABASE_SECRET_KEY` como secreta. Em `SITE_URL`, use o endereço `https://...netlify.app`.
3. Enquanto `SITE_PUBLICADO` não for `sim`, todas as páginas mostram o aviso de demonstração e pedem para não aparecer no Google.
4. Quando a EAU aprovar os textos, mude `SITE_PUBLICADO` para `sim` e publique de novo.

O Supabase grátis pausa depois de uma semana sem uso, guarda 1 GB de arquivos e não faz cópia de segurança. Rode `npm run backup` toda semana e use links para plantas pesadas.

Se o único administrador perder o celular do código, apague o fator de verificação dele no banco, pelo SQL Editor: `delete from auth.mfa_factors where user_id = (select id from auth.users where email = 'EMAIL');`

## Onde ler mais

- `AGENTS.md` e `.agents/`: regras que o Antigravity segue
