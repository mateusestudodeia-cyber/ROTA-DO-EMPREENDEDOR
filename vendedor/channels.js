// Catálogo de canais de venda, com nota por categoria, links de anúncio e geradores de texto.
const brl = n => 'R$ ' + Number(n || 0).toFixed(2).replace('.', ',');
const CATS = { celular: 'Celular', notebook: 'Notebook/PC', livro: 'Livros', eletronico: 'Eletrônicos/Games', outros: 'Outros' };
const enc = encodeURIComponent;

// score: 0-5 por categoria (quão bom o canal é para vender esse tipo de coisa)
const CHANNELS = [
  { id: 'marketplace', nome: 'Facebook Marketplace', icone: '🛍️', taxa: 'Grátis', renova: 7, auto: false, url: 'https://www.facebook.com/marketplace/create/item', score: { celular: 5, notebook: 5, livro: 3, eletronico: 5, outros: 5 }, rapidez: 'Rápida (1–5 dias)', dica: 'Melhor canal para venda local. Use 5+ fotos, responda em minutos e mantenha o item "disponível". Renove a cada 7 dias para subir.', limite: 100 },
  { id: 'grupos', nome: 'Grupos de compra e venda (Facebook)', icone: '👥', taxa: 'Grátis', renova: 2, auto: false, url: 'https://www.facebook.com/groups/feed/', score: { celular: 4, notebook: 4, livro: 3, eletronico: 4, outros: 4 }, rapidez: 'Rápida (1–3 dias)', dica: 'Poste à mão, 1 grupo por vez, respeitando as regras de cada grupo (muitos limitam a 1 post/dia). Nunca poste em dezenas de grupos de uma vez: o Facebook marca como spam.', limite: 500 },
  { id: 'olx', nome: 'OLX', icone: '🟣', taxa: 'Grátis (até o limite)', renova: 15, auto: false, url: 'https://www.olx.com.br/anunciar', score: { celular: 5, notebook: 4, livro: 2, eletronico: 4, outros: 4 }, rapidez: 'Média (3–10 dias)', dica: 'Muito tráfego de quem já quer comprar. Cuidado com golpe de "pago por link/código": só entregue após o PIX cair na sua conta.', limite: 90 },
  { id: 'ml', nome: 'Mercado Livre', icone: '🟡', taxa: '≈ 12–18% + envio', renova: 30, auto: false, url: 'https://www.mercadolivre.com.br/anunciar', score: { celular: 5, notebook: 5, livro: 3, eletronico: 5, outros: 4 }, rapidez: 'Média (3–14 dias)', dica: 'Maior alcance do país e proteção ao vendedor. Embute a taxa no preço. Ótimo para eletrônicos a partir de R$ 300.', limite: 60 },
  { id: 'enjoei', nome: 'Enjoei', icone: '🎀', taxa: '≈ 16–20%', renova: 30, auto: false, url: 'https://www.enjoei.com.br/produtos/novo', score: { celular: 2, notebook: 2, livro: 3, eletronico: 3, outros: 4 }, rapidez: 'Lenta (1–4 semanas)', dica: 'Bom para itens bonitos/de nicho, roupas, acessórios. Fotos boas importam muito.', limite: 80 },
  { id: 'shopee', nome: 'Shopee', icone: '🟠', taxa: '≈ 14–20%', renova: 30, auto: false, url: 'https://seller.shopee.com.br', score: { celular: 3, notebook: 2, livro: 3, eletronico: 4, outros: 4 }, rapidez: 'Média', dica: 'Bom para acessórios e itens baratos com frete. Exige cadastro de vendedor.', limite: 120 },
  { id: 'estante', nome: 'Estante Virtual / sebos', icone: '📚', taxa: '≈ 15–30%', renova: 60, auto: false, url: 'https://www.estantevirtual.com.br/vender', score: { celular: 0, notebook: 0, livro: 5, eletronico: 0, outros: 0 }, rapidez: 'Lenta', dica: 'Principal canal de livros usados. Pesquise o ISBN para ver quanto os outros pedem.', limite: 100 },
  { id: 'whatsapp', nome: 'WhatsApp (status + contatos)', icone: '💬', taxa: 'Grátis', renova: 3, auto: false, url: 'https://web.whatsapp.com', score: { celular: 4, notebook: 4, livro: 4, eletronico: 4, outros: 4 }, rapidez: 'Muito rápida (horas)', dica: 'Publique no Status todo dia e mande só para quem aceita receber (nada de lista comprada). Peça para amigos/família repassarem: indicação converte muito.', limite: 300 },
  { id: 'telegram', nome: 'Telegram (canal próprio) — automático', icone: '✈️', taxa: 'Grátis', renova: 3, auto: true, url: 'https://t.me', score: { celular: 3, notebook: 3, livro: 3, eletronico: 3, outros: 3 }, rapidez: 'Depende da audiência', dica: 'Único canal onde o app posta sozinho (API oficial de bots). Crie um canal, adicione seu bot e divulgue o link do canal nos outros anúncios.', limite: 1000 },
  { id: 'instagram', nome: 'Instagram (feed/stories/reels)', icone: '📸', taxa: 'Grátis', renova: 4, auto: false, url: 'https://www.instagram.com', score: { celular: 3, notebook: 3, livro: 4, eletronico: 3, outros: 4 }, rapidez: 'Lenta, mas constrói audiência', dica: 'Mostre o "antes e depois" da reforma em reels: esse é o seu diferencial e atrai compradores e seguidores. Link do WhatsApp na bio.', limite: 300 },
  { id: 'vizinhos', nome: 'Condomínio, bairro, trabalho, faculdade', icone: '🏘️', taxa: 'Grátis', renova: 7, auto: false, url: '', score: { celular: 4, notebook: 4, livro: 4, eletronico: 4, outros: 5 }, rapidez: 'Rápida', dica: 'Grupos de WhatsApp do condomínio, do trabalho e da faculdade (se as regras permitirem). Confiança alta, sem frete.', limite: 300 },
  { id: 'recompra', nome: 'Lojas de recompra / compra-e-vende (venda imediata)', icone: '🏪', taxa: 'Você aceita ≈ 60–75% do preço', renova: 0, auto: false, url: '', score: { celular: 4, notebook: 4, livro: 1, eletronico: 4, outros: 2 }, rapidez: 'Imediata (mesmo dia)', dica: 'Plano B quando precisa do dinheiro rápido para dar o próximo passo da escada. Peça 3 orçamentos.', limite: 0 },
  { id: 'indicacao', nome: 'Pagar comissão a quem indicar comprador', icone: '🤝', taxa: '≈ 5% de comissão', renova: 0, auto: false, url: '', score: { celular: 3, notebook: 3, livro: 2, eletronico: 3, outros: 3 }, rapidez: 'Variável', dica: 'Avise amigos que você paga R$ 20–50 por indicação que fechar. Barato e eficaz para produtos acima de R$ 500.', limite: 0 },
];
const byId = Object.fromEntries(CHANNELS.map(c => [c.id, c]));

// Plano ordenado por categoria
function plan(p, hasTelegram) {
  return CHANNELS.map(c => ({ ...c, nota: (c.score[p.category || 'outros'] ?? 3) }))
    .filter(c => c.nota > 0 && (c.id !== 'telegram' || true))
    .sort((a, b) => b.nota - a.nota);
}

function links(p) {
  const q = enc(p.name);
  return [
    { t: 'Quanto está o mesmo modelo no Mercado Livre', u: `https://lista.mercadolivre.com.br/${q.replace(/%20/g, '-')}_OrderId_PRICE_NoIndex_True` },
    { t: 'Anúncios iguais na OLX', u: `https://www.olx.com.br/brasil?q=${q}` },
    { t: 'Mesmo modelo no Enjoei', u: `https://www.enjoei.com.br/s?q=${q}` },
    { t: 'Fotos/especificações no Google', u: `https://www.google.com/search?q=${q}+especificações` },
    { t: 'Preço em lojas (Google Shopping)', u: `https://www.google.com/search?tbm=shop&q=${q}` },
  ];
}

// Texto por canal
function ad(c, p, settings = {}) {
  const preco = brl(p.price), cond = p.condition || 'reformado, funcionando 100%', d = p.description || '';
  const cidade = p.city || settings.city || '', wa = settings.whatsapp ? `\n📲 WhatsApp: https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=${enc('Oi! Tenho interesse no ' + p.name)}` : '\n📲 Chama no privado!';
  const troca = p.acceptsTrade ? '\n🔄 Aceito troca' : '';
  const local = cidade ? `\n📍 ${cidade}` : '';
  const ref = `\n\n— Reformado, revisado e testado por mim. Posso mostrar funcionando antes de você decidir.`;
  const T = {
    marketplace: `${p.name} – ${cond}\n\n${d}${ref}\n\nValor: ${preco}${troca}${local}\nEntrego/retiro com segurança.`,
    grupos: `🔥 À VENDA 🔥\n${p.name}\n${cond}\n${d}\n✅ Reformado e testado\n💰 ${preco}${troca}${local}${wa}`,
    olx: `${p.name} – ${cond}\n\n${d}${ref}\n\nPreço: ${preco}${troca}${local}\nPagamento: PIX ou dinheiro na entrega em local público.`,
    ml: `${p.name}\nCondição: ${cond}\n\n${d}\n\nProduto reformado e testado, em perfeito funcionamento. Acompanha o que aparece nas fotos.\nEmbalagem reforçada. Envio em até 1 dia útil.`,
    enjoei: `${p.name} ✨\n${cond}\n\n${d}\nReformado com carinho e testado. Dúvidas? Pergunta aqui!`,
    shopee: `${p.name} | ${cond}\n\n${d}\n✔ Testado ✔ Reformado ✔ Envio rápido`,
    estante: `${p.name}\nEstado: ${cond}\n${d}`,
    whatsapp: `🔥 ${p.name} – ${preco}\n${cond}. ${d.slice(0, 120)}\nChama aqui que mando fotos e vídeo funcionando!${local}`,
    telegram: `🔥 <b>${esc(p.name)}</b> – ${preco}\n${esc(cond)}\n${esc(d)}${local}${p.acceptsTrade ? '\n🔄 Aceito troca' : ''}${settings.whatsapp ? '\n📲 https://wa.me/' + settings.whatsapp.replace(/\D/g, '') : ''}`,
    instagram: `${p.name} reformado do zero 🔧✨\n${cond}\n${d}\n💰 ${preco}${local}\nChama no direct ou no link da bio!\n\n#desapega #usadosseminovos #reformado #${(p.category || 'ofertas')} #vendo`,
    vizinhos: `Pessoal, estou vendendo ${p.name} (${cond}) por ${preco}${troca}. Reformado e testado, posso mostrar funcionando. Quem se interessar me chama no privado 🙂`,
    recompra: `Olá! Quero vender: ${p.name}. Estado: ${cond}. ${d}\nQual o valor que vocês pagam à vista? Posso levar hoje.`,
    indicacao: `Oi! Estou vendendo ${p.name} por ${preco}. Se você indicar alguém que comprar, te pago R$ ${Math.max(20, Math.round(p.price * .05))} de comissão 😉`,
  };
  const t = T[c.id] || T.vizinhos;
  return { texto: t.replace(/\n{3,}/g, '\n\n').trim(), titulo: `${p.name} – ${cond.split(',')[0]}`.slice(0, c.limite || 100) };
}
function esc(s) { return String(s ?? '').replace(/[&<>]/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[x])); }

// Escada de lucro (faixas de compra e o que mirar)
const LADDER = [
  { de: 0, nome: 'Degrau 1 — Livros, fones, acessórios, periféricos', dica: 'Compre barato em sebos, feiras e grupos de desapego; revenda com 50–100% de margem.' },
  { de: 100, nome: 'Degrau 2 — Celulares Android básicos e consoles antigos', dica: 'Troque tela/bateria, limpe e venda; margem comum 25–50%.' },
  { de: 300, nome: 'Degrau 3 — Celulares intermediários, tablets, caixas de som, consoles', dica: 'Foco em modelos que todo mundo procura (Samsung A/M, Redmi, PS4, Switch).' },
  { de: 800, nome: 'Degrau 4 — Notebooks usados (i5/SSD), iPhone 8/11/XR', dica: 'Troque HD por SSD, formate, limpe: um notebook com SSD vale muito mais.' },
  { de: 1800, nome: 'Degrau 5 — iPhone 12–13, MacBook, notebooks gamer', dica: 'Exija nota/IMEI limpo e teste tudo. Mais caro, mais cuidado com golpe e iCloud.' },
];

module.exports = { CHANNELS, byId, CATS, plan, links, ad, LADDER, brl };
