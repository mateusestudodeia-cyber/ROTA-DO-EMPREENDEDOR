// CÉREBRO DO ESTILO — transforma um plano.json (qualquer tema) em cenas no estilo da referência "Dia 1/30".
// Regras: cerebro/ESTILO.md. Uso no episódio: cenas.js = module.exports=api=>require('../../cerebro/estilo').montar(require('./plano.json'),api)
// Cada item de plano.planos vira UMA cena (um plano de câmera = uma fala = 1,5 a 3 s), alternando personagem e infográfico.
const S2=require('../biblioteca/serie');
const M=require('../biblioteca/movimento');
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const FONTE='Anton,DejaVu Sans Condensed,sans-serif', EMOJI='Noto Color Emoji';
// Paleta medida na referência (biblioteca/referencias/dia1_30dias/elementos.json)
const COR={verm:'#F84038',amar:'#F8D008',verd:'#30C850',azul:'#40C0F8',branco:'#FFFFFF',tinta:'#1A1A1A',grade:'#0A1F42',card:'#0B3B6D',borda:'#7FD3F7'};
const it=(t0,t1,fn)=>({tipo:'svg',t0,t1,anim:'none',svg:t=>fn(t)});
const texto=(txt,x,y,sz,cor,t0,{contorno=COR.tinta}={})=>it(t0,null,t=>{const k=M.popIcone(t,t0,.22);
  return `<g transform="translate(${x},${y}) scale(${k.toFixed(3)})"><text font-family="${FONTE}" font-size="${sz}" fill="${cor}" text-anchor="middle" stroke="${contorno}" stroke-width="${sz/8}" stroke-linejoin="round" paint-order="stroke" letter-spacing="2">${esc(txt)}</text></g>`});
// Emoji como ícone universal (futebol ⚽, agricultura 🌱🚜, saúde 💧): nasce com "passa e volta" e flutua de leve.
const emoji=(ch,x,y,sz,t0,t1,{flutua=true,sem=0}={})=>it(t0,t1,t=>{const k=M.popIcone(t,t0,.24), dy=flutua?M.respira(t,sem)*6:0;
  return `<g transform="translate(${x},${(y+dy).toFixed(1)}) scale(${k.toFixed(3)})"><text font-family="${EMOJI}" font-size="${sz}" text-anchor="middle" dominant-baseline="central">${ch}</text></g>`});
const emojiSvg=(ch,sz)=>`<text font-family="${EMOJI}" font-size="${sz}" text-anchor="middle" dominant-baseline="central">${ch}</text>`;

// ---------- gráficos de infográfico (todos com curva da casa) ----------
// placar da dívida da série, 1,5x maior que o do v2 para ler no celular
const placarG=(t0,t1,o)=>{const b=S2.placarCanto(t0,t1,o);return it(t0,t1,t=>`<g transform="scale(1.5)">${b.svg(t)}</g>`)};
const G={
  // texto grande (conta, citação, cláusula): linhas entram uma a uma com "freio"; cor por linha opcional
  frase:(g,t0,t1)=>it(t0,t1,t=>{const L=g.linhas||[g.texto], n=L.length, sz=g.tam||Math.min(n>2?96:130,Math.floor(1700/(.47*Math.max(...L.map(l=>l.length))))), y0=440-(n-1)*sz*.62;
    return L.map((l,i)=>{const ti=t0+i*.28, k=M.anim(t,ti,.32,'freio'), e=M.popIcone(t,ti,.24); if(t<ti)return '';
      const cor=(g.cores&&g.cores[i])?(COR[g.cores[i]]||g.cores[i]):(/\d/.test(l)?COR.amar:'#FFFFFF');
      return `<g transform="translate(960,${(y0+i*sz*1.24+(1-k)*30).toFixed(1)}) scale(${e.toFixed(3)})"><text font-family="${FONTE}" font-size="${sz}" text-anchor="middle" dominant-baseline="central" fill="${cor}" stroke="${COR.tinta}" stroke-width="14" paint-order="stroke">${esc(l)}</text></g>`}).join('')}),
  // anel que se preenche + número no meio (ex.: "7 A 9" / "HORAS"); icone opcional no topo
  anel:(g,t0,t1)=>it(t0,t1,t=>{const k=M.anim(t,t0+.1,1.1,'pico')*(g.prog??1), e=M.popIcone(t,t0,.24), r=200;
    const L=2*Math.PI*r; return `<g transform="translate(960,430) scale(${e.toFixed(3)})"><circle r="${r}" fill="none" stroke="#163B66" stroke-width="34"/>
    <circle r="${r}" fill="none" stroke="${g.cor?COR[g.cor]||g.cor:COR.verd}" stroke-width="34" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${(L*(1-k)).toFixed(1)}" transform="rotate(-90)"/>
    <text y="${g.sub?20:45}" font-family="${FONTE}" font-size="${g.sub?130:150}" fill="#FFFFFF" text-anchor="middle">${esc(g.texto||'')}</text>
    ${g.sub?`<text y="100" font-family="${FONTE}" font-size="62" fill="${COR.verd}" text-anchor="middle">${esc(g.sub)}</text>`:''}
    ${g.icone?`<g transform="translate(0,${-r-70})">${emojiSvg(g.icone,90)}</g>`:''}</g>`}),
  // contador que corre (dia 1/30, ml, reais, gols): de → ate, com prefixo/sufixo e ícone ao lado
  contador:(g,t0,t1)=>it(t0,t1,t=>{const k=M.anim(t,t0+.05,g.dur||1.2,'freio'), v=g.de+(g.ate-g.de)*k, e=M.popIcone(t,t0,.24);
    const n=(g.dec?v.toFixed(g.dec):Math.round(v).toLocaleString('pt-BR')); return `<g transform="translate(960,${g.icone?470:430}) scale(${e.toFixed(3)})">
    ${g.icone?`<g transform="translate(0,-200)">${emojiSvg(g.icone,150)}</g>`:''}<text y="60" font-family="${FONTE}" font-size="200" fill="${g.cor?COR[g.cor]||g.cor:COR.amar}" text-anchor="middle" stroke="${COR.tinta}" stroke-width="16" paint-order="stroke">${esc((g.pre||'')+n+(g.suf||''))}</text></g>`}),
  relogio:(g,t0,t1)=>S2.relogioAnimado(960,430,t0,t1,{de:g.de||[22,0],ate:g.ate||[6,0],cor:COR.azul}),
  // dois estados ligados por seta (lua → sol, semente → árvore, banco → campo)
  comparacao:(g,t0,t1)=>it(t0,t1,t=>{const a=M.popIcone(t,t0,.24), s=M.anim(t,t0+.25,.35,'freio'), b=M.popIcone(t,t0+.45,.24);
    return `<g transform="translate(600,430) scale(${a.toFixed(3)})">${emojiSvg(g.a,230)}${g.rotA?`<text y="190" font-family="${FONTE}" font-size="64" fill="#FFFFFF" text-anchor="middle">${esc(g.rotA)}</text>`:''}</g>
    <g opacity="${s.toFixed(2)}"><line x1="800" y1="430" x2="${(800+300*s).toFixed(0)}" y2="430" stroke="#FFFFFF" stroke-width="18" stroke-linecap="round"/><path d="M1100,390 L1150,430 L1100,470 Z" fill="#FFFFFF" opacity="${s>.95?1:0}"/></g>
    <g transform="translate(1320,430) scale(${b.toFixed(3)})">${emojiSvg(g.b,230)}${g.rotB?`<text y="190" font-family="${FONTE}" font-size="64" fill="#FFFFFF" text-anchor="middle">${esc(g.rotB)}</text>`:''}</g>`}),
  barras:(g,t0,t1)=>S2.cardBarras(g.titulo||'',g.valores,960,450,t0,t1,{w:900,h:560,destaque:g.cor?COR[g.cor]||g.cor:COR.verd,rotulos:g.rotulos||null}),
  calendario:(g,t0,t1)=>{const c=S2.calendario(g.titulo||'DIA A DIA',g.dia||1,960,360,t0,t1,{cor:'#E94536',marcados:g.marcados||[]});
    return it(t0,t1,t=>`<g transform="translate(960,380) scale(1.25) translate(-960,-380)">${c.svg(t)}</g>`)},
  // checklist grande no padrão da referência: cartões azuis entrando um a um (0,5 s) com ✔ verde
  checklist:(g,t0,t1)=>it(t0,t1,t=>{const n=g.itens.length, h=128, gap=34, y0=440-(n*h+(n-1)*gap)/2, passo=g.passo||Math.max(.22,Math.min(.5,(t1-t0-.7)/n)); // plano curto: itens mais rápidos, todos assentados antes do corte
    return g.itens.map((tx,i)=>{const ti=t0+.1+i*passo; if(t<ti) return ''; const k=M.popIcone(t,ti,.24), y=y0+i*(h+gap);
      return `<g transform="translate(960,${y+h/2}) scale(${k.toFixed(3)})"><rect x="-520" y="${-h/2}" width="1040" height="${h}" rx="22" fill="${COR.card}" stroke="${COR.borda}" stroke-width="6"/><circle cx="-440" cy="0" r="42" fill="${COR.verd}"/><path d="M-462,0 l16,18 l30,-36" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><text x="-370" y="26" font-family="${FONTE}" font-size="76" fill="#FFFFFF">${esc(tx)}</text></g>`}).join('')}),
  etiqueta:(g,t0,t1)=>S2.etiquetaRiscada(g.texto,960,430,t0,t1,{rot:-6}),
  proibido:(g,t0,t1)=>S2.proibido(emojiSvg(g.icone,260),960,430,t0,t1,{r:200}),
  icone:(g,t0,t1)=>emoji(g.icone,960,430,g.tam||300,t0,t1),
  bolhas:(g,t0,t1)=>S2.bolhas(960,440,t0,t1,{cor:g.cor?COR[g.cor]||g.cor:'#E9A3A8'}),
  // recipiente que enche com contador ao lado (água, tanque, poupança, barra de energia)
  nivel:(g,t0,t1)=>it(t0,t1,t=>{const k=M.anim(t,t0+.1,g.dur||1.4,'pico_suave'), e=M.popIcone(t,t0,.24), v=Math.round((g.de||0)+((g.ate||100)-(g.de||0))*k);
    return `<g transform="translate(760,450) scale(${e.toFixed(3)})"><rect x="-110" y="-300" width="220" height="560" rx="40" fill="#0E2E57" stroke="${COR.borda}" stroke-width="10"/>
    <clipPath id="nv"><rect x="-100" y="-290" width="200" height="540" rx="34"/></clipPath><rect clip-path="url(#nv)" x="-100" y="${250-540*k*(g.cheio??1)}" width="200" height="540" fill="${g.cor?COR[g.cor]||g.cor:'#4AB3F4'}"/>
    ${[...Array(6)].map((_,i)=>`<line x1="-100" y1="${-200+i*80}" x2="-60" y2="${-200+i*80}" stroke="${COR.borda}" stroke-width="6"/>`).join('')}<rect x="-60" y="-345" width="120" height="50" rx="10" fill="${COR.borda}"/>
    <text x="430" y="40" font-family="${FONTE}" font-size="130" fill="#FFFFFF" text-anchor="middle" stroke="${COR.tinta}" stroke-width="12" paint-order="stroke">${v}${esc(g.suf||'')}</text></g>`}),
};

// ---------- mapeamentos do estilo ----------
// expressão → pose do corpo (o rosto carrega a emoção; o corpo acompanha)
const POSE={neutro:'em_pe',exausto:'triste',cansado:'triste',preocupado:'desespero',triste:'triste',dormindo:'em_pe',animado:'comemorando',feliz:'acenando',rindo:'comemorando',confiante:'bracos_cruzados',determinado:'apontando',pensativo:'pensando',surpreso:'desespero',bravo:'bracos_cruzados',desesperado:'desespero'};
// expressão → emoção da trilha (motor/audio_auto.py lê "Emoção" no roteiro)
const EMOCAO={exausto:'tensão',preocupado:'tensão',triste:'tristeza',desesperado:'tensão',dormindo:'calma',animado:'alegria',feliz:'alegria',rindo:'alegria',confiante:'vitória',determinado:'superação',neutro:'curiosidade',pensativo:'curiosidade'};

function montar(plano,{ini,fim}){
  const P=plano.planos, cen3d=plano.cenario||'quarto', quem=plano.personagem||'carlos', cenas=[];
  // cores pedidas no plano para palavras da legenda (o render consulta global.__CORES_EXTRA)
  global.__CORES_EXTRA=Object.assign(global.__CORES_EXTRA||{},...P.map(p=>p.cores||{}));
  let ultimoPers=0;
  P.forEach((p,i)=>{const c=i+1, t0=p.t0??ini(c), t1=p.t1??fim(c);
    if(p.tipo==='personagem'){
      // mesmo cenário 3D, luz de dia ou de noite; câmera quase parada (a referência corta seco; o 3D só "respira")
      const movs=['dolly','pan','sobe','dolly'], mov=p.mov||movs[ultimoPers++%movs.length];
      const cen=p.cenario||cen3d, grade=cen==='grade';
      const a=grade?{t0,t1,itens:[],fixos:[],sfx:[],fundo:COR.grade,fundoAnimado:{cor:'rgba(110,170,255,.13)',esp:72,vx:10,vy:6},chao:null}
                   :{t0,t1,itens:[],fixos:[],sfx:[],fundo3d:{cena:cen,mov,luz:p.luz||'dia',forca:p.forca??.35}};
      const expr=p.expr||'neutro', x=p.x??(p.com?680:(p.icone||p.etiqueta||p.objeto?760:960)), s=p.escala||(p.com?1.6:1.85);
      if(p.com){const x2=x+560; a.itens.push({tipo:'svg',t0,t1,anim:'none',svg:`<ellipse cx="${x2}" cy="918" rx="200" ry="32" fill="#000" opacity=".22"/>`});
        a.itens.push({tipo:'fig',quem:p.com,x:x2,y:910,s,t0,anim:'none',espelhar:true,estados:[{t:0,pose:p.pose2||POSE[p.expr2]||'em_pe',expr:p.expr2||'neutro'}]})}
      a.itens.push({tipo:'svg',t0,t1,anim:'none',svg:`<ellipse cx="${x}" cy="918" rx="230" ry="36" fill="#000" opacity=".22"/>`});
      a.itens.push({tipo:'fig',quem:p.quem||quem,x,y:910,s,t0,anim:'none',estados:[{t:0,pose:p.pose||POSE[expr]||'em_pe',expr}]});
      if(expr==='dormindo') a.fixos.push(S2.zzz(x+170,330,t0,t1));
      if(p.etiqueta) a.fixos.push(S2.etiquetaRiscada(p.etiqueta,x+430,250,t0+.15,t1));
      if(p.icone&&!p.com) a.fixos.push(emoji(p.icone,x+520,520,260,t0+.12,t1,{sem:i}));
      if(p.icone&&p.com) a.fixos.push(emoji(p.icone,960,230,200,t0+.12,t1,{sem:i}));
      if(p.selo) a.fixos.push(S2.selo(p.selo,960,110,t0+.1,t1,{bg:'#0B3B6D',cor:'#FFFFFF',borda:COR.amar,sz:64}));
      if(p.placar) a.fixos.push(placarG(t0,t1,p.placar));
      cenas.push(a);
    } else { // infográfico na grade azul-marinho animada
      const a={t0,t1,itens:[],fixos:[],sfx:[],fundo:COR.grade,fundoAnimado:{cor:'rgba(110,170,255,.13)',esp:72,vx:10,vy:6},chao:null};
      if(p.titulo) a.fixos.push(texto(p.titulo,960,120,96,COR.amar,t0));
      if(p.tipo==='abertura'){const d=p.dia||1, tot=p.total||30;
        a.fixos.push(it(t0,t1,t=>{const u=t-t0, prog=u<.9?M.ease('pico',u/.9):1-(1-d/tot)*M.anim(t,t0+.9,.5,'freio');
          return `<g transform="translate(960,420)">${S2.anel(0,0,250,Math.max(.03,prog),{cor:COR.azul,n:72,larg:26})}<text y="-105" font-family="${FONTE}" font-size="76" fill="${COR.azul}" text-anchor="middle">${esc(p.rotulo||'DIA')}</text><text y="125" font-family="${FONTE}" font-size="220" fill="#FFFFFF" text-anchor="middle">${d}</text><text y="330" font-family="${FONTE}" font-size="70" fill="${COR.amar}" text-anchor="middle">${p.sub?esc(p.sub):Math.max(1,Math.round(prog*tot))+'/'+tot}</text></g>`}));
      } else if(p.grafico&&G[p.grafico.tipo]) a.fixos.push(G[p.grafico.tipo](p.grafico,t0+.05,t1));
      if(p.selo) a.fixos.push(S2.selo(p.selo,960,110,t0+.1,t1,{bg:'#0B3B6D',cor:'#FFFFFF',borda:COR.amar,sz:64}));
      if(p.placar) a.fixos.push(placarG(t0,t1,p.placar));
      cenas.push(a);
    }
  });
  return cenas;
}
// Gera o roteiro.md que a narração (motor/narrar_ep.py) e a trilha (motor/audio_auto.py) leem.
function roteiro(plano){
  const RT=require('./roteirista'), g=plano.gancho||{}, F=RT.FORMULAS, est=RT.estimativa(plano);
  const gEsc=(g.opcoes||[]).find(o=>o.formula===g.formula)||{};
  let md=`# ${plano.titulo||plano.slug}\n\n> Gerado pelo cérebro do estilo (cerebro/compilar.js) a partir de plano.json.\n\n`;
  md+=`- **Gancho (fórmula):** ${g.formula}. ${F[g.formula]?.nome||'?'} — "${gEsc.texto||''}"\n`;
  (g.opcoes||[]).forEach(o=>{md+=`  - opção ${o.formula}. ${F[o.formula]?.nome||'?'}: "${o.texto}"${o.formula===g.formula?' ← escolhida':''}\n`});
  md+=`- **Estrutura:** ${[...new Set(plano.planos.map(p=>(p.bloco||'?').toUpperCase()))].join(' → ')}\n`;
  md+=`- **ESTIMATIVA:** ${est.palavras} palavras · ~${est.seg_planos} s em ${plano.planos.length} planos de ~${RT.SEG_PLANO} s\n\n`;
  plano.planos.forEach((p,i)=>{const tela=p.tipo==='abertura'?`[TEXTO NA TELA: ${p.rotulo||'DIA'} ${p.dia||1}/${p.total||30}]`:p.grafico?`[TEXTO NA TELA: ${p.grafico.tipo}${p.titulo?' · '+p.titulo:''}]`:`[PERSONAGEM: ${p.expr||'neutro'} · ${p.cenario||plano.cenario||'quarto'}${p.icone?' · '+p.icone:''}]`;
    md+=`## CENA ${i+1} — ${p.tipo.toUpperCase()}\n- **Bloco:** ${(p.bloco||'').toUpperCase()}\n- **Emoção:** ${p.emocao||EMOCAO[p.expr]||'curiosidade'}\n- **Tela:** ${tela}\n\n**Narração**\n> ${p.fala}\n\n`});
  return md;
}
module.exports={montar,roteiro,G,POSE,EMOCAO,COR};
