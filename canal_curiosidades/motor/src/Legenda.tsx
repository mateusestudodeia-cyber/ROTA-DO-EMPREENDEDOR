import React from 'react';
import {Easing} from 'remotion';
import {CORES, FONTE, LEGENDA_Y, W} from './estilo';

type P = {w: string; ini: number; fim: number; beat: number; enfase: boolean};

/** Agrupa palavras em blocos de até 3 (quebra em pontuação), estilo legenda de Short. */
export function blocos(palavras: P[]): P[][] {
  const out: P[][] = [];
  let cur: P[] = [];
  palavras.forEach((p, i) => {
    const prox = palavras[i + 1];
    cur.push(p);
    const pont = /[.,:;?!…]$/.test(p.w);
    if (cur.length >= 3 || pont || !prox || prox.beat !== p.beat || (cur.length >= 2 && p.w.length + cur[0].w.length > 16)) {
      out.push(cur);
      cur = [];
    }
  });
  return out;
}

export const Legenda: React.FC<{palavras: P[]; t: number; fps: number}> = ({palavras, t}) => {
  const bs = blocos(palavras);
  const i = bs.findIndex((b, k) => t >= b[0].ini - 0.04 && t < (bs[k + 1] ? bs[k + 1][0].ini - 0.04 : b[b.length - 1].fim + 0.35));
  if (i < 0) return null;
  const b = bs[i];
  const dt = t - (b[0].ini - 0.04);
  const pop = 0.82 + 0.18 * Easing.out(Easing.back(2.6))(Math.min(1, dt / 0.13));
  return (
    <div style={{position: 'absolute', left: 60, width: W - 120, top: LEGENDA_Y, display: 'flex', justifyContent: 'center',
      flexWrap: 'wrap', gap: '0 30px', transform: `scale(${pop})`, transformOrigin: '50% 50%'}}>
      {b.map((p, k) => {
        const ativa = t >= p.ini - 0.03;
        const falando = t >= p.ini - 0.03 && t < p.fim + 0.05;
        const cor = p.enfase ? CORES.amarelo : '#ffffff';
        return (
          <span key={k} style={{fontFamily: FONTE, fontSize: p.enfase ? 118 : 104, lineHeight: 1.08, textTransform: 'uppercase',
            color: cor, opacity: ativa ? 1 : 0.45, WebkitTextStroke: '0px', letterSpacing: 1,
            textShadow: '0 0 2px #000, 0 6px 0 #000, 5px 5px 0 #000, -5px 5px 0 #000, 5px -4px 0 #000, -5px -4px 0 #000, 0 14px 30px rgba(0,0,0,.65)',
            transform: `scale(${falando ? 1.06 : 1}) rotate(${p.enfase && falando ? -2 : 0}deg)`, display: 'inline-block'}}>
            {p.w.replace(/[,.:;]$/, '')}
          </span>
        );
      })}
    </div>
  );
};
