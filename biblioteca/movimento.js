// Motor de movimento: curvas cubic-bézier (as mesmas de um editor de curvas tipo After Effects) + presets "da casa".
// Fonte dos presets: editor de curvas enviado pelo dono do canal (05/12/2026). Funciona em Node e no navegador (window.MOV).
// Uso: const M=require('./movimento'); M.ease('pico',u) → 0..1 ; M.anim(t,t0,dur,'passa') ; M.chaves(t,[{t:0,v:0},{t:1,v:100,e:'pico'}])
(function(raiz){
// cubic-bezier(x1,y1,x2,y2) igual ao CSS: resolve x(s)=u por Newton com reserva de bissecção.
function bezier(x1,y1,x2,y2){
  const cx=3*x1,bx=3*(x2-x1)-cx,ax=1-cx-bx, cy=3*y1,by=3*(y2-y1)-cy,ay=1-cy-by;
  const X=s=>((ax*s+bx)*s+cx)*s, Y=s=>((ay*s+by)*s+cy)*s, dX=s=>(3*ax*s+2*bx)*s+cx;
  return u=>{if(u<=0)return 0;if(u>=1)return 1;let s=u;
    for(let i=0;i<8;i++){const e=X(s)-u,d=dX(s);if(Math.abs(e)<1e-6)return Y(s);if(Math.abs(d)<1e-6)break;s-=e/d}
    let lo=0,hi=1;s=u;for(let i=0;i<30;i++){const x=X(s);if(Math.abs(x-u)<1e-6)break;if(x<u)lo=s;else hi=s;s=(lo+hi)/2}return Y(s)};
}
// Presets. "Da casa" = assinatura do estilo; use estes por padrão.
const P={
  pico:        [.825,0,.15,1],   // arranque lento, pico de velocidade no meio, pouso longo. Movimentos grandes (câmera, entrada de cena).
  pico_suave:  [.695,0,.29,1],   // o mesmo, mais macio. Deslizes de objetos e câmera 3D.
  arranque:    [1,0,.75,1],      // "arranque tardio": segura e dispara. Saídas, coisas que caem.
  freio:       [.35,0,0,1],      // "freio longo": chega rápido e freia devagar. Textos e ícones entrando.
  geo:         [.37,0,.33,.98],  // "Geo All Day": quase linear com bordas macias. Movimento contínuo (deriva, órbita).
  easy:        [1/3,0,2/3,1],    // Easy Ease clássico.
  suave:       [.4,0,.2,1],
  entra:       [.42,0,1,1],      // ease in
  sai:         [0,0,.58,1],      // ease out
  estalo:      [.16,1,.3,1],     // salto instantâneo que assenta: pop de legenda, troca de expressão, jump-zoom.
  passa:       [.34,1.56,.64,1], // "passa e volta": ultrapassa ~10% e volta. Pop de ícones, selos, etiquetas.
  linear:      [0,0,1,1],
};
const F={};for(const k in P)F[k]=bezier(...P[k]);
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=(nome,u)=>(typeof nome==='function'?nome:(F[nome]||F.pico))(cl(u));
// Progresso 0..1 de uma animação que começa em t0 e dura dur, com a curva escolhida.
const anim=(t,t0,dur,nome='pico')=>ease(nome,(t-t0)/Math.max(1e-3,dur));
const mix=(a,b,k)=>a+(b-a)*k;
// Várias chaves: [{t,v,e?}], e = curva do segmento que CHEGA nesta chave. v pode ser número ou objeto de números.
function chaves(t,ks){if(!ks.length)return 0;if(t<=ks[0].t)return ks[0].v;
  for(let i=1;i<ks.length;i++){const a=ks[i-1],b=ks[i];if(t<b.t){if(b.hold)return a.v;const k=ease(b.e||'pico',(t-a.t)/(b.t-a.t));
    if(typeof a.v==='number')return mix(a.v,b.v,k);const o={};for(const c in b.v)o[c]=typeof b.v[c]==='number'?mix(a.v[c]??b.v[c],b.v[c],k):(k<.5?a.v[c]:b.v[c]);return o}}
  return ks[ks.length-1].v}
// Escala de pop no padrão da biblioteca: legenda 40%→100% em 4 quadros (0,13 s) com "estalo"; ícone 0→100% com "passa" em 0,2 s.
const popLegenda=(t,t0)=>mix(.4,1,anim(t,t0,4/30,'estalo'));
const popIcone=(t,t0,dur=.22)=>t<t0?0:ease('passa',(t-t0)/dur);
// Vida secundária (nada fica parado): respiração, piscada e micro-balanço, determinísticos por semente.
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return (h>>>0)/4294967295};
const respira=(t,sem=0)=>Math.sin((t+hash(sem)*7)*2*Math.PI/3.4);               // período 3,4 s, -1..1
function piscando(t,sem=0){ // pisca a cada 2,8–4,6 s; fechado por 3 quadros (0,1 s)
  const r=hash(sem), per=2.8+r*1.8, fase=(t+r*per)%per; return fase<.1}
const deriva=(t,amp=1,sem=0)=>amp*(Math.sin(t*.7+hash(sem)*9)*.6+Math.sin(t*1.3+hash(sem+1)*5)*.4);
const api={bezier,P,F,ease,anim,chaves,mix,cl,popLegenda,popIcone,respira,piscando,deriva,hash};
if(typeof module!=='undefined')module.exports=api; else raiz.MOV=api;
})(typeof window!=='undefined'?window:globalThis);
