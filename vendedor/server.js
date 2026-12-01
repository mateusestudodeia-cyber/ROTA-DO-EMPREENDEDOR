// Vendedor — app local para vender produtos usados/reformados e subir a "escada" de lucro.
// Sem dependências. Rodar: node server.js  -> http://localhost:3000
const http = require('http'), fs = require('fs'), path = require('path');
const DATA = path.join(__dirname, 'data'), DB = path.join(DATA, 'db.json'), PH = path.join(DATA, 'photos');
fs.mkdirSync(PH, { recursive: true });
let db = fs.existsSync(DB) ? JSON.parse(fs.readFileSync(DB)) : { products: [], groups: [] };
const save = () => fs.writeFileSync(DB, JSON.stringify(db, null, 1));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const brl = n => 'R$ ' + Number(n).toFixed(2).replace('.', ',');

// ---------- anúncios ----------
function ads(p) {
  const preco = brl(p.price), cond = p.condition || 'reformado, funcionando 100%';
  const desc = p.description || '';
  const base = `${p.name}\n${cond}\n${desc}`.trim();
  const tail = `\nPreço: ${preco}${p.acceptsTrade ? ' (aceito troca)' : ''}\n${p.city ? 'Local: ' + p.city + '\n' : ''}Chama no privado!`;
  return {
    'Grupo de Facebook': `🔥 À VENDA 🔥\n${base}\n✅ Revisado e reformado, pronto pra usar\n💰 ${preco}\n${p.city ? '📍 ' + p.city + '\n' : ''}📲 Interessados chamem no privado (fotos e vídeo na hora)`,
    'Marketplace / OLX': `${p.name} - ${cond}\n\n${desc}\n\nProduto reformado e testado. Posso mostrar funcionando.\nValor: ${preco}.${tail}`,
    'WhatsApp / Status': `${p.name} 🔥 ${preco}\n${cond}. Chama aqui que mando fotos e vídeo!`,
    'Título curto': `${p.name} ${cond.split(',')[0]} - ${preco}`
  };
}

// ---------- negociação ----------
function reply(p, msg, offer) {
  const m = (msg || '').toLowerCase(), ask = p.price, min = p.minPrice || ask * 0.85;
  const o = offer || (m.match(/(\d+[.,]?\d*)/) || [])[1]?.replace(',', '.');
  if (/dispon[ií]vel|ainda tem|tem ainda/.test(m)) return `Oi! Sim, ainda está disponível 😊 ${p.name} por ${brl(ask)}. Quer que eu mande mais fotos ou um vídeo funcionando?`;
  if (/entrega|envia|correio|frete/.test(m)) return `Combino entrega/retirada${p.city ? ' em ' + p.city : ''}. Se for de outra cidade, vejo o frete pra você. Qual seu CEP/bairro?`;
  if (/troca|troco/.test(m)) return p.acceptsTrade ? `Aceito troca sim, depende do item. Me manda foto e modelo do que você tem pra eu avaliar.` : `No momento só venda, mas se for algo que me interesse eu avalio. Manda foto!`;
  if (/garantia|defeito|funciona/.test(m)) return `Foi reformado e testado por mim, está funcionando 100%. Posso fazer um vídeo mostrando funcionando antes de você decidir.`;
  if (o && +o > 0 && +o < ask * 3) {
    const v = +o;
    if (v >= ask) return `Fechado! Pode vir buscar/me passo o PIX. Obrigado 🙌`;
    if (v >= min) return `Fechado em ${brl(v)}! Consigo te entregar hoje. Pode ser PIX?`;
    const counter = Math.max(min, Math.round((ask + min) / 2));
    return v >= min * 0.9 ? `Chegamos perto! Meu último valor é ${brl(min)}, e fecho agora.` : `Esse valor não consigo, já está bem baixo pelo estado dele. Faço por ${brl(counter)} se fechar hoje.`;
  }
  if (/menos|desconto|[uú]ltimo|baixa|melhor pre[cç]o|aceita/.test(m)) return `Consigo fazer ${brl(Math.round((ask + min) / 2))} se fechar hoje. Combinado?`;
  return `Oi! Obrigado pelo interesse no ${p.name}. Ele está por ${brl(ask)}, reformado e funcionando. Posso te mandar fotos/vídeo?`;
}

// ---------- API ----------
const send = (res, code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(obj)); };
const body = req => new Promise(r => { let b = []; req.on('data', c => b.push(c)); req.on('end', () => r(Buffer.concat(b))); });
const MIME = { '.html': 'text/html; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.js': 'text/javascript' };

http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x'), p = u.pathname;
  try {
    if (req.method === 'GET' && p === '/api/state') {
      const sold = db.products.filter(x => x.status === 'vendido');
      const lucro = sold.reduce((s, x) => s + (x.soldPrice - (x.cost || 0)), 0);
      return send(res, 200, { ...db, lucro, ads: Object.fromEntries(db.products.map(x => [x.id, ads(x)])) });
    }
    if (req.method === 'POST' && p === '/api/products') {
      const d = JSON.parse(await body(req));
      const x = { id: uid(), photos: [], leads: [], posts: [], status: 'ativo', created: Date.now(), ...d };
      db.products.push(x); save(); return send(res, 200, x);
    }
    let m = p.match(/^\/api\/products\/(\w+)(\/(\w+))?$/);
    if (m) {
      const x = db.products.find(y => y.id === m[1]); if (!x) return send(res, 404, {});
      if (req.method === 'POST' && m[3] === 'photo') {
        const f = `${x.id}-${x.photos.length}.jpg`; fs.writeFileSync(path.join(PH, f), await body(req));
        x.photos.push(f); save(); return send(res, 200, x);
      }
      const d = req.method === 'POST' || req.method === 'PATCH' ? JSON.parse(await body(req) || '{}') : {};
      if (req.method === 'PATCH' && !m[3]) { Object.assign(x, d); save(); return send(res, 200, x); }
      if (m[3] === 'reply') return send(res, 200, { text: reply(x, d.msg, d.offer) });
      if (m[3] === 'lead') { x.leads.push({ at: Date.now(), who: d.who, msg: d.msg }); save(); return send(res, 200, x); }
      if (m[3] === 'posted') { x.posts.push({ at: Date.now(), group: d.group }); save(); return send(res, 200, x); }
      if (m[3] === 'sold') { x.status = 'vendido'; x.soldPrice = +d.price; x.soldAt = Date.now(); save(); return send(res, 200, x); }
      if (req.method === 'DELETE') { db.products = db.products.filter(y => y !== x); save(); return send(res, 200, {}); }
    }
    if (req.method === 'POST' && p === '/api/groups') { db.groups = JSON.parse(await body(req)); save(); return send(res, 200, db.groups); }
    if (p.startsWith('/photos/')) { const f = path.join(PH, path.basename(p)); res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'image/jpeg' }); return fs.createReadStream(f).on('error', () => res.end()).pipe(res); }
    const f = path.join(__dirname, 'public', p === '/' ? 'index.html' : path.basename(p));
    if (fs.existsSync(f)) { res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'text/plain' }); return res.end(fs.readFileSync(f)); }
    send(res, 404, {});
  } catch (e) { send(res, 500, { error: e.message }); }
}).listen(process.env.PORT || 3000, () => console.log('Vendedor em http://localhost:' + (process.env.PORT || 3000)));
