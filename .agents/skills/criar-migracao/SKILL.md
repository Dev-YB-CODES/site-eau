---
name: criar-migracao
description: Cria uma migração SQL com regras de acesso e testes. Use sempre que uma tarefa mudar tabelas, colunas ou permissões no banco.
---

# Criar uma migração

1. Crie `supabase/migrations/AAAAMMDDHHMMSS_descricao.sql`. Não altere as existentes.
2. Siga `.agents/rules/banco.md` e use a primeira migração como modelo.
3. Escreva em `tests/` um teste para o que cada função pode e para o que ela não pode fazer. Os testes aplicam as migrações em um PostgreSQL em memória.
4. Rode `npm test`.
5. Mostre o SQL a Yan. Quem aplica no Supabase é Yan, no SQL Editor. Nunca aplique em produção.
