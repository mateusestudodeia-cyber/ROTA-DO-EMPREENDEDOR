import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig, continueRender, delayRender} from 'remotion';
import {Mapa} from './Mapa';
import {Legenda} from './Legenda';
import {CORES, FONTE, H, TITULO_Y, W} from './estilo';

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const backOut = Easing.out(Easing.back(2.0));
const IMPACTO = new Set(['impact', 'boom_grave', 'slam', 'impacto_seco']);

function sacudir(t: number, forca: number): string {
  if (t > 0.35) return '';
  const k = forca * (1 - t / 0.35);
  return `translate(${Math.sin(t * 97) * k}px, ${Math.cos(t * 83) * k}px)`;
}

const Titulo: React.FC<{txt: string; dt: number}> = ({txt, dt}) => {
  const s = clamp(dt / 0.18);
  return (
    <div style={{position: 'absolute', top: TITULO_Y, left: 0, width: W, display: 'flex', justifyContent: 'center',
      transform: `translateY(${(1 - backOut(s)) * -60}px)`, opacity: s}}>
      <div style={{fontFamily: FONTE, fontSize: 78, color: '#fff', background: 'rgba(0,0,0,.62)', padding: '10px 34px 14px',
        borderRadius: 18, borderBottom: `8px solid ${CORES.alerta}`, letterSpacing: 1.5, textAlign: 'center', maxWidth: 940}}>{txt}</div>
    </div>
  );
};

const Carimbo: React.FC<{txt: string; dt: number}> = ({txt, dt}) => {
  const s = clamp((dt - 0.35) / 0.16);
  if (s <= 0) return null;
  const k = 2.6 - 1.6 * Easing.out(Easing.cubic)(s);
  return (
    <div style={{position: 'absolute', top: 760, left: 0, width: W, display: 'flex', justifyContent: 'center', opacity: Math.min(1, s * 1.6)}}>
      <div style={{fontFamily: FONTE, fontSize: 170, color: CORES.alerta, border: `14px solid ${CORES.alerta}`, borderRadius: 24,
        padding: '0 40px 10px', transform: `rotate(-11deg) scale(${k})`, background: 'rgba(0,0,0,.25)', letterSpacing: 6,
        textShadow: '0 8px 30px rgba(0,0,0,.6)'}}>{txt}</div>
    </div>
  );
};

const Contador: React.FC<{c: any; p: number}> = ({c, p}) => {
  const v = Math.round(c.de + (c.para - c.de) * Easing.out(Easing.cubic)(clamp(p / 0.75)));
  const fim = p > 0.75;
  return (
    <div style={{position: 'absolute', top: 330, width: W, textAlign: 'center', fontFamily: FONTE, fontSize: fim ? 250 : 230,
      color: CORES.amarelo, textShadow: '0 0 40px rgba(255,214,10,.45), 0 10px 0 #000, 6px 6px 0 #000, -6px 6px 0 #000'}}>{v}{c.sufixo}</div>
  );
};

const Cartao: React.FC<{cena: any; p: number; dt: number; f: number; fps: number}> = ({cena, p, dt, f, fps}) => {
  const s = backOut(clamp(dt / 0.3));
  const flut = Math.sin(dt * 3.2) * 14;
  return (
    <AbsoluteFill>
      <Mapa cena={{cam: [{lon: 10, lat: 25, zoom: 1.05}, {lon: 14, lat: 25, zoom: 1.12}]}} p={p} f={f} fps={fps} desfoque />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', paddingBottom: 380}}>
        {cena.emoji && <Img src={staticFile(`emoji/${cena.emoji}.png`)} style={{width: 430, height: 430,
          transform: `translateY(${flut}px) scale(${s}) rotate(${(1 - s) * -25}deg)`, filter: 'drop-shadow(0 30px 40px rgba(0,0,0,.55))'}} />}
        {cena.texto && <div style={{fontFamily: FONTE, fontSize: Math.min(230, Math.floor(1000 / (String(cena.texto).length * 0.56))),
          whiteSpace: 'nowrap', textAlign: 'center', color: CORES.amarelo, lineHeight: 1, marginTop: 10,
          transform: `scale(${0.7 + 0.3 * backOut(clamp((dt - 0.08) / 0.25))})`,
          textShadow: '0 10px 0 #000, 7px 7px 0 #000, -7px 7px 0 #000, 0 0 50px rgba(0,0,0,.5)'}}>{cena.texto}</div>}
        {cena.sub && <div style={{fontFamily: FONTE, fontSize: Math.min(74, Math.floor(1000 / (String(cena.sub).length * 0.62))),
          whiteSpace: 'nowrap', textAlign: 'center', color: '#fff', letterSpacing: 3, opacity: clamp((dt - 0.3) / 0.2),
          textShadow: '0 5px 0 #000, 4px 4px 0 #000, -4px 4px 0 #000'}}>{cena.sub}</div>}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** B-roll real (vídeo ou foto) cobrindo a cena num trecho do beat: entra com soco, Ken Burns, sai com corte+flash. */
const BRoll: React.FC<{br: any; ini: number; span: number; dt: number; fps: number}> = ({br, ini, span, dt, fps}) => {
  const t0 = (br.de ?? 0) * span, t1 = (br.ate ?? 1) * span;
  if (!br.arquivo || dt < t0 || dt >= t1) return null;
  const k = clamp((dt - t0) / Math.max(0.1, t1 - t0));
  const zoom = 1.12 + 0.1 * k;                       // Ken Burns: empurra devagar
  const px = (br.pan ?? 1) * (k - 0.5) * 40;          // e desliza de lado
  const estilo: React.CSSProperties = {width: '100%', height: '100%', objectFit: 'cover',
    transform: `scale(${zoom}) translateX(${px}px)`, filter: 'saturate(1.12) contrast(1.06)'};
  const video = br.arquivo.endsWith('.mp4');
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {video
        ? <Sequence from={Math.round((ini + t0) * fps)} layout="none"><OffthreadVideo src={staticFile(br.arquivo)} muted style={estilo} /></Sequence>
        : <Img src={staticFile(br.arquivo)} style={estilo} />}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.45) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 55%, rgba(0,0,0,.55) 100%)'}} />
      {br.credito && <div style={{position: 'absolute', right: 40, top: 1760, fontFamily: 'Arial, sans-serif', fontSize: 24,
        color: 'rgba(255,255,255,.6)', letterSpacing: 1}}>{br.credito}</div>}
    </AbsoluteFill>
  );
};

export const Episodio: React.FC<{beats: any[]; palavras: any[]; duracao: number; fonteTela?: string}> = ({beats, palavras, fonteTela}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const [hFonte] = useState(() => delayRender('fonte Anton'));
  useEffect(() => {
    const ff = new FontFace('Anton', `url(${staticFile('fonts/Anton-Regular.ttf')})`);
    ff.load().then((x) => { document.fonts.add(x); continueRender(hFonte); })
      .catch((e) => { console.error('FONTE', String(e)); continueRender(hFonte); });
  }, [hFonte]);
  const t = f / fps;
  let bi = beats.findIndex((b, i) => t < (beats[i + 1] ? beats[i + 1].ini : 1e9));
  if (bi < 0) bi = beats.length - 1;
  const b = beats[bi];
  const ini = bi === 0 ? 0 : b.ini;
  const fimVis = beats[bi + 1] ? beats[bi + 1].ini : b.fim + 0.6;
  const dt = t - ini;
  const p = clamp(dt / (fimVis - ini));
  const cena = b.cena;

  // câmera do editor: soco de entrada + leve empurrão contínuo + tremida em impacto
  const soco = bi === 0 ? 1 : 1 + 0.1 * (1 - Easing.out(Easing.cubic)(clamp(dt / 0.25)));
  const deriva = 1 + 0.035 * p;
  const tremor = IMPACTO.has(b.sfx) && !cena.carimbo ? sacudir(dt, 16) : cena.carimbo ? sacudir(dt - 0.42, 22) : '';
  const brs: any[] = (Array.isArray(b.broll) ? b.broll : b.broll ? [b.broll] : []).filter((x: any) => x.arquivo);
  const span = fimVis - ini;
  // cada entrada e saída de b-roll no meio do beat é um corte: pisca como os cortes de beat
  const cortesBr = brs.flatMap((x) => [(x.de ?? 0) * span, (x.ate ?? 1) * span]).filter((c) => c > 0.05 && c < span - 0.05);
  const flash = Math.max(bi === 0 ? 0 : 0.55 * (1 - clamp(dt / 0.14)),
    ...cortesBr.map((c) => (dt >= c ? 0.5 * (1 - clamp((dt - c) / 0.14)) : 0)));

  let cel: React.CSSProperties = {};
  let moldura = null;
  if (cena.celular) {
    const c = Easing.inOut(Easing.cubic)(clamp(dt / 0.6));
    const top = 330 * c, lado = 230 * c, baixo = 520 * c, r = 70 * c;
    cel = {clipPath: `inset(${top}px ${lado}px ${baixo}px ${lado}px round ${r}px)`};
    moldura = <div style={{position: 'absolute', top: top - 18, left: lado - 18, width: W - 2 * lado + 36, height: H - top - baixo + 36,
      borderRadius: r + 18, border: `18px solid #0d0d10`, boxShadow: `0 0 0 3px #555, 0 40px 80px rgba(0,0,0,.7)`, opacity: c}} />;
  }

  return (
    <AbsoluteFill style={{background: '#050b16', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${soco * deriva}) ${tremor}`, transformOrigin: '50% 45%'}}>
        <AbsoluteFill style={cel}>
          {cena.tipo === 'mapa' && <Mapa cena={cena} p={p} f={f} fps={fps} />}
          {cena.tipo === 'cartao' && <Cartao cena={cena} p={p} dt={dt} f={f} fps={fps} />}
        </AbsoluteFill>
        {moldura}
        {brs.map((x, k) => <BRoll key={k} br={x} ini={ini} span={span} dt={dt} fps={fps} />)}
        {cena.carimbo && <Carimbo txt={cena.carimbo} dt={dt} />}
        {cena.contador && <Contador c={cena.contador} p={p} />}
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.6) 100%)'}} />
      {b.titulo && <Titulo txt={b.titulo} dt={dt} />}
      {cena.nota && <div style={{position: 'absolute', top: 1470, width: W, textAlign: 'center', fontFamily: FONTE, fontSize: 38,
        color: '#d0d6e2', opacity: clamp((dt - 0.5) / 0.3), letterSpacing: 1}}>{cena.nota}</div>}
      <Legenda palavras={palavras} t={t} fps={fps} />
      {fonteTela && <div style={{position: 'absolute', left: 36, top: 150, maxWidth: 760, fontFamily: 'Arial, sans-serif', fontSize: 24,
        color: 'rgba(255,255,255,.75)', textShadow: '0 1px 4px rgba(0,0,0,.9)', letterSpacing: 0.5, lineHeight: 1.2}}>Fonte: {fonteTela}</div>}
      <AbsoluteFill style={{background: '#fff', opacity: flash}} />
    </AbsoluteFill>
  );
};
