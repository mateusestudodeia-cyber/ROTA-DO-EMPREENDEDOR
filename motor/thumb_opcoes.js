// Opções gráficas de miniatura (1280x720), traço palito + tipografia do canal. Uso: node motor/thumb_opcoes.js ep04
// Gera 3 variações em episodios/EP/build/thumb_opcoes/ para escolher e testar (Test & Compare).
const fs=require('fs');const {figura}=require('../biblioteca/personagens');
const EP=process.argv[2]||'ep04';
const TX=(x,y,t,sz,cor,stroke='#1A1A1A',rot=0)=>`<text x="${x}" y="${y}" transform="rotate(${rot} ${x} ${y})" font-family="DejaVu Sans,sans-serif" font-weight="900" font-size="${sz}" fill="${cor}" text-anchor="middle" stroke="${stroke}" stroke-width="${sz/9}" paint-order="stroke">${t}</text>`;
const OPCOES={
 a:()=>`<rect width="1920" height="1080" fill="#F8D008"/><circle cx="520" cy="640" r="470" fill="#0A1F42"/>
  ${figura({tipo:'carlos',x:520,y:1180,s:2.6,pose:'desespero',expr:'surpreso'})}
  ${TX(1300,300,'R$ 30 MIL',176,'#0A1F42','#F8D008',-3)}
  <g transform="translate(1340,560) rotate(-5)"><rect x="-360" y="-105" width="720" height="210" rx="22" fill="#F84038" stroke="#0A1F42" stroke-width="14"/><text x="0" y="48" font-family="DejaVu Sans" font-weight="900" font-size="130" fill="#FFFFFF" text-anchor="middle">ATÉ SEXTA</text></g>
  ${TX(1340,850,'OU A DÍVIDA FICA',96,'#0A1F42','#FFFFFF')}`,
 b:()=>`<rect width="1920" height="1080" fill="#0A1F42"/>
  <g opacity=".18" stroke="#40C0F8" stroke-width="3">${Array.from({length:12},(_,i)=>`<line x1="${i*170}" y1="0" x2="${i*170}" y2="1080"/>`).join('')}${Array.from({length:7},(_,i)=>`<line x1="0" y1="${i*170}" x2="1920" y2="${i*170}"/>`).join('')}</g>
  ${figura({tipo:'carlos',x:480,y:1180,s:2.6,pose:'desespero',expr:'desesperado'})}
  ${TX(1360,300,'QUEM TEM',190,'#FFFFFF','#0A1F42')}
  ${TX(1360,500,'PRESSA',250,'#F8D008','#0A1F42')}
  ${TX(1360,760,'PAGA 2X',230,'#F84038','#FFFFFF',-3)}
  ${TX(1360,930,'R$ 48 MIL',110,'#40C0F8','#0A1F42')}`,
 c:()=>`<rect width="1920" height="1080" fill="#FFFFFF"/>
  ${figura({tipo:'carlos',x:520,y:1180,s:2.6,pose:'em_pe',expr:'falando'})}
  <g transform="translate(1270,240) rotate(-4)"><rect x="-300" y="-105" width="600" height="210" rx="16" fill="#F84038" stroke="#1A1A1A" stroke-width="14"/><text x="0" y="58" font-family="DejaVu Sans" font-weight="900" font-size="108" fill="#FFFFFF" text-anchor="middle">R$ 48 MIL</text></g>
  ${TX(1300,520,'A DÍVIDA',200,'#1A1A1A','#FFFFFF')}
  ${TX(1300,740,'FICA?',240,'#F84038','#FFFFFF',-2)}
  ${TX(1300,900,'30 MIL ATÉ SEXTA',92,'#1A1A1A','#FFFFFF')}`,
};
(async()=>{const {chromium}=require('playwright');const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});
 const dir=`/home/user/rota-do-empreendedor/episodios/${EP}/build/thumb_opcoes`; fs.mkdirSync(dir,{recursive:true});
 for(const k of Object.keys(OPCOES)){
  await p.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080">${OPCOES[k]()}</svg></body>`);
  const out=`${dir}/opcao_${k}.png`; await p.screenshot({path:out}); console.log('ok',out);}
 await b.close();})();
