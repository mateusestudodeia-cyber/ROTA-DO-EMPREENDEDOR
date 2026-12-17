// Motor de render: planilha de cenas (episodios/epXX/cenas.js) + timeline da voz -> MP4 (CPU, Playwright + FFmpeg).
// Uso: node motor/render.js ep01 [inicioFrame fimFrame saida.mp4] | node motor/render.js ep01 --cues | --quadros t1,t2,...
const fs=require('fs'), path=require('path'), {spawn}=require('child_process');
const {figura}=require('../biblioteca/personagens');
const {P,painel,balaoFala,T}=require('../biblioteca/cenarios');
const EP=process.argv[2], BASE=`/home/user/estudio/episodios/${EP}`, BUILD=`${BASE}/build`;
const TL=JSON.parse(fs.readFileSync(`${BUILD}/timeline.json`));
// boca do personagem só se mexe enquanto a voz dele está tocando, e PARA em cada pausa da voz (vírgulas, respiros):
// os intervalos de voz vêm da energia do próprio áudio (falas do personagem + apresentação do Carlos).
const {spawnSync}=require('child_process');
function intervalosVoz(arq,off){
  if(!arq||!fs.existsSync(arq)) return null;
  const r=spawnSync('ffmpeg',['-v','error','-i',arq,'-f','s16le','-ac','1','-ar','16000','-'],{maxBuffer:1<<28});
  if(r.status!==0||!r.stdout.length) return null;
  const x=new Int16Array(r.stdout.buffer,r.stdout.byteOffset,Math.floor(r.stdout.length/2)), J=320, n=Math.floor(x.length/J), e=[];
  for(let i=0;i<n;i++){let s2=0;for(let k=0;k<J;k++){const v=x[i*J+k]/32768;s2+=v*v;} e.push(Math.sqrt(s2/J));}
  const thr=Math.max(0.01,0.12*Math.max(...e)), PAUSA=0.12/0.02, out=[]; let ini=-1,gap=0;
  for(let i=0;i<=n;i++){const on=i<n&&e[i]>=thr;
    if(on){if(ini<0)ini=i;gap=0;} else if(ini>=0){gap++; if(gap>=PAUSA||i>=n){if((i-gap+1-ini)>=3) out.push([off+ini*0.02,off+(i-gap+1)*0.02]);ini=-1;gap=0;}}}
  return out;
}
const BOCA=[]; // {quem,ini,fim}
const NARR=process.env.NARRADOR||null; // vídeos curtos: o próprio Carlos narra (NARRADOR=carlos), então a boca dele acompanha a narração
(TL.falas||[]).filter(f=>f.quem||NARR).forEach(f=>{const q=f.quem||NARR, iv=intervalosVoz(f.arquivo,f.ini); if(iv) iv.forEach(([a,b])=>BOCA.push({quem:q,ini:a,fim:b})); else BOCA.push({quem:q,ini:f.ini,fim:f.fim});});
if(TL.intro){const iv=intervalosVoz(TL.intro.arquivo,TL.intro.ini); if(iv) iv.forEach(([a,b])=>BOCA.push({quem:'carlos',ini:a,fim:b})); else BOCA.push({quem:'carlos',ini:TL.intro.ini,fim:TL.intro.fim-0.6});}
// na apresentação do Carlos a boca é a de falar (fechada nas pausas, aberta na voz), qualquer que seja a expressão da cena
const exprDe=(q,e,t)=>(TL.intro&&q==='carlos'&&t<TL.intro.fim)?'falando':e;
const falaAgora=(q,t)=>BOCA.some(f=>f.quem===q&&t>=f.ini&&t<f.fim);
const FPS=30, W=1920, H=1080, CREAM='#FAF7F0';
// Episódios a partir do EP03 usam o modo dinâmico (câmera automática e personagens sempre em movimento).
const DINAMICO=process.env.DINAMICO!=='0'; // padrão: modo dinâmico (DINAMICO=0 desliga: versão 1 do EP01)
// Estilo v2 (a partir do EP03): legenda com palavra-chave colorida, marca fixa e fundo animado nas cenas que pedem. ESTILO=v1|v2 força.
const NUMEP=(EP.match(/^ep(\d+)/)||[])[1];
const V2=process.env.ESTILO?process.env.ESTILO==='v2':(NUMEP?parseInt(NUMEP,10)>=3:false);
const S2=require('../biblioteca/serie');
const M=require('../biblioteca/movimento'); // curvas bézier do estilo (pico, freio, estalo, passa…)
// CAMADAS=base: o render NÃO desenha textos de destaque, contadores, legenda nem marca. Esses itens vão para a camada de edição (HyperFrames),
// gerada do MESMO cenas.js por motor/hf_edicao.js. Cada elemento é desenhado em um lugar só (nada em duplicidade).
const BASE_ONLY=process.env.CAMADAS==='base';
const SEM_LEG=process.env.SEM_LEGENDA==='1'; // vídeos curtos: a legenda palavra por palavra é desenhada depois, na versão vertical (motor/curto.py)
// ---------- API de tempo para a planilha ----------
const porCena={}; TL.falas.forEach(f=>(porCena[f.cena]=porCena[f.cena]||[]).push(f));
const cenasIds=Object.keys(porCena).map(Number).sort((a,b)=>a-b);
const ini=c=>porCena[c][0].ini-(c===cenasIds[0]?porCena[c][0].ini:0.25);
const fim=c=>{const k=cenasIds.indexOf(c);return k<cenasIds.length-1?ini(cenasIds[k+1]):TL.duracao;};
const api={T:(c,i,dt=0)=>porCena[c][Math.min(i,porCena[c].length-1)].ini+dt, F:(c,i,dt=0)=>porCena[c][Math.min(i,porCena[c].length-1)].fim+dt, ini, fim, n:c=>porCena[c].length};
const CENAS=require(`${BASE}/cenas.js`)(api);
// ---------- utilidades ----------
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), io=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const back=t=>{t=cl(t);const c=1.7;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
const hash=s=>{let h=0;for(const ch of String(s))h=(h*31+ch.charCodeAt(0))|0;return Math.abs(h)};
function tween(kf,t,def){ // keyframes [{t,...valores,dur?}] -> valores interpolados
  if(!kf||!kf.length) return def; let cur={...def,...kf[0]};
  for(let k=1;k<kf.length;k++){const a=kf[k];if(t<a.t)break;const d=a.dur??.6;const u=M.ease(a.e||'pico',(t-a.t)/d);
    const nx={...cur};for(const key in a){if(['t','dur'].includes(key))continue;if(typeof a[key]==='number')nx[key]=cur[key]+(a[key]-cur[key])*u;else nx[key]=u>=.5?a[key]:cur[key];}
    if(u>=1)Object.assign(cur,a);else return nx;}
  return cur;
}
function entrada(el,t){ // retorna {s,dx,dy,op}
  const u=t-el.t0, a=el.anim||'pop';
  if(a==='pop'){return {s:M.popIcone(t,el.t0,.24),dx:0,dy:0,op:cl(u/.05)}}
  if(a==='slam'){return {s:2.4-1.4*M.anim(t,el.t0,.18,'estalo'),dx:0,dy:0,op:cl(u/.06)}}
  if(a==='fade'){return {s:1,dx:0,dy:0,op:M.anim(t,el.t0,.35,'sai')}}
  if(a==='cair'){const k=M.anim(t,el.t0,.4,'freio');return {s:1,dx:0,dy:-900*(1-k),op:1}}
  if(a==='esq'||a==='dir'){const k=M.anim(t,el.t0,.45,'pico');return {s:1,dx:(a==='esq'?-1:1)*1400*(1-k),dy:0,op:1}}
  if(a==='subir'){const k=M.anim(t,el.t0,.4,'freio');return {s:1,dx:0,dy:300*(1-k),op:cl(u/.2)}}
  return {s:1,dx:0,dy:0,op:1};
}
function saida(el,t){if(el.t1==null||el.sai==null)return 1;const u=(el.t1-t);return el.sai==='fade'?cl(u/.3):1;}
// ---------- desenho de elementos ----------
function desenha(el,t){
  if(t<el.t0||(el.t1!=null&&t>=el.t1)) return '';
  if(BASE_ONLY&&(el.tipo==='txt'||el.tipo==='contador')) return '';
  const e=entrada(el,t), mv=tween(el.mov,t,{x:el.x||0,y:el.y||0,s:el.s||1,rot:el.rot||0});
  let body='';
  if(el.tipo==='fig'){
    let st={pose:el.pose||'em_pe',expr:el.expr||'neutro'},prev=null,tc=-9;
    (el.estados||[]).forEach(s=>{if(t>=s.t){prev=st;st={...st,...s};tc=s.t}});
    const k=prev&&prev.pose!==st.pose?M.anim(t,tc,.32,'pico_suave'):1;
    let pose=prev&&k<1?prev.pose:st.pose, pose2=prev&&k<1?st.pose:null, bob=0;
    if(el.andar&&t>=el.andar[0]&&t<el.andar[1]){const c=(t*2.2)%1;pose='andando_a';pose2='andando_b';const ph=c<.5?c*2:2-c*2;bob=-Math.abs(Math.sin(t*Math.PI*2.2))*6;
      return wrap(figura({tipo:el.quem,pose,pose2,t:io(ph),expr:exprDe(el.quem,st.expr,t),bob,espelhar:el.espelhar,tempo:t,fala:falaAgora(el.quem,t)}));}
    if(st.pular){bob=-Math.abs(Math.sin(t*12))*14}
    else bob+=M.respira(t,el.quem+el.x)*2.2; // respiração: período 3,4 s
    const pisc=M.piscando(t,el.quem+el.x);
    if(st.treme) bob+=Math.sin(t*60)*1.5;
    body=figura({tipo:el.quem,pose,pose2,t:k,fala:falaAgora(el.quem,t),expr:exprDe(el.quem,st.expr,t),bob,espelhar:el.espelhar,piscar:pisc&&!['rindo','desesperado','cansado'].includes(st.expr),inclinar:st.inclinar||0,tempo:t,objetoMao:st.mao?(P[st.mao]?`<g transform="scale(.35)">${P[st.mao]({})}</g>`:st.mao):''});
  } else if(el.tipo==='prop'){ body=(P[el.nome]||(()=>''))(typeof el.args==='function'?el.args(t):(el.args||{})); }
  else if(el.tipo==='txt'){
    let txt=el.txt; if(el.anim==='digitar'){const n=Math.floor(cl((t-el.t0)/(el.dur||1.2))*txt.length);txt=txt.slice(0,n)+(n<el.txt.length&&Math.floor(t*8)%2?'|':'');}
    const sz=el.sz||90; body=`<text x="0" y="0" font-family="DejaVu Sans,sans-serif" font-weight="900" font-size="${sz}" fill="${el.cor||'#1A1A1A'}" text-anchor="middle" stroke="${el.contorno||CREAM}" stroke-width="${sz/7}" paint-order="stroke">${txt}</text>`;
  } else if(el.tipo==='balao'){ body=balaoFala({txt:el.txt,cauda:el.cauda||'esq'}); }
  else if(el.tipo==='painel'){ const n=el.linhasT?el.linhasT.filter(x=>t>=x).length:99; body=painel({...el,n}); }
  else if(el.tipo==='contador'){ const u=M.anim(t,el.ti??el.t0,el.dur||2,'freio'); const v=el.de+(el.ate-el.de)*u;
    const s=el.fmt==='brl'?'R$ '+v.toLocaleString('pt-BR',{minimumFractionDigits:el.dec??0,maximumFractionDigits:el.dec??0}):Math.round(v).toLocaleString('pt-BR');
    const sz=el.sz||140; body=`<text x="0" y="0" font-family="DejaVu Sans,sans-serif" font-weight="900" font-size="${sz}" fill="${el.cor||'#1A1A1A'}" text-anchor="middle" stroke="${el.contorno||CREAM}" stroke-width="${sz/7}" paint-order="stroke">${(el.pre||'')+s+(el.suf||'')}</text>`; }
  else if(el.tipo==='notifs'){ const n=Math.floor(cl((t-el.t0)/(el.dur||2))*(el.n||12)); body=[...Array(n)].map((_,i)=>`<g transform="translate(${(hash(i)%60)-30},${-i*34})"><rect x="-260" y="-40" width="520" height="70" rx="14" fill="#fff" stroke="#1A1A1A" stroke-width="5"/><circle cx="-215" cy="-5" r="18" fill="${el.cor||'#3FA34D'}"/><text x="-180" y="6" font-family="DejaVu Sans" font-size="26" font-weight="700">${(el.txt||'Novo pedido')}${el.num?` #${i+1}`:''}</text></g>`).join(''); }
  else if(el.tipo==='svg'){ body=typeof el.svg==='function'?el.svg(t):el.svg; }
  function wrap(b){return `<g transform="translate(${(mv.x+e.dx).toFixed(1)},${(mv.y+e.dy).toFixed(1)}) rotate(${mv.rot}) scale(${(mv.s*e.s).toFixed(3)})" opacity="${(e.op*saida(el,t)).toFixed(2)}">${b}</g>`}
  if(el.tipo==='fig') return wrap(body);
  return wrap(body);
}
// ---------- quadro ----------
const SEM=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const VERM=new Set('perdeu perda perdas prejuizo erro errou erros quebrou quebrar divida dividas zero caro fiado vermelho faltaram falta problema medo risco sumiu pior culpa'.split(' '));
const VERD=new Set('lucro ganhou ganho ganhar venda vendas sobrou sobraram acertou acerto economizou pagou pix entrou entraram certo certa conta'.split(' '));
const NUMW=new Set('dois tres quatro cinco seis sete oito nove dez onze doze treze quatorze quinze dezesseis dezessete dezoito dezenove vinte trinta quarenta cinquenta sessenta setenta oitenta noventa cem cento duzentos duzentas trezentos trezentas quatrocentos quatrocentas quinhentos seiscentos setecentos oitocentos novecentos mil reais real centavos'.split(' '));
// Cores semânticas medidas na referência (biblioteca/referencias/dia1_30dias): vermelho = problema, amarelo = número/meta,
// verde = solução, azul = tema/explicação. Valem só no estilo v2; o v1 mantém as cores antigas.
const AZUL=new Set('custo custos preco precos margem caixa cnpj cpf contrato contratos juros estoque fluxo cliente clientes fornecedor nota fiscal capacidade gargalo processo planilha meta prazo banco credito cartao aluguel salario imposto impostos marmita marmitas'.split(' '));
const COR_V2={verm:'#F84038',amar:'#F8D008',verd:'#30C850',azul:'#40C0F8'};
// cor da legenda por personagem que fala (uma cor fixa por personagem, em todos os episódios). Carlos e narrador ficam brancos.
// Cores escolhidas para não repetir as de palavra-chave (vermelho, amarelo, verde, azul).
const COR_FALA={henrique:'#C58BFF',jairo:'#FF9F40',tiago:'#FF7AC6',rafa:'#5EEAD4',banco:'#9CA3FF',pai:'#FFB4A2',lucia:'#F0ABFC',bia:'#A7F3D0',atendente:'#FDBA74',marina:'#7DD3FC',marcao:'#D9F99D',rosa:'#F9A8D4'};
const corFala=q=>(q&&COR_FALA[q])||'#FFFFFF';
function corPalavra(w){const k=SEM(w.replace(/[^\p{L}\p{N}$]/gu,''));if(!k)return null;
  const X=global.__CORES_EXTRA;if(X)for(const w0 in X)if(SEM(w0)===k)return COR_V2[X[w0]]||X[w0];
  if(/\d/.test(k)||k==='r$'||NUMW.has(k))return V2?COR_V2.amar:'#F6D776';if(VERM.has(k))return V2?COR_V2.verm:'#FF5A3C';if(VERD.has(k))return V2?COR_V2.verd:'#5BD66B';if(V2&&AZUL.has(k))return COR_V2.azul;return null;}
const esc2=x=>x.replace(/&/g,'&amp;').replace(/</g,'&lt;');
function legenda(t){
  const I=TL.intro; // apresentação do Carlos: legenda própria, cor do Carlos (branca)
  if(I&&t<I.fim) return legendaFala({texto:I.texto,ini:I.ini,fim:I.fim,quem:'carlos',enfase:false},t);
  const f=TL.falas.find(x=>t>=x.ini-.05&&t<=x.fim+.15); if(!f) return '';
  return legendaFala(f,t);
}
function legendaFala(f,t){
  let txt=f.texto.replace(/^—\s*/,'— '); const MAX=V2?52:46; // v2: até 2 linhas de ~26 caracteres, como na referência
  if(txt.length>MAX+6){const pcs=[],np=Math.ceil(txt.length/MAX),alvo=txt.length/np;let acc='';for(const w of txt.split(' ')){const c=(acc+' '+w).trim();if(acc&&pcs.length<np-1&&(c.length>MAX||Math.abs(acc.trim().length-alvo)<Math.abs(c.length-alvo))){pcs.push(acc.trim());acc=w}else acc=c}pcs.push(acc.trim());
    const fr=cl((t-f.ini)/(f.fim-f.ini));let soma=0,tot=pcs.reduce((a,b)=>a+b.length,0);txt=pcs[pcs.length-1];var ini=f.ini;
    for(const pc of pcs){const ant=soma;soma+=pc.length;if(fr<=soma/tot){txt=pc;ini=f.ini+(f.fim-f.ini)*ant/tot;break}}}
  const k=cl((t-f.ini)/.1), t0leg=typeof ini==='number'?ini:f.ini;
  if(V2){ // maiúsculas, negrito, contorno preto grosso, palavra-chave colorida por significado, terço inferior
    const T=txt.toUpperCase(), ts=T.split(' ').map(w=>{const c=corPalavra(w);return `<tspan fill="${c||(f.enfase?'#F6D776':'#FFFFFF')}">${esc2(w)}</tspan>`}).join('<tspan> </tspan>');
    // padrão da referência: fonte condensada (Anton), contorno preto grosso + sombra, pop de 40%→100% em 4 quadros a cada pedaço novo
    const sc=M.popLegenda(t,t0leg);
    // quebra em 2 linhas equilibradas quando passa de 26 caracteres
    const ws=T.split(' '); let linhas=[T];
    if(T.length>26){let best=null;for(let i=1;i<ws.length;i++){const a=ws.slice(0,i).join(' '),b=ws.slice(i).join(' '),d=Math.max(a.length,b.length);if(!best||d<best[0])best=[d,a,b]}linhas=[best[1],best[2]]}
    const lin=(L,y)=>{const sp=L.split(' ').map(w=>{const c=corPalavra(w);return `<tspan fill="${c||(f.enfase?COR_V2.amar:corFala(f.quem))}">${esc2(w)}</tspan>`}).join('<tspan> </tspan>');
      return `<text y="${y+6}" x="5" font-family="Anton,DejaVu Sans Condensed,sans-serif" font-size="82" text-anchor="middle" fill="#000" opacity=".35" letter-spacing="1.5">${esc2(L)}</text><text y="${y}" font-family="Anton,DejaVu Sans Condensed,sans-serif" font-size="82" text-anchor="middle" stroke="#000" stroke-width="13" stroke-linejoin="round" paint-order="stroke" fill="#FFFFFF" letter-spacing="1.5">${sp}</text>`};
    const ys=linhas.length>1?[-46,46]:[0];
    return `<g transform="translate(960,${linhas.length>1?880:905}) scale(${sc.toFixed(3)})">${linhas.map((L,i)=>lin(L,ys[i])).join('')}</g>`;}
  const cor=f.enfase?'#F6D776':corFala(f.quem), w=Math.min(1840,txt.length*25+80);
  return `<g transform="translate(960,1010)" opacity="${k}"><rect x="${-w/2}" y="-50" width="${w}" height="70" rx="14" fill="#1A1A1A" opacity=".82"/><text y="-2" font-family="DejaVu Sans" font-weight="800" font-size="42" text-anchor="middle" fill="${cor}">${txt.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</text></g>`;
}
function quadro(t){
  const c=CENAS.find(s=>t>=s.t0&&t<s.t1)||CENAS[CENAS.length-1];
  let cam=tween(c.cam,t,{s:1,x:960,y:540});
  if(DINAMICO&&!c.cam&&!c.fundo3d){const fs=TL.falas.filter(f=>f.ini>=c.t0&&f.ini<c.t1);const k=fs.filter(f=>t>=f.ini).length;
    const alvo=[1,1.07,1.13,1.05][k%4], ant=[1,1.07,1.13,1.05][(k+3)%4], f0=fs[k-1]; const u=f0?M.anim(t,f0.ini,.15,'estalo'):1;
    cam={s:ant+(alvo-ant)*u,x:960+((k%3)-1)*40,y:540};} const drift=c.fundo3d?1:1+.015*M.ease('geo',(t-c.t0)/Math.max(1,c.t1-c.t0));
  let sx=0,sy=0;(c.shake||[]).forEach(s=>{const k=cl(1-(t-s.t)/(s.dur||.4));if(t>=s.t&&k>0){sx+=Math.sin(t*90)*s.amp*k;sy+=Math.cos(t*77)*s.amp*k}});
  let fundo=c.fundo||CREAM;(c.fundos||[]).forEach(f=>{if(t>=f.t)fundo=f.cor});
  const filtro=(c.filtros||[]).find(f=>t>=f.t0&&t<f.t1); const ftag=filtro?`filter="url(#${filtro.tipo})"`:'';
  let tr=''; const u=t-c.t0;
  if(c.trans==='whoosh'&&u<.3) tr=`translate(${(1-io(u/.3))*W},0)`;
  const itens=c.itens.map(el=>desenha(el,t)).join('');
  const fixos=(c.fixos||[]).map(el=>desenha(el,t)).join('');
  const chao=(c.chao===null||(c.fundo3d&&c.chao===undefined))?'':`<line x1="-3000" y1="${c.chao||910}" x2="5000" y2="${c.chao||910}" stroke="#1A1A1A" stroke-width="6"/>`;
  let flash=0;(c.flash||[]).forEach(ft=>{if(t>=ft&&t<ft+.1)flash=1-(t-ft)/.1});
  const preto=c.trans==='preto'&&u<.35?1-u/.35:0;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>
<filter id="pb"><feColorMatrix type="saturate" values="0"/></filter>
<filter id="sepia"><feColorMatrix type="matrix" values=".39 .77 .19 0 0 .35 .69 .17 0 0 .27 .53 .13 0 0 0 0 0 1 0"/></filter></defs>
${c.fundo3d?'':`<rect width="${W}" height="${H}" fill="${fundo}"/>`}
${c.fundoAnimado&&!c.fundo3d?`<g>${S2.gradeAnimada(t,typeof c.fundoAnimado==='object'?c.fundoAnimado:{})}</g>`:''}
<g ${ftag}><g transform="${tr}"><g transform="translate(${960+sx},${540+sy}) scale(${(cam.s*drift).toFixed(4)}) translate(${-cam.x},${-cam.y})"><g id="ancora">${chao}${itens}</g></g>${fixos}</g></g>
${flash?`<rect width="${W}" height="${H}" fill="#fff" opacity="${flash.toFixed(2)}"/>`:''}${preto?`<rect width="${W}" height="${H}" fill="#000" opacity="${preto.toFixed(2)}"/>`:''}
${(BASE_ONLY||SEM_LEG)?'':legenda(t)}${V2&&!BASE_ONLY&&!SEM_LEG?S2.marca():''}</svg>`;
}
// Cenário 3D por trás dos personagens 2D (biblioteca/cenario3d.js): c.fundo3d={cena:'cozinha'|'quarto',mov:'dolly'|'pan'|'orbita'|'sobe'|'parado',luz:'dia'|'noite'}.
function g3d(t){const c=CENAS.find(s=>t>=s.t0&&t<s.t1)||CENAS[CENAS.length-1]; if(!c.fundo3d) return null;
  return {...c.fundo3d,u:t-c.t0,dur:c.fundo3d.dur||(c.t1-c.t0)};}
const USA3D=CENAS.some(c=>c.fundo3d);
const TEXTURA=V2&&!BASE_ONLY&&process.env.TEXTURA!=='0';
// ---------- saídas ----------
const modo=process.argv[3];
if(modo==='--cues'){ // efeitos sonoros e trilha por cena, para o mixer
  const sfx=[],trilha=[];CENAS.forEach(c=>{(c.sfx||[]).forEach(s=>{if(s)sfx.push(s)});trilha.push({t0:c.t0,t1:c.t1,faixa:c.trilha??null,vol:c.vol??1,silencios:c.silencios||[]})});
  fs.writeFileSync(`${BUILD}/cues.json`,JSON.stringify({duracao:TL.duracao,sfx,trilha},null,1));console.log('cues ok',sfx.length,'sfx');process.exit(0);
}
(async()=>{
  const {chromium}=require('playwright'); const b=await chromium.launch(); const p=await b.newPage({viewport:{width:W,height:H}});
  const anton=fs.readFileSync(path.join(__dirname,'../biblioteca/fontes/Anton-Regular.ttf')).toString('base64');
  const mao=fs.readFileSync(path.join(__dirname,'../biblioteca/fontes/PatrickHand-Regular.ttf')).toString('base64');
  await p.setContent(`<style>@font-face{font-family:Anton;src:url(data:font/ttf;base64,${anton})}@font-face{font-family:Mao;src:url(data:font/ttf;base64,${mao})}</style><body style="margin:0;background:#000"><canvas id="c3" width="${W}" height="${H}" style="position:absolute;left:0;top:0;display:none"></canvas><div id="r" style="position:absolute;left:0;top:0"></div><div id="grao" style="position:absolute;left:0;top:0;width:${W}px;height:${H}px;pointer-events:none;mix-blend-mode:overlay;opacity:.10;display:none"></div><div id="vinheta" style="position:absolute;left:0;top:0;width:${W}px;height:${H}px;pointer-events:none;background:radial-gradient(ellipse at 50% 46%,rgba(0,0,0,0) 58%,rgba(0,0,0,.22) 100%);display:none"></div></body>`);
  // Textura do estilo (v2): grão de filme animado (muda a cada quadro) + vinheta suave. TEXTURA=0 desliga.
  if(TEXTURA) await p.evaluate(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),im=x.createImageData(256,256);
    for(let i=0;i<im.data.length;i+=4){const v=128+(Math.random()-.5)*255;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}x.putImageData(im,0,0);
    const g=document.getElementById('grao');g.style.backgroundImage=`url(${c.toDataURL()})`;g.style.display='block';document.getElementById('vinheta').style.display='block'});
  await p.evaluate(()=>Promise.all([document.fonts.load('82px Anton'),document.fonts.load('60px Mao')]));
  if(USA3D){await p.addScriptTag({path:path.join(__dirname,'../biblioteca/vendor/three-0.158.0.min.js')});await p.addScriptTag({path:path.join(__dirname,'../biblioteca/movimento.js')});await p.addScriptTag({path:path.join(__dirname,'../biblioteca/cenario3d.js')});}
  const shot=async t=>{await p.evaluate(([s,g])=>{const c3=document.getElementById('c3');let an=null;if(g){c3.style.display='block';an=window.C3D.desenhar(g)}else c3.style.display='none';document.getElementById('r').innerHTML=s;
    if(window.__gr!==undefined||document.getElementById('grao').style.display==='block'){window.__gr=((window.__gr||0)+1)%97;const g=document.getElementById('grao');g.style.backgroundPosition=`${(window.__gr*137)%256}px ${(window.__gr*71)%256}px`}
    if(an){const el=document.getElementById('ancora');if(el)el.setAttribute('transform',`translate(${an.x},${an.y}) scale(${an.k}) translate(${-an.x0},${-an.y0})`)}},[quadro(t),g3d(t)]);return p.screenshot({type:'jpeg',quality:92});};
  if(modo==='--quadros'){ // contact sheet de QA
    const ts=process.argv[4].split(',').map(Number); for(const [i,t] of ts.entries()) fs.writeFileSync(`${BUILD}/qa_${String(i).padStart(2,'0')}.jpg`,await shot(t)); await b.close(); return; }
  const N=Math.ceil(TL.duracao*FPS), f0=+(process.argv[3]||0), f1=+(process.argv[4]||N), out=process.argv[5]||`${BUILD}/video.mp4`;
  const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate',String(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p',out]);
  for(let f=f0;f<f1;f++){const buf=await shot(f/FPS); if(!ff.stdin.write(buf)) await new Promise(r=>ff.stdin.once('drain',r));}
  ff.stdin.end(); await new Promise(r=>ff.on('close',r)); await b.close(); console.log('ok',out,f1-f0,'quadros');
})();
