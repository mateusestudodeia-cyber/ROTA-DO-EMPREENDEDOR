"""Apresentação do Carlos antes do episódio: fundo branco, voz do Carlos, sem música nem efeitos.
Uso: python motor/intro_ep.py ep04 "Eu sou o Carlos. Quem tem pressa paga duas vezes."
Gera build/intro.wav, empurra a linha do tempo (build/timeline.json) em D segundos e grava timeline['intro'].
Idempotente: parte sempre de build/timeline_sem_intro.json."""
import json,os,sys,shutil
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
ep,texto=sys.argv[1],sys.argv[2]
B=f'/home/user/estudio/episodios/{ep}/build'
base=f'{B}/timeline_sem_intro.json'
if not os.path.exists(base): shutil.copy(f'{B}/timeline.json',base)
tl=json.load(open(base,encoding='utf-8'))
vz=json.load(open('/home/user/estudio/canal/vozes.json',encoding='utf-8')).get('carlos',{})
VOZ=os.environ.get('VOZ','cadu')
if VOZ=='cadu':
    # mesma voz Piper da narração (CC0)
    import wave,io,unicodedata
    from piper import PiperVoice, SynthesisConfig
    pv=PiperVoice.load('/home/user/estudio/modelos/piper/pt_BR-cadu-medium.onnx')
    buf=io.BytesIO()
    with wave.open(buf,'wb') as w: pv.synthesize_wav(unicodedata.normalize('NFC',texto),w,SynthesisConfig(length_scale=1/vz.get('vel',1.0)))
    buf.seek(0); a,sr=sf.read(buf,dtype='float32')
else:
    k=Kokoro('/home/user/estudio/modelos/kokoro-v1.0.onnx','/home/user/estudio/modelos/voices-v1.0.bin')
    a,sr=k.create(texto,voice=vz.get('voz','pm_alex'),speed=vz.get('vel',1.04),lang='pt-br')
a=np.asarray(a,dtype=np.float32)
sf.write(f'{B}/intro.wav',a,sr)
VOZ_EM=0.3; FOLGA=0.6; D=round(VOZ_EM+len(a)/sr+FOLGA,3)
for f in tl['falas']: f['ini']=round(f['ini']+D,3); f['fim']=round(f['fim']+D,3)
tl['intro']={'ini':VOZ_EM,'fim':D,'texto':texto,'arquivo':f'{B}/intro.wav','quem':'carlos'}
tl['duracao']=round(tl['duracao']+D,2)
json.dump(tl,open(f'{B}/timeline.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
print(f'intro: {len(a)/sr:.2f}s de voz, janela de {D}s; duração total {tl["duracao"]}s')
