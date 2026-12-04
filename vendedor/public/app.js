const $ = s => document.querySelector(s), brl = n => 'R$ ' + Number(n || 0).toFixed(2).replace('.', ',');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const api = async (u, m = 'GET', b) => { const r = await fetch(u, { method: m, body: b === undefined ? undefined : JSON.stringify(b) }); const j = await r.json(); if (!r.ok) throw new Error(j.error || 'Erro'); return j; };
let S, open = null; const ui = { };
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); setTimeout(() => e.classList.remove('on'), 1800); }
async function act(fn) { try { await fn(); await load(); } catch (e) { toast('⚠️ ' + e.message); } }
async function load() { S = await api('/api/state'); render(); }
function copy(t, el) { navigator.clipboard.writeText(t).then(() => toast('Copiado! Cole no anúncio ✔')); }
window.cp = (pid, cid, k) => { const p = S.products.find(x => x.id === pid), c = p.plano.find(x => x.id === cid); copy(c[k]); };
function go() { const h = location.hash.slice(1) || 'hoje'; open = h.startsWith('p/') ? h.slice(2) : null; const tab = open ? 'produtos' : h; document.querySelectorAll('nav a').forEach(a => a.classList.toggle('on', a.id === 'n-' + tab)); if (S) render(); }
addEventListener('hashchange', go);
function render() {
  const h = (location.hash.slice(1) || 'hoje'), a = $('#app');
  if (open) { const p = S.products.find(x => x.id === open); a.innerHTML = p ? product(p) : '<p>Produto não encontrado.</p>'; return; }
  a.innerHTML = ({ hoje, produtos, escada, config }[h] || hoje)();
}
// ---------- HOJE ----------
function hoje() {
  const L = S.ladder, tk = S.tasks, ativos = S.products.filter(p => p.status === 'ativo').length;
  return `<h1>🛒 Vendedor</h1>
  <div class="card"><div class="row"><div><div class="mut">Capital da escada</div><div class="big">${brl(L.capital)}</div></div><div><div class="mut">Vendas / lucro</div><div class="big">${L.vendas} · ${brl(L.lucro)}</div></div><div><div class="mut">Anúncios ativos</div><div class="big">${ativos}</div></div></div>
  <div class="mut" style="margin-top:8px">Meta: ${esc(L.meta.nome)} (${brl(L.meta.valor)})</div><div class="bar"><i style="width:${L.meta.pct}%"></i></div></div>
  <div class="card"><h2>📋 O que fazer agora (${tk.length})</h2>${tk.length ? tk.slice(0, 40).map(t => `<div class="task"><span>${esc(t.txt)}</span>${taskBtn(t)}</div>`).join('') : '<p class="mut">Tudo em dia! 🎉 Cadastre um produto ou aguarde compradores.</p>'}</div>
  ${S.products.length ? '' : '<div class="card"><h2>Comece aqui</h2><p>1) Vá em <b>Produtos</b> e cadastre o primeiro item (fotos, custo, preço).<br>2) O app mostra os melhores canais, os textos prontos e o link para anunciar em cada um.<br>3) Registre compradores, negocie com as respostas sugeridas e marque “Vendi!”.</p><a class="btn" href="#produtos">Cadastrar produto</a></div>'}`;
}
function taskBtn(t) {
  if (t.tipo === 'preco') return `<button class="sm" onclick="act(()=>api('/api/products/${t.pid}','PATCH',{price:${t.novo}}))">Baixar</button>`;
  if (t.tipo === 'grupo') return `<button class="sm" onclick='act(()=>api("/api/products/${t.pid}/posted","POST",{group:${JSON.stringify(t.grupo)}}))'>Já postei</button><a class="btn sm s" href="#p/${t.pid}">Abrir</a>`;
  return `<a class="btn sm" href="#p/${t.pid}">Abrir</a>`;
}
// ---------- PRODUTOS ----------
function produtos() {
  const at = S.products.filter(p => p.status === 'ativo'), vd = S.products.filter(p => p.status === 'vendido');
  return `<h1>📦 Produtos</h1><div class="card"><h2>Novo produto</h2>
  <label>Nome (modelo exato vende mais)</label><input id="n" placeholder="Ex: Samsung Galaxy A12 64GB">
  <div class="row"><div><label>Categoria</label><select id="cat">${Object.entries(S.cats).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></div>
  <div><label>Custo total (compra + reforma)</label><input id="cost" type="number" inputmode="decimal" placeholder="R$"></div></div>
  <div class="row"><div><label>Preço do anúncio (vazio = sugerido)</label><input id="price" type="number" inputmode="decimal"></div><div><label>Preço mínimo (vazio = sugerido)</label><input id="min" type="number" inputmode="decimal"></div></div>
  <label>Estado</label><input id="cond" placeholder="Ex: reformado, bateria nova, sem riscos">
  <label>Descrição / especificações</label><textarea id="desc" rows="3" placeholder="Cole as especificações (ou use ✨ IA depois de criar)"></textarea>
  <div class="row"><input id="city" placeholder="Cidade/bairro" value="${esc(S.settings.city)}"><label style="align-self:center"><input type="checkbox" id="trade" style="width:auto"> Aceito troca</label></div>
  <label>Fotos (várias)</label><input id="ph" type="file" accept="image/*" multiple><button onclick="addProduct()">Criar e ver canais de venda</button></div>
  <h2>Ativos (${at.length})</h2>${at.map(card).join('') || '<p class="mut">Nenhum.</p>'}
  <h2>Vendidos (${vd.length})</h2>${vd.map(card).join('') || '<p class="mut">Nenhum ainda.</p>'}`;
}
const card = p => `<a href="#p/${p.id}" style="text-decoration:none;color:inherit"><div class="card"><div class="row" style="flex-wrap:nowrap;align-items:center"><div style="flex:0 0 64px">${p.photos[0] ? `<img src="/photos/${p.photos[0]}" width=64 height=64 style="border-radius:10px;object-fit:cover">` : '📦'}</div><div><b>${esc(p.name)}</b><div class="mut">${p.status === 'vendido' ? `Vendido ${brl(p.soldPrice)} · lucro ${brl(p.soldPrice - p.cost)}` : `${brl(p.price)} · ${p.dias}d · ${Object.values(p.channels).filter(c => c.status === 'postado').length} canais · ${p.leads.length} contatos`}</div></div></div></div></a>`;
async function addProduct() {
  await act(async () => {
    const p = await api('/api/products', 'POST', { name: $('#n').value, category: $('#cat').value, cost: $('#cost').value, price: $('#price').value, minPrice: $('#min').value, condition: $('#cond').value, description: $('#desc').value, city: $('#city').value, acceptsTrade: $('#trade').checked });
    for (const f of $('#ph').files) await upload(p.id, f);
    location.hash = '#p/' + p.id;
  });
}
function shrink(file) { return new Promise(r => { const i = new Image(); i.onload = () => { const k = Math.min(1, 1280 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = i.width * k; c.height = i.height * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); c.toBlob(r, 'image/jpeg', .85); }; i.onerror = () => r(file); i.src = URL.createObjectURL(file); }); }
async function upload(id, f) { await fetch(`/api/products/${id}/photo`, { method: 'POST', body: await shrink(f) }); }
// ---------- PRODUTO ----------
function stars(n) { return '<span class="stars">' + '★'.repeat(n) + '☆'.repeat(5 - n) + '</span>'; }
function product(p) {
  const pr = p.precos, ativo = p.status === 'ativo', ps = p.plano;
  const posted = ps.filter(c => p.channels[c.id]?.status === 'postado').length;
  return `<a href="#produtos">← Produtos</a><h1>${esc(p.name)} <span class="tag ${ativo ? 'ok' : ''}">${p.status}</span></h1>
  <div class="card"><div class="photos">${p.photos.map(f => `<span><img src="/photos/${f}" onclick="if(confirm('Remover foto?'))act(()=>api('/api/products/${p.id}/photo/${f}','DELETE'))">`).join('</span>')}</span></div>
  <input type="file" accept="image/*" multiple onchange="(async()=>{for(const f of this.files)await upload('${p.id}',f);load()})()"><div class="mut">Dica: 5+ fotos, luz natural, tela ligada e uma foto do “antes/depois” da reforma.</div></div>
  <div class="card"><h2>💰 Preço</h2><div class="row"><div><label>Custo</label><input id="e-cost" type="number" value="${p.cost}"></div><div><label>Anúncio</label><input id="e-price" type="number" value="${p.price}"></div><div><label>Mínimo</label><input id="e-min" type="number" value="${p.minPrice}"></div></div>
  <button class="s sm" onclick="act(()=>api('/api/products/${p.id}','PATCH',{cost:$('#e-cost').value,price:$('#e-price').value,minPrice:$('#e-min').value}))">Salvar preços</button>
  <div class="mut">Sugestões — venda rápida: <b>${brl(pr.venda_rapida)}</b> · alvo: <b>${brl(pr.alvo)}</b> · piso seguro: <b>${brl(pr.minimo_seguro)}</b>. Lucro previsto: ${brl(p.price - p.cost)}${p.price * .84 - p.cost < 0 ? '' : ` · no Mercado Livre sobra ≈ ${brl(pr.taxa_ml_embutida)} após taxa`}.</div>
  ${p.baixar ? `<p class="warn">⚠️ ${p.baixar.motivo}: sugiro baixar para ${brl(p.baixar.novo)}. <button class="sm" onclick="act(()=>api('/api/products/${p.id}','PATCH',{price:${p.baixar.novo}}))">Baixar</button></p>` : ''}
  <details><summary>🔎 Pesquisar preço de mercado e especificações</summary>${p.links.map(l => `<p><a href="${l.u}" target="_blank" rel="noopener">${l.t} ↗</a></p>`).join('')}</details></div>
  <div class="card"><h2>📝 Descrição</h2><label>Estado</label><input id="e-cond" value="${esc(p.condition)}"><textarea id="e-desc" rows="4">${esc(p.description)}</textarea>
  <button class="s sm" onclick="act(()=>api('/api/products/${p.id}','PATCH',{condition:$('#e-cond').value,description:$('#e-desc').value}))">Salvar texto</button>
  <button class="sm" onclick="aiDesc('${p.id}')">✨ Gerar descrição com IA</button></div>
  <div class="card"><h2>🧭 Caminhos de venda (${posted}/${ps.length})</h2><div class="mut">Ordenados pelo que mais funciona para ${esc(S.cats[p.category] || 'este produto')}. Quanto mais canais ativos, mais rápido vende.</div>
  ${ps.map(c => chan(p, c)).join('')}</div>
  ${ativo ? `<div class="card"><h2>💬 Compradores</h2>
  ${p.leads.map(l => lead(p, l)).join('')}
  <h3>Registrar novo contato</h3><div class="row"><input id="l-who" placeholder="Nome"><select id="l-ch"><option value="">Canal…</option>${ps.map(c => `<option>${esc(c.nome)}</option>`).join('')}</select></div>
  <textarea id="l-msg" rows="2" placeholder="Cole a mensagem dele (ex: faz por 300?)"></textarea>
  <button onclick="act(()=>api('/api/products/${p.id}/lead','POST',{who:$('#l-who').value,channel:$('#l-ch').value,msg:$('#l-msg').value}))">Salvar contato</button>
  <button class="s" onclick="suggest('${p.id}')">Sugerir resposta</button><pre id="reply" class="mut hide"></pre></div>
  <div class="card"><h2>✅ Fechou?</h2><div class="row"><input id="s-price" type="number" placeholder="Vendi por (R$)" value="${p.price}"><select id="s-ch"><option value="">Por qual canal?</option>${ps.map(c => `<option>${esc(c.nome)}</option>`).join('')}</select></div><button onclick="sold('${p.id}')">🎉 Vendi!</button></div>` : `<div class="card"><h2>Vendido por ${brl(p.soldPrice)}</h2><p>Lucro: <b>${brl(p.soldPrice - p.cost)}</b>. Reinvista agora: veja a aba 🪜 Escada.</p></div>`}
  <button class="s d sm" onclick="if(confirm('Apagar produto?'))act(async()=>{await api('/api/products/${p.id}','DELETE');location.hash='#produtos'})">Apagar produto</button>`;
}
function chan(p, c) {
  const st = p.channels[c.id], on = st?.status === 'postado';
  return `<div class="ch"><div class="row" style="align-items:center;flex-wrap:nowrap"><div><b>${c.icone} ${esc(c.nome)}</b> ${stars(c.nota)}<div class="mut">${esc(c.taxa)} · ${esc(c.rapidez)}</div></div>${on ? `<span class="tag ok" style="flex:0 0 auto">postado há ${Math.floor((Date.now() - st.at) / 864e5)}d</span>` : ''}</div>
  <details><summary class="mut">Texto pronto e dicas</summary><div class="mut" style="margin:6px 0">💡 ${esc(c.dica)}</div>${c.id !== 'recompra' && c.id !== 'indicacao' ? `<div class="mut">Título:</div><pre>${esc(c.titulo)}</pre><button class="s sm" onclick="cp('${p.id}','${c.id}','titulo')">Copiar título</button>` : ''}<pre>${esc(c.texto)}</pre><button class="sm" onclick="cp('${p.id}','${c.id}','texto')">Copiar texto</button></details>
  <div style="margin-top:6px">${c.url ? `<a class="btn sm s" href="${c.url}" target="_blank" rel="noopener">Abrir ${esc(c.nome.split(' ')[0])} ↗</a>` : ''}${c.id === 'telegram' ? `<button class="sm" onclick="act(()=>api('/api/products/${p.id}/telegram','POST',{auto:true}).then(()=>toast('Publicado no Telegram ✔')))">🚀 Publicar + repostar automático</button>` : `<button class="sm ${on ? 's' : ''}" onclick="act(()=>api('/api/products/${p.id}/channel','POST',{channel:'${c.id}'}))">${on ? '↻ Renovei' : '✔ Já postei'}</button>`}</div></div>
  ${c.id === 'grupos' && S.groups.length ? `<div class="mut" style="margin:-4px 0 8px 10px">Grupos: ${S.groups.map(g => { const l = p.posts.filter(x => x.group === g).pop(), due = !l || Date.now() - l.at > 1728e5; return `<button class="sm ${due ? '' : 's'}" onclick='act(()=>api("/api/products/${p.id}/posted","POST",{group:${JSON.stringify(g)}}))'>${esc(g)}${due ? '' : ' ✓'}</button>`; }).join('')}</div>` : ''}`;
}
function lead(p, l) {
  const wa = S.settings.whatsapp; 
  return `<div class="task" style="display:block"><b>${esc(l.who || 'Comprador')}</b> <span class="tag">${l.status}</span><span class="mut"> ${esc(l.channel)} · ${new Date(l.at).toLocaleDateString('pt-BR')}</span><div class="mut">“${esc(l.msg)}”</div>
  ${['novo', 'negociando'].includes(l.status) ? `<button class="sm s" onclick="reply('${p.id}',${JSON.stringify(l.msg).replace(/"/g, '&quot;')})">Sugerir resposta</button><button class="sm s" onclick="act(()=>api('/api/products/${p.id}/lead/${l.id}','PATCH',{status:'negociando'}))">Negociando</button><button class="sm s" onclick="act(()=>api('/api/products/${p.id}/lead/${l.id}','PATCH',{status:'perdido'}))">Perdido</button>` : ''}</div>`;
}
window.reply = async (id, msg) => { try { const r = await api(`/api/products/${id}/reply`, 'POST', { msg }); showReply(r); } catch (e) { toast(e.message) } };
window.suggest = async id => { const msg = $('#l-msg').value; if (!msg) return toast('Cole a mensagem do comprador'); reply(id, msg); };
function showReply(r) { const e = $('#reply'); e.classList.remove('hide'); e.innerHTML = esc(r.text) + `<br><button class="sm" onclick='copy(${JSON.stringify(r.text).replace(/'/g, '&#39;')})'>Copiar resposta</button>${r.ia ? ' <span class="tag ok">IA</span>' : ''}`; e.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
window.sold = id => act(async () => { await api(`/api/products/${id}/sold`, 'POST', { price: $('#s-price').value, channel: $('#s-ch').value }); toast('🎉 Parabéns! Hora de comprar o próximo.'); });
window.aiDesc = async id => { toast('Gerando…'); const r = await api(`/api/products/${id}/describe`, 'POST', {}); if (r.text) { await api(`/api/products/${id}`, 'PATCH', { description: r.text }); await load(); } else toast(r.erro); };
// ---------- ESCADA ----------
function escada() {
  const L = S.ladder, st = S.ladderSteps, nomes = Object.fromEntries(S.products.flatMap(() => []));
  return `<h1>🪜 Escada de lucro</h1><div class="card"><div class="mut">Meta: ${esc(L.meta.nome)}</div><div class="big">${brl(L.capital)} <span class="mut">de ${brl(L.meta.valor)}</span></div><div class="bar"><i style="width:${L.meta.pct}%"></i></div>
  <p>Você está no: <b>${esc(L.degrau.nome)}</b><br><span class="mut">${esc(L.degrau.dica)}</span></p>
  <p>💡 <b>Orçamento para o próximo produto: ${brl(L.orcamento)}</b>${L.prox ? `<br><span class="mut">Faltam ${brl(L.prox.de - L.capital)} para o ${esc(L.prox.nome)}</span>` : ''}</p></div>
  <div class="card"><h2>Resultados</h2><p>Vendas: <b>${L.vendas}</b> · Lucro: <b>${brl(L.lucro)}</b> · Tempo médio para vender: <b>${L.dias ?? '—'} dias</b></p>
  ${Object.keys(L.canal).length ? `<p>Canais que venderam: ${Object.entries(L.canal).map(([k, v]) => `<span class="tag ok">${esc(k)} × ${v}</span>`).join('')}</p>` : ''}
  ${Object.keys(L.cat).length ? `<p>Lucro por categoria: ${Object.entries(L.cat).map(([k, v]) => `<span class="tag">${esc(S.cats[k] || k)}: ${brl(v.lucro)}</span>`).join('')}</p>` : ''}
  <div class="mut">Regra de ouro: reinvista sempre ~95% do capital, comprando onde o preço está baixo (liquidação, urgência, quebrado simples de consertar) e vendendo onde há demanda.</div></div>
  <div class="card"><h2>Os degraus</h2>${st.map(d => `<p ${L.capital >= d.de ? '' : 'class="mut"'}><b>${L.capital >= d.de ? '✅' : '🔒'} A partir de ${brl(d.de)}</b><br>${esc(d.nome)}<br><span class="mut">${esc(d.dica)}</span></p>`).join('')}</div>`;
}
// ---------- CONFIG ----------
function config() {
  const s = S.settings;
  return `<h1>⚙️ Configurações</h1><div class="card"><h2>Você</h2><label>Cidade/bairro padrão</label><input id="c-city" value="${esc(s.city)}"><label>Seu WhatsApp (com DDD) — vira link nos anúncios</label><input id="c-wa" value="${esc(s.whatsapp)}" placeholder="11999998888">
  <div class="row"><div><label>Capital inicial (R$)</label><input id="c-cap" type="number" value="${s.capital}"></div><div><label>Meta (nome)</label><input id="c-gn" value="${esc(s.goalName)}"></div><div><label>Meta (R$)</label><input id="c-gv" type="number" value="${s.goalValue}"></div></div></div>
  <div class="card"><h2>👥 Meus grupos do Facebook</h2><textarea id="c-groups" rows="4" placeholder="Um por linha">${esc(S.groups.join('\n'))}</textarea><div class="mut">Poste à mão (o Facebook proíbe robôs em grupos). O app te lembra de repostar a cada 2 dias.</div></div>
  <div class="card"><h2>✈️ Telegram (publicação automática)</h2><div class="mut">1) No Telegram fale com @BotFather → /newbot e copie o token. 2) Crie um canal, adicione o bot como administrador. 3) Cole o token e o @canal abaixo.</div>
  <input id="c-tt" placeholder="Token do bot" value="${esc(s.telegramToken)}"><input id="c-tc" placeholder="@seucanal" value="${esc(s.telegramChat)}"><label>Repostar a cada (dias)</label><input id="c-rd" type="number" value="${s.repostDays}"></div>
  <div class="card"><h2>✨ IA (opcional)</h2><div class="mut">Com uma chave da API da Anthropic, o app gera descrições e respostas mais naturais. Sem ela, usa modelos prontos. ${s.temIA ? '<span class="tag ok">ativa</span>' : ''}</div><input id="c-ak" type="password" placeholder="Chave da API (sk-ant-…)" value="${esc(s.anthropicKey)}"></div>
  <button onclick="saveCfg()">Salvar tudo</button> <a class="btn s" href="/api/backup">Baixar backup</a>`;
}
window.saveCfg = () => act(async () => {
  await api('/api/settings', 'POST', { city: $('#c-city').value, whatsapp: $('#c-wa').value, capital: $('#c-cap').value, goalName: $('#c-gn').value, goalValue: $('#c-gv').value, telegramToken: $('#c-tt').value, telegramChat: $('#c-tc').value, repostDays: $('#c-rd').value, anthropicKey: $('#c-ak').value });
  await api('/api/groups', 'POST', $('#c-groups').value.split('\n').map(x => x.trim()).filter(Boolean)); toast('Salvo ✔');
});
Object.assign(window, { act, api, addProduct, upload, load, copy, toast });
go(); load();
