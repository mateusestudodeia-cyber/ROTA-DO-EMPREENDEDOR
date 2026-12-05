// DEMO: personagens 2D (traço palito) em cima de cenário 3D (biblioteca/cenario3d.js) + elementos novos da referência Dia 1/30.
const S2=require('../../biblioteca/serie');
module.exports=({T,ini,fim})=>{
const C=(c,o)=>({t0:ini(c),t1:fim(c),itens:[],fixos:[],sfx:[],...o});
const fig=(quem,x,s,t0,o={})=>({tipo:'fig',quem,x,y:o.y??910,s,t0,anim:'pop',...o});
const sombra=(x,w,t0,t1,y=915)=>({tipo:'svg',t0,t1,anim:'none',svg:()=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w*.16}" fill="#000" opacity=".22"/>`});
const cartao=`<rect x="-120" y="-75" width="240" height="150" rx="18" fill="#1E88A8" stroke="#1A1A1A" stroke-width="7"/><rect x="-120" y="-40" width="240" height="30" fill="#1A1A1A"/><rect x="-90" y="20" width="70" height="30" rx="6" fill="#F6D776"/>`;
const cenas=[];
// 1 — cozinha 3D de dia, câmera aproximando; Dona Lúcia no fogão e Carlos animado
{const c=1,a=C(c,{fundo3d:{cena:'cozinha',mov:'dolly',luz:'dia'}});
 a.itens.push(sombra(1250,200,ini(c),fim(c)),fig('lucia',1250,1.55,ini(c),{anim:'none',estados:[{t:0,pose:'mexendo',expr:'feliz'}]}));
 a.itens.push(sombra(700,200,ini(c),fim(c)),fig('carlos',700,1.6,ini(c),{anim:'none',estados:[{t:0,pose:'apontando',expr:'animado'}]}));
 a.fixos.push(S2.etiquetaRiscada('R$ 25',560,250,T(c,1),fim(c)));
 cenas.push(a);}
// 2 — a mesma cozinha, câmera deslizando; gráfico de barras dos pedidos
{const c=2,a=C(c,{fundo3d:{cena:'cozinha',mov:'pan',luz:'dia'}});
 a.itens.push(sombra(520,200,ini(c),fim(c)),fig('carlos',520,1.6,ini(c),{anim:'none',estados:[{t:0,pose:'desespero',expr:'preocupado'}]}));
 a.fixos.push(S2.cardBarras('PEDIDOS POR DIA',[20,35,60,300],1300,420,T(c,0,.2),fim(c),{destaque:'#E4572E',rotulos:['20','35','60','300']}));
 cenas.push(a);}
// 3 — quarto 3D à noite, câmera girando; Carlos exausto, Zs e calendário do prazo
{const c=3,a=C(c,{fundo3d:{cena:'quarto',mov:'orbita',luz:'noite'}});
 a.itens.push(sombra(640,200,ini(c),fim(c)),fig('carlos',640,1.6,ini(c),{anim:'none',estados:[{t:0,pose:'triste',expr:'exausto'}]}));
 a.fixos.push(S2.zzz(760,400,ini(c),fim(c)),S2.calendario('PRAZO DA DÍVIDA',12,1350,470,T(c,0,.3),fim(c),{marcados:[1,2,3,4,5]}));
 cenas.push(a);}
// 4 — quarto de dia, câmera subindo; Carlos confiante, cartão de crédito proibido e bolhas (clientes chegando)
{const c=4,a=C(c,{fundo3d:{cena:'quarto',mov:'sobe',luz:'dia'}});
 a.itens.push(sombra(620,200,ini(c),fim(c)),fig('carlos',620,1.6,ini(c),{anim:'none',estados:[{t:0,pose:'bracos_cruzados',expr:'confiante'}]}));
 a.fixos.push(S2.proibido(cartao,1320,330,T(c,0,.2),T(c,1)),S2.bolhas(1320,380,T(c,1),fim(c),{cor:'#7FD3A0'}));
 cenas.push(a);}
return cenas;};
