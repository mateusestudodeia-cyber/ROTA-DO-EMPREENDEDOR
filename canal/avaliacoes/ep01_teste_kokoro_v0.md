# Avaliação — teste de 1 min (Kokoro, trilhas originais), versão 0
Fonte: 30 quadros uniformes + transcrição local (whisper.cpp), lidos com Read. Tempos aproximados (quadros a cada 2 s).

## O que prende
- **Gancho (0:00–0:10):** "200 MARMITAS", "R$ 2.400", "RICO!" e depois "R$ 0" em vermelho. Número grande, contraste e uma virada em 10 s.
  Pela atenção (Gestalt: figura e fundo), o vermelho do "R$ 0" é o ponto de maior contraste do minuto.
- **Números na tela no momento certo:** o valor aparece quando a narração fala dele.

## Problemas
1. **Dúvida sem imagem (≈0:20–0:27):** "PRA ONDE FOI O DINHEIRO?" fica por três quadros com o Carlos parado e sem nada na cena. A pergunta
   do episódio está no ar, mas a cena não mostra a dúvida. Princípio: curiosidade (Loewenstein) é mais forte quando a imagem mostra a lacuna.
2. **Quadros repetidos (≈0:14–0:22):** "No primeiro mês, ele vendeu duzentas marmitas" aparece em dois quadros com o mesmo desenho.
   Carga cognitiva baixa, mas sem progressão visual. Princípio: a motivação cai quando nada muda (novidade).
3. **Plano de fundo vazio (≈0:38–0:52):** "UM DOS MELHORES VENDEDORES" e "SEGUNDA-FEIRA" ficam com o prédio e o Carlos, sem objeto do enunciado.
   É informação correta, mas pouco envolvente.

## Melhorias propostas (rodada 1)
- Pôr um "?" de reação ao lado do Carlos exatamente quando a pergunta aparece (usar `reacao('?')` já existente em `biblioteca/efeitos.js`).
- Não alterar o restante: a sequência e o gancho já funcionam.
