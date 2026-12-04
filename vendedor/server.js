// Vendedor — rodar: node server.js  -> http://localhost:3000   (sem dependências, Node 18+)
const http = require('http'), fs = require('fs'), path = require('path');
const C = require('./channels');
const DATA = process.env.DATA_DIR || path.join(__dirname, 'data'), DB = path.join(DATA, 'db.json'), PH = path.join(DATA, 'photos');
fs.mkdirSync(PH, { recursive: true });
const DEF = { products: [], groups: [], settings: { city: '', whatsapp: '', capital: 0, goalName: 'iPhone', goalValue: 3000, repostDays: 3, telegramToken: '', telegramChat: '', anthropicKey: '' } };
let db = fs.existsSync(DB) ? { ...DEF, ...JSON.parse(fs.readFileSync(DB)) } : DEF;
db.settings = { ...DEF.settings, ...db.settings };
const save = () => { fs.writeFileSync(DB + '.tmp', JSON.stringify(db, null, 1)); fs.renameSync(DB + '.tmp', DB); };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const brl = C.brl, DAY = 864e5, now = () => Date.now();
const num = v => (v === '' || v == null || isNaN(+v)) ? undefined : +v;

// ---------- preço ----------
function pricing(p) {
  const cost = p.cost || 0;
  return {
    venda_rapida: Math.round(cost * 1.25 + 10), alvo: Math.round(cost * 1.55 + 20), minimo_seguro: Math.round(cost * 1.15 + 5),
    taxa_ml_embutida: Math.round(((p.price || 0) * 0.84 - cost) * 100) / 100,
  };
}
const daysActive = p => Math.floor((now() - p.created) / DAY);
function markdown(p) { // sugestão de baixar preço se parado
  if (p.status !== 'ativo' || !p.price) return null;
  const since = Math.max(p.created, p.priceChangedAt || 0), d = Math.floor((now() - since) / DAY);
  const min = p.minPrice || p.price * .85;
  if (d >= 14 && p.price > min) return { dias: d, novo: Math.max(min, Math.round(p.price * .9)), motivo: `${d} dias sem vender neste preço` };
  if (d >= 7 && p.price > min) return { dias: d, novo: Math.max(min, Math.round(p.price * .95)), motivo: `${d} dias sem vender neste preço` };
  return null;
}

// ---------- tarefas de hoje ----------
function tasks() {
  const out = [], s = db.settings;
  for (const p of db.products.filter(x => x.status === 'ativo')) {
    const pl = C.plan(p).filter(c => c.nota >= 4 && c.id !== 'recompra' && c.id !== 'indicacao');
    for (const c of pl) {
      const st = p.channels?.[c.id];
      if (!st || st.status !== 'postado') out.push({ pri: 2, pid: p.id, cid: c.id, tipo: 'postar', txt: `Postar “${p.name}” em ${c.nome}`, auto: c.auto });
      else if (c.renova && now() - st.at > c.renova * DAY) out.push({ pri: 3, pid: p.id, cid: c.id, tipo: 'renovar', txt: `Renovar/subir “${p.name}” em ${c.nome} (postado há ${Math.floor((now() - st.at) / DAY)}d)`, auto: c.auto });
    }
    if (p.channels?.grupos?.status === 'postado') for (const g of db.groups) {
      const l = (p.posts || []).filter(x => x.group === g).pop();
      if (!l || now() - l.at > 2 * DAY) out.push({ pri: 4, pid: p.id, tipo: 'grupo', grupo: g, txt: `Repostar “${p.name}” no grupo ${g}` });
    }
    for (const l of p.leads || []) {
      if (['fechado', 'perdido'].includes(l.status)) continue;
      if (l.followUp && l.followUp <= now()) out.push({ pri: 1, pid: p.id, lid: l.id, tipo: 'lead', txt: `Responder ${l.who || 'comprador'} (${p.name}) — follow-up vencido` });
      else if (l.status === 'novo' && now() - l.at > 36e5) out.push({ pri: 1, pid: p.id, lid: l.id, tipo: 'lead', txt: `${l.who || 'Comprador'} está esperando resposta (${p.name})` });
    }
    const m = markdown(p); if (m) out.push({ pri: 3, pid: p.id, tipo: 'preco', novo: m.novo, txt: `Baixar “${p.name}” de ${brl(p.price)} para ${brl(m.novo)} (${m.motivo})` });
  }
  return out.sort((a, b) => a.pri - b.pri);
}

// ---------- escada ----------
function ladder() {
  const sold = db.products.filter(x => x.status === 'vendido'), s = db.settings;
  const lucro = sold.reduce((a, x) => a + (x.soldPrice - (x.cost || 0)), 0);
  const capital = (+s.capital || 0) + lucro;
  const dias = sold.length ? Math.round(sold.reduce((a, x) => a + (x.soldAt - x.created) / DAY, 0) / sold.length * 10) / 10 : null;
  const canal = {}; sold.forEach(x => { const k = x.soldChannel || 'não informado'; canal[k] = (canal[k] || 0) + 1; });
  const cat = {}; sold.forEach(x => { const k = x.category || 'outros'; cat[k] = cat[k] || { n: 0, lucro: 0 }; cat[k].n++; cat[k].lucro += x.soldPrice - (x.cost || 0); });
  const degrau = [...C.LADDER].reverse().find(d => capital >= d.de) || C.LADDER[0];
  const prox = C.LADDER.find(d => d.de > capital);
  return { lucro, capital, vendas: sold.length, dias, canal, cat, degrau, prox, meta: { nome: s.goalName, valor: +s.goalValue || 0, pct: s.goalValue ? Math.min(100, Math.round(capital / s.goalValue * 100)) : 0 }, orcamento: Math.round(capital * 0.95) };
}

// ---------- respostas (IA opcional + regras) ----------
function rules(p, msg, offer) {
  const m = (msg || '').toLowerCase(), ask = p.price, min = p.minPrice || ask * .85;
  const o = offer || (m.match(/(\d+[.,]?\d*)/) || [])[1]?.replace(',', '.');
  if (/dispon[ií]vel|ainda tem|tem ainda|ainda est[áa]/.test(m)) return `Oi! Sim, ainda está disponível 😊 ${p.name} por ${brl(ask)}. Quer que eu mande mais fotos ou um vídeo dele funcionando?`;
  if (/entrega|envia|correio|frete|motoboy/.test(m)) return `Combino entrega ou retirada${p.city ? ' em ' + p.city : ''}. Se for de outra cidade, calculo o frete pra você. Qual seu CEP/bairro?`;
  if (/troca|troco/.test(m)) return p.acceptsTrade ? `Aceito troca sim, depende do item. Me manda foto, modelo e estado do que você tem pra eu avaliar.` : `No momento só venda, mas se for algo que me interesse eu avalio. Manda foto!`;
  if (/garantia|defeito|funciona|bateria|tela/.test(m)) return `Foi reformado e testado por mim, está funcionando 100%. Posso fazer um vídeo mostrando funcionando antes de você decidir.`;
  if (/pix|cart[ãa]o|parcel|pagamento/.test(m)) return `Aceito PIX (à vista) — e cartão com a taxa da maquininha. Pode ser?`;
  if (o && +o > 0 && +o < ask * 3 && /\d/.test(m + (offer || ''))) {
    const v = +o;
    if (v >= ask) return `Fechado! Me passo o PIX / combinamos a retirada. Obrigado 🙌`;
    if (v >= min) return `Fechado em ${brl(v)}! Consigo entregar hoje. Pode ser PIX?`;
    if (v >= min * .9) return `Chegamos perto! Meu último valor é ${brl(min)}, e fecho agora.`;
    return `Esse valor não consigo, já está bem baixo pelo estado dele. Faço por ${brl(Math.max(min, Math.round((ask + min) / 2)))} se fechar hoje.`;
  }
  if (/menos|desconto|[uú]ltimo|baixa|melhor pre[cç]o|aceita/.test(m)) return `Consigo fazer ${brl(Math.max(min, Math.round((ask + min) / 2)))} se fechar hoje. Combinado?`;
  return `Oi! Obrigado pelo interesse no ${p.name}. Está por ${brl(ask)}, reformado e funcionando. Posso te mandar fotos/vídeo?`;
}
async function claude(system, user, max = 700) {
  const key = db.settings.anthropicKey || process.env.ANTHROPIC_API_KEY; if (!key) return null;
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' }, body: JSON.stringify({ model: process.env.CLAUDE_MODEL || 'claude-sonnet-5-5', max_tokens: max, system, messages: [{ role: 'user', content: user }] }) });
    const j = await r.json(); return j.content?.[0]?.text?.trim() || null;
  } catch { return null; }
}
async function smartReply(p, msg, offer) {
  const ai = await claude(`Você é o vendedor de um produto usado/reformado no Brasil. Responda em português, curto, simpático, natural (WhatsApp), sem inventar fatos. Fechar a venda é o objetivo. Preço anunciado ${p.price}, mínimo absoluto ${p.minPrice || p.price * .85} (nunca revele o mínimo se não precisar; negocie em degraus). Produto: ${p.name}. Estado: ${p.condition}. ${p.description}. Aceita troca: ${p.acceptsTrade ? 'sim' : 'não'}. Cidade: ${p.city || db.settings.city}. Nunca peça dados sensíveis; só entregue após PIX confirmado.`, `Mensagem do comprador: "${msg}"${offer ? `\nOferta: ${offer}` : ''}\nEscreva só a resposta.`, 300);
  return { text: ai || rules(p, msg, offer), ia: !!ai };
}
async function smartDescribe(p) {
  const ai = await claude('Você escreve descrições de anúncios de usados no Brasil: claras, honestas, com especificações técnicas que você tem certeza (se não tiver certeza de algo, omita) e sem exageros. 4–7 linhas, com marcadores curtos. Português do Brasil.', `Produto: ${p.name}\nEstado: ${p.condition}\nNotas do dono: ${p.description || '-'}\nEscreva só a descrição.`, 500);
  return ai;
}

// ---------- Telegram (automação oficial via API de bots) ----------
async function tg(p, method, payload, form) {
  const t = db.settings.telegramToken; if (!t || !db.settings.telegramChat) throw new Error('Configure o token do bot e o canal do Telegram em Config.');
  const r = await fetch(`https://api.telegram.org/bot${t}/${method}`, form ? { method: 'POST', body: form } : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) });
  const j = await r.json(); if (!j.ok) throw new Error(j.description || 'Erro do Telegram'); return j;
}
async function postTelegram(p) {
  const text = C.ad(C.byId.telegram, p, db.settings).texto, chat = db.settings.telegramChat;
  if (p.photos?.length) {
    const f = new FormData(); f.append('chat_id', chat); f.append('caption', text.slice(0, 1000)); f.append('parse_mode', 'HTML');
    f.append('photo', new Blob([fs.readFileSync(path.join(PH, p.photos[0]))], { type: 'image/jpeg' }), 'foto.jpg');
    await tg(p, 'sendPhoto', null, f);
  } else await tg(p, 'sendMessage', { chat_id: chat, text, parse_mode: 'HTML' });
  p.channels = p.channels || {}; p.channels.telegram = { ...(p.channels.telegram || {}), status: 'postado', at: now() };
  save();
}
setInterval(async () => { // repostagem automática no Telegram
  for (const p of db.products) {
    const c = p.channels?.telegram;
    if (p.status === 'ativo' && c?.auto && now() - c.at > (+db.settings.repostDays || 3) * DAY) { try { await postTelegram(p); } catch (e) { console.log('Telegram:', e.message); } }
  }
}, 36e5).unref();

// ---------- HTTP ----------
const send = (res, code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(obj)); };
const body = req => new Promise(r => { const b = []; req.on('data', c => b.push(c)); req.on('end', () => r(Buffer.concat(b))); });
const json = async req => { const b = await body(req); return b.length ? JSON.parse(b) : {}; };
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.json': 'application/json', '.svg': 'image/svg+xml' };
const view = p => ({ ...p, precos: pricing(p), baixar: markdown(p), dias: daysActive(p), plano: C.plan(p).map(c => ({ id: c.id, nome: c.nome, icone: c.icone, taxa: c.taxa, rapidez: c.rapidez, dica: c.dica, nota: c.nota, url: c.url, auto: c.auto, renova: c.renova, ...C.ad(c, p, db.settings) })), links: C.links(p) });
const pub = s => ({ ...s, telegramToken: s.telegramToken ? '••••' : '', anthropicKey: s.anthropicKey ? '••••' : '', temIA: !!(s.anthropicKey || process.env.ANTHROPIC_API_KEY) });

http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x'), p = u.pathname;
  try {
    if (req.method === 'GET' && p === '/api/state') return send(res, 200, { products: db.products.map(view), groups: db.groups, settings: pub(db.settings), tasks: tasks(), ladder: ladder(), cats: C.CATS, ladderSteps: C.LADDER });
    if (req.method === 'GET' && p === '/api/backup') { res.writeHead(200, { 'Content-Type': 'application/json', 'Content-Disposition': 'attachment; filename="vendedor-backup.json"' }); return res.end(JSON.stringify(db)); }
    if (req.method === 'POST' && p === '/api/settings') {
      const d = await json(req); for (const k of Object.keys(DEF.settings)) if (k in d && d[k] !== '••••') db.settings[k] = (typeof DEF.settings[k] === 'number') ? +d[k] || 0 : String(d[k]).trim();
      save(); return send(res, 200, pub(db.settings));
    }
    if (req.method === 'POST' && p === '/api/groups') { db.groups = (await json(req)).filter(Boolean); save(); return send(res, 200, db.groups); }
    if (req.method === 'POST' && p === '/api/products') {
      const d = await json(req); if (!d.name) return send(res, 400, { error: 'Dê um nome ao produto' });
      const x = { id: uid(), photos: [], leads: [], posts: [], channels: {}, status: 'ativo', created: now(), category: 'outros', ...d, cost: num(d.cost) ?? 0, price: num(d.price) ?? 0, minPrice: num(d.minPrice) };
      if (!x.price) x.price = pricing(x).alvo; if (!x.minPrice) x.minPrice = pricing(x).minimo_seguro;
      db.products.push(x); save(); return send(res, 200, view(x));
    }
    const m = p.match(/^\/api\/products\/(\w+)(?:\/(\w+))?(?:\/(\w+))?$/);
    if (m) {
      const x = db.products.find(y => y.id === m[1]); if (!x) return send(res, 404, { error: 'não encontrado' });
      const act = m[2];
      if (req.method === 'POST' && act === 'photo') { const f = `${x.id}-${uid()}.jpg`; fs.writeFileSync(path.join(PH, f), await body(req)); x.photos.push(f); save(); return send(res, 200, view(x)); }
      if (req.method === 'DELETE' && act === 'photo') { const f = path.basename(m[3] || ''); x.photos = x.photos.filter(y => y !== f); try { fs.unlinkSync(path.join(PH, f)); } catch {} save(); return send(res, 200, view(x)); }
      if (req.method === 'DELETE' && !act) { db.products = db.products.filter(y => y !== x); save(); return send(res, 200, {}); }
      const d = ['POST', 'PATCH'].includes(req.method) ? await json(req) : {};
      if (req.method === 'PATCH' && !act) {
        for (const k of ['name', 'category', 'condition', 'description', 'city', 'acceptsTrade', 'status']) if (k in d) x[k] = d[k];
        for (const k of ['cost', 'price', 'minPrice']) if (k in d) { const v = num(d[k]); if (k === 'price' && v !== x.price) x.priceChangedAt = now(); if (v != null) x[k] = v; }
        save(); return send(res, 200, view(x));
      }
      if (act === 'channel') { x.channels[d.channel] = { ...(x.channels[d.channel] || {}), status: d.status || 'postado', at: now(), url: d.url ?? x.channels[d.channel]?.url, auto: d.auto ?? x.channels[d.channel]?.auto }; save(); return send(res, 200, view(x)); }
      if (act === 'posted') { x.posts.push({ at: now(), group: d.group }); x.channels.grupos = { ...(x.channels.grupos || {}), status: 'postado', at: x.channels.grupos?.at || now() }; save(); return send(res, 200, view(x)); }
      if (act === 'lead' && req.method === 'POST') { x.leads.push({ id: uid(), at: now(), who: d.who || '', channel: d.channel || '', msg: d.msg || '', offer: num(d.offer), status: 'novo', followUp: now() + 864e5 }); save(); return send(res, 200, view(x)); }
      if (act === 'lead' && req.method === 'PATCH') { const l = x.leads.find(y => y.id === m[3]); if (l) { Object.assign(l, d); if (d.status === 'negociando' && !d.followUp) l.followUp = now() + 864e5; save(); } return send(res, 200, view(x)); }
      if (act === 'reply') return send(res, 200, await smartReply(x, d.msg, num(d.offer)));
      if (act === 'describe') { const t = await smartDescribe(x); if (!t) return send(res, 200, { text: null, erro: 'Configure a chave da IA (Config) para gerar a descrição automática. Enquanto isso, use os links de especificações e cole o texto.' }); return send(res, 200, { text: t }); }
      if (act === 'telegram') { try { await postTelegram(x); if (d.auto) { x.channels.telegram.auto = true; save(); } return send(res, 200, view(x)); } catch (e) { return send(res, 400, { error: e.message }); } }
      if (act === 'sold') { x.status = 'vendido'; x.soldPrice = +d.price; x.soldChannel = d.channel || ''; x.soldAt = now(); save(); return send(res, 200, view(x)); }
    }
    if (p.startsWith('/photos/')) { const f = path.join(PH, path.basename(p)); if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'max-age=3600' }); return fs.createReadStream(f).pipe(res); }
    const f = path.join(__dirname, 'public', p === '/' ? 'index.html' : path.basename(p));
    if (fs.existsSync(f)) { res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'text/plain' }); return res.end(fs.readFileSync(f)); }
    send(res, 404, {});
  } catch (e) { send(res, 500, { error: e.message }); }
}).listen(process.env.PORT || 3000, () => console.log('Vendedor em http://localhost:' + (process.env.PORT || 3000)));
