import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Cena3D} from './cenas';
import {CIANO} from './mundo';

type Beat = {ini: number; fim: number; cena: any; rotulo?: string; titulo?: string};
type Palavra = {w: string; ini: number; fim: number; beat: number; enfase: boolean};
const FONTE = 'Anton';
const TITULO_ATE = 4.5;

const Pilula: React.FC<{txt: string; k: number; vert: boolean}> = ({txt, k, vert}) => {
  const partes = txt.split(/(×)/);
  return (
    <div style={{position: 'absolute', bottom: vert ? 470 : 70, width: '100%', display: 'flex', justifyContent: 'center'}}>
      <div style={{
        transform: `scale(${interpolate(k, [0, 0.15], [0.7, 1], {extrapolateRight: 'clamp'})})`,
        opacity: interpolate(k, [0, 0.1], [0, 1], {extrapolateRight: 'clamp'}),
        background: 'rgba(8,10,12,0.78)', border: `3px solid ${CIANO}`, borderRadius: 60,
        padding: '14px 46px', fontFamily: FONTE, fontSize: vert ? 62 : 54, letterSpacing: 2, color: CIANO,
        boxShadow: `0 0 30px ${CIANO}55`,
      }}>
        {partes.map((p, i) => <span key={i} style={{color: p === '×' ? '#fff' : CIANO}}>{p}</span>)}
      </div>
    </div>
  );
};

export const Episodio: React.FC<{beats: Beat[]; palavras: Palavra[]; duracao: number}> = ({beats, palavras}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const [h] = useState(() => delayRender('fonte'));
  useEffect(() => {
    const f = new FontFace(FONTE, `url(${staticFile('fonts/Anton-Regular.ttf')})`);
    f.load().then((x) => { (document.fonts as any).add(x); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
  if (!beats.length) return <AbsoluteFill style={{background: '#000'}} />;

  let i = 0;
  for (let k = 0; k < beats.length; k++) if (t >= beats[k].ini - 0.02) i = k;
  const b = beats[i];
  const fimCena = i + 1 < beats.length ? beats[i + 1].ini : b.fim + 0.6;
  const p = Math.min(1, Math.max(0, (t - b.ini) / Math.max(0.1, fimCena - b.ini)));
  const tb = t - b.ini;
  const vert = height > width;

  // palavra atual (a última que começou e ainda está "viva" até a próxima)
  let pal: Palavra | null = null;
  const fortes = palavras.filter((w) => w.enfase || w.w.replace(/[^\p{L}\d]/gu, '').length >= 4);
  for (const w of fortes) if (w.ini <= t + 0.03) pal = w; else break;
  const viva = pal && t < pal.fim + 0.9;
  const desdeP = pal ? t - pal.ini : 9;

  const flash = interpolate(tb, [0, 0.05, 0.22], [0, 0.85, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const titulo = beats[0].titulo && t < TITULO_ATE;
  const fadeTit = interpolate(t, [0, 0.25, TITULO_ATE - 0.3, TITULO_ATE], [0, 1, 1, 0], {extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{background: '#020203'}}>
      <ThreeCanvas width={width} height={height} camera={{fov: vert ? 66 : 42, near: 0.1, far: 200, position: [0, 2, 9]}}
        gl={{antialias: true, preserveDrawingBuffer: true}}>
        <Cena3D key={i} cena={b.cena} t={tb} p={p} />
      </ThreeCanvas>

      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.75) 100%)'}} />

      {titulo && (
        <div style={{position: 'absolute', top: vert ? 300 : 70, left: vert ? 60 : 0, right: vert ? 60 : 0, textAlign: 'center', opacity: fadeTit,
          fontFamily: FONTE, fontSize: vert ? 104 : 92, lineHeight: 1.08, color: '#fff', whiteSpace: 'pre-line',
          textShadow: '0 6px 24px rgba(0,0,0,0.9)', letterSpacing: 1}}>
          {vert ? beats[0].titulo!.replace('\n', ' ') : beats[0].titulo}
        </div>
      )}

      {!titulo && viva && pal && (
        <div style={{position: 'absolute', top: vert ? 330 : 60, width: '100%', textAlign: 'center',
          fontFamily: FONTE, fontSize: Math.min(pal.enfase ? 190 : 160, vert ? 1900 / Math.max(4, pal.w.length) : 999), color: pal.enfase ? CIANO : '#fff',
          transform: `scale(${interpolate(desdeP, [0, 0.09], [1.25, 1], {extrapolateRight: 'clamp'})})`,
          textShadow: pal.enfase ? `0 0 40px ${CIANO}aa, 0 8px 30px #000` : '0 8px 30px #000', textTransform: 'uppercase'}}>
          {pal.w.replace(/[.,!?;:…"“”]/g, '')}
        </div>
      )}

      {b.rotulo && t > TITULO_ATE - 0.5 && <Pilula txt={b.rotulo} k={tb} vert={vert} />}

      <AbsoluteFill style={{background: '#fff', opacity: flash}} />
    </AbsoluteFill>
  );
};
