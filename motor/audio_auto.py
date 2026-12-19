"""Decide QUANDO e COM QUAL som: trilha por emoção da cena + efeitos sonoros pelas palavras da fala.
Entra no meio da produção: lê roteiro.md, timeline.json e cues.json, e reescreve cues.json. Uso: python motor/audio_auto.py ep03
Regras (ver OPERACAO.md, Seção 4.3 'Áudio'):
 - Trilha: 1ª palavra-chave encontrada na linha **Emoção:** da cena (tabela TRILHA). Silêncios da cena são mantidos.
 - Efeito: cada fala procura palavras-chave (tabela SFX). No máximo 1 efeito a cada 2,5 s, e nunca em cima de um efeito manual.
 - Revelação: fala que vem depois de pausa longa (≥ 0,9 s) ganha um impacto, como a pausa dramática anuncia.
 - Fala com '?' ganha um clique de dúvida; com '!' um sucesso leve, só se nada mais tocar.
"""
import re, sys, json, unicodedata, os
ep=sys.argv[1]; B=f'/home/user/estudio/episodios/{ep}'
SO_MUSICA='--so-musica' in sys.argv  # só trilhas, sem efeitos novos (versões que já estavam aprovadas)
def norm(s): return unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode().lower()
# Trilha: (palavras-chave na linha Emoção, faixa)
TRILHA=[
 (['choque','medo','tens','ansied','desesper','pressao','angustia','panico','suspense','suspens','aperto'],'suspense'),
 (['urgen','pressa','corrida','caos','acelera'],'urgencia'),
 (['virada','revela','descoberta','choque de','reviravolta'],'virada_epica'),
 (['orgulho','euforia','vitoria','conquista','comemor','alegria','celebr','triunf'],'triunfo'),
 (['dinheiro','negocio','vend','lucro','conta','contas'],'dinheiro_groove'),
 (['ternura','intimo','familia','saudade','carinho','afeto'],'pad_intimo'),
 (['tristeza','cansaco','melancol','culpa','vergonha','derrota','perda','frustra'],'melancolia'),
 (['esperanca','desejo','ideia','determina','inspira','licao','sonho','alivio','clareza','decisao'],'esperanca'),
 (['duvida','mistério','misterio','curiosidade','pergunta','intriga'],'misterio'),
 (['humor','ironia','ingenu','leve','divertid','piada'],'comedia'),
]
DEFAULT='leve_otimista'
# Efeitos: (palavras-chave na fala, efeito, volume)
SFX=[
 (['reais','real ','r$','mil ','centavo','dinheiro','lucro','faturou','entrou','entraram','sobraram'],'moeda_caixa',.55),
 (['pagou','pagar','pix','paga ','paga,','cobrar','cobrou'],'cha_ching',.5),
 (['perdeu','prejuizo','vermelho','faltaram','sumiu','sobrou zero','nada.','quebr'],'wah_triste',.45),
 (['explodi','escorreg','batida','bateu','caiu','impacto'],'boom_grave',.6),
 (['porta','bateu na porta','batem na porta','bater na porta'],'porta_bater',.45),
 (['celular','telefone','ligou','ligacao','tocou','toque'],'toque_celular',.4),
 (['postou','video','curtid','corac','mensagem','comentario','comentarios','escreveu'],'notificacao',.4),
 (['relogio','cinco da manha','quatro da manha','seis da manha','meia-noite','horas'],'relogio_tic',.35),
 (['sucesso','esgotou','esgotaram','entregue','vitoria','deu certo','acertou'],'sino_vitoria',.5),
 (['aplaus','todo mundo','trezentos','cem pedidos','pedidos'],'aplausos',.35),
 (['medo','pesad','silencio','ninguem','vazio'],'coracao',.35),
]
MIN_GAP=float(os.environ.get("SFX_GAP","4.0"))  # menos efeitos: o áudio tem que ficar limpo para a narração
SFX_VOL=float(os.environ.get("SFX_VOL","0.6"))  # volume dos efeitos automáticos
SFX_IMPACTO=os.environ.get("SFX_IMPACTO","0")=="1"  # impacto em cada pausa longa: desligado por padrão (poluía)

def trilha_alvana(emocoes):
    """Troca a trilha por uma faixa CC0 do alvana SÓ onde a emoção da cena foi reconhecida e a faixa já foi baixada.
    Emoção não reconhecida (leve_otimista) = trilha original. Máx. 4 faixas distintas; a mesma emoção reusa a mesma faixa no vídeo."""
    mapa=json.load(open('/home/user/estudio/musica/alvana_mapa.json',encoding='utf-8'))
    ORIG={'suspense':'tensa','urgencia':'tensa','virada_epica':'tensa','triunfo':'leve','leve_otimista':'leve','dinheiro_groove':'leve',
          'pad_intimo':'pad','melancolia':'pad','esperanca':'leve_lenta','misterio':'leve_lenta','comedia':'leve','calma':'leve_lenta','pulso_tenso':'tensa'}
    escolhida={}; out=[]
    for e in emocoes:
        if e in escolhida: out.append(escolhida[e]); continue
        f=ORIG.get(e,'leve')
        if e in mapa and e!=DEFAULT and len({v for v in escolhida.values() if v.startswith('alvana/')})<4:
            cand=[c for c in mapa[e] if os.path.exists(f"/home/user/estudio/musica/alvana/{c.replace('/','__')}.wav")]
            usadas={v for v in escolhida.values()}
            cand=[c for c in cand if 'alvana/'+c.replace('/','__') not in usadas] or cand
            if cand: f='alvana/'+cand[sum(map(ord,ep))%len(cand)].replace('/','__')
        escolhida[e]=f; out.append(f)
    return out
def main():
    md=open(f'{B}/roteiro.md',encoding='utf-8').read()
    cenas_md=re.split(r'\n## CENA ',md)[1:]
    tl=json.load(open(f'{B}/build/timeline.json'))['falas']
    cu=json.load(open(f'{B}/build/cues.json'))
    # 1) trilha por cena
    faixas=[]
    for bloco in cenas_md:
        m=re.search(r'\*\*Emoção:\*\*\s*([^\n·]*)',bloco); txt=norm(m.group(1) if m else '')
        f=DEFAULT
        for chaves,nome in TRILHA:
            if any(k in txt for k in chaves): f=nome; break
        faixas.append(f)
    import os
    _m=re.match(r'ep(\d+)$',ep); PADRAO='alvana' if (_m and int(_m.group(1))>=5) else 'orig'   # EP05 em diante: músicas alvana quando combinarem; EP01-04 e curtos ficam como estão
    if os.environ.get('TRILHAS',PADRAO)=='alvana':
        faixas=trilha_alvana(faixas)
    elif os.environ.get('TRILHAS',PADRAO)=='orig':   # padrão do canal: trilhas originais (TRILHAS=nova usa a biblioteca de 12)   # trilhas originais (leve, leve_lenta, tensa, pad) para comparação
        ORIG={'suspense':'tensa','urgencia':'tensa','virada_epica':'tensa','triunfo':'leve','leve_otimista':'leve','dinheiro_groove':'leve',
              'pad_intimo':'pad','melancolia':'pad','esperanca':'leve_lenta','misterio':'leve_lenta','comedia':'leve','calma':'leve_lenta','pulso_tenso':'tensa'}
        faixas=[ORIG.get(f,'leve') for f in faixas]
    for i,c in enumerate(cu['trilha']):
        if i<len(faixas):
            c['faixa']=faixas[i]; c['vol']=1
    if SO_MUSICA:
        json.dump(cu,open(f'{B}/build/cues.json','w'),ensure_ascii=False,indent=1); print(f'{ep}: só trilhas {faixas}'); return
    # 2) efeitos por fala
    manuais=[s['t'] for s in cu['sfx']]
    novos=[]; ultimo=-99
    for k,f in enumerate(tl):
        t=f['ini']; txt=norm(f['texto']); escolhido=None
        ant=tl[k-1]['fim'] if k else 0
        if t-ant>=.9 and k>0 and SFX_IMPACTO:
            escolhido=('impacto_seco',.5)
        else:
            for chaves,nome,v in SFX:
                if any(c in txt for c in chaves): escolhido=(nome,v); break
            if not escolhido and txt.rstrip().endswith('?'): escolhido=('clique',.35)
        if not escolhido: continue
        if t-ultimo<MIN_GAP: continue
        if any(abs(t-m)<.4 for m in manuais): continue
        novos.append({'t':round(t,3),'n':escolhido[0],'v':round(escolhido[1]*SFX_VOL,3)}); ultimo=t
    cu['sfx']=[s for s in cu['sfx']]+novos
    json.dump(cu,open(f'{B}/build/cues.json','w'),ensure_ascii=False,indent=1)
    print(f'{ep}: trilhas {faixas}; efeitos automáticos: {len(novos)}')
if __name__=='__main__': main()
