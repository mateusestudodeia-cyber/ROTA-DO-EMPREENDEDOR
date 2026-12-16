// Compila uma ideia (plano.json) em um episódio pronto para produzir no estilo do canal.
// Uso: node cerebro/compilar.js cerebro/ideias/<slug>.json
//  → episodios/<slug>/{plano.json, roteiro.md, cenas.js}; depois: bash cerebro/produzir.sh <slug>
const fs=require('fs'), path=require('path');
const E=require('./estilo');
const arq=process.argv[2]; if(!arq){console.error('uso: node cerebro/compilar.js cerebro/ideias/<slug>.json');process.exit(1)}
const plano=JSON.parse(fs.readFileSync(arq,'utf8'));
const erros=[];
if(!plano.slug||!/^[a-z0-9_]+$/.test(plano.slug)) erros.push('slug ausente ou inválido (só a-z, 0-9 e _)');
if(/^ep\d+$/.test(plano.slug||'')) erros.push('slug no formato epNN é reservado aos episódios do canal');
(plano.planos||[]).forEach((p,i)=>{const n=i+1;
  if(!p.fala) erros.push(`plano ${n}: sem fala`);
  const w=(p.fala||'').split(/\s+/).length; if(w>14) erros.push(`plano ${n}: fala com ${w} palavras (máx. 14; um plano dura 1,5 a 3 s)`);
  if(!['personagem','info','abertura'].includes(p.tipo)) erros.push(`plano ${n}: tipo deve ser personagem, info ou abertura`);
  if(p.angulo&&!['close','contra_plongee','plongee','geral'].includes(p.angulo)) erros.push(`plano ${n}: angulo deve ser close, contra_plongee, plongee ou geral`);
  if(p.tipo==='info'&&!(p.grafico&&E.G[p.grafico.tipo])) erros.push(`plano ${n}: gráfico inválido (${Object.keys(E.G).join(', ')})`);
});
// gramática da referência: alternar personagem e infográfico (no máximo 3 do mesmo tipo seguidos)
let seq=1;(plano.planos||[]).forEach((p,i,a)=>{if(i&&((p.tipo==='personagem')===(a[i-1].tipo==='personagem')))seq++;else seq=1;if(seq>3)erros.push(`plano ${i+1}: 4 planos seguidos do mesmo tipo (alterne personagem e infográfico)`)});
// fórmulas de roteiro (agente roteirista do guia dos 11 agentes): gancho com fórmula, blocos, regras
const RT=require('./roteirista').validar(plano); erros.push(...RT.erros);
if(RT.avisos.length) console.error('# Avisos\n- '+RT.avisos.join('\n- '));
if(erros.length){console.error('# Plano REPROVADO\n- '+erros.join('\n- '));process.exit(1)}
const dir=path.join(__dirname,'..','episodios',plano.slug); fs.mkdirSync(dir,{recursive:true});
fs.writeFileSync(path.join(dir,'plano.json'),JSON.stringify(plano,null,1));
fs.writeFileSync(path.join(dir,'roteiro.md'),E.roteiro(plano));
fs.writeFileSync(path.join(dir,'cenas.js'),"// Gerado pelo cérebro do estilo. Edite o plano.json e rode de novo cerebro/compilar.js.\nmodule.exports=api=>require('../../cerebro/estilo').montar(require('./plano.json'),api);\n");
console.log(`# Plano APROVADO: ${plano.planos.length} planos → episodios/${plano.slug}/ (próximo: bash cerebro/produzir.sh ${plano.slug})`);
