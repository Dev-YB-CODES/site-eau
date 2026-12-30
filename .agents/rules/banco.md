---
trigger: glob
globs: "supabase/**, src/lib/supabase/**, tests/*.test.ts"
description: "Regras para tabelas, migrações e políticas de acesso no PostgreSQL do Supabase."
---

# Banco de dados

- Nunca edite uma migração já aplicada. Crie outra.
- Em toda tabela nova: `enable row level security`, `revoke all ... from anon, authenticated` e só depois os `grant` necessários.
- Nas políticas, use `(select private.funcao_atual())` e `(select private.eh_administrador())`. Elas já exigem perfil ativo.
- Função `security definer` fica no esquema `private`. As do esquema `public` são chamadas pelo site: conferem a permissão na primeira linha e têm `revoke` de `public` e `anon`. Todas usam `set search_path = ''` e nomes completos (`public.perfis`).
- Toda tabela com dados da empresa recebe o gatilho `private.registrar_historico()`. Ele espera uma coluna `id`.
- Rode `npm run tipos:banco` depois da migração. Função nova entra à mão em `scripts/gerar-tipos.mjs`, e tabela nova na lista de `scripts/backup.mjs`.
- Teste cada função (administrador, responsável técnico, projetista, administrativo), uma pessoa desativada, o cliente e o visitante.
