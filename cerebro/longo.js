// Diretor do EPISÓDIO LONGO (série de ~9 min, 2 por semana) no estilo do cérebro.
// Lê o roteiro aprovado (episodios/epNN/roteiro.md) + a narração (build/timeline.json) e decupa cada fala
// em planos de ~2,1 s no estilo validado: personagem 2D no cenário 3D ⇄ infográfico na grade azul,
// "Texto na tela" do roteiro → gráficos (contador, conta, citação, calendário, missão, checklist), placar da dívida, chamada do próximo EP.
// Ajuste fino sem mexer no código: episodios/epNN/direcao.json  { "CENA.FALA[.SUB]": {campos do plano} }
// Uso: node cerebro/longo.js epNN   → episodios/epNN/{plano.json, cenas.js}; depois bash motor/produzir.sh epNN (com ESTILO=v2)
const fs=require('fs'), path=require('path');
const EP=process.argv[2]; if(!/^ep\d+$/.test(EP||'')){console.error('uso: node cerebro/longo.js epNN');process.exit(1)}
const R=path.resolve(__dirname,'..'), D=`${R}/episodios/${EP}`, N=parseInt(EP.slice(2),10);
const md=fs.readFileSync(`${D}/roteiro.md`,'utf8'), TL=JSON.parse(fs.readFileSync(`${D}/build/timeline.json`,'utf8'));
const placar=JSON.parse(fs.readFileSync(`${R}/canal/placar.json`,'utf8'));
const dir=fs.existsSync(`${D}/direcao.json`)?JSON.parse(fs.readFileSync(`${D}/direcao.json`,'utf8')):{};
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const SHOT=2.3; // alvo de duração de plano (a referência tem ~2,1 s; a fala longa dita o corte)

// ---------- números falados (pt-BR) e escritos ----------
const UN={zero:0,um:1,uma:1,dois:2,duas:2,tres:3,quatro:4,cinco:5,seis:6,sete:7,oito:8,nove:9,dez:10,onze:11,doze:12,treze:13,quatorze:14,catorze:14,quinze:15,dezesseis:16,dezessete:17,dezoito:18,dezenove:19,
  vinte:20,trinta:30,quarenta:40,cinquenta:50,sessenta:60,setenta:70,oitenta:80,noventa:90,cem:100,cento:100,duzentos:200,duzentas:200,trezentos:300,trezentas:300,quatrocentos:400,quatrocentas:400,
  quinhentos:500,quinhentas:500,seiscentos:600,seiscentas:600,setecentos:700,setecentas:700,oitocentos:800,oitocentas:800,novecentos:900,novecentas:900};
function numeros(txt){const out=[], w=norm(txt).replace(/[^a-z0-9.,\s]/g,' ').split(/\s+/).filter(Boolean);
  let cur=null, tot=0; const fecha=()=>{if(cur!==null||tot){out.push(tot+(cur||0))}cur=null;tot=0};
  for(const x of w){ if(/^\d[\d.]*$/.test(x)){fecha();out.push(+x.replace(/\./g,''));continue}
    if(x in UN){cur=(cur||0)+UN[x];continue} if(x==='e'&&(cur!==null||tot))continue;
    if(x==='mil'){tot+=(cur||1)*1000;cur=null;continue} if(/^milh/.test(x)){tot+=(cur||1)*1e6;cur=null;continue} fecha()}
  fecha(); return out.filter(n=>n>1)}
const numItem=s=>(s.match(/\d[\d.]*/g)||[]).map(x=>+x.replace(/\./g,'')).filter(n=>n>1);

// ---------- cenas do roteiro ----------
const CENAS={};
md.split(/\n## CENA /).slice(1).forEach(b=>{const n=parseInt(b,10), g=k=>((b.match(new RegExp(`\\*\\*${k}:\\*\\*\\s*([^\\n]*)`))||[])[1]||'');
  const emo=g('Emoção').split('·')[0].trim(), vis=g('Visual'), tela=g('Texto na tela');
  const itens=tela.replace(/\(.*?\)/g,'').split(/\s·\s/).map(s=>s.trim()).filter(Boolean);
  CENAS[n]={n,titulo:b.split('\n')[0],emo,vis,itens}});
const revela=+(((md.match(/Placar da dívida \(a partir da cena (\d+)\)/i)||[])[1])||(N>3?1:99));

// ---------- vocabulário do estilo ----------
const ELENCO=[[/\b(dona lucia|lucia|mae|a mae)\b/,'lucia'],[/\bhenrique\b/,'henrique'],[/\bbia\b/,'bia'],[/\btiago\b/,'tiago'],[/\bmarcao\b/,'marcao'],[/\bjairo\b/,'jairo'],[/\brosa\b/,'rosa'],[/\bmotoboy\b/,'motoboy'],[/\bo pai\b|\bseu pai\b|\bdo pai\b/,'pai']];
const EMOJI=[[/envelope/,'✉️'],[/contrato|pasta|papel|pagina|clausula/,'📄'],[/caneta|assin/,'🖊️'],[/celular|telefone|ligo|ligou|vibra/,'📱'],[/placa/,'🪧'],[/marmita/,'🍱'],
  [/\bcasa\b|imovel/,'🏠'],[/banco/,'🏦'],[/calendario|\bmeses\b/,'📅'],[/relogio|madrugada|\bhoras?\b/,'⏰'],[/juros/,'📈'],[/costura|maquina/,'🧵'],[/escola|turma|patio/,'🏫'],
  [/parafuso|ferragem/,'🔩'],[/cnpj|empresa/,'🏢'],[/nota fiscal/,'🧾'],[/panela|fogao/,'🍲'],[/leilao/,'🔨'],[/reais|dinheiro|lucro|sobra/,'💰'],[/bilhete/,'📝']];
const EXPR=[[/grit|raiva|por que (voce|ela) nao/,'bravo'],[/chor|vergonha|falido|sozinh|bilhete|nunca voltou/,'triste'],[/madrugada|noite apos noite|cansad|exaust/,'exausto'],
  [/divida|leilao|medo|perder|garantia|juros|aviso|pressa|trem(e|ia)|fila|suad/,'preocupado'],[/descobr|embaixo|desconhecido|nao era|de repente/,'surpreso'],
  [/decid|nao vou|missao|escreve|vou ler|fecha a pasta/,'determinado'],[/contrato|quatrocentas|lucro|sobra|consegu|sorri|mil reais por/,'animado'],[/\?|conta|entend|ler|clausula|pensa/,'pensativo']];
const EMO_SC={choque:'surpreso',euforia:'animado',tensao:'preocupado',raiva:'bravo',ternura:'triste',compaixao:'triste',vergonha:'envergonhado',alivio:'feliz',reflexao:'pensativo',
  determinacao:'determinado',conselho:'pensativo',entendimento:'confiante',angustia:'preocupado',clareza:'confiante',surpresa:'surpreso'};
const achar=(L,t)=>{for(const [re,v] of L) if(re.test(t)) return v; return null};
const lugar=v=>{v=norm(v); if(/quarto|guarda-roupa/.test(v)) return 'quarto'; if(/cozinha|\bmesa\b/.test(v)) return 'cozinha';
  if(/loja|ferragem|balcao|escola|patio|banco|escritorio|rua/.test(v)) return 'grade'; return 'cozinha'};
const SELO_RE=/^(SEGUNDA|TERÇA|QUARTA|QUINTA|SEXTA|SÁBADO|DOMINGO|UMA TERÇA|\d+ ANOS ANTES|MADRUGADA)\b|^\d+H$/;

// "Texto na tela" → gráfico do estilo
const fmt=n=>n.toLocaleString('pt-BR');
const quebra=(s,max=20)=>{const w=s.replace(/R\$ /g,'R$\u00A0').replace(/ ([=÷×→])/g,'\u00A0$1').split(' '),L=[];let l='';for(const x of w){if((l+' '+x).trim().length>max&&l){L.push(l);l=x}else l=(l+' '+x).trim()}if(l)L.push(l);return L};
function grafico(item){const it=item.replace(/^"|"$/g,''), up=norm(it), nums=numItem(it);
  const ms=item.match(/^MISSÃO\s*(\d+):\s*(.*)$/i); if(ms) return {titulo:`MISSÃO ${ms[1]}`,grafico:{tipo:'frase',linhas:quebra(ms[2],18)}};
  if(/^calendario/.test(up)) return {grafico:{tipo:'calendario',titulo:'DIA A DIA',dia:1}};
  if(/→/.test(it)&&nums.length===2&&/r\$/i.test(it)) return {grafico:{tipo:'contador',de:nums[0],ate:nums[1],pre:'R$ ',cor:'verm'}};
  if(/[×÷=−+]/.test(it)) return {grafico:{tipo:'frase',linhas:it.split(/\s(?==)/).map(s=>s.trim())}};
  const so=it.match(/^R\$\s*([\d.]+)\s*(\/\S+)?$/); if(so) return {grafico:{tipo:'contador',de:0,ate:+so[1].replace(/\./g,''),pre:'R$ ',suf:so[2]?so[2].toUpperCase():''}};
  const nm=it.match(/^(\d[\d.]*)\s+(\S{1,8})$/); if(nm) return {grafico:{tipo:'contador',de:0,ate:+nm[1].replace(/\./g,''),suf:' '+nm[2]}};
  const perigo=/garantia|casa|leilao|divida|patrimonio|falido|ultimo aviso/.test(up);
  return {grafico:{tipo:'frase',linhas:quebra(/^".*"$/.test(item)?`“${it}”`:it,20),cores:perigo?quebra(it,20).map(()=>'verm'):null}}}

// ---------- decupagem ----------
const falas=TL.falas.slice().sort((a,b)=>a.ini-b.ini);
const planos=[]; let movI=0;
const MOVS=['dolly','pan','sobe','dolly','orbita'];
const ordemItens={}; // itens de cada cena já usados
falas.forEach((f,k)=>{const C=CENAS[f.cena]||{itens:[],vis:'',emo:''}, fim=k+1<falas.length?falas[k+1].ini:TL.duracao, d=fim-f.ini, n=Math.max(1,Math.round(d/SHOT));
  const t=norm(f.texto), nums=numeros(f.texto);
  // casa um "Texto na tela" da cena com esta fala (mesmo número ou palavra forte), na ordem do roteiro
  const usados=ordemItens[f.cena]||(ordemItens[f.cena]=new Set()); let item=null;
  for(const [j,x] of C.itens.entries()){ if(usados.has(j)||SELO_RE.test(x)) continue; const xn=numItem(x), xw=norm(x).replace(/[^a-z\s]/g,' ').split(/\s+/).filter(w=>w.length>=5);
    if(xn.some(v=>nums.includes(v))||xw.some(w=>t.includes(w))){item=j;break} }
  if(item!==null) usados.add(item);
  const selo=C.itens.find(x=>SELO_RE.test(x)), primeiraDaCena=!falas[k-1]||falas[k-1].cena!==f.cena;
  const outro=achar(ELENCO,t), exprF=achar(EXPR,t)||EMO_SC[norm(C.emo).split(/\s|→/)[0]]||'neutro', emo=achar(EMOJI,t);
  const cen=lugar(C.vis), noite=/noite|madrugada/.test(norm(C.vis));
  const base=()=>({tipo:'personagem',quem:'carlos',expr:exprF,cenario:cen,luz:noite?'noite':'dia',mov:MOVS[movI++%MOVS.length]});
  for(let s=0;s<n;s++){const t0=f.ini+s*d/n, t1=f.ini+(s+1)*d/n; let p;
    const infoAqui=item!==null&&(n===1||s===1);
    if(infoAqui) p={tipo:'info',...grafico(C.itens[item])};
    else if(s>=1&&emo&&!item&&s===1) p={tipo:'info',grafico:{tipo:'icone',icone:emo,tam:320}};
    else {p=base(); if(outro&&outro!=='carlos'){ if(s%2===0){p.com=outro;p.expr2=s===0?'neutro':exprF} else {p.quem=outro;p.expr=exprF==='animado'?'feliz':'neutro'} }
      else if(emo&&s===0&&n===1) p.icone=emo;
      if(s>0) p.expr=p.expr==='neutro'?'pensativo':p.expr; }
    if(primeiraDaCena&&s===0&&selo&&p.tipo==='personagem') p.selo=selo;
    if(f.cena>=revela) p.placar={pago:placar.pago,total:placar.divida_total,meses:placar.meses_restantes};
    p.t0=+t0.toFixed(3); p.t1=+t1.toFixed(3); p.fala=f.texto; p.id=`${f.cena}.${f.i}.${s}`;
    Object.assign(p,dir[`${f.cena}.${f.i}`]||{},dir[p.id]||{}); planos.push(p);}
});
// abertura da série nos primeiros ~2 s (o gancho com número vem logo depois)
const ab=Math.min(2.2,planos[0].t1-.3); planos[0].t0=+ab.toFixed(3);
planos.unshift({tipo:'abertura',rotulo:'EPISÓDIO',dia:N,total:N,sub:'ROTA DO EMPREENDEDOR',t0:0,t1:+ab.toFixed(3),fala:'',id:'abertura'});
// cena de missões: fecha com checklist animado
const cMis=Object.values(CENAS).find(c=>c.itens.some(x=>/^MISSÃO/i.test(x)));
if(cMis){const ult=planos.filter(p=>p.id.startsWith(cMis.n+'.')).pop(); if(ult){Object.assign(ult,{tipo:'info',titulo:'CHECKLIST',grafico:{tipo:'checklist',
  itens:cMis.itens.filter(x=>/^MISSÃO/i.test(x)).map(x=>x.replace(/^MISSÃO\s*\d+:\s*/i,'').split(/\s+/).slice(0,4).join(' '))}});delete ult.quem}}
// chamada do próximo episódio nos planos finais (1º da semana → quinta; 2º → terça)
const dia=N%2===1?'QUINTA':'TERÇA'; planos.slice(-2).forEach(p=>{p.selo=`PRÓXIMO EP. · ${dia}`});
// sem 4 planos seguidos do mesmo cenário+tipo: o 4º vira close no ícone da fala (se houver) ou troca o movimento
planos.forEach((p,i)=>{if(i>=3&&[1,2,3].every(j=>planos[i-j].tipo==='personagem')&&p.tipo==='personagem'){const e=achar(EMOJI,norm(p.fala)); if(e&&!p.com){p.icone=e} p.mov='orbita'}});
const plano={slug:EP,titulo:(md.match(/^# (.*)/)||[])[1]||EP,personagem:'carlos',cenario:'cozinha',longo:true,planos};
fs.writeFileSync(`${D}/plano.json`,JSON.stringify(plano,null,1));
fs.writeFileSync(`${D}/cenas.js`,"// Gerado por cerebro/longo.js (estilo do cérebro). Ajuste fino em direcao.json e rode de novo.\nmodule.exports=api=>require('../../cerebro/estilo').montar(require('./plano.json'),api);\n");
const cnt=planos.reduce((o,p)=>(o[p.tipo]=(o[p.tipo]||0)+1,o),{});
console.log(`# ${EP}: ${planos.length} planos em ${TL.duracao.toFixed(0)} s (média ${(TL.duracao/planos.length).toFixed(2)} s) · ${JSON.stringify(cnt)} · placar a partir da cena ${revela}`);
