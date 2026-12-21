// Thumbnail 1280x720 no traço palito. Uso: node motor/thumb.js ep01
const fs=require('fs');const {figura}=require('../biblioteca/personagens');const {P}=require('../biblioteca/cenarios');
const EP=process.argv[2];
const TX=(x,y,t,sz,cor,stroke='#1A1A1A',rot=0)=>`<text x="${x}" y="${y}" transform="rotate(${rot} ${x} ${y})" font-family="DejaVu Sans,sans-serif" font-weight="900" font-size="${sz}" fill="${cor}" text-anchor="middle" stroke="${stroke}" stroke-width="${sz/9}" paint-order="stroke">${t}</text>`;
const CARTEIRA=(x,y,s,rot)=>`<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><rect x="-150" y="-200" width="300" height="400" rx="16" fill="#2E5FA8" stroke="#1A1A1A" stroke-width="10"/><text x="0" y="-90" font-family="DejaVu Sans" font-weight="900" font-size="40" fill="#FFFFFF" text-anchor="middle">CARTEIRA</text><text x="0" y="-45" font-family="DejaVu Sans" font-weight="900" font-size="40" fill="#FFFFFF" text-anchor="middle">DE TRABALHO</text><path d="M-150,40 L-60,10 L0,60 L70,0 L150,50" fill="none" stroke="#FAF7F0" stroke-width="16"/><line x1="-180" y1="-230" x2="180" y2="230" stroke="#E4572E" stroke-width="30" stroke-linecap="round"/><line x1="180" y1="-230" x2="-180" y2="230" stroke="#E4572E" stroke-width="30" stroke-linecap="round"/></g>`;
const THUMBS={
 ep01:()=>`<rect width="1920" height="1080" fill="#FAF7F0"/><rect x="1010" y="0" width="910" height="1080" fill="#F6D9D2"/>
  ${CARTEIRA(250,330,.9,-12)}
  ${[0,1,2].map(k=>`<g transform="translate(${220+(k%2)*50},${1000-k*95}) rotate(${k%2?5:-5}) scale(1.2)">${P.marmita({vapor:k})}</g>`).join('')}
  ${figura({tipo:'carlos',x:720,y:1180,s:2.6,pose:'desespero',expr:'desesperado'})}
  ${TX(1465,300,'SEM CLT',170,'#1A1A1A','#FAF7F0')}${TX(1465,440,'200 VENDAS',110,'#1A1A1A','#FAF7F0')}${TX(1465,780,'−R$ 303',195,'#E4572E','#FAF7F0',-4)}`,
 ep03:()=>`<rect width="1920" height="1080" fill="#0A1F42"/><circle cx="560" cy="640" r="470" fill="#FAF7F0"/>
  ${figura({tipo:'carlos',x:560,y:1180,s:2.6,pose:'desespero',expr:'desesperado'})}
  <g transform="translate(1180,330) rotate(-6)"><path d="M-170,0 L0,-150 L170,0 Z" fill="#E4572E" stroke="#1A1A1A" stroke-width="12"/><rect x="-130" y="0" width="260" height="190" fill="#FAF7F0" stroke="#1A1A1A" stroke-width="12"/><rect x="-35" y="70" width="70" height="120" fill="#8B5A2B" stroke="#1A1A1A" stroke-width="8"/>
   <g transform="rotate(-14)"><rect x="-210" y="40" width="420" height="96" rx="12" fill="none" stroke="#F84038" stroke-width="12"/><text x="0" y="114" font-family="DejaVu Sans" font-weight="900" font-size="74" fill="#F84038" text-anchor="middle">GARANTIA</text></g></g>
  ${TX(1390,760,'R$ 48.000',158,'#F84038','#0A1F42',-3)}${TX(1440,900,'A CASA?',96,'#FFFFFF','#0A1F42')}`,
 ep04:()=>`<rect width="1920" height="1080" fill="#F8D008"/><circle cx="540" cy="640" r="470" fill="#0A1F42"/>
  ${figura({tipo:'carlos',x:540,y:1180,s:2.6,pose:'desespero',expr:'surpreso'})}<g transform="translate(830,470) rotate(12)"><rect x="-70" y="-120" width="140" height="240" rx="22" fill="#1A1A1A"/><rect x="-55" y="-95" width="110" height="180" rx="8" fill="#40C0F8"/><text x="0" y="10" font-family="DejaVu Sans" font-weight="900" font-size="60" fill="#FFFFFF" text-anchor="middle">📞</text></g>
  ${TX(1380,330,'R$ 30.000',165,'#FFFFFF','#0A1F42',-3)}
  <g transform="translate(1390,610) rotate(6)"><rect x="-330" y="-95" width="660" height="170" rx="20" fill="#F84038" stroke="#0A1F42" stroke-width="12"/><text x="0" y="40" font-family="DejaVu Sans" font-weight="900" font-size="104" fill="#FFFFFF" text-anchor="middle">ATÉ SEXTA</text></g>
  ${TX(1390,880,'OU…',110,'#0A1F42','#F8D008')}`,
 ep05:()=>`<rect width="1920" height="1080" fill="#F8D008"/><circle cx="540" cy="640" r="470" fill="#0A1F42"/>
  ${figura({tipo:'carlos',x:540,y:1180,s:2.6,pose:'desespero',expr:'surpreso'})}
  ${TX(1390,300,'250 VENDAS',140,'#FFFFFF','#0A1F42',-3)}
  <g transform="translate(1390,660) rotate(5)"><rect x="-340" y="-130" width="680" height="220" rx="22" fill="#F84038" stroke="#0A1F42" stroke-width="12"/><text x="0" y="50" font-family="DejaVu Sans" font-weight="900" font-size="150" fill="#FFFFFF" text-anchor="middle">R$ 230</text></g>
  `,
 ep06:()=>`<rect width="1920" height="1080" fill="#F84038"/><circle cx="540" cy="640" r="470" fill="#0A1F42"/>
  ${figura({tipo:'carlos',x:540,y:1180,s:2.6,pose:'desespero',expr:'desesperado'})}
  ${TX(1390,300,'VENDEU 9.000',130,'#FFFFFF','#0A1F42',-3)}
  <g transform="translate(1390,660) rotate(5)"><rect x="-340" y="-130" width="680" height="220" rx="22" fill="#F8D008" stroke="#0A1F42" stroke-width="12"/><text x="0" y="50" font-family="DejaVu Sans" font-weight="900" font-size="150" fill="#0A1F42" text-anchor="middle">R$ 900</text></g>
  ${TX(1390,900,'NO CAIXA',100,'#FFFFFF','#0A1F42')}
  `,
 ep07:()=>`<rect width="1920" height="1080" fill="#E4572E"/><circle cx="540" cy="640" r="470" fill="#0A1F42"/>
  ${figura({tipo:'carlos',x:540,y:1180,s:2.6,pose:'desespero',expr:'desesperado'})}
  <g transform="translate(1390,250) rotate(-4)"><text x="0" y="0" font-family="DejaVu Sans" font-weight="900" font-size="120" fill="#FFFFFF" text-anchor="middle" stroke="#0A1F42" stroke-width="12" paint-order="stroke">R$ 1.800</text><path d="M-250,-40 L250,-40" stroke="#F8D008" stroke-width="18"/></g>
  <g transform="translate(1390,640) rotate(5)"><rect x="-340" y="-140" width="680" height="230" rx="22" fill="#F8D008" stroke="#0A1F42" stroke-width="12"/><text x="0" y="42" font-family="DejaVu Sans" font-weight="900" font-size="120" fill="#0A1F42" text-anchor="middle">R$ 2.474</text></g>
  ${TX(1390,900,'POR MÊS',100,'#FFFFFF','#0A1F42')}
  `,
 ep02:()=>`<rect width="1920" height="1080" fill="#22293D"/><circle cx="520" cy="660" r="500" fill="#FAF7F0"/>
  ${figura({tipo:'carlos',x:520,y:1180,s:2.6,pose:'desespero',expr:'desesperado'})}
  <g transform="translate(820,200) rotate(8)"><rect x="-150" y="-55" width="300" height="100" rx="18" fill="#FFFFFF" stroke="#E4572E" stroke-width="8"/><text x="0" y="18" font-family="DejaVu Sans" font-weight="900" font-size="54" fill="#E4572E" text-anchor="middle">"golpe?"</text></g>
  ${TX(1420,320,'+R$ 5.700',150,'#3FA34D','#22293D')}
  <path d="M1420,390 L1420,560" stroke="#FFFFFF" stroke-width="22"/><path d="M1360,540 L1420,620 L1480,540 Z" fill="#FFFFFF"/>
  ${TX(1420,800,'−R$ 600',200,'#E4572E','#22293D',-3)}`,
};
(async()=>{const {chromium}=require('playwright');const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});
 await p.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080">${THUMBS[EP]()}</svg></body>`);
 const out=`/home/user/estudio/episodios/${EP}/thumb_1920.png`;await p.screenshot({path:out});await b.close();
 require('child_process').execSync(`ffmpeg -loglevel error -y -i ${out} -vf scale=1280:720 /home/user/estudio/episodios/${EP}/thumb.png && ffmpeg -loglevel error -y -i ${out} -vf scale=320:180 /home/user/estudio/episodios/${EP}/thumb_mini.jpg && rm ${out}`);console.log('thumb ok',EP);})();
