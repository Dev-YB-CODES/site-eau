---
name: revisar-antes-de-publicar
description: Revisão final antes de juntar um ramo ou publicar o site. Use quando uma tarefa estiver pronta ou Yan pedir para publicar.
---

# Revisar antes de publicar

1. `npm run verificar` e `npm run build` sem erros.
2. Toda página e ação nova em `/painel` chama `exigirPerfil()` ou `exigirAdministrador()`.
3. Toda tabela nova tem RLS e teste para cada função.
4. `supabaseAdmin()` só aparece nos usos permitidos em `AGENTS.md`.
5. Nenhuma chave, senha ou dado de cliente real no código, nos testes ou nas imagens.
6. Telas conferidas em 390 px e 1200 px, usando também só o teclado.
7. Migrações novas listadas para Yan aplicar antes de publicar o código que depende delas.
8. Entregue um resumo do que mudou e do que não foi testado.
