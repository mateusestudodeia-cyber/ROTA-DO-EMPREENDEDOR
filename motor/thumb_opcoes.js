// Opções gráficas de miniatura (1920x1080), traço palito + tipografia do canal. Uso: node motor/thumb_opcoes.js ep04
// Regra de composição: o personagem fica inteiro na faixa esquerda (x<=720), sem texto nem objeto sobre ele.
// Texto e objetos ficam na faixa direita (x>=800). Contraste alto e expressão forte.
// Gera 3 variações em episodios/EP/build/thumb_opcoes/ para escolher e testar (Test & Compare).
const fs=require('fs');const {figura}=require('../biblioteca/personagens');
const EP=process.argv[2]||'ep04';
const TX=(x,y,t,sz,cor,stroke='#1A1A1A',rot=0)=>`<text x="${x}" y="${y}" transform="rotate(${rot} ${x} ${y})" font-family="DejaVu Sans,sans-serif" font-weight="900" font-size="${sz}" fill="${cor}" text-anchor="middle" stroke="${stroke}" stroke-width="${sz/9}" paint-order="stroke">${t}</text>`;
const CX=380; // centro do personagem (faixa esquerda)
const OPCOES={
 a:()=>`<rect width="1920" height="1080" fill="#F8D008"/><circle cx="${CX}" cy="640" r="430" fill="#0A1F42"/>
  ${figura({tipo:'carlos',x:CX,y:1180,s:2.6,pose:'desespero',expr:'surpreso'})}
  ${TX(1330,380,'R$ 30 MIL',190,'#0A1F42','#F8D008',-2)}
  <g transform="translate(1330,560) rotate(-4)"><rect x="-380" y="-100" width="760" height="200" rx="22" fill="#F84038" stroke="#0A1F42" stroke-width="14"/><text x="0" y="46" font-family="DejaVu Sans" font-weight="900" font-size="128" fill="#FFFFFF" text-anchor="middle">ATÉ SEXTA</text></g>
  ${TX(1330,790,'OU A DÍVIDA FICA',104,'#0A1F42','#FFFFFF')}`,
 b:()=>`<rect width="1920" height="1080" fill="#0A1F42"/>
  <g opacity=".18" stroke="#40C0F8" stroke-width="3">${Array.from({length:12},(_,i)=>`<line x1="${i*170}" y1="0" x2="${i*170}" y2="1080"/>`).join('')}${Array.from({length:7},(_,i)=>`<line x1="0" y1="${i*170}" x2="1920" y2="${i*170}"/>`).join('')}</g>
  <circle cx="${CX}" cy="640" r="430" fill="#F8D008"/>
  ${figura({tipo:'carlos',x:CX,y:1180,s:2.6,pose:'desespero',expr:'desesperado'})}
  ${TX(1330,300,'QUEM TEM',180,'#FFFFFF','#0A1F42')}
  ${TX(1330,480,'PRESSA',220,'#F8D008','#0A1F42')}
  ${TX(1330,720,'PAGA 2X',200,'#F84038','#FFFFFF',-2)}
  ${TX(1330,900,'R$ 48 MIL DE DÍVIDA',84,'#40C0F8','#0A1F42')}`,
 c:()=>`<rect width="1920" height="1080" fill="#FFFFFF"/>
  ${figura({tipo:'carlos',x:CX,y:1180,s:2.6,pose:'em_pe',expr:'falando'})}
  <g transform="translate(1330,250) rotate(-4)"><rect x="-340" y="-100" width="680" height="200" rx="16" fill="#F84038" stroke="#1A1A1A" stroke-width="14"/><text x="0" y="52" font-family="DejaVu Sans" font-weight="900" font-size="130" fill="#FFFFFF" text-anchor="middle">R$ 48 MIL</text></g>
  ${TX(1330,600,'A DÍVIDA',190,'#1A1A1A','#FFFFFF')}
  ${TX(1330,800,'FICA?',240,'#F84038','#FFFFFF',-2)}
  ${TX(1330,940,'30 MIL ATÉ SEXTA',92,'#1A1A1A','#FFFFFF')}`,
};
(async()=>{const {chromium}=require('playwright');const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});
 const dir=`/home/user/rota-do-empreendedor/episodios/${EP}/build/thumb_opcoes`; fs.mkdirSync(dir,{recursive:true});
 for(const k of Object.keys(OPCOES)){
  await p.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080">${OPCOES[k]()}</svg></body>`);
  const out=`${dir}/opcao_${k}.png`; await p.screenshot({path:out}); console.log('ok',out);}
 await b.close();})();
