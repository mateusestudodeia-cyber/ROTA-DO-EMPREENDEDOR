import wave, sys
from piper import PiperVoice
import unicodedata
TXT=unicodedata.normalize("NFC","Esse é o Carlos. Vinte e seis anos. Numa segunda-feira, ele foi demitido… e decidiu abrir o próprio negócio.")
for n in ['pt_BR-faber-medium','pt_BR-cadu-medium','pt_BR-jeff-medium','pt_BR-edresson-low']:
    v=PiperVoice.load(f'modelos/piper/{n}.onnx')
    with wave.open(f'testes_voz/piper_{n}.wav','wb') as w:
        v.synthesize_wav(TXT,w)
    print(n,v.config.sample_rate)
