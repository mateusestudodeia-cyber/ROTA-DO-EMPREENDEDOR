// Gera a BIBLIOTECA VISUAL do estilo: folhas de imagem (contact sheets) feitas pelo próprio motor,
// para a IA (e o dono) verem cada asset validado antes de montar um vídeo.
// Uso: node cerebro/biblioteca_visual/gerar.js   (≈1 min, CPU)
// Saída: cerebro/biblioteca_visual/*.jpg  +  indice.json (o que tem em cada quadro)
const fs=require('fs'), path=require('path'), {execSync}=require('child_process');
const R=path.resolve(__dirname,'../..'), SLUG='catalogo_visual', EPD=`${R}/episodios/${SLUG}`, B=`${EPD}/build`, OUT=__dirname;
const {POSE}=require('../estilo');

const EXPR=['neutro','feliz','rindo','triste','bravo','surpreso','pensativo','envergonhado','desesperado','determinado','cansado','dormindo','exausto','preocupado','animado','confiante'];
const POSES=['em_pe','acenando','apontando','pensando','comemorando','desespero','bracos_cruzados','triste','segurando','celular','sentado','mexendo'];
const QUEM=['carlos','lucia','bia','tiago','marcao','bigode','jairo','rosa'];
const GRAF=[
  {tipo:'contador',de:0,ate:50,suf:' CHUTES',icone:'⚽'},
  {tipo:'anel',texto:'8',sub:'HORAS',icone:'🌙',cor:'verd'},
  {tipo:'nivel',de:0,ate:2000,suf:' ML',cor:'azul'},
  {tipo:'comparacao',a:'🌱',b:'🌽',rotA:'SEMENTE',rotB:'ESPIGA'},
  {tipo:'barras',titulo:'VENDAS',valores:[3,5,4,8,12],rotulos:['S','T','Q','Q','S']},
  {tipo:'checklist',itens:['ITEM UM','ITEM DOIS','ITEM TRÊS']},
  {tipo:'calendario',titulo:'DIA A DIA',dia:1},
  {tipo:'relogio'},
  {tipo:'etiqueta',texto:'R$ 600'},
  {tipo:'proibido',icone:'🍔'},
  {tipo:'icone',icone:'🚜'},
  {tipo:'bolhas'},
];
// folhas: [nome, planos[]] — a "fala" vira a legenda e serve de rótulo do quadro
const F=[
  ['expressoes',EXPR.map(e=>({tipo:'personagem',fala:e.toUpperCase(),expr:e,escala:2.3}))],
  ['poses',POSES.map(p=>({tipo:'personagem',fala:p.replace('_',' ').toUpperCase(),pose:p,expr:'neutro',escala:2.1}))],
  ['personagens',QUEM.map(q=>({tipo:'personagem',fala:q.toUpperCase(),quem:q,expr:'feliz',escala:2.1}))],
  ['graficos',[{tipo:'abertura',fala:'ABERTURA DIA N',dia:1,total:30},...GRAF.map(g=>({tipo:'info',fala:'GRÁFICO '+g.tipo.toUpperCase(),grafico:g}))]],
  ['cenarios_3d',[['quarto','dia'],['quarto','noite'],['cozinha','dia'],['cozinha','noite']].map(([c,l])=>({tipo:'personagem',fala:`${c} ${l}`.toUpperCase(),cenario:c,luz:l,expr:l==='noite'?'cansado':'neutro'}))],
  ['elementos',[
    {tipo:'personagem',fala:'ETIQUETA RISCADA',expr:'preocupado',etiqueta:'R$ 600'},
    {tipo:'personagem',fala:'ÍCONE AO LADO',expr:'animado',icone:'💡'},
    {tipo:'personagem',fala:'SELO NO TOPO',expr:'confiante',selo:'MISSÃO 1'},
    {tipo:'personagem',fala:'DORMINDO COM ZZZ',expr:'dormindo',luz:'noite'},
    {tipo:'info',fala:'TÍTULO AMARELO NO TOPO',titulo:'MISSÃO 2',grafico:{tipo:'icone',icone:'🎯'}},
    {tipo:'info',fala:'LEGENDA COM ERRO E ACERTO',grafico:{tipo:'comparacao',a:'❌',b:'✅'},cores:{erro:'verm',acerto:'verd'}},
    {tipo:'info',fala:'NÚMERO E CONCEITO',grafico:{tipo:'contador',de:0,ate:30,suf:' DIAS'},cores:{número:'amar',conceito:'azul'}},
    {tipo:'info',fala:'UMA FRASE LONGA QUEBRA EM DUAS LINHAS EQUILIBRADAS',grafico:{tipo:'bolhas'}},
  ]],
];
F.push(['estilos_guia',[
  {tipo:'info',fala:'QUADRO DE INVESTIGAÇÃO',grafico:{tipo:'investigacao',pecas:[{icone:'✉️',rotulo:'ENVELOPE'},{icone:'🏦',rotulo:'BANCO'},{icone:'⭕',rotulo:'V?'},{icone:'📄',rotulo:'CLÁUSULA 12'}]}},
  {tipo:'info',fala:'ARQUIVO DE JORNAL',grafico:{tipo:'jornal',manchete:'OFICINA FECHA|AS PORTAS',data:'12 ANOS ANTES',icone:'🔧'}},
  {tipo:'info',fala:'INFOGRÁFICO DE DINHEIRO',grafico:{tipo:'linha',valores:[30000,34000,39000,43000,48000],rotulos:['ANO 1','','','','HOJE'],pre:'R$ ',cor:'verm'},fonte:'contrato do banco (ficção)'},
  {tipo:'info',fala:'MAPA DE ROTAS',grafico:{tipo:'mapa',pontos:[{icone:'🏠',rotulo:'Cozinha',x:380,y:620},{icone:'🏭',rotulo:'Fornecedor',x:960,y:330},{icone:'🏢',rotulo:'Cliente',x:1540,y:620}]}},
  {tipo:'info',fala:'RECORTE DE PAPEL',grafico:{tipo:'tiras',linhas:['LER TUDO','ASSINAR SÓ O','QUE EU ENTENDO']}},
]]);
// série com jornada (referência bunker_temporada): dia da jornada, prazo correndo, caderno e escolha do fim
F.push(['serie_jornada',[
  {tipo:'personagem',fala:'DIA 12 + PLACAR',expr:'determinado',escala:2.1,dia:12,placar:{pago:0,total:48000,meses:12,caixa:5520,patrimonio:-45480}},
  {tipo:'personagem',fala:'PRAZO CORRENDO',expr:'preocupado',escala:2.1,dia:12,cronometro:{de:480,desde:0}},
  {tipo:'info',fala:'CADERNO DO CARLOS',grafico:{tipo:'diario',titulo:'Caderno do Carlos',linhas:['Caixa: R$ 2.400','40 marmitas por dia','Carne: R$ 7,90 o kg','Sobra pra 6 dias'],riscar:[2]}},
  {tipo:'info',fala:'E VOCÊ? ESCOLHA DO FIM',grafico:{tipo:'escolha',a:'PEGAR O|EMPRÉSTIMO',b:'CORTAR O|CARDÁPIO'}},
]]);
const planos=F.flatMap(([,ps])=>ps), DUR=2.4;
fs.mkdirSync(B,{recursive:true});
fs.writeFileSync(`${EPD}/plano.json`,JSON.stringify({slug:SLUG,titulo:'Catálogo visual',personagem:'carlos',cenario:'quarto',planos},null,1));
fs.writeFileSync(`${EPD}/cenas.js`,"module.exports=api=>require('../../cerebro/estilo').montar(require('./plano.json'),api);\n");
fs.writeFileSync(`${B}/timeline.json`,JSON.stringify({duracao:planos.length*DUR,falas:planos.map((p,i)=>({cena:i+1,i:0,texto:p.fala,ini:i*DUR,fim:(i+1)*DUR-.05,enfase:false}))}));
// quadro em 1,9 s de cada plano: animações de entrada já assentadas
const ts=planos.map((_,i)=>(i*DUR+1.9).toFixed(2)).join(',');
execSync(`node motor/render.js ${SLUG} --quadros ${ts}`,{cwd:R,stdio:['ignore','ignore','inherit'],env:{...process.env,ESTILO:'v2'}});
let k=0; const indice={};
for(const [nome,ps] of F){
  const tmp=`${B}/f_${nome}`; fs.rmSync(tmp,{recursive:true,force:true}); fs.mkdirSync(tmp);
  ps.forEach((p,j)=>fs.copyFileSync(`${B}/qa_${String(k+j).padStart(2,'0')}.jpg`,`${tmp}/${String(j).padStart(2,'0')}.jpg`));
  const cols=4, rows=Math.ceil(ps.length/cols);
  execSync(`ffmpeg -loglevel error -y -i ${tmp}/%02d.jpg -vf "scale=480:270,tile=${cols}x${rows}:padding=4:color=white" -frames:v 1 -q:v 4 ${OUT}/${nome}.jpg`);
  indice[nome]=ps.map(({fala,...r})=>({rotulo:fala,plano:r}));
  k+=ps.length;
}
fs.writeFileSync(`${OUT}/indice.json`,JSON.stringify(indice,null,1));
// folha de movimento + cores (curvas reais do movimento.js desenhadas)
const M=require('../../biblioteca/movimento'), {COR}=require('../estilo');
const USO={pico:'entradas grandes, câmera',pico_suave:'câmera 3D, deslize, troca de pose',freio:'texto/ícone chegando, contadores, barras',arranque:'saídas, quedas',geo:'órbita, deriva contínua',estalo:'pop da legenda 40→100% em 4 quadros',passa:'pop de ícone/selo (ultrapassa e volta)',sai:'fade'};
const cel=Object.keys(USO).map((n,i)=>{const x=40+(i%4)*470, y=40+Math.floor(i/4)*330, w=400, h=200;
  const pts=[...Array(61)].map((_,s)=>{const u=s/60;return `${x+u*w},${y+60+h-(M.ease(n,u))*h}`}).join(' ');
  return `<rect x="${x-10}" y="${y-10}" width="${w+40}" height="310" rx="14" fill="#0B3B6D" stroke="#7FD3F7" stroke-width="3"/>
  <text x="${x}" y="${y+28}" font-family="Anton" font-size="34" fill="#F8D008">${n}  <tspan font-size="22" fill="#fff">[${M.P[n].map(v=>+v.toFixed(3)).join(', ')}]</tspan></text>
  <line x1="${x}" y1="${y+60+h}" x2="${x+w}" y2="${y+60+h}" stroke="#7FD3F7" opacity=".4"/><line x1="${x}" y1="${y+60}" x2="${x+w}" y2="${y+60}" stroke="#7FD3F7" opacity=".4" stroke-dasharray="6 6"/>
  <polyline points="${pts}" fill="none" stroke="#30C850" stroke-width="6" stroke-linejoin="round"/>
  <text x="${x}" y="${y+290}" font-family="DejaVu Sans" font-size="20" fill="#fff">${USO[n]}</text>`}).join('');
const sw=[['verm','erro / perigo / não'],['amar','número / destaque'],['verd','acerto / ganho / sim'],['azul','conceito / calma'],['grade','fundo info'],['card','cartão'],['borda','borda de cartão']]
  .map(([c,d],i)=>`<rect x="${40+i*265}" y="720" width="240" height="150" rx="14" fill="${COR[c]}" stroke="#fff" stroke-width="3"/><text x="${50+i*265}" y="905" font-family="Anton" font-size="30" fill="#fff">${c} ${COR[c]}</text><text x="${50+i*265}" y="940" font-family="DejaVu Sans" font-size="20" fill="#fff">${d}</text>`).join('');
const anton=fs.readFileSync(`${R}/biblioteca/fontes/Anton-Regular.ttf`).toString('base64');
const html=`<style>@font-face{font-family:Anton;src:url(data:font/ttf;base64,${anton})}body{margin:0;background:#07254B}</style><svg width="1920" height="1080" xmlns="http://www.w3.org/2000/svg"><rect width="1920" height="1080" fill="#07254B"/>${cel}${sw}
<text x="40" y="1040" font-family="Anton" font-size="34" fill="#fff">CORTE SECO · PLANO ≈2,1 s · LEGENDA ANTON 82 BRANCA CONTORNO PRETO · GRÃO 10% + VINHETA · NADA LINEAR</text></svg>`;
fs.writeFileSync(`${B}/mov.html`,html);
execSync(`node -e "(async()=>{const {chromium}=require('playwright');const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});await p.goto('file://${B}/mov.html');await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:'${OUT}/movimento_e_cores.jpg',type:'jpeg',quality:85});await b.close()})()"`,{cwd:R});
console.log('biblioteca visual pronta:',Object.keys(indice).concat('movimento_e_cores').map(n=>n+'.jpg').join(' '));
