// Camada de edição profissional (HyperFrames) gerada do MESMO cenas.js da animação.
// Animação e edição lado a lado: o render do motor (CAMADAS=base) desenha personagens, cenários, painéis e efeitos;
// este gerador cria, em HTML+GSAP, tudo o que é "edição": textos de destaque (txt), contadores, legenda e marca.
// Cada elemento existe em um lugar só, então nada aparece duas vezes.
// Uso: node motor/hf_edicao.js epNN [ini=0] [fim=duração] [pasta_saida]
//   (gera <pasta>/index.html, compositions/edicao.html; o vídeo base vai em <pasta>/assets/base.mp4)
const fs = require('fs'), path = require('path');
const EP = process.argv[2], W0 = +(process.argv[3] || 0);
const ROOT = path.join(__dirname, '..'), BASE = `${ROOT}/episodios/${EP}`;
const TL = JSON.parse(fs.readFileSync(`${BASE}/build/timeline.json`, 'utf8'));
const W1 = +(process.argv[4] || TL.duracao), OUT = process.argv[5] || `${BASE}/build/hf`;
const NUMEP = (EP.match(/^ep(\d+)/) || [])[1];
const V2 = process.env.ESTILO ? process.env.ESTILO === 'v2' : (NUMEP ? parseInt(NUMEP, 10) >= 3 : false);
// ---- mesma API de tempo do render.js ----
const porCena = {}; TL.falas.forEach(f => (porCena[f.cena] = porCena[f.cena] || []).push(f));
const ids = Object.keys(porCena).map(Number).sort((a, b) => a - b);
const ini = c => porCena[c][0].ini - (c === ids[0] ? porCena[c][0].ini : 0.25);
const fim = c => { const k = ids.indexOf(c); return k < ids.length - 1 ? ini(ids[k + 1]) : TL.duracao; };
const api = { T: (c, i, dt = 0) => porCena[c][Math.min(i, porCena[c].length - 1)].ini + dt, F: (c, i, dt = 0) => porCena[c][Math.min(i, porCena[c].length - 1)].fim + dt, ini, fim, n: c => porCena[c].length };
const CENAS = require(`${BASE}/cenas.js`)(api);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const dur = W1 - W0;
let n = 0; const els = [], tweens = [];
const clamp = (t) => Math.max(0, t - W0);
// ---- textos de destaque e contadores ----
CENAS.forEach(c => {
  [...(c.itens || []), ...(c.fixos || [])].forEach(el => {
    if (!['txt', 'contador'].includes(el.tipo) || el.t0 == null) return;
    const t0 = el.t0, t1 = el.t1 != null ? el.t1 : c.t1;
    if (t1 <= W0 || t0 >= W1) return;
    const a = clamp(Math.max(t0, W0)), d = Math.max(0.3, Math.min(t1, W1) - Math.max(t0, W0));
    const id = `ed-${++n}`, sz = el.sz || (el.tipo === 'txt' ? 90 : 140), cor = el.cor || '#1A1A1A', cont = el.contorno || '#FAF7F0';
    const texto = el.tipo === 'txt' ? el.txt : (el.pre || '') + '0' + (el.suf || '');
    els.push(`<div id="${id}" class="clip tag" data-start="${a.toFixed(3)}" data-duration="${d.toFixed(3)}" style="left:${el.x}px;top:${(el.y - sz * 0.82).toFixed(0)}px;font-size:${sz}px;line-height:${sz}px;color:${cor};-webkit-text-stroke:${(sz / 7).toFixed(1)}px ${cont}">${esc(texto)}</div>`);
    const rot = el.rot || 0, an = el.anim || 'pop', at = (t0 - W0) > 0 ? t0 - W0 : 0;
    const from = { pop: '{scale:0.2,opacity:0,rotation:' + rot + '}', slam: '{scale:2.4,opacity:0,rotation:' + rot + '}', fade: '{opacity:0,rotation:' + rot + '}', cair: '{y:-900,opacity:1,rotation:' + rot + '}', esq: '{x:-1400,rotation:' + rot + '}', dir: '{x:1400,rotation:' + rot + '}', subir: '{y:300,opacity:0,rotation:' + rot + '}' }[an] || ('{opacity:1,rotation:' + rot + '}');
    const to = { pop: '{scale:1,opacity:1,rotation:' + rot + ',duration:0.3,ease:"back.out(1.7)"}', slam: '{scale:1,opacity:1,rotation:' + rot + ',duration:0.18,ease:"power2.out"}', fade: '{opacity:1,rotation:' + rot + ',duration:0.35}', cair: '{y:0,rotation:' + rot + ',duration:0.4,ease:"power2.inOut"}', esq: '{x:0,rotation:' + rot + ',duration:0.35,ease:"power2.inOut"}', dir: '{x:0,rotation:' + rot + ',duration:0.35,ease:"power2.inOut"}', subir: '{y:0,opacity:1,rotation:' + rot + ',duration:0.4,ease:"power2.inOut"}' }[an] || ('{opacity:1,rotation:' + rot + ',duration:0.01}');
    tweens.push(`gsap.set("#${id}",{xPercent:-50});`);
    tweens.push(`tl.fromTo("#${id}",${from},${to},${at.toFixed(3)});`);
    if (el.tipo === 'contador') {
      const ti = (el.ti ?? el.t0), du = el.dur || 2, de = el.de ?? 0, ate = el.ate ?? 0;
      const fmt = el.fmt === 'brl'
        ? `"R$ "+Math.round(o.v).toLocaleString("pt-BR")`
        : `Math.round(o.v).toLocaleString("pt-BR")`;
      tweens.push(`{const o={v:${de}};tl.fromTo(o,{v:${de}},{v:${ate},duration:${du},ease:"power2.inOut",onUpdate:()=>{document.getElementById("${id}").textContent=${JSON.stringify(el.pre || '')}+(${fmt})+${JSON.stringify(el.suf || '')};}},${Math.max(0, ti - W0).toFixed(3)});}`);
    } else if (an === 'digitar') {
      tweens.push(`{const o={v:0},tx=${JSON.stringify(el.txt)};tl.fromTo(o,{v:0},{v:1,duration:${el.dur || 1.2},ease:"none",onUpdate:()=>{document.getElementById("${id}").textContent=tx.slice(0,Math.floor(o.v*tx.length));}},${at.toFixed(3)});}`);
    }
  });
});
// ---- legenda: mesma divisão em pedaços da legenda do render (palavra-chave colorida no estilo v2) ----
const SEM = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const VERM = new Set('perdeu perda perdas prejuizo erro errou erros quebrou quebrar divida dividas zero caro fiado vermelho faltaram falta problema medo risco sumiu pior culpa'.split(' '));
const VERD = new Set('lucro ganhou ganho ganhar venda vendas sobrou sobraram acertou acerto economizou pagou pix entrou entraram certo certa conta'.split(' '));
const NUMW = new Set('dois tres quatro cinco seis sete oito nove dez onze doze treze quatorze quinze dezesseis dezessete dezoito dezenove vinte trinta quarenta cinquenta sessenta setenta oitenta noventa cem cento duzentos duzentas trezentos trezentas quatrocentos quatrocentas quinhentos seiscentos setecentos oitocentos novecentos mil reais real centavos'.split(' '));
const corPal = w => { const k = SEM(w.replace(/[^\p{L}\p{N}$]/gu, '')); if (!k) return null; if (/\d/.test(k) || k === 'r$' || NUMW.has(k)) return '#F6D776'; if (VERM.has(k)) return '#FF5A3C'; if (VERD.has(k)) return '#5BD66B'; return null; };
const MAX = 38; let nl = 0;
TL.falas.forEach(f => {
  if (f.fim <= W0 || f.ini >= W1) return;
  let txt = f.texto.replace(/^—\s*/, '— '); const pcs = [];
  if (txt.length > MAX) { let acc = ''; for (const w of txt.split(' ')) { if ((acc + ' ' + w).trim().length > MAX && acc) { pcs.push(acc.trim()); acc = w } else acc += ' ' + w } pcs.push(acc.trim()); } else pcs.push(txt);
  const tot = pcs.reduce((a, b) => a + b.length, 0), dtot = (f.fim + 0.15) - (f.ini - 0.05); let acum = 0;
  pcs.forEach(pc => {
    const t0 = f.ini - 0.05 + dtot * (acum / tot); acum += pc.length; const t1 = f.ini - 0.05 + dtot * (acum / tot);
    if (t1 <= W0 || t0 >= W1) return;
    const a = clamp(Math.max(t0, W0)), d = Math.max(0.25, Math.min(t1, W1) - Math.max(t0, W0)), id = `lg-${++nl}`;
    const palavras = pc.toUpperCase().split(' ').map(w => { const c = corPal(w); return `<span style="color:${c || (f.enfase ? '#F6D776' : '#FFFFFF')}">${esc(w)}</span>`; }).join(' ');
    els.push(`<div id="${id}" class="clip leg" data-start="${a.toFixed(3)}" data-duration="${d.toFixed(3)}"><span class="lgi">${palavras}</span></div>`);
    tweens.push(`tl.fromTo("#${id}",{opacity:0,y:14},{opacity:1,y:0,duration:0.1,ease:"power2.out"},${a.toFixed(3)});`);
  });
});
// ---- marca fixa ----
els.push(`<div id="ed-marca" class="clip marca" data-start="0" data-duration="${dur.toFixed(3)}">ROTA DO EMPREENDEDOR</div>`);
fs.mkdirSync(`${OUT}/compositions`, { recursive: true }); fs.mkdirSync(`${OUT}/assets`, { recursive: true });
const edicao = `<template>
  <style>
    #root { position:absolute; inset:0; font-family: sans-serif; }
    .tag { position:absolute; font-weight:900; white-space:nowrap; text-align:center; paint-order: stroke fill; }
    .leg { position:absolute; left:0; right:0; top:${V2 ? 905 : 975}px; text-align:center; font-weight:900; font-size:${V2 ? 64 : 42}px; color:#fff; letter-spacing:1px; white-space:nowrap; }
    .lgi { display:inline-block; ${V2 ? 'padding:0 10px; -webkit-text-stroke:10px #1A1A1A; paint-order: stroke fill; text-shadow: 0 0 6px #1A1A1A, 0 4px 0 #1A1A1A, 0 -4px 0 #1A1A1A, 4px 0 0 #1A1A1A, -4px 0 0 #1A1A1A;' : 'padding:8px 28px; border-radius:16px; background:rgba(26,26,26,0.85);'} }
    .marca { position:absolute; right:30px; bottom:20px; font-weight:800; font-size:24px; color:#1A1A1A; opacity:.45; }
  </style>
  <div id="root" data-composition-id="edicao" data-width="1920" data-height="1080">
    ${els.join('\n    ')}
  </div>
  <script>
    const tl = gsap.timeline({ paused: true });
    ${tweens.join('\n    ')}
    window.__timelines["edicao"] = tl;
  </script>
</template>
`;
const index = `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <script src="assets/gsap.min.js"></script>
    <style>html,body{margin:0;width:1920px;height:1080px;overflow:hidden;background:#000}#root{position:absolute;inset:0}#base{position:absolute;inset:0;width:1920px;height:1080px;object-fit:cover}</style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${dur.toFixed(3)}" data-width="1920" data-height="1080">
      <video id="base" class="clip" src="assets/base.mp4" muted data-start="0" data-duration="${dur.toFixed(3)}" data-track-index="0"></video>
      <div id="edicao" data-composition-id="edicao" data-composition-src="compositions/edicao.html" data-start="0" data-duration="${dur.toFixed(3)}" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080"></div>
    </div>
    <script>const tl = gsap.timeline({ paused: true }); window.__timelines["main"] = tl; tl.seek(0);</script>
  </body>
</html>
`;
fs.writeFileSync(`${OUT}/compositions/edicao.html`, edicao); fs.writeFileSync(`${OUT}/index.html`, index);
fs.writeFileSync(`${OUT}/hyperframes.json`, fs.existsSync(`${OUT}/hyperframes.json`) ? fs.readFileSync(`${OUT}/hyperframes.json`) : '{}');
console.log(`hf_edicao: ${EP} janela ${W0}-${W1}s · ${nl} pedaços de legenda · ${n} textos/contadores · pasta ${OUT}`);
