---
name: virou-viral-manual
description: Manual de produção dos vídeos do perfil Virou Viral (histórias curtas originais, 9:16, em português brasileiro) usando as ferramentas locais e gratuitas (RTK, Blender, ComfyUI local, FFmpeg/ffprobe, voz local) e a publicação por conector oficial (Zernio ou Composio). Use sempre que for criar, roteirizar, storyboardar, animar, editar, revisar, publicar ou medir um vídeo do Virou Viral.
---

# Manual de produção: Virou Viral

Promessa editorial do perfil: **"Histórias curtas que emocionam, surpreendem e prendem você até o fim."**

Este manual transforma a linguagem das referências em um processo próprio, reproduzível e verificável. As referências são estudo de estrutura, não material para copiar. Nenhum roteiro, ferramenta ou técnica garante viralização: o desempenho se mede com dados reais da conta.

## Skills relacionadas (use em conjunto)
| Skill | Para quê |
|---|---|
| `rtk-economia-tokens` | instalar e usar o RTK; comprimir saída do terminal |
| `roteiro-original-retencao` | os 9 blocos, arcos e limites de originalidade |
| `producao-video-custo-zero` | `inventario.sh` e `validar.sh` |
| `publicacao-redes-seguras` | regras de TikTok e Facebook, idempotência |
| `agendamento-diario-local` | rotina 12:00 e 18:00 |

Detalhes deste manual estão em `referencias/`: `ferramentas.md`, `modelos.md`, `qualidade-e-metricas.md` e `estilo_visual.md` (**estilo visual-alvo definido pelo proprietário a partir de um vídeo de referência; leia antes de gerar qualquer imagem, animação ou legenda**).

## 1. Restrição do proprietário (absoluta)
- **Não adicionar custos.** Use a assinatura Claude Pro já existente e ferramentas locais gratuitas, quando compatíveis com o computador.
- **Não contratar** API, hospedagem, GPU, assinatura, pacote de créditos nem serviço de mídia.
- Se uma etapa não puder ser feita com os recursos atuais, **pare e apresente uma alternativa local de menor complexidade**. Peça autorização antes de instalar algo novo.
- Antes de executar qualquer instrução: examine o computador e o projeto reais, confirme a documentação atual e peça autorização quando a etapa puder **publicar conteúdo, alterar uma conta ou consumir recurso pago**.

## 2. O que as referências ensinam
- Animações 3D verticais de ~52 e ~56 s. Começam **durante um conflito**, usam diálogo coloquial brasileiro, mostram emoção em close, alternam planos curtos, mantêm legendas destacadas e mudam a trilha quando a história muda de direção. O final é reservado a uma revelação ou chamada ao perfil.
- Arco 1, **injustiça e reparação**: perda concreta, resposta cruel, consequência pessoal, chegada de alguém que escuta, solução visível, gratidão e chamada final.
- Arco 2, **rejeição e reconstrução**: humilhação, lembrança de um sacrifício, decisão de recomeçar, salto temporal, mudança de status e reviravolta.
- O mecanismo reutilizável é a **sequência de perguntas**: o que aconteceu? por que importa? o que vai mudar? qual a consequência da mudança? Cada resposta resolve uma dúvida e avança a próxima. Quem assiste deve entender o problema mesmo sem contexto prévio.
- A emoção funciona melhor em **ações observáveis**: um personagem procura com os olhos um objeto perdido; outra pessoa evita encará-lo; alguém abaixa a postura para conversar na altura de quem está sentado; uma mão hesita antes de entregar uma chave. Nunca peça apenas "parece triste" ou "está emocionado": especifique rosto, gesto, postura e a mudança que deve aparecer.
- A amostra não tem dados de alcance, retenção ou compartilhamento. Trate viralização como **hipótese criativa**. Não afirme que um recurso causou viralidade sem métricas.

## 3. Regras de produção
1. Uma história por vídeo, com **um conflito principal** e uma resolução compreensível.
2. Comece no meio de uma ação ou problema. Sem apresentação de marca, saudação nem contexto longo antes do gancho.
3. O conflito tem **consequência humana específica**. Evite sofrimento genérico só para chocar.
4. Introduza a mudança de direção antes de a história perder ritmo.
5. Mostre o resultado principal **na imagem**. Não dependa de explicação verbal para o payoff.
6. Revelação final só quando completa a história. Nada de reviravolta desconectada só para surpreender.
7. CTA somente quando houver ação real e pertinente. Não force anúncio em toda história.
8. Varie dilemas, personagens, relações, profissões, locais e tipos de resolução. Não repita em série pobreza, traição, vingança, presente caro ou riqueza súbita.
9. Não apresente ficção como notícia, depoimento real, caso verificado ou promessa de resultado financeiro.
10. Não invente visualizações, faturamento, testemunhos, conversões ou estatísticas para parecer prova social.
11. Não copie falas, cenas, personagens, composição exata, música, marcas, logos ou identidade de uma franquia. Descreva a estética como "animação 3D semirrealista de personagens humanos, expressiva e cinematográfica" (nunca "estilo Pixar/Disney").

## 4. Padrão técnico inicial
Ponto de partida, **não exigência rígida** quando a ferramenta ou o hardware não permitirem. Confirme os limites atuais da ferramenta de geração, do render e das APIs de publicação antes de fixar parâmetros. Não transforme valores deste manual em parâmetros de ferramenta que não existam.

| Item | Padrão |
|---|---|
| Formato | vertical 9:16 |
| Tamanho | 1080 × 1920 px |
| Quadros por segundo | 30 fps, se o render local e o destino aceitarem |
| Duração | **mínimo de 80 s por decisão do proprietário** (o manual original sugere 40–56 s, que fica como referência de ritmo). Não estique a história para atingir meta arbitrária: se a história terminar antes, **avise o proprietário** em vez de encher. |
| Idioma e voz | português brasileiro natural; fala coloquial compreensível, sem excesso de gíria ou regionalismo |
| Legendas | frases curtas, sincronizadas, legíveis em tela pequena, longe das áreas cobertas pelos controles das plataformas |
| Áudio | diálogo sempre inteligível; música e efeitos apoiam a cena, não competem com a fala |

## 5. Processo de cada episódio (7 passos)
1. **Premissa nova.** Consulte `roteiros/usados.csv`. Proponha **três premissas curtas e diferentes entre si**, cada uma com conflito, consequência pessoal, virada e imagem final. Escolha a mais clara e visual, não a mais chocante. Use a tabela de variedade (relação entre personagens, ambiente, objeto central, tipo de conflito, emoção dominante, tipo de resolução). Não repita a combinação recente. Não use tragédia real identificável sem autorização e pesquisa.
2. **Roteiro falável.** Escreva as falas em português brasileiro e leia em voz alta, ou estime a duração por palavras e ritmo. Corte o que a imagem já comunica. Cada fala cumpre uma função (estabelecer problema, aumentar custo, revelar informação, provocar decisão ou concluir a cena). Grade em `referencias/modelos.md`.
3. **Storyboard antes de gerar ou animar.** Uma linha por plano, com os campos de `referencias/modelos.md`. Uma ideia visual dominante por plano; sem várias ações complexas simultâneas. Preserve o estado final necessário ao próximo plano.
4. **Ficha de continuidade.** Idade aproximada, traços faciais, cabelo, roupa, paleta, postura, modo de falar, sotaque, timbre e estado emocional no início da cena. Registre objetos importantes e a posição deles; se um objeto muda de mão, mostre a troca.
5. **Imagem e movimento com instruções concretas.** Descreva o que a câmera verá: "close no rosto; o personagem olha para a chave na mão; os dedos tremem; ele inspira, levanta os olhos e tenta sorrir; câmera fixa; luz suave lateral". Consulte a documentação e o esquema **atuais** da ferramenta antes de montar a chamada. Não reutilize limites de duração, proporção, referências ou formatos de memória. Se a ferramenta não mantiver personagens de forma consistente, simplifique os planos, use referências visuais aprovadas ou faça animações simples no Blender. Não gere identidade diferente a cada tomada nem tente corrigir inconsistência só com mais chamadas remotas.
6. **Edição e som.** A fala conduz a cena; a música começa e muda conforme a ação. Efeitos só para ajudar a compreender ou sentir um acontecimento específico (porta abrindo, objeto caindo, veículo parando). Confira cada fala no arquivo final: pronúncia, cortes, sincronização labial, consistência da voz; trilha abaixo da fala. Música original ou licenciada, ou criada localmente com modelo cuja licença permita o uso.
7. **Revisão antes de publicar.** Assista ao vídeo **inteiro**, em velocidade normal, com fones ou alto-falante de celular. Depois verifique quadros representativos, legendas, cortes e o arquivo técnico. Uma imagem estática bonita não prova que a ação pretendida aconteceu em movimento.

## 6. Ferramentas (resumo; regras completas em `referencias/ferramentas.md`)
- **RTK:** repositório oficial `github.com/rtk-ai/rtk`. Comprime saída do terminal; não reduz os tokens do modelo nem o limite do Claude Pro.
- **Claude Pro / Claude Code:** só a autenticação da assinatura. Nunca chave da Console, API paga, créditos extras ou recarga. Sem loop ilimitado.
- **Blender:** cenas pequenas, iluminação consistente, câmera clara. Registre origem e licença de cada asset. Render de teste curto antes do vídeo inteiro.
- **ComfyUI:** opcional e **só local**; sem nós de API ou cloud; licença do modelo verificada.
- **FFmpeg / ffprobe:** montagem, mistura, legendas e controle técnico. Mantenha os originais.
- **Voz local:** gravada pelo proprietário ou colaborador autorizado; nunca clonar voz de pessoa real sem consentimento.
- **Conexão social (Zernio ou Composio):** conector oficial, OAuth, sem senhas ou tokens em arquivo. Facebook só Página; TikTok só com requisitos aprovados.

## 7. Publicação: regras de ouro
- `DRY_RUN=true` por padrão: descreva exatamente o que seria enviado, sem enviar.
- Antes de publicar, mostre ao proprietário: prévia do vídeo, legenda, destino, privacidade e horário.
- **O primeiro envio real exige aprovação específica do proprietário.**
- Não programe publicação automática até o proprietário ativar conscientemente o destino e os requisitos oficiais estarem atendidos.
- Em timeout, confira o status antes de tentar de novo (evita post duplicado).
- Mantenha revisão humana até o proprietário configurar explicitamente o destino e as regras de aprovação.

## 8. Estrutura de arquivos (sem segredos)
Use o projeto `virou-viral/` na raiz do repositório. Para criar a estrutura sem sobrescrever nada:
```bash
bash .claude/skills/virou-viral-manual/criar_estrutura.sh            # cria virou-viral/
bash .claude/skills/virou-viral-manual/criar_estrutura.sh episodio <slug>   # cria episodios/AAAA-MM-DD_<slug>/
```
Nunca grave senhas, tokens OAuth, chaves de API ou URLs privadas em README, prompts, manifests, logs, Git ou capturas de tela. `.env.example` só com nomes de variáveis vazios. Se um token aparecer em log ou commit, **interrompa o uso e oriente o proprietário a revogá-lo**.

## 9. Qualidade, medição e automação
- Checklists de revisão (narrativa, visual, som e texto, técnica, direitos e publicação): `referencias/qualidade-e-metricas.md`. **Bloqueie a publicação** se houver falha técnica, violação de licença, fala cortada, legenda ilegível, informação enganosa, falta de consentimento ou permissão insuficiente. Registre em `qa.txt`, corrija e gere nova prévia. Pontuação criativa não compensa falha de segurança, direitos ou publicação.
- Medir: registre por vídeo data, plataforma, duração, versão do gancho, tema, estilo, CTA e métricas. Teste **uma variável de cada vez**. Separe alcance, retenção e conversão. Comentários são pistas qualitativas.
- Automação: um agendador local só funciona com o computador ligado, conectado e com armazenamento. Comece manual e em `DRY_RUN`. O job seleciona premissa não usada, renderiza localmente, valida, cria prévia e prepara textos; **para em qualquer erro ou ambiguidade**. Sem agente em loop com Claude Pro; use banco finito de roteiros aprovados.
