"""Teste de narrador: o mesmo trecho real do EP03 (cenas 2 e 5) narrado pelas 3 vozes pt-BR do Kokoro, no ritmo natural do guia (~145 ppm).
Os personagens mudam de voz conforme o narrador para nunca repetir a voz dele. Uso: .venv/bin/python canal/vozes/teste_narrador.py"""
import re, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro('/home/user/estudio/modelos/kokoro-v1.0.onnx','/home/user/estudio/modelos/voices-v1.0.bin')
md=open('/home/user/estudio/episodios/ep03/roteiro.md',encoding='utf-8').read()
cenas={int(b.split()[0]):b for b in md.split('\n## CENA ')[1:]}
def narr(n): m=re.search(r'\*\*Narração\*\*\n((?:> .*\n?)+)',cenas[n]); return ' '.join(l[2:] for l in m.group(1).strip().split('\n'))
TXT=narr(2)+' [PAUSA LONGA] '+narr(5)
VEL=0.9; PAUSA={'CURTA':.35,'LONGA':.6,'DRAMÁTICA':1.0}
H=('pm_santa',0.97); M=('pf_dora',0.95)
OPC={
 'A_narrador_pm_alex': {'narrador':('pm_alex',1.0),'carlos':('pm_alex',1.05),'henrique':H,'tiago':('pm_santa',1.08),'lucia':('pf_dora',0.92),'bia':('pf_dora',1.06)},
 'B_narrador_pm_santa':{'narrador':('pm_santa',1.0),'carlos':('pm_alex',1.03),'henrique':('pm_alex',0.92),'tiago':('pm_alex',1.1),'lucia':('pf_dora',0.92),'bia':('pf_dora',1.06)},
 'C_narradora_pf_dora':{'narrador':('pf_dora',1.0),'carlos':('pm_alex',1.03),'henrique':H,'tiago':('pm_santa',1.08),'lucia':('pf_dora',0.88),'bia':('pf_dora',1.1)},
}
for nome,mp in OPC.items():
    partes=re.split(r'\[PAUSA (CURTA|LONGA|DRAMÁTICA)\]',TXT); out=[]; sr=24000; w=0
    for j in range(0,len(partes),2):
        seg=partes[j]; p=PAUSA.get(partes[j+1],0) if j+1<len(partes) else 0
        q=re.search(r'\[VOZ:\s*([^\]]+)\]',seg); v,vm=mp.get(q.group(1).strip() if q else 'narrador',mp['narrador'])
        t=re.sub(r'\[[^\]]*\]','',seg).replace('—','').strip()
        if t: a,sr=k.create(t,voice=v,speed=VEL*vm,lang='pt-br'); out.append(a); w+=len(t.split())
        out.append(np.zeros(int(sr*p),dtype=np.float32))
    a=np.concatenate(out); sf.write(f'/home/user/estudio/canal/vozes/teste/{nome}.wav',a,sr)
    print(f'{nome}: {len(a)/sr:.0f} s, {w/(len(a)/sr/60):.0f} palavras/min')
