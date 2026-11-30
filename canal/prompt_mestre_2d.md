# Prompt mestre — transformação do estúdio em produção 2D (referência permanente)

## Missão
Transformar o sistema de produção de vídeos em um estúdio de animação 2D de qualidade superior, mantendo o pipeline funcionando.
Executar as melhorias no código, sem esperar autorização para cada arquivo, e reportar o que foi feito.

## Restrições inegociáveis
- **Sem GPU.** Nada de CUDA, placas NVIDIA ou modelos que dependam de GPU. Tudo precisa rodar em CPU comum.
- Priorizar SVG, CSS, HTML e JavaScript. Evitar efeitos caros quando há alternativa eficiente.
- Só licenças MIT, Apache ou BSD. Nada pago.
- Não substituir o que já funciona só por preferência tecnológica. Não duplicar funções.

## Auditoria primeiro (antes de modificar qualquer arquivo)
Identificar nomes reais, estrutura e responsabilidades dos repositórios (não presumir nomes). Mapear: arquitetura, cenas,
animação de personagens, composição, renderização, sincronização com áudio, transições, geração de elementos visuais,
dependências, gargalos, problemas de consistência e de qualidade. Documentar pontos de entrada, comandos de render e testes.

## Eixos de melhoria
1. **Direção de arte:** paleta, traço, tipografia, sombras, iluminação, linguagem de movimento. Um só universo visual.
2. **Composição:** hierarquia, contraste, espaço vazio, planos, enquadramento que conduz o olhar. Cada cena com objetivo visual.
3. **Personagem:** expressões (felicidade, medo, dúvida, frustração, determinação etc.) com cabeça, corpo, braços, olhos e boca.
   Biblioteca de movimentos (caminhar, apontar, comemorar, digitar, carregar caixa, apresentar ideia…).
   Princípios de animação com moderação: antecipação, follow-through, ease in/out, arcos, timing, exagero controlado.
4. **Cenários:** ambientes com profundidade (loja, escritório, fábrica, rua…), objetos interativos, camadas, sombras.
   Interação respeitando escala e perspectiva.
5. **Câmera:** planos geral, médio, close-up; zoom, pan, parallax. Todo movimento com justificativa narrativa.
6. **Motion design:** textos cinéticos, números animados, gráficos e diagramas para explicar conceitos de negócio
   (receita, custo, lucro, prejuízo). Legibilidade acima de tudo.
7. **Storytelling visual:** cada trecho da narração gera uma intenção (o que acontece, quem, onde, emoção, objetivo, informação,
   representação, movimento, enquadramento, gráfico). Nada de imagem aleatória para preencher tempo.
8. **Continuidade:** localização, objetos, estado dos ambientes e consequências das ações preservados entre cenas.
9. **Transições:** dissolve, match cut, wipe, zoom, mudança motivada por objeto ou movimento. Não repetir sempre a mesma.
10. **Sincronização:** entradas, reações e destaques nos momentos da fala; pausas visuais; usar alinhamento temporal se existir.
11. **Variação controlada:** enquadramentos e ritmo variados, dentro da identidade do canal, sem aleatoriedade.
12. **Arquitetura modular:** personagem, expressões, animações, cenários, câmera, transições, tipografia, motion, composição,
    sincronização e renderização como componentes reutilizáveis, sem complicar além do necessário.
13. **Desempenho:** memória, CPU, tempo de render, cache, reutilização de SVG. Qualidade primeiro, sem sacrificar o visual por segundos.
14. **Controle de qualidade visual:** detectar elementos fora da tela, sobreposição, texto ilegível, personagem deformado,
    movimento brusco, transição ruim, vazio excessivo, excesso de informação. Olhar quadros de referência, não só checar se o render terminou.

## Validação exigida
Rodar os testes existentes; criar testes para o novo; renderizar em CPU; verificar integridade do arquivo e sincronia com o áudio;
analisar quadros; corrigir problemas. Entregar um vídeo demonstrativo real (personagem andando, expressões, objetos,
cenário com profundidade, câmera, motion, transições, narração) renderizado pelo pipeline, nunca só imagens estáticas.

## Como trabalhar
Autonomia: não parar na primeira dificuldade, não entregar só plano. Se houver limite técnico real, buscar alternativa compatível.
Preservar o pipeline original e a capacidade de produção semanal.
