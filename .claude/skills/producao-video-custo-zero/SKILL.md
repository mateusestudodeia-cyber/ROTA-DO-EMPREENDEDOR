---
name: producao-video-custo-zero
description: Produzir o vídeo vertical diário com custo novo zero (ferramentas locais e livres, sem API paga, sem GPU alugada, sem serviço de nuvem pago). Use ao montar, renderizar, legendar ou validar um vídeo vertical 9:16 de 40–56 s; ao checar se o computador aguenta a produção; ou antes de qualquer upload.
---

# Produção de vídeo vertical com custo zero

**Restrição absoluta:** nenhum gasto novo. Trate isso como limite, não como preferência. Se algo exigir cartão, plano pago, crédito, recarga, GPU alugada ou chave de API, pare e informe o bloqueio.

## 1. Inventário antes de tudo
```bash
bash .claude/skills/producao-video-custo-zero/inventario.sh
```
Mostra sistema, CPU, RAM, GPU e VRAM, espaço livre, Python, FFmpeg, Blender e RTK, e alerta se houver `ANTHROPIC_API_KEY` definida (o valor nunca é impresso).

Pontos que o inventário precisa responder:
- O computador é do dono e fica ligado no horário de produção? Uma sessão do Claude Code na nuvem é **efêmera**, não é servidor permanente. Não presuma o contrário.
- Há GPU com VRAM suficiente para gerar vídeo localmente? Se não houver, **não contorne** com serviço remoto gratuito ou pago. Ofereça a alternativa de custo zero: animação 2D/3D simples no Blender com assets de licença explícita. Ou deixe a geração em pausa até o dono escolher o caminho.
- Não prometa qualidade equivalente à referência sem testar o equipamento.

## 2. Ferramentas permitidas por padrão
| Ferramenta | Uso | Cuidado |
|---|---|---|
| RTK | comprimir saída de comandos | só o CLI; ver skill `rtk-economia-tokens` |
| Blender | animação e render local | software livre (GPL). Não empacote assets de terceiros. |
| FFmpeg / ffprobe | montar, normalizar, mixar áudio, legendar, validar | verifique a licença do build antes de redistribuir (`ffmpeg -buildconf`): builds com `--enable-nonfree` não podem ser redistribuídos |
| ComfyUI local (opcional) | geração de imagem/vídeo, só se a máquina aguentar | desligue os nós de API e cloud; pesos de modelo têm licença própria, verifique uso comercial |
| TTS local (opcional) | narração | só modelo e voz com licença para o uso. Se incerto, use voz gravada pelo dono ou deixe a narração em espera. O canal já usa Kokoro (`OPERACAO.md`). |
| Agendador local | cron ou equivalente do SO | veja a skill `agendamento-diario-local` |

Serviços de nuvem "gratuitos", APIs com créditos promocionais e MCPs de terceiros **não** são tratados como gratuitos permanentes.

## 3. Saídas obrigatórias por vídeo
Pasta: `producao_diaria/AAAA-MM-DD-<slug>/` (o `slug` é o identificador do dia; é a chave de idempotência da publicação).

> **Perfil Virou Viral:** use a estrutura do `virou-viral-manual` (`virou-viral/episodios/AAAA-MM-DD_<slug>/`, criada por `criar_estrutura.sh`), que também inclui `continuidade.md`, `preview.mp4` e `manifest.json`. Os arquivos desta tabela valem em ambas.

| Arquivo | Conteúdo |
|---|---|
| `roteiro.md` | premissa, falas, duração estimada, arco, CTA e ficha de continuidade (skill `roteiro-original-retencao`) |
| `storyboard.md` | planos com ação, enquadramento, expressão, gesto, som e ponto de corte |
| `legenda.srt` | legendas sincronizadas (ou formato equivalente) |
| `final.mp4` | vídeo vertical final com áudio |
| `legenda_publicacao.txt` | texto sugerido e hashtags, sem afirmações não verificadas |
| `assets_licenses.md` | origem e licença de cada imagem, voz, trilha, fonte e modelo |
| `qa.txt` | saída do `validar.sh` mais a revisão visual e o que ficou pendente |

Não guarde tokens nem senhas nesta pasta, nem em código, nem em logs. Se precisar de variáveis, use `.env.example` só com os nomes, sem valores.

Não sobrescreva materiais do dono. Se a pasta já existir, crie outra com novo slug.

## 4. Duração e roteiro
- Duração mínima: **80 s (1 min 20 s)** por vídeo, para monetização. Não encurte abaixo disso. Duração-alvo sugerida: 90–150 s.
- Dois vídeos por dia (12:00 e 18:00). Produção precisa caber no horário: estime o tempo de render antes de agendar.
- Planeje fala e imagem juntas. Frases que caibam em até dois segundos de leitura. Cenas curtas.
- Gere uma versão com trilha normal e outra com trilha mais baixa, para comparar.
- Não repita histórias. Mantenha um banco de roteiros aprovados e marque os já usados (ver `agendamento-diario-local`).

## 5. Validação antes de qualquer upload
```bash
bash .claude/skills/producao-video-custo-zero/validar.sh producao_diaria/<pasta>/final.mp4 | tee producao_diaria/<pasta>/qa_tecnico.txt
```
O script confere: vídeo e áudio presentes, proporção 9:16 em vertical, 1080x1920, ~30 fps, duração de no mínimo 80 s, codec H.264 com AAC. Sai com erro se algo falhar.

Revisão manual (não é automática):
- legendas sincronizadas, legíveis e fora das zonas de interface do app;
- fala cortada, pronúncia em português brasileiro, voz encoberta pela trilha, saltos entre cenas, inconsistência de personagem;
- música, voz, imagens, fontes e assets com licença adequada e anotados em `assets_licenses.md`;
- nenhum nome, logotipo ou produto de terceiros sem autorização documentada;
- nenhuma promessa de renda, dado inventado ou métrica falsa.

**Se falhar qualquer checagem, não publique.** Registre o erro em `qa.txt` e permita nova revisão. Não envie versão defeituosa.

## 6. Limites que não se contornam
- A assinatura Claude Pro tem limite de uso compartilhado. Não crie processo que consuma o plano em loop.
- RTK comprime saída de comandos. Não reduz o custo de render, o número de quadros nem a cota da assinatura.
- Se a máquina não tiver recursos suficientes, entregue o pacote parcial e diga o que falta. Não declare o fluxo pronto para publicar.
