# Estilo visual-alvo do Virou Viral

Fonte: vídeo de referência enviado pelo proprietário em 12/12/2026 (38,6 s, 1080x1920, 30 fps, HEVC + AAC). É **estudo de estilo, não material para copiar**. O arquivo da referência não fica no repositório.

Descrição oficial para qualquer pedido de imagem ou vídeo: **"animação 3D semirrealista de personagens humanos, expressiva e cinematográfica"**. Nunca peça "no estilo de" estúdio ou franquia (Pixar, Disney etc.).

## O que a referência mostra (observado)
**Personagens**
- 3D estilizado e muito polido: proporções expressivas, olhos grandes, sobrancelhas fortes, bochechas coradas, pele e cabelo com volume e brilho.
- Rostos legíveis em close: boca, olhar e sobrancelhas mudam a cada plano (humilhação, aflição, surpresa, alívio).
- Elenco variado (idades, tipos físicos, roupas do cotidiano); figurantes ao fundo reagindo à cena.

**Fotografia e cor**
- Luz cinematográfica quente e saturada, com contraluz e brilho nos metais; cenário rico em detalhes (prateleiras, produtos, vitrines).
- Profundidade de campo rasa: fundo desfocado em closes; foco no rosto ou no objeto da trama.

**Câmera e montagem**
- Mistura de planos: close emocional, plano por cima do ombro, plano médio de grupo com figurantes, plano-detalhe de objeto (moedas, cartão).
- Cortes secos em 9 pontos de 38 s (6,9 / 8,5 / 10,1 / 11,2 / 25,0 / 26,8 / 30,1 / 31,2 / 33,3 s). Os planos duram de ~1,5 s a mais de 10 s; muita ação cabe **dentro** de um mesmo plano, com a câmera deslizando devagar.
- O objeto-chave da história aparece em plano-detalhe antes do desfecho.

**Legendas**
- **Palavra a palavra**, não frase inteira: uma ou duas palavras por vez ("NÃO?", "VAI", "PASSAR", "FAZER", "MEUS", "FALTANDO", "TIRAR", "AÍ").
- Caixa alta, sans-serif muito grossa, branca, com sombra; no meio do quadro, perto do rosto de quem fala.

**Marca e encerramento**
- Ícone e identificador do perfil discretos num canto durante todo o vídeo e **cartão preto de encerramento** com o logo e o identificador.

**Áudio**
- Volume médio −16,6 dB e pico 0 dB (alto, quase sem margem). Para o nosso: pico ≤ −1 dB.

## O que adotar e o que NÃO copiar
| Adotar (técnica) | Não copiar |
|---|---|
| 3D estilizado, expressivo e cinematográfico | personagens, rostos, roupas, nomes |
| luz quente, fundo desfocado, closes emocionais | a cena do mercado e a história do caixa |
| variedade de planos e plano-detalhe do objeto-chave | composição exata dos planos |
| legenda palavra a palavra, grossa, com sombra | marca d'água, ícone e identificador do outro perfil |
| cartão de encerramento próprio | o texto e o logo do cartão deles |

O cartão de encerramento e a marca do Virou Viral usam **o identificador do próprio perfil**.

## Ajustes que isso exige nas nossas regras
- Legendas: passar de "frase em bloco no terço inferior" para **palavra a palavra, 1 a 2 palavras, centro do quadro**, sempre fora das zonas de controle das plataformas.
- Variar o enquadramento em toda cena: nunca dois planos seguidos do mesmo tipo.
- Incluir um plano-detalhe do objeto central antes do desfecho.
- Pico de áudio ≤ −1 dB.

## Realidade técnica (inferência, a confirmar com o proprietário)
O nível de acabamento da referência provavelmente vem de **modelos de geração de imagem e vídeo por IA** (rostos, pele, luz e consistência entre planos). **Não temos isso no custo zero e sem GPU.** O que existe aqui hoje é motion 2D desenhado em código (ver `virou-viral/episodios/2026-12-12_teste_10s_oficina`). Caminhos, em ordem de fidelidade:

| Caminho | Fidelidade ao estilo | Custo/risco |
|---|---|---|
| A. O proprietário gera os planos com a ferramenta de IA que ele já usa; o pipeline monta, legenda, valida e publica | alta | custo fora do pipeline, a cargo do proprietário (a restrição de custo zero é dele); licença e termos da ferramenta precisam ser conferidos |
| B. Blender (instalável por `pip install bpy`) com personagens 3D simples e render em CPU | média-baixa | render lento em CPU (precisa de teste de tempo); exige autorização para instalar |
| C. Motion 2D em código (o teste atual) | baixa | custo zero, rápido, mas visualmente bem distante |

Não implemente nenhum deles sem a escolha do proprietário.

## Teste de Blender (2026-12-12, máquina de 4 núcleos, sem GPU)

- Blender 4.0.2 (apt), sem OpenImageDenoise. Script: `virou-viral/assets/blender/teste_render.py`.
- Cycles CPU 540x960, 64 amostras: ~65 s/quadro, com ruído → inviável.
- EEVEE (via `xvfb-run`, Mesa llvmpipe) 1080x1920, 16 amostras: ~24,5 s/quadro em regime.
- Vídeo de 80 s a 30 fps = 2.400 quadros ≈ 16 h de render por vídeo, só de render → 2 vídeos/dia não cabem aqui.
- Visual: personagem 3D "massinha" original (óculos, cabelo cacheado, DOF), mais simples que a referência.
- Caminhos: A (dono gera os planos 3D com ferramenta própria; pipeline monta/legenda/valida/posta), B (Blender local só para cenas simples, 12–15 fps e resolução menor), C (2D por código).


## Atualização dos documentos (12/12/2026): alvo semirrealista

O manual e o prompt atualizados fixam o alvo como **animação 3D semirrealista de personagens humanos**:
- Proporções adultas plausíveis; pele com textura sutil (sem plástico); olhos expressivos sem ficarem enormes; cabelo com volume e fios; roupa com caimento e costura.
- Atuação: microexpressões, piscadas, respiração, olhar que encontra o interlocutor, pausas antes de reagir, gestos com peso; boca sincronizada com a fala quando a ferramenta permitir.
- Movimento com contato correto com chão e objetos; sem flutuar, deslizar, atravessar o corpo ou mudar de pose de repente.
- Luz motivada, sombras de contato, reflexos coerentes, profundidade de campo discreta; câmera sem movimento gratuito.
- **Não** usar como padrão: visual infantil, cabeçudo, de brinquedo ou anime, nem motion graphics simples como substituto silencioso. Se a máquina não alcançar o padrão, avisar o proprietário e propor reduzir planos, usar rigs/assets licenciados ou pausar.
- Teste obrigatório antes de um episódio: personagem principal em 2 enquadramentos + 1 fala; avaliar rosto, boca, mãos, tecido, luz, movimento e continuidade; só ampliar se atingir o padrão.
- Revisão final: assistir o vídeo inteiro em velocidade normal, não só quadros.

**Consequência para os testes já feitos:** o personagem "massinha" do Blender e o teste 2D de 10 s **não atingem** esse alvo (cabeçudo/brinquedo). Servem apenas como teste de pipeline e de custo de render. Não apresentá-los como o estilo final.
