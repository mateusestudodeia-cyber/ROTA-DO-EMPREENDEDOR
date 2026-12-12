---
name: rtk-economia-tokens
description: Usar o RTK oficial (github.com/rtk-ai/rtk) para comprimir a saída de comandos do terminal antes de ela entrar no contexto do Claude. Use ao rodar git, testes, logs, listagens, grep, builds ou ffmpeg; ao instalar ou reinstalar o RTK numa sessão nova; ou quando perguntarem quanto o RTK economizou.
---

# RTK: economia de tokens nos comandos

## O que o RTK faz (e o que não faz)
- Comprime a **saída de comandos** (testes, diffs, logs, listagens) antes que o agente a leia.
- **Não** reduz o custo total do modelo, o tempo de render de vídeo, o limite da assinatura Claude nem os tokens de resposta do modelo. Uma redução de 90% na saída de comandos não é 90% de economia na conta.
- Os percentuais do `rtk gain` são estimados (bytes / 4). Relate como estimativa.

## Regras de instalação (não negociáveis)
1. **Repositório oficial:** `https://github.com/rtk-ai/rtk`. Não confunda com outro projeto chamado "rtk" no crates.io. Se `rtk gain` não mostrar o painel de economia, o binário é outro.
2. **Nada de `curl | sh`.** Compile a partir do código clonado e leia antes. O script `instalar.sh` desta skill faz isso e fixa o commit auditado.
3. **Só o CLI `rtk`.** Não compile nem rode `proxy/` (`rtk-proxy`, licença BUSL-1.1), `rtk llm-proxy`, `rtk claude`, `rtk pipeline add` nem pipelines de terceiros: eles reescrevem comandos e podem enviar conteúdo a modelos.
4. **Não rode `rtk init -g` neste projeto.** Ele instala um gancho que reescreve comandos. O `CLAUDE.md` do projeto proíbe esse gancho, e a trava de segurança da sessão o bloqueia. Use os comandos `rtk ...` diretamente.
5. **Telemetria desligada:** `export RTK_TELEMETRY_DISABLED=1` antes de usar. Nunca aceite o consentimento de telemetria.
6. **Sem RTK Pro, gateways pagos, chave de API ou recarga.** Se algo pedir cartão, plano pago ou chave, pare e informe.

## Estado desta sessão (12/12/2026)
- Fonte: `/root/tools/rtk`, commit `771733e79b5c1b654554a9344cabd14c75f32db1`, versão `0.49.0`, licença Apache-2.0 no CLI.
- Binário: `/usr/local/bin/rtk`, sha256 `1f563339554096f0647827b78fd6468153438b6e5e6a0970f2583be8a3193ca9`.
- Sem gancho instalado (intencional). `rtk gain` avisa "No hook installed"; isso é esperado.
- Binários e pastas de `/root` e `/usr/local/bin` **não sobrevivem** a uma sessão nova. Reinstale com o script.

## Uso: troque o comando cru pelo RTK
| Em vez de… | Use |
|---|---|
| `git status`, `git diff`, `git log` | `rtk git status`, `rtk git diff`, `rtk git log` |
| `ls -R`, `find`, `tree` | `rtk ls`, `rtk tree` |
| `grep -rn` | `rtk grep` (agrupado e truncado) |
| testes (`npm test`, `pytest`, `cargo test`) | `rtk test <comando>` ou `rtk cargo test`, `rtk pytest` |
| logs longos de ffmpeg, npm, pip | `rtk err <comando>` ou `rtk log <arquivo>` |
| JSON grande | `rtk json arquivo --keys-only` |
| `gh` | `rtk gh ...` |

Para ferramentas que o CLAUDE.md lista fora do RTK (como `tl-symbols` e `ccusage`), use os comandos indicados no CLAUDE.md.

Quando precisar da saída completa, sem filtro: `rtk bypass <comando>`. Ele continua contado no `rtk gain`.

Para medir: `rtk gain` (resumo), `rtk gain --history` (últimos comandos).

## Verificação e reinstalação
```bash
bash .claude/skills/rtk-economia-tokens/instalar.sh --verificar   # versão, gain e sha256
bash .claude/skills/rtk-economia-tokens/instalar.sh               # instala se faltar ou se o commit não bater
```
A instalação completa leva cerca de 5 minutos (compilação em release). Precisa de `cargo` e `git`.

## Quando NÃO usar
- Quando o resultado completo importa (diff de revisão final, erro cru para depurar): use `rtk bypass`.
- Não use o RTK para esconder erros: se um comando falhou, o RTK mostra a falha. Se a saída parecer incompleta, rode `rtk bypass`.
