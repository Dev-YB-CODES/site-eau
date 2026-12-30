---
trigger: glob
globs: "src/app/**/*.tsx, src/components/**, src/app/globals.css"
description: "Identidade visual da EAU e padrões de tela."
---

# Visual

- Cores só pelos nomes de `globals.css`: `laranja`, `tinta`, `grafite`, `cinza`, `linha`, `papel`, `erro`, `certo`.
- Laranja sobre branco tem contraste baixo (2,8:1). Use em fundo com texto preto, linha ou moldura, nunca em texto pequeno.
- A moldura retangular laranja vem do símbolo do logo. Use com economia: uma por tela.
- Cantos retos, sem sombra e sem degradê.
- Formulários usam `Formulario`, `Campo`, `Selecao` e `Botao` de `src/components/formulario.tsx`.
- Alvos de toque com pelo menos 44 px. Todo campo tem rótulo visível.
- Confira em 390 px e em 1200 px de largura, sem rolagem lateral.
- Botão diz o que faz ("Salvar função"). Mensagem de erro diz o que fazer.
