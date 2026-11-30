// Teste de 1 minuto: abertura de choque (versão 1, cena 1) + versão coerente (cenas 1 e 2 viram 2 e 3).
// Os módulos originais montam todas as suas cenas; aqui usamos só as que interessam e descartamos o resto.
const V1=require('./cenas_v1.js'), CO=require('./cenas_coer.js');
const NTEST=3;
module.exports=(api)=>{
  const fix=(c)=>c>=1&&c<=NTEST?c:1;                       // cenas fora do teste apontam para a 1 (descartadas)
  const a=V1({T:(c,i,dt)=>api.T(fix(c),i,dt),F:(c,i,dt)=>api.F(fix(c),i,dt),ini:c=>api.ini(fix(c)),fim:c=>api.fim(fix(c)),n:c=>api.n(fix(c))})[0];
  const sh={T:(c,i,dt)=>api.T(fix(c+1),i,dt),F:(c,i,dt)=>api.F(fix(c+1),i,dt),ini:c=>api.ini(fix(c+1)),fim:c=>api.fim(fix(c+1)),n:c=>api.n(fix(c+1))};
  const b=CO(sh);
  return [a,b[0],b[1]];
};
