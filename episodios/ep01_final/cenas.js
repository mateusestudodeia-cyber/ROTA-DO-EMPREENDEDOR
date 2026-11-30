// EP01 final: abertura de choque (versão 1, cena 1) + episódio coerente (versão 2, cenas 1 a 16 viram 2 a 17).
const V1=require('./cenas_v1.js'), CO=require('./cenas_coer.js');
const NTOTAL=17;
module.exports=(api)=>{
  const fix=(c)=>c>=1&&c<=NTOTAL?c:1;
  const a=V1({T:(c,i,dt)=>api.T(fix(c),i,dt),F:(c,i,dt)=>api.F(fix(c),i,dt),ini:c=>api.ini(fix(c)),fim:c=>api.fim(fix(c)),n:c=>api.n(fix(c))})[0];
  const sh={T:(c,i,dt)=>api.T(fix(c+1),i,dt),F:(c,i,dt)=>api.F(fix(c+1),i,dt),ini:c=>api.ini(fix(c+1)),fim:c=>api.fim(fix(c+1)),n:c=>api.n(fix(c+1))};
  const b=CO(sh);
  return [a,...b.slice(0,16)];
};
