# Modelo do projeto HyperFrames (camada de edição)
- `gsap.min.js`: GSAP 3.15.0, cópia local (o render não depende de CDN). Licença: "Standard 'no charge' license" da GreenSock (https://gsap.com/standard-license): gratuita, uso comercial permitido, **mas não é MIT/Apache/BSD**. O HyperFrames usa GSAP por padrão.
- `hyperframes.json`, `meta.json`: arquivos mínimos do projeto.
- O HyperFrames roda 100% local (Chrome headless + FFmpeg, CPU). Telemetria desligada em `motor/hf_edicao.sh` (DO_NOT_TRACK e HYPERFRAMES_NO_TELEMETRY).
- Não usar: `hyperframes cloud render`, skills "Pro" (reverse-any-video, style-sampling) e qualquer recurso HeyGen pago.
