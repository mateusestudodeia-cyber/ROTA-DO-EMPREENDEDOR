# Estúdio Prisma

Aplicativo web para gerar vídeos com IA **rodando dentro do ambiente remoto do Claude Code**, sem APIs, sem serviços externos de IA e sem GPU. Sua máquina só abre a página.

## O que faz
- **Criar vídeo**: ideia → *Preparar cena* (assunto, ação, cenário, câmera, luz, aparência, evitar; organização por regras simples, **sem IA**, e você edita tudo) → configuração → resumo com tempo estimado → botão "Adicionar à fila".
- **Trabalhos**: fila com estados (aguardando, preparando, gerando, concluído, interrompido, erro), progresso real por passo de difusão, cancelar, recolocar na fila, registro e métricas medidas.
- **Biblioteca**: só vídeos reais (MP4 + miniatura), pré-visualização, download, filtro por projeto/coleção.
- **Autonomia**: execução automática **desligada por padrão**; limites de trabalhos, segundos e quadros por sessão; pausa; lote de várias ideias.

Nada é simulado: sem modelo instalado, a interface avisa e nenhum vídeo é produzido.

## Como usar (no ambiente do Claude Code)
```bash
cd estudio-prisma
python3 -m venv .venv
.venv/bin/pip install torch diffusers transformers accelerate sentencepiece ftfy safetensors huggingface_hub fastapi uvicorn python-multipart pytest httpx
.venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000
```
Abra a porta 8000 pelo painel de portas/pré-visualização do Claude Code. Na aba **Autonomia e sistema**, use "Baixar modelo" (~29 GB) uma vez. Testes: `.venv/bin/python -m pytest`.

Obs.: o `pip` do índice CPU da PyTorch é bloqueado pela rede deste ambiente; o torch do PyPI (maior, com bibliotecas CUDA não usadas) funciona. A inferência é 100% em CPU.

## Modelo
**Wan2.1 T2V 1.3B** (formato Diffusers, `Wan-AI/Wan2.1-T2V-1.3B-Diffusers`), licença **Apache-2.0**. Só texto→vídeo: **não aceita imagem de referência** (o campo fica desabilitado). Trocar de modelo = implementar `app/providers/base.py` e registrar em `app/providers/__init__.py`.

## Recursos medidos neste ambiente
| Item | Valor |
|---|---|
| CPU | Xeon 2,3 GHz, 4 núcleos, com AMX/bf16 (usado) |
| RAM | 15,7 GB (o modelo chega a **13,2 GB** de pico; o codificador de texto é liberado antes da difusão) |
| GPU | nenhuma |
| Disco | 252 GB no volume, ~54 GB livres no início; o modelo ocupa ~27 GB |
| Download | ~27 GB em ~1 min |

## Tempos e qualidade medidos
| Config. | Tempo total | Resultado |
|---|---|---|
| 256×144, 9 quadros (0,6 s), 4 passos | 39 s | borrão escuro; só a silhueta do objeto |
| 416×240, 17 quadros (1,1 s), 20 passos | 291 s (13,5 s/passo) | objeto reconhecível (barco de papel na água), cores supersaturadas, pouco detalhe |

Duração máxima oferecida: 33 quadros (~2 s, 16 fps). **Não é qualidade realista/cinematográfica.** A resolução nativa do modelo é 832×480; em CPU isso não foi testado e seria muitas vezes mais lento. A estimativa de tempo é teórica até haver uma geração real e, depois, é extrapolada dela (subestima em tamanhos maiores).

## Limitações
- **Persistência**: dados em `estudio-prisma/data/` (SQLite + MP4), no disco do contêiner. Não foi possível verificar se sobrevivem ao fim da sessão; não conte com isso. Baixe o que quiser guardar.
- **Execução contínua**: o servidor **não** continua depois que a sessão termina ou o ambiente é suspenso, e não há agendador neste app. A fila fica no SQLite e retoma quando o servidor é iniciado de novo; trabalhos que estavam rodando viram "interrompido" e recomeçam do zero (o modelo não tem ponto de retomada).
- **Cancelar** um trabalho em geração só é percebido na próxima linha de saída do modelo (até ~1 passo de atraso, ~15 s).
- Um trabalho por vez (usa todos os núcleos e ~13 GB de RAM).
- Sem consistência entre vídeos; a preparação de cena não a garante.
- Uploads: não há, porque o modelo não aceita imagem.
- Não gere conteúdo íntimo não consensual, nem imite pessoas reais sem autorização, nem apresente os vídeos como gravações reais.

## Estrutura
`app/main.py` (API), `app/fila.py` (worker e limites), `app/db.py` (SQLite), `app/scene.py` (preparação), `app/capacidade.py` (medição/estimativa), `app/providers/` (interface + Wan2.1 em subprocesso), `web/` (interface), `tests/`.
