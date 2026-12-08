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
const SHOT=+(process.env.SHOT||2.3); // alvo de duração de plano (a referência tem ~2,1 s; a fala longa dita o corte)

// ---------- números falados (pt-BR) e escritos ----------
const UN={zero:0,um:1,uma:1,dois:2,duas:2,tres:3,quatro:4,cinco:5,seis:6,sete:7,oito:8,nove:9,dez:10,onze:11,doze:12,treze:13,quatorze:14,catorze:14,quinze:15,dezesseis:16,dezessete:17,dezoito:18,dezenove:19,
  vinte:20,trinta:30,quarenta:40,cinquenta:50,sessenta:60,setenta:70,oitenta:80,noventa:90,cem:100,cento:100,duzentos:200,duzentas:200,trezentos:300,trezentas:300,quatrocentos:400,quatrocentas:400,
  quinhentos:500,quinhentas:500,seiscentos:600,seiscentas:600,setecentos:700,setecentas:700,oitocentos:800,oitocentas:800,novecentos:900,novecentas:900};
function numeros(txt){const out=[], w=norm(txt).replace(/[^a-z0-9.,\s]/g,' ').split(/\s+/).map(x=>/^\d/.test(x)?x.replace(/[.,]+$/,''):x.replace(/[.,]/g,'')).filter(Boolean);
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
// caixa e patrimônio por cena (EP04 em diante): "**Caixa por cena:** 1=2400, 4=3820" e "**Patrimônio por cena:** 1=-45600"
const porCena=k=>{const m=md.match(new RegExp(`\\*\\*${k} por cena:\\*\\*\\s*([^\\n]*)`,'i'));const o={};if(m)m[1].split(',').forEach(x=>{const[c,v]=x.split('=').map(y=>y.trim());if(c&&v)o[+c]=+v.replace(/\./g,'')});return o};
const INI={}, DIA=porCena('Dia'), PRZ=porCena('Prazo'), CX=porCena('Caixa'), PT=porCena('Patrimônio'), ate=(o,c)=>{let v=null;for(const k of Object.keys(o).map(Number).sort((a,b)=>a-b))if(k<=c)v=o[k];return v};
const revela=+(((md.match(/Placar da dívida \(a partir da cena (\d+)\)/i)||[])[1])||(N>3?1:99));

// ---------- vocabulário do estilo ----------
const ELENCO=[[/\b(dona lucia|lucia|mae|a mae)\b/,'lucia'],[/\bhenrique\b/,'henrique'],[/\bbia\b/,'bia'],[/\btiago\b/,'tiago'],[/\bmarcao\b/,'marcao'],[/\bjairo\b/,'jairo'],[/\brosa\b/,'rosa'],[/\bmotoboy\b/,'motoboy']]; // o pai só aparece quando ELE fala ([VOZ: pai]); citar o pai não põe a figura em cena
const EMOJI=[[/envelope/,'✉️'],[/contrato|pasta|papel|pagina|clausula/,'📄'],[/caneta|assin/,'🖊️'],[/celular|telefone|ligo|ligou|vibra/,'📱'],[/placa/,'🪧'],[/marmita/,'🍱'],
  [/\bcasa\b|imovel/,'🏠'],[/banco/,'🏦'],[/calendario|\bmeses\b/,'⏳'],[/relogio|madrugada|\bhoras?\b/,'⏰'],[/juros/,'📈'],[/costura|maquina/,'🧵'],[/escola|turma|patio/,'🏫'],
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
  // estilos do guia do documentário, por prefixo no "Texto na tela" do roteiro
  let m;
  if((m=it.match(/^MANCHETE:\s*(.*?)(?:\s*\|\s*DATA:\s*(.*))?$/i))) return {grafico:{tipo:'jornal',manchete:quebra(m[1],22).join('|'),data:m[2]||''}};
  if((m=it.match(/^QUADRO:\s*(.*)$/i))) return {grafico:{tipo:'investigacao',pecas:m[1].split(',').map(x=>{const q=x.trim().split(/\s+/);return {icone:q[0],rotulo:q.slice(1).join(' ')}})}};
  if((m=it.match(/^LINHA:\s*(.*)$/i))){const V=m[1].split('>').map(x=>numItem(x)[0]||0);return {grafico:{tipo:'linha',valores:V,pre:/R\$/.test(m[1])?'R$ ':'',cor:/divida|juros|prejuizo|perda/.test(up)?'verm':null}}}
  if((m=it.match(/^ROTA:\s*(.*)$/i))){const P=m[1].split('>').map(x=>x.trim().split(/\s+/)),n=P.length;
    return {grafico:{tipo:'mapa',pontos:P.map((q,i)=>({icone:q[0],rotulo:q.slice(1).join(' '),x:Math.round(380+i*1160/Math.max(1,n-1)),y:i%2?330:620}))}}}
  // referência bunker: caderno do Carlos (linhas separadas por /, '~' no início risca a linha) e cartão de escolha do fim
  if((m=it.match(/^CADERNO:\s*(.*?)\s*\|\s*(.*)$/i))){const L=m[2].split('/').map(x=>x.trim());return {grafico:{tipo:'diario',titulo:m[1],linhas:L.map(x=>x.replace(/^~\s*/,'')),riscar:L.map((x,i)=>/^~/.test(x)?i:-1).filter(i=>i>=0)}}}
  if((m=it.match(/^ESCOLHA:\s*(.*?)\s*\/\s*(.*)$/i))) return {grafico:{tipo:'escolha',a:quebra(m[1],14).join('|'),b:quebra(m[2],14).join('|')}};
  if((m=it.match(/^TIRAS:\s*(.*)$/i))) return {grafico:{tipo:'tiras',linhas:m[1].split('/').map(x=>x.trim())}};
  const ms=item.match(/^MISSÃO\s*(\d+):\s*(.*)$/i); if(ms) return {titulo:`MISSÃO ${ms[1]}`,grafico:{tipo:'frase',linhas:quebra(ms[2],18)}};
  if(/^calendario/.test(up)) return {grafico:{tipo:'calendario',titulo:'DIA A DIA',dia:1}};
  if(/→/.test(it)&&nums.length===2&&/r\$/i.test(it)) return {grafico:{tipo:'contador',de:nums[0],ate:nums[1],pre:'R$ ',cor:'verm'}};
  if(/[×÷=−+]/.test(it)) return {grafico:{tipo:'frase',linhas:it.split(/\s(?==)/).map(s=>s.trim())}};
  const so=it.match(/^R\$\s*([\d.]+)\s*(\/\S+)?$/); if(so) return {grafico:{tipo:'contador',de:0,ate:+so[1].replace(/\./g,''),pre:'R$ ',suf:so[2]?so[2].toUpperCase():''}};
  const nm=it.match(/^(\d[\d.]*)\s+(\S{1,8})$/); if(nm) return {grafico:{tipo:'contador',de:0,ate:+nm[1].replace(/\./g,''),suf:' '+nm[2]}};
  const perigo=/garantia|casa|leilao|divida|patrimonio|falido|ultimo aviso/.test(up);
  return {grafico:{tipo:'frase',linhas:quebra(/^".*"$/.test(item)?`“${it}”`:it,20),cores:perigo?quebra(it,20).map(()=>'verm'):null}}}

// ---------- decupagem ----------
let falas=TL.falas.slice().sort((a,b)=>a.ini-b.ini);
// quadro que segura: frases seguidas da mesma cena e do mesmo personagem viram um só quadro (~4,6 s, legenda até 120 caracteres), como no bunker
const HOLD=+(process.env.HOLD||0);
if(HOLD>0){const G=[];for(const f of falas){const g=G[G.length-1];
  if(g&&g.cena===f.cena&&g.quem===f.quem&&(f.fim-g.ini)<=HOLD&&(g.texto+' '+f.texto).length<=120){g.texto+=' '+f.texto;g.fim=f.fim;g.n=(g.n||1)+1}
  else G.push({...f,n:1})}
  falas=G;}
// casa cada "Texto na tela" com uma fala da cena: 1º pelo número ou palavra forte, na ordem; o que sobrar vai para as falas livres, espalhado
const ITEM=new Map();
for(const C of Object.values(CENAS)){const ks=falas.map((f,k)=>f.cena===C.n?k:-1).filter(k=>k>=0); if(!ks.length)continue; const usados=new Set(); let desde=0;
  C.itens.forEach((x,j)=>{if(SELO_RE.test(x))return; const xn=numItem(x), pref=/^(QUADRO|LINHA|MANCHETE|ROTA|TIRAS|CADERNO|ESCOLHA):/i.test(x), xw=norm(x.replace(/^[A-ZÇÃ]+:\s*/,'').replace(/\|\s*DATA:.*$/i,'')).replace(/[^a-z\s]/g,' ').split(/\s+/).filter(w=>w.length>=5);
    for(let q=pref?0:desde;q<ks.length;q++){const k=ks[q]; if(ITEM.has(k))continue; const tt=norm(falas[k].texto), nn=numeros(falas[k].texto);
      if(xn.some(v=>nn.includes(v))||xw.some(w=>tt.includes(w))){ITEM.set(k,j);usados.add(j);if(!pref)desde=q+1;return}}});
  const sobra=C.itens.map((x,j)=>j).filter(j=>!usados.has(j)&&!SELO_RE.test(C.itens[j])), livres=ks.filter(k=>!ITEM.has(k));
  sobra.forEach((j,q)=>{const k=livres[Math.min(livres.length-1,Math.floor((q+.5)*livres.length/sobra.length))]; if(k!==undefined&&!ITEM.has(k))ITEM.set(k,j)})}
const planos=[]; let movI=0;
const MOVS=['dolly','pan','sobe','dolly','orbita'];
falas.forEach((f,k)=>{const C=CENAS[f.cena]||{itens:[],vis:'',emo:''}, fim=k+1<falas.length?falas[k+1].ini:TL.duracao, d=fim-f.ini, n=Math.max(1,Math.round(d/SHOT));
  const t=norm(f.texto), nums=numeros(f.texto);
  // casa um "Texto na tela" da cena com esta fala (mesmo número ou palavra forte), na ordem do roteiro
  const item=ITEM.has(k)?ITEM.get(k):null;
  const selo=C.itens.find(x=>SELO_RE.test(x)), primeiraDaCena=!falas[k-1]||falas[k-1].cena!==f.cena;
  const FIG=['lucia','henrique','bia','tiago','marcao','jairo','rosa','motoboy','pai'];
  const falante=f.quem&&f.quem!=='carlos'&&FIG.includes(f.quem)?f.quem:null; // quem fala (tag [VOZ:] do roteiro)
  const outro=falante||achar(ELENCO,t), exprF=achar(EXPR,t)||EMO_SC[norm(C.emo).split(/\s|→/)[0]]||'neutro', emo=achar(EMOJI,t);
  const cen=lugar(C.vis), noite=/noite|madrugada/.test(norm(C.vis));
  const base=()=>({tipo:'personagem',quem:'carlos',expr:exprF,cenario:cen,luz:noite?'noite':'dia',mov:MOVS[movI++%MOVS.length]});
  for(let s=0;s<n;s++){const t0=f.ini+s*d/n, t1=f.ini+(s+1)*d/n; let p;
    const infoAqui=item!==null&&(n===1||s===1);
    if(infoAqui) p={tipo:'info',...grafico(C.itens[item])};
    else if(s>=1&&emo&&!item&&s===1) p={tipo:'info',grafico:{tipo:'icone',icone:emo,tam:320}};
    else {p=base(); if(falante&&s===0){p.quem=falante;p.expr=achar(EXPR,t)||'falando'} else if(outro&&outro!=='carlos'){ if(s%2===0){p.com=outro;p.expr2=s===0?'neutro':exprF} else {p.quem=outro;p.expr=exprF==='animado'?'feliz':'neutro'} }
      else if(emo&&s===0&&n===1) p.icone=emo;
      if(f.quem==='banco'&&s===0) p.icone='🏦'; // o banco fala como instituição: ícone, não boneco
      if(s>0) p.expr=p.expr==='neutro'?'pensativo':p.expr; }
    if(primeiraDaCena&&s===0&&selo&&p.tipo==='personagem') p.selo=selo;
    if(f.cena>=revela) p.placar={pago:placar.pago,total:placar.divida_total,meses:placar.meses_restantes,caixa:ate(CX,f.cena),patrimonio:ate(PT,f.cena)};
    {const d=ate(DIA,f.cena); if(d!=null) p.dia=d;
     if(PRZ[f.cena]!=null){if(!(f.cena in INI))INI[f.cena]=t0; p.cronometro={de:PRZ[f.cena],desde:+INI[f.cena].toFixed(3)}}}
    p.t0=+t0.toFixed(3); p.t1=+t1.toFixed(3); p.fala=f.texto; p.id=`${f.cena}.${f.i}.${s}`;
    Object.assign(p,dir[`${f.cena}.${f.i}`]||{},dir[p.id]||{}); planos.push(p);}
});
// ---------- storyboard: enquadramento como num filme (método cinematography-basics do script-weaver, MIT) ----------
// Plano GERAL abre cada cena (mostra onde estamos), MÉDIO conduz, CLOSE com câmera empurrando nos picos de emoção.
// Pelo menos 3 tamanhos por cena; nunca o mesmo tamanho 3 vezes seguidas. direcao.json pode forçar 'enq' por plano.
const ENQ={geral:{escala:1.3,y:900,forca:.25},medio:{escala:1.85},close:{escala:2.5,y:1130,mov:'dolly',forca:.6}};
const PICO=new Set(['desesperado','surpreso','triste','bravo','preocupado','determinado','exausto','envergonhado','rindo']);
// com apresentação: o primeiro plano depois dela nunca é contador em fundo azul; vira o Carlos na cena (mesmo tempo)
if(TL.intro){const p1=planos.find(p=>p.tipo==='info'&&p.t0<=TL.intro.fim+.5); if(p1){ delete p1.grafico; delete p1.titulo; p1.tipo='personagem'; p1.quem='carlos'; p1.expr='preocupado'; }}
{let ult=[], cenaA=null;
 for(const p of planos){ if(p.tipo!=='personagem'||p.com) {ult=[];continue}
   const cena=p.id.split('.')[0]; let e=p.enq;
   if(!e){ if(cena!==cenaA) e='geral'; else if(PICO.has(p.expr)&&!p.icone) e='close'; else e='medio';
     if(ult.length>=2&&ult.slice(-2).every(x=>x===e)) e=e==='medio'?(p.icone?'geral':'close'):'medio'; }
   if(p.icone&&e==='close') e='medio'; // ícone ao lado precisa de espaço
   cenaA=cena; ult.push(e); Object.assign(p,ENQ[e],{enq:e});}
}
// abertura da série nos primeiros ~2 s (o gancho com número vem logo depois)
// apresentação do Carlos (motor/intro_ep.py): plano próprio, fundo branco, antes de tudo; o episódio começa depois dela
const SH=TL.intro?TL.intro.fim:0;
// com apresentação, o episódio começa logo depois dela (sem o cartão azul de abertura)
const ab=TL.intro?0:Math.min(2.2,planos[0].t1-.3); planos[0].t0=+(SH+ab).toFixed(3);
if(!TL.intro) planos.unshift({tipo:'abertura',rotulo:'EPISÓDIO',dia:N,total:N,sub:'ROTA DO EMPREENDEDOR',t0:SH,t1:+(SH+ab).toFixed(3),fala:'',id:'abertura'});
if(TL.intro) planos.unshift({tipo:'personagem',quem:'carlos',expr:'falando',cenario:'branco',mov:'parado',t0:0,t1:SH,fala:'',id:'intro'});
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
