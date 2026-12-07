// Elementos de série (estilo v2, a partir do EP03): selos de texto, título de topo, cartão e placar da série,
// missão, checklist animado, relógio animado e fundo animado. Tudo em SVG, roda em CPU.
// Uso em cenas.js: const S2=require('../../biblioteca/serie'); a.fixos.push(S2.selo('R$ 19',960,300,t0,t1));
const INK='#1A1A1A', RED='#E4572E', GOLD='#F6D776', GREEN='#3FA34D', TEAL='#1E88A8', CREAM='#FAF7F0', NAVY='#22293D';
const FONTE='DejaVu Sans,sans-serif';
const M=require('./movimento');
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), io=t=>M.ease('pico_suave',t);
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const brl=n=>'R$ '+Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const item=(t0,t1,fn)=>({tipo:'svg',t0,t1,anim:'none',svg:t=>fn(t,cl((t-t0)/Math.max(.001,t1-t0)))});

// Selo: pílula com fundo colorido e borda, perto do objeto que descreve (1 a 3 palavras).
const selo=(txt,x,y,t0,t1,{bg=NAVY,cor=GOLD,borda=GOLD,sz=54,rot=0}={})=>item(t0,t1,(t,u)=>{
  const e=M.popIcone(t,t0,.24), w=String(txt).length*sz*.74+80, h=sz+34;
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${e.toFixed(3)})"><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="${h/2}" fill="${bg}" stroke="${borda}" stroke-width="6"/><text y="${sz*.35}" font-family="${FONTE}" font-weight="900" font-size="${sz}" fill="${cor}" text-anchor="middle">${esc(txt)}</text></g>`});

// Título pequeno no topo da cena explicativa ("MISSÃO 1", "PELE"), separado da legenda de baixo.
const tituloTopo=(txt,t0,t1,{cor=TEAL,sz=58}={})=>item(t0,t1,(t)=>{
  const k=M.anim(t,t0,.3,'freio');
  return `<text x="960" y="${90-(1-k)*30}" opacity="${k}" font-family="${FONTE}" font-weight="900" font-size="${sz}" fill="${cor}" text-anchor="middle" stroke="${INK}" stroke-width="${sz/9}" paint-order="stroke">${esc(txt)}</text>`});

// Anel de progresso (usado no cartão e no placar). prog de 0 a 1.
const anel=(cx,cy,r,prog,{cor=TEAL,n=60,larg=14}={})=>{let s='';for(let i=0;i<n;i++){const a=-Math.PI/2+i*2*Math.PI/n,on=i/n<prog;
  s+=`<line x1="${cx+Math.cos(a)*(r-larg)}" y1="${cy+Math.sin(a)*(r-larg)}" x2="${cx+Math.cos(a)*r}" y2="${cy+Math.sin(a)*r}" stroke="${on?cor:'#4A5570'}" stroke-width="${on?9:6}" stroke-linecap="round"/>`}return s};

// Cartão de abertura da série (3 s): anel de progresso da dívida + número do episódio + frase de promessa.
const cartaoSerie=(t0,t1,{ep=3,pago=0,total=48000,meses=12,frase='',placar=true}={})=>item(t0,t1,(t)=>{
  // o anel gira até o fim em 0,6 s e volta ao progresso real em 0,6 s (efeito de "contagem" de abertura)
  const u=t-t0, fade=cl(1-(t-(t1-.3))/.3)*cl(u/.1), real=pago/total;
  const prog=u<.6?u/.6:(placar?1-(1-real)*io(cl((u-.6)/.6)):1-io(cl((u-.6)/.6))*.97), falta=total-pago;
  return `<g opacity="${fade}"><rect width="1920" height="1080" fill="${NAVY}"/>${anel(960,380,300,Math.max(.02,prog),{larg:22})}
  <text x="960" y="335" font-family="${FONTE}" font-weight="900" font-size="54" fill="${TEAL}" text-anchor="middle">EPISÓDIO</text>
  <text x="960" y="480" font-family="${FONTE}" font-weight="900" font-size="190" fill="#FFFFFF" text-anchor="middle">${ep}</text>
  ${placar?`<text x="960" y="745" font-family="${FONTE}" font-weight="900" font-size="68" fill="${GOLD}" text-anchor="middle">DÍVIDA ${brl(falta)}</text>
  <text x="960" y="815" font-family="${FONTE}" font-weight="900" font-size="54" fill="#FFFFFF" text-anchor="middle">FALTAM ${meses} MESES</text>`:''}
  ${frase?`<text x="960" y="880" font-family="${FONTE}" font-weight="800" font-size="42" fill="${GREEN}" text-anchor="middle">${esc(frase)}</text>`:''}</g>`});

// Placar pequeno e fixo no canto durante o episódio inteiro (dívida e prazo). Colocar em a.fixos de cada cena.
const placarCanto=(t0,t1,{pago=0,total=48000,meses=12,caixa=null,patrimonio=null}={})=>item(t0,t1,()=>{const extra=caixa!=null||patrimonio!=null, h=extra?118:64, sg=v=>(v<0?'−':'')+brl(Math.abs(v));
  let s=`<g transform="translate(30,26)"><rect width="430" height="${h}" rx="14" fill="${NAVY}" opacity=".88"/><text x="18" y="27" font-family="${FONTE}" font-weight="800" font-size="24" fill="${GOLD}">DÍVIDA ${brl(total-pago)}</text><text x="18" y="54" font-family="${FONTE}" font-weight="700" font-size="22" fill="#FFFFFF">FALTAM ${meses} MESES</text>`;
  if(caixa!=null) s+=`<text x="18" y="82" font-family="${FONTE}" font-weight="800" font-size="22" fill="#FFFFFF">CAIXA <tspan fill="${GREEN}">${sg(caixa)}</tspan></text>`;
  if(patrimonio!=null) s+=`<text x="18" y="108" font-family="${FONTE}" font-weight="800" font-size="22" fill="#FFFFFF">PATRIMÔNIO <tspan fill="${patrimonio<0?RED:GREEN}">${sg(patrimonio)}</tspan></text>`;
  return s+'</g>'});

// Missão numerada com meta mensurável: título no topo + selo da meta.
const missao=(n,meta,t0,t1,{cor=GOLD}={})=>[tituloTopo(`MISSÃO ${n}`,t0,t1,{cor}),selo(meta,960,190,t0+.25,t1,{bg:NAVY,cor:'#FFFFFF',borda:cor,sz:46})];

// Checklist animado: cada item entra com um ✔ a cada "passo" segundos. Fecho da lição.
const checklist=(itens,t0,{passo=.9,titulo='CHECKLIST'}={})=>{const t1=t0+itens.length*passo+2.2;
  return item(t0,t1,(t)=>{let s=`<rect x="560" y="170" width="800" height="${150+itens.length*95}" rx="26" fill="${NAVY}" stroke="${TEAL}" stroke-width="6"/><text x="960" y="250" font-family="${FONTE}" font-weight="900" font-size="54" fill="${GOLD}" text-anchor="middle">${esc(titulo)}</text>`;
    itens.forEach((tx,i)=>{const ti=t0+.2+i*passo; if(t<ti) return; const k=M.popIcone(t,ti,.24), y=330+i*95;
      s+=`<g opacity="${cl((t-ti)/.06)}" transform="translate(960,${y-14}) scale(${k.toFixed(3)}) translate(-960,${-(y-14)})"><circle cx="640" cy="${y-14}" r="30" fill="${GREEN}"/><path d="M626,${y-14} l10,12 l20,-24" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/><text x="700" y="${y}" font-family="${FONTE}" font-weight="800" font-size="46" fill="#FFFFFF">${esc(tx)}</text></g>`});
    return s})};

// Relógio animado: ponteiros giram de uma hora para outra (ex.: 22h30 → 6h30) com rótulo da hora.
const relogioAnimado=(x,y,t0,t1,{de=[22,30],ate=[6,30],cor=TEAL,rotulo=true}={})=>item(t0,t1,(t)=>{
  const k=M.anim(t,t0,1.2,'pico'); const hh=de[0]+((ate[0]+(ate[0]<de[0]?24:0))-de[0])*k, mm=de[1]+(ate[1]-de[1])*k;
  const ah=((hh%12)+mm/60)/12*2*Math.PI-Math.PI/2, am=mm/60*2*Math.PI-Math.PI/2;
  const hora=`${String(Math.floor(((hh%24)+24)%24)).padStart(2,'0')}:${String(Math.round(mm)%60).padStart(2,'0')}`;
  return `<g transform="translate(${x},${y})"><circle r="130" fill="${NAVY}" stroke="${cor}" stroke-width="10"/>
  <line x1="0" y1="0" x2="${Math.cos(ah)*70}" y2="${Math.sin(ah)*70}" stroke="#fff" stroke-width="12" stroke-linecap="round"/>
  <line x1="0" y1="0" x2="${Math.cos(am)*105}" y2="${Math.sin(am)*105}" stroke="${GOLD}" stroke-width="8" stroke-linecap="round"/>
  <circle r="10" fill="#fff"/>${rotulo?`<text y="200" font-family="${FONTE}" font-weight="900" font-size="54" fill="#FFFFFF" text-anchor="middle">${hora}</text>`:''}</g>`});

// Fundo animado em movimento contínuo (grade que desliza). Usado pelo render quando a cena define fundoAnimado.
const gradeAnimada=(t,{cor='rgba(255,255,255,.17)',esp=96,vx=16,vy=10}={})=>{const ox=(t*vx)%esp, oy=(t*vy)%esp; let s='';
  for(let x=-esp+ox;x<1920+esp;x+=esp) s+=`<line x1="${x}" y1="0" x2="${x}" y2="1080" stroke="${cor}" stroke-width="2"/>`;
  for(let y=-esp+oy;y<1080+esp;y+=esp) s+=`<line x1="0" y1="${y}" x2="1920" y2="${y}" stroke="${cor}" stroke-width="2"/>`; return s};

// Marca fixa do canal (canto), sempre visível a partir do EP03.
const marca=()=>`<text x="1890" y="1050" font-family="${FONTE}" font-weight="800" font-size="24" fill="#1A1A1A" opacity=".45" text-anchor="end">ROTA DO EMPREENDEDOR</text>`;

// ===== Elementos da referência "Dia 1/30" (biblioteca/referencias/dia1_30dias) =====
// pop: nasce pequeno e cresce, passando um pouco do tamanho final (0 → 1,12 → 1 em ~0,2 s).
const pop=(t,t0,d=.24)=>M.popIcone(t,t0,d);

// Etiqueta de preço riscada: "o caro não é a resposta". riscar=atraso do X (s).
const etiquetaRiscada=(txt,x,y,t0,t1,{rot=-8,riscar=.35,cor=GOLD}={})=>item(t0,t1,(t)=>{const e=pop(t,t0), k=cl((t-t0-riscar)/.25), w=String(txt).length*44+120;
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${e.toFixed(3)})"><path d="M${-w/2},-60 L${w/2},-60 L${w/2},60 L${-w/2},60 L${-w/2-50},0 Z" fill="${cor}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><circle cx="${-w/2-10}" cy="0" r="12" fill="${INK}"/>
  <text x="20" y="26" font-family="${FONTE}" font-weight="900" font-size="74" fill="${INK}" text-anchor="middle">${esc(txt)}</text>
  ${k>0?`<line x1="${-w/2+10}" y1="-46" x2="${-w/2+10+(w-20)*k}" y2="${-46+92*k}" stroke="${RED}" stroke-width="14" stroke-linecap="round"/>`:''}${k>=1?`<line x1="${w/2-10}" y1="-46" x2="${-w/2+10}" y2="46" stroke="${RED}" stroke-width="14" stroke-linecap="round" opacity="${cl((t-t0-riscar-.25)/.1)}"/>`:''}</g>`});

// Card com gráfico de barras que cresce barra por barra; a última pode ganhar destaque (verde ou vermelho).
const cardBarras=(titulo,valores,x,y,t0,t1,{w=620,h=420,destaque=GREEN,base='#4F8FA8',passo=.18,rotulos=null}={})=>item(t0,t1,(t)=>{const e=pop(t,t0), mx=Math.max(...valores), n=valores.length, bw=(w-80)/n*.68;
  let s=`<rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="26" fill="#0B3B6D" stroke="#7FD3F7" stroke-width="6"/><text y="${-h/2+62}" font-family="${FONTE}" font-weight="900" font-size="44" fill="#FFFFFF" text-anchor="middle">${esc(titulo)}</text>`;
  valores.forEach((v,i)=>{const k=M.anim(t,t0+.15+i*passo,.45,'freio'), bh=(h-150)*v/mx*k, bx=-w/2+40+i*(w-80)/n+((w-80)/n-bw)/2, ult=i===n-1;
    s+=`<rect x="${bx}" y="${h/2-30-bh}" width="${bw}" height="${bh}" rx="8" fill="${ult?destaque:base}"/>`;
    if(rotulos&&k>.9) s+=`<text x="${bx+bw/2}" y="${h/2-40-bh}" font-family="${FONTE}" font-weight="800" font-size="30" fill="#FFFFFF" text-anchor="middle">${esc(rotulos[i])}</text>`});
  return `<g transform="translate(${x},${y}) scale(${e.toFixed(3)})">${s}</g>`});

// Calendário com dia marcado (círculo que se desenha) e estrela pulsando. Prazo da dívida, dia da série.
const calendario=(titulo,dia,x,y,t0,t1,{dias=31,cor=RED,marcados=[]}={})=>item(t0,t1,(t)=>{const e=pop(t,t0), k=cl((t-t0-.35)/.35), p=1+.12*Math.sin((t-t0)*6);
  let s=`<rect x="-300" y="-250" width="600" height="500" rx="26" fill="#F5F4F7" stroke="${INK}" stroke-width="6"/><path d="M-300,-160 L-300,-224 Q-300,-250 -274,-250 L274,-250 Q300,-250 300,-224 L300,-160 Z" fill="${cor}" stroke="${INK}" stroke-width="6"/><text y="-187" font-family="${FONTE}" font-weight="900" font-size="48" fill="#FFFFFF" text-anchor="middle">${esc(titulo)}</text>`;
  for(let d=1;d<=dias;d++){const c=(d-1)%7, r=Math.floor((d-1)/7), dx=-240+c*80, dy=-100+r*72;
    s+=`<text x="${dx}" y="${dy}" font-family="${FONTE}" font-weight="800" font-size="34" fill="${marcados.includes(d)?GREEN:INK}" text-anchor="middle">${d}</text>`;
    if(d===dia&&k>0){const L=2*Math.PI*30; s+=`<circle cx="${dx}" cy="${dy-12}" r="30" fill="none" stroke="${cor}" stroke-width="6" stroke-dasharray="${L}" stroke-dashoffset="${L*(1-k)}" transform="rotate(-90 ${dx} ${dy-12})"/>`}}
  const est=(ex,ey,sz)=>`<path transform="translate(${ex},${ey}) scale(${(sz*p).toFixed(3)})" d="M0,-40 L10,-10 L40,0 L10,10 L0,40 L-10,10 L-40,0 L-10,-10 Z" fill="${GOLD}" stroke="${INK}" stroke-width="3"/>`;
  return `<g transform="translate(${x},${y}) scale(${e.toFixed(3)})">${s}${est(-285,-235,1.3)}${est(270,215,.9)}</g>`});

// "Proibido": círculo vermelho cortado sobre qualquer desenho (svg de um objeto já posicionado em 0,0).
const proibido=(svgObjeto,x,y,t0,t1,{r=170}={})=>item(t0,t1,(t)=>{const e=pop(t,t0), k=cl((t-t0-.25)/.25);
  return `<g transform="translate(${x},${y}) scale(${e.toFixed(3)})">${svgObjeto}${k>0?`<g opacity="${k}"><circle r="${r}" fill="none" stroke="${RED}" stroke-width="${r*.14}"/><line x1="${-r*.7}" y1="${-r*.7}" x2="${r*.7}" y2="${r*.7}" stroke="${RED}" stroke-width="${r*.14}" stroke-linecap="round"/></g>`:''}</g>`});

// Zs de sono subindo em diagonal (loop contínuo).
const zzz=(x,y,t0,t1,{cor='#FFFFFF',sz=70}={})=>item(t0,t1,(t)=>{let s='';for(let i=0;i<3;i++){const u=((t-t0)/2.1+i/3)%1;
  s+=`<text x="${x+u*110}" y="${y-u*170}" opacity="${(Math.sin(u*Math.PI)).toFixed(2)}" font-family="${FONTE}" font-weight="900" font-size="${sz*(.55+u*.6)}" fill="${cor}" stroke="${INK}" stroke-width="4" paint-order="stroke">Z</text>`}return s});

// Bolhas que se multiplicam com brilhos piscando (células, clientes, pedidos chegando).
const bolhas=(x,y,t0,t1,{n=9,cor='#E9A3A8',raio=60,passo=.12}={})=>item(t0,t1,(t)=>{let s='';
  for(let i=0;i<n;i++){const a=i*2.4, d=i?raio*1.25*Math.sqrt(i):0, k=pop(t,t0+i*passo,.25); if(t<t0+i*passo) continue;
    s+=`<circle cx="${(x+Math.cos(a)*d).toFixed(1)}" cy="${(y+Math.sin(a)*d).toFixed(1)}" r="${(raio*k).toFixed(1)}" fill="${cor}" stroke="#FFFFFF" stroke-width="4" opacity=".92"/>`}
  for(let j=0;j<4;j++){const b=Math.abs(Math.sin((t-t0)*4+j*1.7)); s+=`<path transform="translate(${x-180+j*120},${y-160+(j%2)*300}) scale(${(.4+.6*b).toFixed(2)})" d="M0,-30 L7,-7 L30,0 L7,7 L0,30 L-7,7 L-30,0 L-7,-7 Z" fill="#FFFFFF"/>`}
  return s});

// Noite: escurece a cena inteira (qualquer cenário) e põe lua e estrelas. Use em a.fixos para "o mesmo lugar à noite".
const noite=(t0,t1,{lua=[1560,190],forca=.62}={})=>item(t0,t1,(t)=>{const k=cl((t-t0)/.25);let s=`<rect width="1920" height="1080" fill="#161B3E" opacity="${(forca*k).toFixed(2)}"/>`;
  for(let i=0;i<14;i++){const sx=(i*373)%1880+20, sy=(i*137)%330+30, b=.4+.6*Math.abs(Math.sin(t*2+i)); s+=`<circle cx="${sx}" cy="${sy}" r="${3+(i%3)}" fill="#FFFFFF" opacity="${(b*k).toFixed(2)}"/>`}
  return s+`<g opacity="${k}"><circle cx="${lua[0]}" cy="${lua[1]}" r="80" fill="#F5D76E"/><circle cx="${lua[0]+38}" cy="${lua[1]-22}" r="72" fill="#161B3E"/></g>`});


// ——— Da referência "Temporada no bunker" (biblioteca/referencias/bunker_temporada) ———
// Cronômetro regressivo no canto superior direito: conta segundo a segundo enquanto a fala marca um prazo.
const cronometro=(t0,t1,{de=480,desde=null,x=1690,y=40,cor='#FFFFFF',alerta=60}={})=>item(t0,t1,(t)=>{
  const r=Math.max(0,Math.ceil(de-(t-(desde??t0)))), mm=Math.floor(r/60), ss=String(r%60).padStart(2,'0'), c=r<=alerta?RED:cor;
  return `<g transform="translate(${x},${y})"><rect width="190" height="74" rx="12" fill="#11171F" opacity=".9"/><text x="95" y="56" font-family="${FONTE}" font-weight="900" font-size="50" fill="${c}" text-anchor="middle">${mm}:${ss}</text></g>`});
// Etiqueta do dia da jornada ("DIA 12 DA DÍVIDA"), discreta, canto superior direito.
const etiquetaDia=(n,t0,t1,{rotulo='',x=1880,y=58}={})=>item(t0,t1,(t)=>{
  const k=M.anim(t,t0,.3,'freio'), txt=`DIA ${n}`+(rotulo?` ${rotulo}`:''), w=txt.length*25+40;
  return `<g transform="translate(${x-w},${y-38})" opacity="${k}"><rect width="${w}" height="64" rx="10" fill="#11171F" opacity=".88"/><text x="${w/2}" y="45" font-family="${FONTE}" font-weight="900" font-size="38" fill="${GOLD}" text-anchor="middle">${esc(txt)}</text></g>`});
// Caderno do Carlos: página pautada com letra de mão azul; as linhas aparecem uma a uma (inventário, contas, regras).
const diario=(titulo,linhas,t0,t1,{x=460,y=120,w=1000,passo=.42,riscar=[]}={})=>item(t0,t1,(t)=>{
  const k=M.anim(t,t0,.35,'freio'), lh=92, h=160+linhas.length*lh;
  let s=`<g transform="translate(${x},${y+(1-k)*60}) rotate(-2)" opacity="${k}"><rect x="10" y="12" width="${w}" height="${h}" rx="8" fill="#000" opacity=".35"/><rect width="${w}" height="${h}" rx="8" fill="#FBF5EA"/>`;
  for(let i=0;i<=linhas.length;i++) s+=`<line x1="40" x2="${w-30}" y1="${120+i*lh}" y2="${120+i*lh}" stroke="#9EC3E6" stroke-width="2"/>`;
  s+=`<line x1="90" x2="90" y1="0" y2="${h}" stroke="#E9A3A8" stroke-width="3"/><text x="110" y="84" font-family="Mao,${FONTE}" font-size="68" fill="#C0392B">${esc(titulo)}</text>`;
  linhas.forEach((l,i)=>{const ti=t0+.4+i*passo; if(t<ti)return; const a=cl((t-ti)/.25), yy=110+(i+1)*lh-14;
    s+=`<text x="110" y="${yy}" opacity="${a}" font-family="Mao,${FONTE}" font-size="66" fill="#1F4E9C">${esc(l)}</text>`;
    if(riscar.includes(i)&&t>ti+.3){const r=cl((t-ti-.3)/.25);s+=`<line x1="105" y1="${yy-16}" x2="${105+(w-160)*r}" y2="${yy-16}" stroke="${RED}" stroke-width="6" stroke-linecap="round"/>`}});
  return s+'</g>'});
// Cartão de escolha do fim do episódio: tela dividida em 2 opções + "E VOCÊ?". Gera comentário e liga ao próximo.
const escolha=(a,b,t0,t1,{pergunta='E VOCÊ?',corA=TEAL,corB=GOLD}={})=>item(t0,t1,(t)=>{
  const ka=M.anim(t,t0,.35,'freio'), kb=M.anim(t,t0+.25,.35,'freio'), kq=M.popIcone(t,t0+.7,.3);
  const lado=(txt,x,cor,k,dx)=>{const ls=String(txt).split('|');return `<g transform="translate(${x+(1-k)*dx},0)" opacity="${k}"><rect x="0" y="0" width="960" height="1080" fill="${cor}" opacity=".22"/>`+
    ls.map((l,i)=>`<text x="480" y="${560+(i-(ls.length-1)/2)*96}" font-family="Anton,${FONTE}" font-size="88" fill="#FFFFFF" stroke="${INK}" stroke-width="10" paint-order="stroke" text-anchor="middle">${esc(l)}</text>`).join('')+'</g>'};
  return lado(a,0,corA,ka,-200)+lado(b,960,corB,kb,200)+`<line x1="960" y1="80" x2="960" y2="1000" stroke="#FFFFFF" stroke-width="8"/>`+
    `<g transform="translate(960,190) scale(${kq.toFixed(3)})"><rect x="-230" y="-70" width="460" height="120" rx="60" fill="${NAVY}" stroke="${GOLD}" stroke-width="6"/><text y="22" font-family="Anton,${FONTE}" font-size="76" fill="${GOLD}" text-anchor="middle">${esc(pergunta)}</text></g>`});

module.exports={pop,etiquetaRiscada,cardBarras,calendario,proibido,zzz,bolhas,noite,selo,tituloTopo,anel,cartaoSerie,placarCanto,missao,checklist,relogioAnimado,gradeAnimada,marca,brl,cronometro,etiquetaDia,diario,escolha};
