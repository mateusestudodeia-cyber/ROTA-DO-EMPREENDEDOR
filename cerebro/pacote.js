// Pacote do YouTube (prompt 12 do guia do documentário animado), complementa o publicacao.json da OPERACAO:
// legenda.txt (texto limpo para a sincronização automática de legendas do YouTube), 3 ideias de Shorts de ~60 s com início/fim,
// marcação de uso de IA e as fontes do pesquisa.md para a descrição.  Uso: node cerebro/pacote.js epNN
const fs=require('fs'), EP=process.argv[2], D=`${__dirname}/../episodios/${EP}`;
const TL=JSON.parse(fs.readFileSync(`${D}/build/timeline.json`,'utf8')), md=fs.readFileSync(`${D}/roteiro.md`,'utf8');
const plano=fs.existsSync(`${D}/plano.json`)?JSON.parse(fs.readFileSync(`${D}/plano.json`,'utf8')).planos:[];
fs.writeFileSync(`${D}/legenda.txt`,TL.falas.map(f=>f.texto.replace(/^—\s*/,'')).join('\n')+'\n');
const mmss=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
// Shorts: janelas de ~60 s que começam no início de uma cena e têm mais gráficos e falas de personagens (mais "coisa acontecendo")
const ini={};TL.falas.forEach(f=>{if(ini[f.cena]===undefined)ini[f.cena]=f.ini});
const tit={};md.split(/\n## CENA /).slice(1).forEach(b=>{tit[parseInt(b,10)]=b.split('\n')[0].replace(/^\d+\s*—\s*/,'').split('·')[0].trim()});
const cand=Object.entries(ini).map(([c,t0])=>{const t1=Math.min(TL.duracao,t0+60),
  sc=plano.filter(p=>p.t0>=t0&&p.t1<=t1&&p.tipo!=='personagem').length*2+TL.falas.filter(f=>f.ini>=t0&&f.fim<=t1&&f.texto.startsWith('—')).length;return {c:+c,t0,t1,sc}})
  .sort((a,b)=>b.sc-a.sc); const esc=[];for(const x of cand){if(esc.every(e=>Math.abs(e.t0-x.t0)>75))esc.push(x);if(esc.length===3)break}
const fontes=(fs.existsSync(`${D}/pesquisa.md`))?(fs.readFileSync(`${D}/pesquisa.md`,'utf8').split('## Fontes para a descrição do YouTube')[1]||'').trim():'';
const out=`# Pacote do YouTube — ${EP}
## Shorts de ~60 s (início de cena, mais gráficos e diálogo)
${esc.sort((a,b)=>a.t0-b.t0).map((e,i)=>`${i+1}. ${mmss(e.t0)}–${mmss(e.t1)} · cena ${e.c} "${tit[e.c]||''}"`).join('\n')}

## Uso de IA (YouTube Studio → Atributos)
**Não.** Animação não realista, personagens fictícios, música gerada por código (não por IA). A voz é sintética (Kokoro), mas não imita pessoa real.
Marcar **Sim** só se um episódio tiver cena realista que não aconteceu, voz imitando pessoa real ou música feita por IA como foco.

## Legendas
\`legenda.txt\` → YouTube Studio → Legendas → Adicionar idioma → Adicionar → Sincronização automática.

## Fontes (colar no fim da descrição)
${fontes||'(sem pesquisa.md: episódio só com valores da ficção)'}
`;
fs.writeFileSync(`${D}/pacote_youtube.md`,out); console.log(out);
