// Auditoria: textos, balões e painéis que ficam na tela tempo demais pouco para ser lidos (< MIN s).
// Uso: node motor/auditar_textos.js ep01_final [MIN=0.8]
const fs=require('fs'); const EP=process.argv[2], MIN=+(process.argv[3]||0.8);
const BASE=`${__dirname}/../episodios/${EP}`;
const TL=JSON.parse(fs.readFileSync(`${BASE}/build/timeline.json`,'utf8'));
const porCena={}; TL.falas.forEach(f=>(porCena[f.cena]=porCena[f.cena]||[]).push(f));
const ids=Object.keys(porCena).map(Number).sort((a,b)=>a-b);
const ini=c=>porCena[c][0].ini-(c===ids[0]?porCena[c][0].ini:0.25);
const fim=c=>{const k=ids.indexOf(c);return k<ids.length-1?ini(ids[k+1]):TL.duracao;};
const api={T:(c,i,dt=0)=>porCena[c][Math.min(i,porCena[c].length-1)].ini+dt, F:(c,i,dt=0)=>porCena[c][Math.min(i,porCena[c].length-1)].fim+dt, ini, fim, n:c=>porCena[c].length};
const cenas=require(`${BASE}/cenas.js`)(api);
const ruim=[];
cenas.forEach((c,ci)=>{
  const itens=[...(c.itens||[]),...(c.fixos||[])];
  itens.forEach(el=>{
    if(!['txt','balao','prop','painel','contador'].includes(el.tipo)) return;
    if(el.t0==null) return;
    const t1=el.t1; if(t1==null) return;
    const dur=t1-el.t0;
    if(dur<MIN){ruim.push({cena:ci+1,tipo:el.tipo,texto:(el.txt||el.nome||el.titulo||'').toString().slice(0,40),de:+el.t0.toFixed(2),ate:+t1.toFixed(2),dur:+dur.toFixed(2)});}
  });
});
console.log(JSON.stringify(ruim,null,1)); console.log(`${ruim.length} item(ns) abaixo de ${MIN}s`);
