// Fórmulas de roteiro do guia "Os 11 agentes do Claude" (PDF + página, fabiano.app, 04/12/2026),
// agente 1 (roteirista) + 21 fórmulas de gancho (canal/ganchos.md), traduzidas para a gramática de planos do estilo.
// Usado por cerebro/compilar.js (validação) e cerebro/estilo.js (roteiro.md).

// 21 fórmulas: nome, modelo e como o 1º plano aparece no nosso estilo (abertura/gráfico/expressão sugeridos)
const FORMULAS={
  1:{nome:'O segredo',modelo:'O segredo de [RESULTADO] que quase ninguém usa',plano:'personagem pensativo + ícone 🔑'},
  2:{nome:'Ninguém te conta',modelo:'Ninguém te conta isso sobre [TEMA]',plano:'personagem surpreso + ícone 🤫'},
  3:{nome:'Eu tentei',modelo:'Eu tentei [DESAFIO] por [TEMPO], e foi isso que aconteceu',plano:'—',proibida:'só com teste real mostrado; aqui tudo é ficção'},
  4:{nome:'O erro',modelo:'O erro que [PÚBLICO] comete em [TEMA]',plano:'info proibido ou personagem preocupado'},
  5:{nome:'Antes e depois',modelo:'[COISA] antes e depois de [MUDANÇA]',plano:'info comparacao (antes → depois)'},
  6:{nome:'Por que X falhou',modelo:'Por que [EMPRESA, PRODUTO OU MÉTODO] falhou',plano:'personagem triste + etiqueta riscada'},
  7:{nome:'A verdade sobre',modelo:'A verdade sobre [TEMA QUE TODO MUNDO REPETE]',plano:'info proibido → verdade'},
  8:{nome:'E se',modelo:'E se [CENÁRIO QUE O PÚBLICO NUNCA PENSOU]?',plano:'personagem pensativo + ícone'},
  9:{nome:'Não faça isso',modelo:'Não faça [AÇÃO] antes de ver isso',plano:'info proibido'},
  10:{nome:'O motivo real',modelo:'O motivo real de [FENÔMENO]',plano:'personagem determinado + ícone'},
  11:{nome:'Em 60 segundos',modelo:'[TEMA] em 60 segundos',plano:'abertura com contador ou relógio'},
  12:{nome:'O número',modelo:'[NÚMERO] [COISAS] que [RESULTADO]',plano:'abertura DIA n / contador (padrão da referência)'},
  13:{nome:'A comparação',modelo:'[A] contra [B]: qual vale pra [PÚBLICO]',plano:'info comparacao'},
  14:{nome:'Pare de',modelo:'Pare de [CONSELHO QUE TODO MUNDO DÁ]',plano:'info proibido ou personagem bravo'},
  15:{nome:'Quanto custa',modelo:'Quanto custa [COISA] de verdade',plano:'info etiqueta ou contador R$'},
  16:{nome:'Do zero',modelo:'[OBJETIVO] do zero, passo a passo',plano:'abertura DIA 1 / checklist'},
  17:{nome:'Por dentro',modelo:'Por dentro de [LUGAR OU PROCESSO]',plano:'personagem no cenário 3D com mov orbita'},
  18:{nome:'O que muda',modelo:'[MUDANÇA] começa em [DATA]: o que muda pra você',plano:'—',proibida:'pede notícia real com data; só com fonte conferida'},
  19:{nome:'Você sabia',modelo:'Você sabia que [FATO COM NÚMERO]?',plano:'info contador',exigeFonte:true},
  20:{nome:'A história',modelo:'Em [ANO], [PESSOA OU EMPRESA] fez [AÇÃO], e [CONSEQUÊNCIA]',plano:'info calendario + personagem',exigeFonte:true},
  21:{nome:'O desafio',modelo:'Aposto que você não sabe [COISA DO NICHO]',plano:'personagem confiante + ícone'},
};
// Estrutura do agente roteirista: GANCHO (≤30 s) → PROMESSA → 3 a 5 BLOCOS (cada um abre renovando a curiosidade) → CHAMADA → FECHO
const ORDEM=['gancho','promessa','bloco','chamada','fecho'];
const SEG_PLANO=2.1; // duração média de um plano na referência
const PROMESSA_GANHO=/garantid|fique rico|ficar rico|ganhe r\$|ganhar r\$|renda extra|dinheiro f[áa]cil|sem esfor[çc]o|100% de certeza/i;
const RENOVA=/\?|^(mas|só que|agora|e se|o segredo|por que|porque|missão|o problema|a virada|o pior|o melhor|aqui|presta atenção|olha|repara|e tem mais|falta)/i;
// número → extenso (0–999), para conferir se o número do título é falado no gancho
const U=['zero','um','dois','três','quatro','cinco','seis','sete','oito','nove','dez','onze','doze','treze','quatorze','quinze','dezesseis','dezessete','dezoito','dezenove'];
const D=['','','vinte','trinta','quarenta','cinquenta','sessenta','setenta','oitenta','noventa'];
const C=['','cento','duzentos','trezentos','quatrocentos','quinhentos','seiscentos','setecentos','oitocentos','novecentos'];
function extenso(n){n=+n;if(n<20)return U[n];if(n<100)return D[Math.floor(n/10)]+(n%10?' e '+U[n%10]:'');if(n===100)return 'cem';if(n<1000)return C[Math.floor(n/100)]+(n%100?' e '+extenso(n%100):'');return String(n)}
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');

// valida o plano contra as fórmulas; devolve {erros, avisos}
function validar(plano){
  const erros=[], avisos=[], P=plano.planos||[], g=plano.gancho||{};
  // 1) 3 ganchos com o nome da fórmula, escolhido marcado
  const ops=g.opcoes||[];
  if(ops.length!==3) erros.push('gancho.opcoes: escreva 3 ganchos, cada um com {formula, texto} (agente roteirista, saída 1)');
  ops.forEach((o,i)=>{const f=FORMULAS[o.formula];
    if(!f) erros.push(`gancho.opcoes[${i}]: fórmula ${o.formula} não existe (1–21, veja canal/ganchos.md)`);
    else if(f.proibida) erros.push(`gancho.opcoes[${i}]: fórmula ${o.formula} (${f.nome}) não se usa aqui: ${f.proibida}`);
    else if(f.exigeFonte&&!o.fonte) erros.push(`gancho.opcoes[${i}]: fórmula ${o.formula} (${f.nome}) exige "fonte" (fato verificável ou fato da nossa ficção)`)});
  if(new Set(ops.map(o=>o.formula)).size<ops.length) avisos.push('gancho.opcoes: use 3 fórmulas diferentes para comparar ângulos');
  if(!FORMULAS[g.formula]||!ops.some(o=>o.formula===g.formula)) erros.push('gancho.formula: marque qual das 3 opções foi escolhida');
  if(plano.formula_anterior&&plano.formula_anterior===g.formula) erros.push(`gancho.formula ${g.formula}: não repita a fórmula do vídeo anterior`);
  // 2) blocos na ordem GANCHO → PROMESSA → 3–5 BLOCOS → CHAMADA → FECHO
  const bl=P.map(p=>(p.bloco||'').replace(/\d+$/,''));
  if(bl.some(b=>!ORDEM.includes(b))) erros.push(`cada plano precisa de "bloco": gancho, promessa, bloco1..bloco5, chamada ou fecho (sem bloco: ${P.map((p,i)=>ORDEM.includes((p.bloco||'').replace(/\d+$/,''))?null:i+1).filter(Boolean).join(', ')})`);
  else{
    for(let i=1;i<bl.length;i++) if(ORDEM.indexOf(bl[i])<ORDEM.indexOf(bl[i-1])) {erros.push(`plano ${i+1}: "${P[i].bloco}" fora de ordem (gancho → promessa → blocos → chamada → fecho)`);break}
    for(const b of ['gancho','promessa','chamada','fecho']) if(!bl.includes(b)) erros.push(`falta o bloco ${b.toUpperCase()}`);
    const nb=new Set(P.filter(p=>/^bloco/.test(p.bloco)).map(p=>p.bloco)); if(nb.size<3||nb.size>5) erros.push(`${nb.size} blocos de conteúdo; o roteirista pede de 3 a 5`);
    const tg=bl.filter(b=>b==='gancho').length*SEG_PLANO; if(tg>30) erros.push(`gancho com ~${tg.toFixed(0)} s; máximo 30 s`);
    if(P[0]&&P[0].bloco!=='gancho') erros.push('o 1º plano tem de ser o GANCHO');
    // cada bloco abre com uma frase que renova a curiosidade
    P.forEach((p,i)=>{if(/^bloco/.test(p.bloco)&&(i===0||P[i-1].bloco!==p.bloco)&&!RENOVA.test(p.fala.trim())) avisos.push(`plano ${i+1} (${p.bloco}): a 1ª frase do bloco deve renovar a curiosidade (pergunta, "mas", "só que", "missão"…)`)});
  }
  // 3) regras do roteirista
  P.forEach((p,i)=>{const f=p.fala||'';
    if(/[—–]/.test(f)) erros.push(`plano ${i+1}: sem travessão na fala (frases para ler em voz alta)`);
    if(PROMESSA_GANHO.test(f)) erros.push(`plano ${i+1}: promessa de ganho não é permitida`);
    if(/\d+\s*%|r\$\s*\d|\b(por cento|bilh|milh)/i.test(f)&&!p.fonte&&!p.ficcao) avisos.push(`plano ${i+1}: número/fato marcado [CONFERIR]; ponha "fonte" ou "ficcao":true no plano`)});
  // 4) o gancho cumpre a promessa do título nos primeiros 30 s: número do título falado no gancho
  const nums=(plano.titulo||'').match(/\d+/g)||[];
  const falaG=norm(P.filter(p=>p.bloco==='gancho').map(p=>p.fala).join(' '));
  nums.forEach(n=>{if(!falaG.includes(n)&&!falaG.includes(norm(extenso(n)))) erros.push(`o número ${n} do título não é falado no GANCHO (promessa do título nos primeiros 30 s)`)});
  return {erros,avisos};
}
// estimativa do agente: palavras e duração (150 ppm no longo; aqui o ritmo é ~2,1 s por plano)
function estimativa(plano){const w=plano.planos.reduce((s,p)=>s+p.fala.split(/\s+/).length,0);
  return {palavras:w, seg_150ppm:Math.round(w/150*60), seg_planos:Math.round(plano.planos.length*SEG_PLANO)}}
module.exports={FORMULAS,ORDEM,validar,estimativa,extenso,SEG_PLANO};
