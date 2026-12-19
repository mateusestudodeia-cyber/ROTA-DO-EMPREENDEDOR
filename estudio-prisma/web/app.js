const $=s=>document.querySelector(s),api=async(u,o={})=>{const r=await fetch(u,{headers:{'content-type':'application/json'},...o,body:o.body&&JSON.stringify(o.body)});
 const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(typeof j.detail==='string'?j.detail:'dados inválidos');return j};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let SYS=null;const ROT={ideia:0,assunto:'Assunto',acao:'Ação',cenario:'Cenário',camera:'Câmera / movimento',iluminacao:'Iluminação',aparencia:'Aparência visual',evitar:'Evitar'};
const OPC={camera:['','plano fixo','travelling lento','câmera na mão','aproximação (zoom in)','plano aéreo'],iluminacao:['','luz natural','hora dourada','noite','estúdio','neon'],aparencia:['','realista','documental','animação 3D','ilustração']};
document.querySelectorAll('#abas button').forEach(b=>b.onclick=()=>{document.querySelectorAll('#abas button').forEach(x=>x.classList.toggle('on',x===b));
 ['criar','trabalhos','biblioteca','auto'].forEach(a=>$('#'+a).hidden=a!==b.dataset.a);render()});
const fmt=s=>s>=3600?(s/3600).toFixed(1)+' h':s>=60?Math.round(s/60)+' min':s+' s';
async function sistema(){SYS=await api('/api/sistema');const b=$('#banner');
 if(SYS.geracao_real_disponivel){b.className='bom';b.textContent='Modelo local pronto: '+SYS.modelo.nome+'. Geração real em CPU, sem serviços externos.'}
 else{b.className='ruim';b.textContent='Geração real INDISPONÍVEL: '+SYS.motivo_indisponivel+'. Você pode montar a fila, mas nenhum vídeo será produzido até o modelo estar instalado.'}
 if(!$('#res').options.length){const m=SYS.modelo;m.resolucoes.forEach(r=>$('#res').add(new Option(r[2],r[0]+'x'+r[1])));
  m.quadros.forEach(q=>$('#qd').add(new Option((q/m.fps).toFixed(1)+' s ('+q+' quadros, '+m.fps+' fps)',q)));$('#res').value='320x192';$('#qd').value=17;
  $('#semRef').textContent=m.aceita_imagem_referencia?'':'(indisponível: o modelo local escolhido só faz texto→vídeo)';}}
function params(){let [w,h]=$('#res').value.split('x').map(Number);if($('#ori').value==='r')[w,h]=[h,w];
 return{largura:w,altura:h,quadros:+$('#qd').value,passos:+$('#passos').value,guia:+$('#guia').value,semente:+$('#semente').value}}
function cena(){const c={};document.querySelectorAll('[data-c]').forEach(e=>c[e.dataset.c]=e.value);return c}
async function resumo(){try{const e=await api('/api/estimar',{method:'POST',body:params()});const p=params();
 $('#resumo').innerHTML=`<b>${p.largura}×${p.altura}</b>, ${p.quadros} quadros (${(p.quadros/16).toFixed(1)} s), ${p.passos} passos<br>Tempo estimado: <b>${fmt(e.segundos)}</b> <small>(${esc(e.base)})</small>
 <br>RAM: ~${SYS.modelo.ram_minima_gb} GB (disponível ${SYS.sistema.ram_livre_gb} GB). ${e.pesado?'<br><b class="aviso">Trabalho longo e pesado: ocupa todos os núcleos durante esse tempo.</b>':''}`}catch(x){$('#resumo').textContent=x.message}}
$('#btnPreparar').onclick=async()=>{try{const r=await api('/api/preparar',{method:'POST',body:{ideia:$('#ideia').value}});
 $('#avisoCena').textContent=r.aviso;$('#camposCena').innerHTML=Object.keys(ROT).filter(k=>k!=='ideia').map(k=>`<label>${ROT[k]}${OPC[k]?`<select data-c="${k}">${OPC[k].map(o=>`<option ${o===r.cena[k]?'selected':''}>${o}</option>`).join('')}</select>`:`<input data-c="${k}" value="${esc(r.cena[k])}">`}</label>`).join('');
 document.querySelectorAll('[data-c]').forEach(e=>e.oninput=prompt);$('#cenaBox').hidden=$('#cfgBox').hidden=false;prompt();resumo()}catch(x){alert(x.message)}};
async function prompt(){try{$('#promptFinal').textContent=(await api('/api/prompt',{method:'POST',body:cena()})).prompt}catch(x){$('#promptFinal').textContent=x.message}}
['res','ori','qd','passos'].forEach(i=>$('#'+i).onchange=resumo);
$('#btnGerar').onclick=async()=>{try{const r=await api('/api/trabalhos',{method:'POST',body:{ideia:$('#ideia').value,cena:cena(),params:params(),projeto:$('#projeto').value}});alert('Trabalho #'+r.id+' na fila. Ele ainda NÃO começou: rode em “Trabalhos” ou ligue a execução automática.')}catch(x){alert(x.message)}};
$('#btnLote').onclick=async()=>{try{const ideias=$('#lote').value.split('\n').filter(x=>x.trim());const r=await api('/api/lote',{method:'POST',body:{ideias,params:params(),projeto:$('#projeto').value}});alert(r.ids.length+' trabalhos na fila.')}catch(x){alert(x.message)}};
async function listaT(){const {trabalhos}=await api('/api/trabalhos');const aguard=trabalhos.some(t=>t.estado==='aguardando');
 $('#listaT').innerHTML=`<button class="forte" ${aguard?'':'disabled'} onclick="exe()">Rodar o próximo agora</button> <small>Fila: ${SYS.fila.pendentes} aguardando${SYS.fila.atual?', rodando #'+SYS.fila.atual:''}</small>`+
 (trabalhos.map(t=>`<div class="card"><b>#${t.id}</b> <span class="estado ${t.estado}">${t.estado}</span> <span class="m">${esc(t.projeto)}</span><br>${esc(t.ideia)}<br>
 <small>${t.params.largura}×${t.params.altura}, ${t.params.quadros} quadros, ${t.params.passos} passos</small>
 ${t.progresso_real&&t.passos?`<progress value="${t.passo}" max="${t.passos}"></progress><small>passo ${t.passo}/${t.passos} (progresso real do modelo)</small>`:(t.estado==='gerando'||t.estado==='preparando'?'<br><small>Progresso desconhecido nesta etapa (carregando modelo / codificando texto).</small>':'')}
 ${t.erro?`<br><span style="color:var(--r)">${esc(t.erro)}</span>`:''}${t.metricas?`<br><small>Medido: ${esc(JSON.stringify(t.metricas))}</small>`:''}
 <div>${['aguardando','preparando','gerando'].includes(t.estado)?`<button onclick="act(${t.id},'cancelar')">Cancelar</button>`:''}${['interrompido','erro'].includes(t.estado)?`<button onclick="act(${t.id},'retomar')">Recolocar na fila (recomeça do zero)</button>`:''}${['preparando','gerando'].includes(t.estado)?'':`<button onclick="del(${t.id})">Apagar</button>`}</div>
 ${t.log?`<details><summary>Registro</summary><pre>${esc(t.log)}</pre></details>`:''}</div>`).join('')||'<p class="m">Nenhum trabalho ainda.</p>')}
window.exe=async()=>{try{await api('/api/fila/executar',{method:'POST'})}catch(x){alert(x.message)}render()};
window.act=async(i,a)=>{try{await api(`/api/trabalhos/${i}/${a}`,{method:'POST'})}catch(x){alert(x.message)}render()};
window.del=async i=>{if(confirm('Apagar trabalho e arquivos?')){try{await api('/api/trabalhos/'+i,{method:'DELETE'})}catch(x){alert(x.message)}render()}};
async function biblio(){const p=$('#filtroProj').value;const {trabalhos,projetos}=await api('/api/trabalhos?estado=concluido'+(p?'&projeto='+encodeURIComponent(p):''));
 const f=$('#filtroProj');if(f.options.length-1!==projetos.length){const v=f.value;f.innerHTML='<option value="">Todos</option>'+projetos.map(x=>`<option>${esc(x)}</option>`).join('');f.value=v}
 $('#grade').innerHTML=trabalhos.filter(t=>t.arquivo).map(t=>`<div class="card"><video controls preload="none" poster="/media/${t.id}/thumb" src="/media/${t.id}/video"></video>
 <br>${esc(t.ideia)}<br><small>${new Date(t.criado*1000).toLocaleString('pt-BR')} · ${t.params.largura}×${t.params.altura} · ${t.params.quadros} quadros · ${t.params.passos} passos · semente ${t.params.semente}<br>Gerado por ${esc(SYS.modelo.nome)}</small><br>
 <a href="/media/${t.id}/video" download><button>Baixar</button></a></div>`).join('')||'<p class="m">Nenhum vídeo gerado de verdade ainda. A biblioteca só mostra arquivos reais.</p>'}
async function autoTab(){const c=SYS.config,s=SYS.sistema,m=SYS.modelo;
 $('#autoBox').innerHTML=`<h2>Execução autônoma</h2><div class="card">
 <label><input type="checkbox" id="cAuto" ${c.auto_ativo?'checked':''} style="width:auto"> Rodar a fila sozinho enquanto este servidor estiver ligado</label>
 <label><input type="checkbox" id="cPausa" ${c.pausado?'checked':''} style="width:auto"> Pausada</label>
 <div class="grid2"><label>Máx. trabalhos por sessão do servidor<input id="cN" type="number" value="${c.max_trabalhos_por_sessao}"></label>
 <label>Máx. segundos totais por sessão<input id="cT" type="number" value="${c.max_segundos_total}"></label>
 <label>Máx. quadros por vídeo<input id="cQ" type="number" value="${c.max_quadros}"></label></div>
 <button class="forte" onclick="salvarCfg()">Salvar regras</button>
 <p class="aviso">Isto só funciona com este servidor ligado. Quando a sessão do Claude Code termina ou o contêiner é suspenso, nada roda: a fila fica salva e é retomada quando você iniciar o servidor de novo.</p>
 <p class="m">Nesta sessão: ${SYS.fila.feitos_na_sessao} feitos, ${SYS.fila.segundos_na_sessao}s usados. ${SYS.interrompidos_ao_iniciar?SYS.interrompidos_ao_iniciar+' trabalho(s) ficaram interrompidos por reinício.':''}</p></div>
 <h2>Sistema (medido)</h2><div class="card"><small>CPU: ${esc(s.cpu)}, ${s.nucleos} núcleos · RAM ${s.ram_total_gb} GB (livre ${s.ram_livre_gb}) · disco livre ${s.disco_livre_gb} GB · GPU: ${s.gpu?'sim':'não'} · bf16 nativo: ${s.bf16_nativo?'sim':'não'} · ffmpeg: ${s.ffmpeg?'sim':'não'}</small></div>
 <h2>Modelo</h2><div class="card"><b>${esc(m.nome)}</b> · licença ${esc(m.licenca)} · download ~${m.download_gb} GB · RAM mín. ${m.ram_minima_gb} GB<ul>${m.notas.map(n=>`<li>${esc(n)}</li>`).join('')}</ul>
 ${SYS.geracao_real_disponivel?'<b style="color:var(--g)">Instalado.</b>':`<button class="forte" onclick="baixar()" ${SYS.download.ativo?'disabled':''}>Baixar modelo (~${m.download_gb} GB, vai para o disco deste ambiente)</button>`}
 ${SYS.download.erro?`<p style="color:var(--r)">${esc(SYS.download.erro)}</p>`:''}<pre>${esc(SYS.download.log.join('\n'))}</pre></div>
 <h2>Persistência</h2><div class="card"><small>${esc(SYS.persistencia)}</small></div>`}
window.salvarCfg=async()=>{try{await api('/api/config',{method:'PUT',body:{auto_ativo:$('#cAuto').checked,pausado:$('#cPausa').checked,max_trabalhos_por_sessao:+$('#cN').value,max_segundos_total:+$('#cT').value,max_quadros:+$('#cQ').value}})}catch(x){alert(x.message)}render()};
window.baixar=async()=>{if(!confirm('Baixar ~'+SYS.modelo.download_gb+' GB do Hugging Face para o disco deste ambiente?'))return;try{await api('/api/modelo/baixar',{method:'POST'})}catch(x){alert(x.message)}render()};
async function render(){await sistema();const a=document.querySelector('#abas .on').dataset.a;if(a==='trabalhos')listaT();if(a==='biblioteca')biblio();if(a==='auto')autoTab()}
render();setInterval(()=>{if(!document.hidden&&!document.activeElement?.closest('#auto')&&document.querySelector('#abas .on').dataset.a!=='criar')render()},4000);
