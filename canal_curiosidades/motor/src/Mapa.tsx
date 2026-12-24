import React, {useMemo} from 'react';
import {interpolate, Easing, spring} from 'remotion';
import {geoMercator, geoPath, geoGraticule10, geoCircle, geoContains, geoCentroid} from 'd3-geo';
import {PAISES, alvo, mover, pais} from './geo';
import {W, H, CORES, FONTE} from './estilo';

const ease = Easing.bezier(0.65, 0, 0.35, 1);
const MAPA_Y = 860;
const BASE = 1080 / (2 * Math.PI) * 1.55;

type Cam = {lon: number; lat: number; zoom: number};

export function projecao(cam: Cam) {
  return geoMercator().rotate([-cam.lon, 0]).center([0, cam.lat]).scale(BASE * cam.zoom).translate([W / 2, MAPA_Y]);
}

export function camNo(cena: any, p: number): Cam {
  const [a, b] = cena.cam || [{lon: 10, lat: 25, zoom: 1}, {lon: 10, lat: 25, zoom: 1}];
  const e = ease(p);
  return {lon: a.lon + (b.lon - a.lon) * e, lat: a.lat + (b.lat - a.lat) * e, zoom: a.zoom * Math.pow(b.zoom / a.zoom, e)};
}

const fase = (p: number, de = 0, ate = 1) => Math.min(1, Math.max(0, (p - de) / Math.max(1e-6, ate - de)));

export const Mapa: React.FC<{cena: any; p: number; f: number; fps: number; desfoque?: boolean}> = ({cena, p, f, fps, desfoque}) => {
  const cam = camNo(cena, p);
  const proj = projecao(cam);
  const path = geoPath(proj);
  const terras = useMemo(() => PAISES.filter((x) => x.properties?.name !== 'Antarctica'), []);
  // cada país separado: se o d3 inverter um polígono no recorte (pinta o oceano todo), só ele é descartado
  const LIMITE = 0.2 * Math.pow(2 * Math.PI * proj.scale(), 2);
  const seguro = (g: any) => { const d = path(g) || ''; return d && path.area(g) < LIMITE ? d : ''; };
  const fundo = terras.map(seguro).join(' ');
  const grade = path(geoGraticule10()) || '';

  const camadas: React.ReactNode[] = [];

  // destaques: países ou grupos que acendem
  (cena.destaques || []).forEach((d: any, i: number) => {
    const a = fase(p, d.de ?? 0, (d.de ?? 0) + 0.18);
    if (a <= 0) return;
    const dd = alvo(d).map(seguro).join(' ');
    camadas.push(
      <g key={'d' + i} opacity={a}>
        <path d={dd} fill="none" stroke={d.cor} strokeOpacity={0.28} strokeWidth={14} strokeLinejoin="round" />
        <path d={dd} fill={d.cor} fillOpacity={0.88} stroke="#fff" strokeOpacity={0.55} strokeWidth={1.2} />
      </g>,
    );
  });

  // país em movimento (tamanho real) com fantasma no lugar original
  if (cena.mover) {
    const m = cena.mover;
    const orig = pais(m.pais);
    const t = ease(fase(p, m.de ?? 0, m.ate ?? 1));
    const g = mover(orig, m.para, t);
    camadas.push(
      <g key="mv">
        <path d={path(orig) || ''} fill="none" stroke={m.cor} strokeWidth={3} strokeDasharray="10 8" opacity={0.75} />
        <path d={path(g) || ''} fill="none" stroke={m.cor} strokeOpacity={0.3} strokeWidth={14} strokeLinejoin="round" />
        <path d={path(g) || ''} fill={m.cor} stroke="#fff" strokeWidth={2} />
      </g>,
    );
  }
  (cena.fixos || []).forEach((x: any, i: number) => {
    const g = mover(pais(x.pais), x.em, 1);
    camadas.push(<path key={'fx' + i} d={path(g) || ''} fill={x.cor} stroke="#fff" strokeWidth={2} />);
  });

  // ladrilhar: n cópias do país (tamanho real no equador) espalhadas dentro da África, uma a uma
  if (cena.ladrilhar) {
    const L = cena.ladrilhar;
    const africa = alvo({grupo: 'africa'});
    const unid = mover(pais(L.pais), [20, 2], 1);
    const [[x0, y0], [x1, y1]] = path.bounds(unid);
    const [cx, cy] = path.centroid(unid);
    const [[ax0, ay0], [ax1, ay1]] = path.bounds({type: 'FeatureCollection', features: africa} as any);
    let pontos: [number, number][] = [];
    for (let fator = 1.05; fator > 0.5 && pontos.length < L.n; fator -= 0.05) {
      const passoX = (x1 - x0) * fator, passoY = (y1 - y0) * fator;
      pontos = [];
      for (let y = ay0 + passoY * 0.5; y < ay1; y += passoY)
        for (let x = ax0 + passoX * 0.5; x < ax1; x += passoX) {
          const ll = proj.invert!([x, y]);
          if (ll && africa.some((a) => geoContains(a, ll))) pontos.push([x, y]);
        }
    }
    const n = Math.min(L.n, pontos.length);
    const d = path(unid) || '';
    for (let i = 0; i < n; i++) {
      const ti = (0.08 + (i / L.n) * 0.62) * 1;
      const s = fase(p, ti, ti + 0.05);
      if (s <= 0) continue;
      const [px, py] = pontos[i];
      camadas.push(
        <g key={'t' + i} transform={`translate(${px - cx},${py - cy})`} opacity={0.92}>
          <path d={d} fill={L.cor} fillOpacity={0.85} stroke="#fff" strokeWidth={1.6}
            transform={`translate(${cx},${cy}) scale(${0.6 + 0.4 * s}) translate(${-cx},${-cy})`} />
        </g>,
      );
    }
  }

  // elipses de Tissot: o mesmo círculo de 5° vira elipse enorme perto dos polos
  if (cena.tissot) {
    const circ = geoCircle().radius(4.5);
    for (let lat = -60; lat <= 75; lat += 15)
      for (let lon = -160; lon <= 180; lon += 40) {
        const s = fase(p, 0.05 + (Math.abs(lat) / 75) * 0.5, 0.15 + (Math.abs(lat) / 75) * 0.5);
        if (s <= 0) continue;
        const c = circ.center([lon + cam.lon, lat])();
        camadas.push(<path key={`ts${lat}_${lon}`} d={path(c) || ''} fill={CORES.alerta} fillOpacity={0.55 * s} stroke="#fff" strokeOpacity={0.7 * s} strokeWidth={1.5} />);
      }
  }

  if (cena.equador) {
    const eq = path({type: 'LineString', coordinates: [[-180 + cam.lon, 0], [-60 + cam.lon, 0], [60 + cam.lon, 0], [180 + cam.lon - 0.01, 0]]} as any) || '';
    const [, ye] = proj([cam.lon, 0]) || [0, 0];
    camadas.push(
      <g key="eq">
        <path d={eq} stroke={CORES.amarelo} strokeWidth={4} strokeDasharray="18 12" fill="none" />
        <text x={60} y={ye - 16} fill={CORES.amarelo} fontFamily={FONTE} fontSize={40} letterSpacing={2}>EQUADOR</text>
      </g>,
    );
  }

  // linhas: traçados que se desenham (ex.: dorsal meso-oceânica), sempre rotulados como aproximados
  (cena.linhas || []).forEach((l: any, i: number) => {
    const a = fase(p, l.de ?? 0, l.ate ?? 0.6);
    if (a <= 0) return;
    const d = path({type: 'MultiLineString', coordinates: l.trechos} as any) || '';
    camadas.push(
      <g key={'l' + i} fill="none" stroke={l.cor} strokeLinecap="round" strokeLinejoin="round">
        <path d={d} pathLength={1} strokeDasharray={`${a} 1`} strokeOpacity={0.3} strokeWidth={28} />
        <path d={d} pathLength={1} strokeDasharray={`${a} 1`} strokeWidth={9} />
      </g>,
    );
    if (l.nota) camadas.push(<text key={'ln' + i} x={W / 2} y={470} textAnchor="middle" fill="#fff" fillOpacity={0.85} stroke="#000" strokeWidth={6} paintOrder="stroke" fontFamily={FONTE} fontSize={34}>{l.nota}</text>);
  });

  (cena.rotulos || []).forEach((r: any, i: number) => {
    const s = fase(p, r.de ?? 0, (r.de ?? 0) + 0.12);
    if (s <= 0) return;
    const xy = proj([r.lon, r.lat]);
    if (!xy) return;
    const k = 0.6 + 0.4 * Easing.out(Easing.back(2.2))(s);
    camadas.push(
      <g key={'r' + i} transform={`translate(${xy[0]},${xy[1]}) scale(${k})`} opacity={s}>
        <text textAnchor="middle" fontFamily={FONTE} fontSize={64} fill="#fff" stroke="#000" strokeWidth={10} paintOrder="stroke" letterSpacing={1}>{r.txt}</text>
        <rect x={-90} y={14} width={180} height={8} rx={4} fill={r.cor} />
      </g>,
    );
  });

  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: desfoque ? 0.35 : 1}}>
      <defs>
        <radialGradient id="oceano" cx="50%" cy="42%" r="75%">
          <stop offset="0%" stopColor="#123058" />
          <stop offset="100%" stopColor="#050b16" />
        </radialGradient>
        <filter id="brilho" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14" /></filter>
      </defs>
      <rect width={W} height={H} fill="url(#oceano)" />
      <path d={grade} stroke="#ffffff" strokeOpacity={0.07} strokeWidth={1.2} fill="none" />
      <path d={fundo} fill={CORES.terra} stroke={CORES.fronteira} strokeWidth={1} />
      {camadas}
    </svg>
  );
};
