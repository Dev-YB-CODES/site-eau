# Projeto EAU: site e sistema de gestão

Um só projeto Next.js para a EAU Escritório Ltda. (Barreiras, BA): site público em `/`, gestão interna em `/painel` e área do cliente em `/cliente`.
Leia `docs/plano.md` (escopo e fases) e `docs/tarefas.md` (o que fazer agora) antes de começar.

## Comandos

- `npm run dev`: abre em http://localhost:3000
- `npm run verificar`: tipos, lint e testes. Rode antes de dizer que terminou.
- `npm run build`: confere a versão de produção
- `npm run test:e2e`: testes no navegador, só com Supabase local

## Como o código é organizado

- `src/app`: páginas. As ações de cada tela ficam em `acoes.ts`, ao lado de `page.tsx`.
- `src/app/(site)`: páginas públicas. Leem só conteúdo publicado, por `src/lib/site.ts`.
- `src/lib/sessao.ts`: `exigirPerfil()`, `exigirFuncao()`, `exigirAdministrador()` e `exigirCliente()`.
- `src/lib/banco.ts`: `ler()` para consultas e `gravar()` para validar, salvar e atualizar as telas.
- `src/lib/textos.ts`: nomes das situações, datas e valores. Dinheiro é sempre em centavos.
- `src/components/tela.tsx`: cabeçalho, listas, seções e paginação.
- `src/lib/permissoes.ts`: funções e níveis de acesso para montar as telas.
- `src/lib/validacao.ts`: esquemas Zod dos formulários.
- `src/lib/drive.ts`: conexão com o Google Drive, só leitura. `src/lib/pastas.ts`: lê código e cliente no nome da pasta.
- `src/components`: campos, botões, logo.
- `supabase/migrations`: banco e regras de acesso.

## Regras

1. Textos, tabelas, colunas e nomes do domínio em português do Brasil.
2. Toda página e toda ação em `/painel` chama `exigirPerfil()`, `exigirFuncao()` ou `exigirAdministrador()` no início. Em `/cliente`, `exigirCliente()`. O `layout.tsx` e o `proxy.ts` não bastam.
3. Quem protege os dados é o banco (RLS). Toda tabela nova nasce com RLS ligado e com teste em `tests/`.
4. `supabaseAdmin()` ignora as regras do banco. Use só para contas de acesso (depois de `exigirAdministrador()`), para assinar envio e download (depois de ler o registro com a sessão da pessoa) para gravar o formulário de contato e, em `src/lib/drive.ts`, para a conexão com o Google Drive. Nunca em componente do navegador.
5. Valide no servidor tudo o que vem de formulário, com Zod.
6. Registros são desativados, cancelados ou arquivados, não apagados. As exceções são contatos do site (LGPD), etapas, itens de proposta em rascunho e imagens do portfólio.
7. Use apenas dados fictícios (`@exemplo.test`). Nunca dados de clientes reais da EAU.
8. Nunca leia, mostre ou envie ao Git o `.env.local`. Nunca use as chaves de produção.
9. Não instale dependência nova sem explicar o motivo no plano de implementação.
10. O portfólio fica vazio até a EAU enviar o material. Não invente projetos, fotos, pessoas ou números.
11. Não reative `cacheComponents` em `next.config.ts` sem ler o comentário que está lá.

## Fluxo de cada tarefa

1. Pegue uma tarefa de `docs/tarefas.md` e crie um ramo no Git.
2. Escreva o plano de implementação e espere a aprovação de Yan.
3. Programe, rode `npm run verificar` e confira a tela em celular e computador.
4. Marque a tarefa em `docs/tarefas.md`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
