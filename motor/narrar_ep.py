"""Lê episodios/epXX/roteiro.md, quebra a narração de cada cena nas pausas e gera a voz (Kokoro, CPU).
Voz: VOZ=faber (padrão, Piper) ou kokoro. Saída: episodios/epXX/build/audio/cNN_II.wav + timeline.json (tempos absolutos)."""
import re, sys, json, os, soundfile as sf, numpy as np
from kokoro_onnx import Kokoro
# Voz escolhida: VOZ=kokoro (pm_alex, padrão) ou faber / cadu / jeff (Piper, CC0).
VOZ=os.environ.get('VOZ','cadu')
ep=sys.argv[1]; base=f'/home/user/estudio/episodios/{ep}'; out=f'{base}/build'; os.makedirs(f'{out}/audio',exist_ok=True)
md=open(f'{base}/roteiro.md',encoding='utf-8').read()
cenas=re.split(r'\n## CENA ',md)[1:]
DIN=True  # modo dinâmico em todos os episódios (refeitos EP01/EP02 também): pausas menores, fala mais viva
# Faber (padrão): fala em ritmo natural (um pouco mais lenta) e pausas maiores entre frases.
FABER=VOZ in ('faber','cadu','jeff')  # vozes Piper: mesma calibração de ritmo e pausas
PAUSA={'CURTA':.45,'LONGA':.95,'DRAMÁTICA':1.1} if FABER else ({'CURTA':.3,'LONGA':.7,'DRAMÁTICA':1.0} if DIN else {'CURTA':.5,'LONGA':1.1,'DRAMÁTICA':1.3})
GAP_CENA=.6 if FABER else (.4 if DIN else .7)
RESPIRO=.35 if FABER else .22
VEL_BASE=.94 if FABER else 1.0  # 1,0 = velocidade normal do Piper
# Ritmo v2 (a partir do EP03, voz Kokoro): ~175 palavras/min, mini pausa de 0,3 s entre frases, pausa de bloco de 0,5 s,
# pausa dramática de 0,9 s (no máximo 3 por episódio). Medido no vídeo de referência (canal/referencias_video).
_m=re.match(r'ep(\d+)',ep); V2=(int(_m.group(1))>=3 if _m else False) if not os.environ.get('RITMO_V2') else os.environ['RITMO_V2']=='1'
if V2 and not FABER:
    # ritmo (canal/vozes.json → "_ritmo"): "natural" = guia do documentário animado, ~140 palavras/min (padrão desde 05/12/2026); "acelerado" = ~175 (vídeo de referência)
    _R=json.load(open('/home/user/estudio/canal/vozes.json',encoding='utf-8')).get('_ritmo','natural') if os.path.exists('/home/user/estudio/canal/vozes.json') else 'natural'
    if os.environ.get('RITMO'): _R=os.environ['RITMO']
    if _R=='acelerado': PAUSA={'CURTA':.3,'LONGA':.5,'DRAMÁTICA':.9}; GAP_CENA=.35; VEL_BASE=1.08
    else: PAUSA={'CURTA':.35,'LONGA':.6,'DRAMÁTICA':1.0}; GAP_CENA=.45; VEL_BASE=0.9
    print(f'ritmo v2 {_R}: velocidade {VEL_BASE}, pausas curta/longa/dramática {PAUSA["CURTA"]}/{PAUSA["LONGA"]}/{PAUSA["DRAMÁTICA"]}')
if os.environ.get('VEL'): VEL_BASE=float(os.environ['VEL'])  # vídeos curtos: velocidade base explícita
if os.environ.get('GAP_CENA'): GAP_CENA=float(os.environ['GAP_CENA'])  # cérebro do estilo: cortes secos, quase sem respiro entre planos
PIPER_MODELOS={'faber':'pt_BR-faber-medium','cadu':'pt_BR-cadu-medium','jeff':'pt_BR-jeff-medium'}
if VOZ in PIPER_MODELOS:
    import wave, io, unicodedata
    from piper import PiperVoice, SynthesisConfig
    pv=PiperVoice.load(f'/home/user/estudio/modelos/piper/{PIPER_MODELOS[VOZ]}.onnx'); SR_PIPER=pv.config.sample_rate
    def gera(txt,speed):
        buf=io.BytesIO()
        with wave.open(buf,'wb') as w: pv.synthesize_wav(unicodedata.normalize('NFC',txt),w,SynthesisConfig(length_scale=1/speed))
        buf.seek(0); a,sr=sf.read(buf,dtype='float32'); return a,sr
else:
    k=Kokoro('/home/user/estudio/modelos/kokoro-v1.0.onnx','/home/user/estudio/modelos/voices-v1.0.bin')
    def gera(txt,speed,voz='pm_alex'):
        return k.create(txt,voice=voz,speed=speed,lang='pt-br')
# vozes por personagem (canal/vozes.json): no roteiro, [VOZ: nome] antes do travessão da fala. Narrador = pm_alex.
VOZES=json.load(open('/home/user/estudio/canal/vozes.json',encoding='utf-8')) if os.path.exists('/home/user/estudio/canal/vozes.json') else {}
def voz_de(seg):
    m=re.search(r'\[VOZ:\s*([^\]]+)\]',seg); c=VOZES.get(m.group(1).strip().lower(),{}) if m else VOZES.get('narrador',{})
    return c.get('voz','pm_alex'), c.get('vel',1.0)
def quem_de(seg):
    m=re.search(r'\[VOZ:\s*([^\]]+)\]',seg); return m.group(1).strip().lower() if m else None
tl=[]; t=0.0; SR=24000
for ci,bloco in enumerate(cenas,1):
    m=re.search(r'\*\*Narração\*\*\n((?:> .*\n?)+)',bloco)
    if not m: continue
    txt=' '.join(l[2:] for l in m.group(1).strip().split('\n'))
    partes=re.split(r'\[PAUSA (CURTA|LONGA|DRAMÁTICA)\]',txt)   # [texto, tipo, texto, tipo, ...]
    vel_base=VEL_BASE if (FABER or V2) else (1.0 if DIN else .92); i=0
    for j in range(0,len(partes),2):
        seg=partes[j]; pausa=PAUSA.get(partes[j+1],0) if j+1<len(partes) else 0
        if 'RITMO: ACELERADO' in seg: vel_base=(VEL_BASE*1.06 if (FABER or V2) else (1.08 if DIN else 1.02))
        if 'RITMO: LENTO' in seg: vel_base=(VEL_BASE*.92 if (FABER or V2) else (.9 if DIN else .85))
        if 'RITMO: NORMAL' in seg: vel_base=(VEL_BASE if (FABER or V2) else (1.0 if DIN else .92))
        vel=vel_base*(.92 if 'ÊNFASE' in seg else 1)*(.96 if 'ÍNTIMA' in seg else 1)*(.97 if 'TENSA' in seg else 1)*(1.03 if 'INSPIRADORA' in seg else 1)
        limpo=re.sub(r'\[[^\]]*\]','',seg).strip()
        if DIN and len(limpo.split())>22: print(f'AVISO clareza: cena {ci} trecho com {len(limpo.split())} palavras (ideal ≤ 18): '+limpo[:60])
        if limpo:
            fala=limpo.startswith('—'); falado=limpo.lstrip('— ').replace('…','...')
            vz,vm=voz_de(seg); sp=max(.8,min(1.25,vel*(1.03 if fala else 1)*vm))
            # respiro: trecho longo (> 18 palavras) é dito em frases com 0,22 s entre elas, sem mudar a numeração dos trechos
            frases=re.split(r'(?<=[.!?…])\s+(?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ—"])',falado) if len(falado.split())>18 else [falado]
            blocos=[];buf=''
            for f in frases:
                if buf and len((buf+' '+f).split())>14: blocos.append(buf);buf=f
                else: buf=(buf+' '+f).strip()
            if buf: blocos.append(buf)
            pedacos=[]
            for b in blocos:
                a,sr=(gera(b,sp,vz) if not FABER and VOZ not in PIPER_MODELOS else gera(b,sp)); nz=np.where(np.abs(a)>.01)[0]
                if len(nz): a=a[max(0,nz[0]-240):nz[-1]+2400]
                pedacos+= [a,np.zeros(int(RESPIRO*sr),dtype=a.dtype)]
            a=np.concatenate(pedacos[:-1])
            nz=np.where(np.abs(a)>.01)[0]; a=a[max(0,nz[0]-240):nz[-1]+2400] if len(nz) else a  # apara silêncio das pontas
            p=f'{out}/audio/c{ci:02d}_{i:02d}.wav'; sf.write(p,a,sr); d=len(a)/sr
            tl.append(dict(cena=ci,i=i,quem=quem_de(seg),texto=limpo.replace('—','').strip() if not fala else limpo,ini=round(t,3),fim=round(t+d,3),enfase='ÊNFASE' in seg,arquivo=p))
            t+=d; i+=1
        t+=pausa
    t+=GAP_CENA
json.dump(dict(duracao=round(t,2),falas=tl),open(f'{out}/timeline.json','w'),ensure_ascii=False,indent=1)
print(f'{ep}: {len(tl)} trechos, {int(t//60)} min {int(t%60)} s')
