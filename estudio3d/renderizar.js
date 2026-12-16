// Capturador (Node + Playwright): serve o estúdio, renderiza quadro a quadro no Chromium (CPU)
// e envia cada quadro direto para o ffmpeg. Uso: node renderizar.js public/shots.json saida.mp4 [inicio] [fim]
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');

const RAIZ = __dirname;
const [, , shotsArq, saida, iniArg, fimArg] = process.argv;
if (!shotsArq || !saida) { console.error('uso: node renderizar.js public/shots.json saida.mp4 [inicio] [fim]'); process.exit(1); }
const roteiro = JSON.parse(fs.readFileSync(shotsArq, 'utf8'));
const ini = Number(iniArg ?? 0), fim = Number(fimArg ?? roteiro.frames);

const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.vrm': 'application/octet-stream' };
const servidor = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  // o roteiro pedido pela página vem do arquivo passado na linha de comando
  const arq = url === '/public/shots.json' ? path.resolve(shotsArq) : path.join(RAIZ, url);
  if (!arq.startsWith(RAIZ) && arq !== path.resolve(shotsArq)) { res.writeHead(403); return res.end(); }
  fs.readFile(arq, (e, d) => {
    if (e) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': TIPOS[path.extname(arq)] || 'application/octet-stream' });
    res.end(d);
  });
});

(async () => {
  await new Promise((r) => servidor.listen(0, '127.0.0.1', r));
  const porta = servidor.address().port;
  const navegador = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
  const pagina = await navegador.newPage({ viewport: { width: 720, height: 1280 }, deviceScaleFactor: 1 });
  const erros = [];
  pagina.on('pageerror', (e) => erros.push(String(e)));
  pagina.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
  await pagina.goto(`http://127.0.0.1:${porta}/public/index.html`);
  await pagina.waitForFunction('window.ESTUDIO_PRONTO !== undefined', null, { timeout: 120000 });
  await pagina.evaluate(() => window.ESTUDIO_PRONTO);
  if (erros.length) { console.error('ERROS NA PÁGINA:', erros.slice(0, 3)); }

  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(roteiro.fps), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', saida], { stdio: ['pipe', 'inherit', 'inherit'] });

  const t0 = Date.now();
  for (let f = ini; f < fim; f++) {
    const b64 = await pagina.evaluate(async (f) => {
      await window.quadro(f);
      return document.querySelector('canvas').toDataURL('image/jpeg', 0.92).split(',')[1];
    }, f);
    if (!ff.stdin.write(Buffer.from(b64, 'base64'))) await new Promise((r) => ff.stdin.once('drain', r));
    if ((f - ini) % 48 === 0) process.stdout.write(`\r[renderizar] quadro ${f}/${fim}`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  console.log(`\n[renderizar] ${fim - ini} quadros em ${((Date.now() - t0) / 1000).toFixed(1)} s -> ${saida}`);
  if (erros.length) console.error('[renderizar] avisos da página:', erros.slice(0, 3).join(' | '));
  await navegador.close();
  servidor.close();
})().catch((e) => { console.error('[renderizar] FALHOU:', e.message); process.exit(1); });
