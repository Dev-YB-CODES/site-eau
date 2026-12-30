---
name: criar-modulo
description: Cria um módulo novo do painel (por exemplo clientes, projetos ou tarefas), do banco à tela. Use quando a tarefa pedir uma área nova em /painel.
---

# Criar um módulo do painel

1. Leia em `docs/plano.md` o que o módulo faz e quem pode ver e editar.
2. Siga a skill `criar-migracao` para tabelas, regras de acesso e testes.
3. Rode `npm run tipos:banco`. Reaproveite os campos de `src/lib/validacao.ts`.
4. Crie `src/app/painel/<modulo>/page.tsx`, começando por `exigirPerfil()`. Leia os dados com `supabaseDaSessao()` e `ler()`.
5. Crie `src/app/painel/<modulo>/acoes.ts` com `"use server"`. Cada ação chama `exigirPerfil()` ou `exigirFuncao()` e salva com `gravar()`.
6. Termine cada `update` com `.select("id")`: quando a regra do banco bloqueia, o Supabase devolve zero linhas, sem erro, e o `gravar()` avisa a pessoa.
7. Inclua o item no menu, em `src/app/painel/layout.tsx`, com a condição de quem pode ver.
8. Trate lista vazia, erro e nomes longos. Use `src/app/painel/clientes` como modelo.
9. Rode `npm run verificar` e confira a tela com cada função.
