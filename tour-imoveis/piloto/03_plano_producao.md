# Plano de produção — piloto (R$ 120)

> EXEMPLO FICTÍCIO: imóvel e fotos abaixo são hipotéticos. Serão substituídos
> quando houver fotos autorizadas. Nada foi gerado, baixado ou gasto.

Imóvel exemplo: casa de temporada com fachada, sala, cozinha/área gourmet,
varanda com vista, piscina, 1 suíte. Música ~100 BPM (1 batida = 0,6 s).

## A. Amostra (6,0 s, 1 cena demonstrativa)
| # | Foto (exemplo) | Ambiente | Movimento | Fonte usada | Velocidade | Final | Risco |
|---|---|---|---|---|---|---|---|
| A1 | F01 | Entrada/sala | Avanço frontal lento | 0–1,2 s @1,6× · 1,2–2,6 s @1,1× | rampa 1,6×→1,1× | 2,0 s | Médio (portas) |
| A2 | F07 | Piscina | Aproximação lenta + leve lateral | 0–0,6 s @1,2× · 0,6–3,4 s @0,8× | rampa 1,2×→0,8× | 4,0 s | Baixo |
Corte A1→A2 na 4ª batida (2,4 s) ou ajustar A1 a 2,4 s; fade de música no fim (0,5 s).

## B. Vídeo completo (33,6 s, vertical 1080×1920, 11 clips de 5 s)
| # | Foto | Ambiente | Movimento | Velocidade | Final | Risco |
|---|---|---|---|---|---|---|
| 1 | F01 | Fachada | Avanço lento | 0,9× | 3,6 s | Baixo |
| 2 | F02 | Entrada/sala | Avanço frontal | 1,6× | 2,4 s | Médio |
| 3 | F03 | Sala (destaque) | Lateral suave | 0,9× | 3,6 s | Médio |
| 4 | F04 | Corredor | Avanço (ou corte) | 1,8× | 1,8 s | Alto → preferir corte |
| 5 | F05 | Cozinha/gourmet | Lateral revelando bancada | 1,0→0,9× | 3,0 s | Médio |
| 6 | F06 | Acesso à varanda | Avanço | 1,5× | 2,4 s | Médio |
| 7 | F07 | Varanda/vista (destaque) | Aproximação lenta | 0,85× | 3,6 s | Baixo |
| 8 | F08 | Piscina (destaque) | Lateral lenta | 0,8× | 4,2 s | Baixo |
| 9 | F09 | Área externa | Avanço | 1,2× | 3,0 s | Baixo |
| 10 | F10 | Suíte | Avanço | 1,4× | 2,4 s | Médio |
| 11 | F11 | Visão aberta final | Recuo lento | 0,8× | 3,6 s | Baixo |
Cortes nas batidas (múltiplos de 2,4 s onde possível); sem conexão física falsa:
onde a planta não é comprovada, usar corte seco. Rampas: 0,3 s de transição entre velocidades.

## C. Ferramenta e custo (ESTIMATIVA — confirmar preços atuais antes de gastar)
- Sugerida: **Runway (Gen-4 Turbo, imagem→vídeo)**, 1 só ferramenta. Alternativa: Kling.
- Premissa: ~5 créditos/s a ~US$0,01/crédito ≈ US$0,05/s (valor de memória, a verificar).
- Amostra: 2 clips × 5 s × 1,5 (retentativas) = 15 s ≈ US$0,75.
- Completo: 11 clips × 5 s × 1,4 = ~77 s ≈ US$3,85 (~R$ 22 a R$ 25).
- Plano pago pode ser necessário para exportar sem marca d'água: conferir antes.
- Aprovação sua antes de: criar conta/plano, enviar fotos, gastar créditos.

## D. Estratégia de edição (FFmpeg, sem Remotion no piloto)
1. Normalizar clips: `ffmpeg -loglevel error -i in.mp4 -vf scale=1080:1920,fps=30 out.mp4`.
2. Rampa por trecho: `setpts` + `atempo` não necessário (sem áudio); concatenar trechos de velocidades diferentes por clip, com `minterpolate` só se houver engasgo.
3. Concatenar com `concat`, adicionar trilha licenciada (`-c:a aac`, fade-out 1 s), exportar H.264 `-pix_fmt yuv420p -crf 18`.
4. Revisão: contact sheet 4×2 (640×360) com `tile=4x2`, nunca o vídeo inteiro no chat; comparar frames início/meio/fim com as fotos.
5. Trilha: escolher ANTES, com licença comercial para o cliente; guardar comprovante.

## E. Checklist de entrega
- [ ] Fotos autorizadas por mensagem (ou ficha 01)
- [ ] Aceite por mensagem: pacote, valor R$ 120, prazo (confirmado por você), fotos e rodadas
- [ ] Plano de cenas e custo aprovados por você
- [ ] Geometria fiel (portas, janelas, móveis); nenhuma passagem inventada
- [ ] Rampas suaves; destaques legíveis; nada importante cortado
- [ ] Música licenciada, sem corte abrupto; sem voz/texto/logo
- [ ] MP4 H.264 + AAC, 1080×1920, 25–35 s, reproduz bem
- [ ] **Vídeo final sem marca d'água** (ferramenta, minha ou de terceiros)
- [ ] Mateus confirmou que o Pix caiu ANTES de produzir o completo; vídeo e ajustes entregues em seguida
- [ ] Texto de entrega: "vídeo gerado por IA a partir das fotos do imóvel"
- [ ] Portfólio só com autorização marcada na ficha
- [ ] Registro: tempo, custo de geração, ajustes, valor recebido
