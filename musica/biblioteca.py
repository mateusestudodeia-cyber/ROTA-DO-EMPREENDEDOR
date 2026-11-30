"""Biblioteca de trilhas ORIGINAIS geradas por código (sem samples, sem licença de terceiros). 12 climas, 64 s cada, loop suave.
Uso: .venv/bin/python musica/biblioteca.py   (gera musica/<nome>.wav em 16 bits, 44,1 kHz, mono)"""
import numpy as np, soundfile as sf, os
SR=44100; DUR=64.0; OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)))
def nota(m): return 440*2**((m-69)/12)
def pluck(f,d,br=.35):
    n=int(d*SR); t=np.arange(n)/SR
    return (np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)+.25*np.sin(6*np.pi*f*t))*np.exp(-t*(4+br*10))*.25
def pad(f,d,sup=1.006):
    n=int(d*SR); t=np.arange(n)/SR; e=np.minimum(1,t/.6)*np.minimum(1,(d-t)/.6).clip(0)
    w=sum(np.sin(2*np.pi*f*k*t)/k for k in range(1,4))+np.sin(2*np.pi*f*sup*t)*.5
    return w*e*.18
def bass(f,d):
    n=int(d*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*f*t)*np.exp(-t*2.5)*.45
def kick(d=.22):
    n=int(d*SR); t=np.arange(n)/SR; f=50+110*np.exp(-t*35); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*12)*.8
def snare(seed=0):
    n=int(.18*SR); r=np.random.default_rng(seed).normal(0,1,n); return r*np.exp(-np.arange(n)/SR*22)*.25
def hat(seed=1,dec=110):
    n=int(.05*SR); r=np.random.default_rng(seed).normal(0,1,n); return r*np.exp(-np.arange(n)/SR*dec)*.09
def put(buf,s,t):
    i=int(t*SR)
    if i>=len(buf): return
    j=min(len(buf),i+len(s)); buf[i:j]+=s[:j-i]
def faixa(bpm,prog,estilo,seed=0):
    """prog: lista de acordes (lista de semitons MIDI). estilo: dict com flags."""
    N=int((DUR+2.0)*SR); buf=np.zeros(N); bt=60/bpm; rng=np.random.default_rng(seed)
    passo=bt*4; t=0.0; ci=0
    while t<DUR+2.0:
        ch=prog[ci%len(prog)]; root=ch[0]-12
        if estilo.get('pad'): put(buf,pad(nota(ch[0]),passo*1.02),t); put(buf,pad(nota(ch[1]),passo*1.02),t)
        if estilo.get('bass'):
            for k in range(4): put(buf,bass(nota(root),bt*.9),t+k*bt)
        if estilo.get('arp'):
            seq=[ch[k%len(ch)]+12*(k//len(ch)) for k in range(8)]
            step=bt/2 if estilo.get('arp_rapido') else bt
            for k in range(int(passo/step)): put(buf,pluck(nota(seq[k%len(seq)]),step*1.5,estilo.get('brilho',.35)),t+k*step)
        if estilo.get('melodia') and ci%2==0:
            scale=[ch[0]+12,ch[1]+12,ch[2]+12,ch[0]+24]
            for k in range(4):
                if rng.random()<.7: put(buf,pluck(nota(scale[rng.integers(0,len(scale))]),bt*.9,.2),t+k*bt+(bt/2 if k%2 else 0))
        d=estilo.get('drums','')
        if d:
            for k in range(4):
                tb=t+k*bt
                if 'k' in d and (k%2==0 or 'k4' in d): put(buf,kick()*estilo.get('kick_vol',1),tb)
                if 's' in d and k%2==1: put(buf,snare(seed+k),tb)
                if 'h' in d: put(buf,hat(seed+k),tb); put(buf,hat(seed+k+9,140),tb+bt/2)
                if 'c' in d and k==3: put(buf,hat(seed+5,40)*2.5,tb)
        if estilo.get('pulso'):
            for k in range(int(passo/(bt/4))): put(buf,hat(seed+k,70)*1.3,t+k*bt/4)
        t+=passo; ci+=1
    # loop suave: funde a cauda na cabeça
    L=int(DUR*SR); cauda=buf[L:L+int(2*SR)]; out=buf[:L].copy()
    f=np.linspace(0,1,len(cauda)); out[:len(cauda)]=out[:len(cauda)]*f+cauda*(1-f)
    out/=max(1e-9,np.abs(out).max())*1.25
    return out.astype(np.float32)
C=lambda *n:[n[0],n[1],n[2]]
TRILHAS={
 'leve_otimista': dict(bpm=112,prog=[[60,64,67],[67,71,74],[69,72,76],[65,69,72]],est=dict(bass=1,arp=1,drums='khs',melodia=1,brilho=.3)),
 'calma':        dict(bpm=84, prog=[[57,60,64],[53,57,60],[60,64,67],[55,59,62]],est=dict(pad=1,arp=1,drums='k',brilho=.2)),
 'pulso_tenso':  dict(bpm=96, prog=[[57,60,63],[56,59,62],[54,57,60],[56,59,62]],est=dict(pad=1,bass=1,drums='k',kick_vol=.9,pulso=0)),
 'suspense':      dict(bpm=76, prog=[[50,53,56],[49,52,55],[51,54,57],[49,52,55]],est=dict(pad=1,arp=1,brilho=.45)),
 'pad_intimo':    dict(bpm=60, prog=[[65,69,72,76],[64,67,71,74],[62,65,69,72],[60,64,67,71]],est=dict(pad=1,arp=1,brilho=.15)),
 'melancolia':    dict(bpm=70, prog=[[62,65,69],[58,62,65],[65,69,72],[60,64,67]],est=dict(arp=1,brilho=.5,melodia=1,bass=1)),
 'triunfo':       dict(bpm=124,prog=[[60,64,67],[65,69,72],[67,71,74],[60,64,67]],est=dict(pad=1,bass=1,drums='khsc',melodia=1,brilho=.6,kick_vol=1.1)),
 'urgencia':      dict(bpm=140,prog=[[57,60,64],[55,59,62],[53,57,60],[52,55,59]],est=dict(bass=1,arp=1,arp_rapido=1,drums='kh',brilho=.5)),
 'virada_epica':  dict(bpm=90, prog=[[45,48,52],[41,45,48],[43,47,50],[40,44,47]],est=dict(pad=1,bass=1,drums='k',kick_vol=1.2)),
 'dinheiro_groove':dict(bpm=100,prog=[[55,59,62],[52,55,59],[50,54,57],[57,61,64]],est=dict(bass=1,drums='khs',arp=1,arp_rapido=1,brilho=.25)),
 'misterio':      dict(bpm=80, prog=[[48,51,55],[44,48,51],[46,49,53],[43,47,50]],est=dict(arp=1,brilho=.6,pad=1)),
 'comedia':       dict(bpm=118,prog=[[60,64,67],[62,65,69],[59,62,65],[60,64,67]],est=dict(bass=1,arp=1,arp_rapido=1,drums='kh',melodia=1,brilho=.7)),
 'esperanca':     dict(bpm=96, prog=[[53,57,60,65],[58,62,65,69],[57,60,64,67],[55,59,62,67]],est=dict(pad=1,arp=1,melodia=1,brilho=.3)),
}
if __name__=='__main__':
    for i,(nome,t) in enumerate(TRILHAS.items()):
        a=faixa(t['bpm'],t['prog'],t['est'],seed=i)
        sf.write(os.path.join(OUT,nome+'.wav'),a,SR,subtype='PCM_16'); print(nome,round(len(a)/SR,1),'s')
