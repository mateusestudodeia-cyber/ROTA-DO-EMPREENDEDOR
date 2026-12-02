// Elementos de série (estilo v2, a partir do EP03): selos de texto, título de topo, cartão e placar da série,
// missão, checklist animado, relógio animado e fundo animado. Tudo em SVG, roda em CPU.
// Uso em cenas.js: const S2=require('../../biblioteca/serie'); a.fixos.push(S2.selo('R$ 19',960,300,t0,t1));
const INK='#1A1A1A', RED='#E4572E', GOLD='#F6D776', GREEN='#3FA34D', TEAL='#1E88A8', CREAM='#FAF7F0', NAVY='#22293D';
const FONTE='DejaVu Sans,sans-serif';
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), io=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const brl=n=>'R$ '+Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const item=(t0,t1,fn)=>({tipo:'svg',t0,t1,anim:'none',svg:t=>fn(t,cl((t-t0)/Math.max(.001,t1-t0)))});

// Selo: pílula com fundo colorido e borda, perto do objeto que descreve (1 a 3 palavras).
const selo=(txt,x,y,t0,t1,{bg=NAVY,cor=GOLD,borda=GOLD,sz=54,rot=0}={})=>item(t0,t1,(t,u)=>{
  const e=t-t0<.15?1.25-.25*((t-t0)/.15):1, w=String(txt).length*sz*.74+80, h=sz+34;
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${e.toFixed(3)})"><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="${h/2}" fill="${bg}" stroke="${borda}" stroke-width="6"/><text y="${sz*.35}" font-family="${FONTE}" font-weight="900" font-size="${sz}" fill="${cor}" text-anchor="middle">${esc(txt)}</text></g>`});

// Título pequeno no topo da cena explicativa ("MISSÃO 1", "PELE"), separado da legenda de baixo.
const tituloTopo=(txt,t0,t1,{cor=TEAL,sz=58}={})=>item(t0,t1,(t)=>{
  const k=cl((t-t0)/.2);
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
const placarCanto=(t0,t1,{pago=0,total=48000,meses=12}={})=>item(t0,t1,()=>`<g transform="translate(30,26)"><rect width="430" height="64" rx="14" fill="${NAVY}" opacity=".88"/><text x="18" y="27" font-family="${FONTE}" font-weight="800" font-size="24" fill="${GOLD}">DÍVIDA ${brl(total-pago)}</text><text x="18" y="54" font-family="${FONTE}" font-weight="700" font-size="22" fill="#FFFFFF">FALTAM ${meses} MESES</text></g>`);

// Missão numerada com meta mensurável: título no topo + selo da meta.
const missao=(n,meta,t0,t1,{cor=GOLD}={})=>[tituloTopo(`MISSÃO ${n}`,t0,t1,{cor}),selo(meta,960,190,t0+.25,t1,{bg:NAVY,cor:'#FFFFFF',borda:cor,sz:46})];

// Checklist animado: cada item entra com um ✔ a cada "passo" segundos. Fecho da lição.
const checklist=(itens,t0,{passo=.9,titulo='CHECKLIST'}={})=>{const t1=t0+itens.length*passo+2.2;
  return item(t0,t1,(t)=>{let s=`<rect x="560" y="170" width="800" height="${150+itens.length*95}" rx="26" fill="${NAVY}" stroke="${TEAL}" stroke-width="6"/><text x="960" y="250" font-family="${FONTE}" font-weight="900" font-size="54" fill="${GOLD}" text-anchor="middle">${esc(titulo)}</text>`;
    itens.forEach((tx,i)=>{const ti=t0+.2+i*passo,k=cl((t-ti)/.25); if(k<=0) return; const y=330+i*95;
      s+=`<g opacity="${k}" transform="translate(0,${(1-k)*18})"><circle cx="640" cy="${y-14}" r="30" fill="${GREEN}"/><path d="M626,${y-14} l10,12 l20,-24" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/><text x="700" y="${y}" font-family="${FONTE}" font-weight="800" font-size="46" fill="#FFFFFF">${esc(tx)}</text></g>`});
    return s})};

// Relógio animado: ponteiros giram de uma hora para outra (ex.: 22h30 → 6h30) com rótulo da hora.
const relogioAnimado=(x,y,t0,t1,{de=[22,30],ate=[6,30],cor=TEAL,rotulo=true}={})=>item(t0,t1,(t)=>{
  const k=io(cl((t-t0)/1.2)); const hh=de[0]+((ate[0]+(ate[0]<de[0]?24:0))-de[0])*k, mm=de[1]+(ate[1]-de[1])*k;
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

module.exports={selo,tituloTopo,anel,cartaoSerie,placarCanto,missao,checklist,relogioAnimado,gradeAnimada,marca,brl};
