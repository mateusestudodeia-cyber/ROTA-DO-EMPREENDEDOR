// EP03 TESTE: usa cartão de série, placar, fundo animado, título de topo, selo, missão, relógio e checklist.
const S2=require('../../../biblioteca/serie');
module.exports=({T,F,ini,fim})=>{
const C=(c,o)=>({t0:ini(c),t1:fim(c),itens:[],fixos:[],sfx:[],...o});
const fig=(quem,x,s,t0,o={})=>({tipo:'fig',quem,x,y:o.y??910,s,t0,anim:'pop',...o});
const txt=(t,x,y,sz,t0,o={})=>({tipo:'txt',txt:t,x,y,sz,t0,anim:'slam',...o});
const cenas=[];
const placar=(a)=>a.fixos.push(S2.placarCanto(a.t0+(a.t0<1?3:0),a.t1,{pago:0,total:48000,meses:12}));
// 1 — gancho com cartão de série nos 3 primeiros segundos
{const c=1,a=C(c);
 a.itens.push(fig('carlos',960,1.45,ini(c),{anim:'none',estados:[{t:0,pose:'desespero',expr:'desesperado'}]}));
 a.fixos.push(S2.cartaoSerie(ini(c),ini(c)+3,{ep:3,pago:0,total:48000,meses:12,frase:'DÁ PRA SAIR DA DÍVIDA EM 12 MESES?'}));
 a.itens.push(txt('SOBROU: R$ 0',960,260,110,T(c,2),{cor:'#E4572E'}));
 cenas.push(a);}
// 2 — explicação com fundo animado, título de topo, missão, selo e relógio
{const c=2,a=C(c,{fundo:'#22293D',fundoAnimado:{cor:'rgba(255,255,255,.17)'}});
 a.itens.push(fig('carlos',560,1.3,ini(c),{anim:'none',estados:[{t:0,pose:'apontando',expr:'determinado'}]}));
 a.fixos.push(...S2.missao(1,'CUSTO ANTES DO LUCRO',ini(c)+.1,T(c,2)));
 a.fixos.push(S2.selo('R$ 7,90',1400,420,T(c,1),T(c,2),{rot:-4}));
 a.fixos.push(S2.relogioAnimado(1420,640,T(c,2),T(c,4),{de:[22,0],ate:[6,0]}));
 cenas.push(a);}
// 3 — fecho com checklist
{const c=3,a=C(c);
 a.itens.push(fig('carlos',460,1.3,ini(c),{anim:'none',estados:[{t:0,pose:'comemorando',expr:'rindo'}]}));
 a.fixos.push(S2.checklist(['SOME O CUSTO','ESCOLHA O PREÇO','PROTEJA O LUCRO'],ini(c)+.4,{passo:1.0,titulo:'CHECKLIST DO DIA'}));
 cenas.push(a);}
cenas.forEach(placar);
return cenas;};
