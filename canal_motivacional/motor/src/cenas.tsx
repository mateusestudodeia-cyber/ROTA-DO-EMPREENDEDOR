// Cenas prontas: cada beat do roteiro escolhe uma e ajusta câmera/parâmetros.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {Cenario, CIANO, Heroi, Multidao, Pessoa, rng, Rotulo3D} from './mundo';

const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k);

const Camera: React.FC<{cena: any; p: number; padrao: number[][]; alvo: number[]}> = ({cena, p, padrao, alvo}) => {
  const {camera, size} = useThree();
  const vert = size.height > size.width;
  const al0 = cena.alvo || alvo;
  // no vertical a cena lateral (divisão) precisa de câmera mais afastada para caber os dois grupos
  const longe = vert ? (cena.zoom_vertical ?? (cena.tipo === 'divisao' ? 1.5 : 1)) : 1;
  const [a, b] = (cena.cam || padrao).map((c: number[]) => c.map((v, i) => al0[i] + (v - al0[i]) * longe));
  const pos = lerp3(a, b, ease(p));
  const cam = camera as any;
  if (vert) cam.setViewOffset(size.width, size.height, 0, size.height * 0.08, size.width, size.height);  // sobe a cena: espaço p/ pílula
  else if (cam.view) cam.clearViewOffset();
  camera.position.set(pos[0], pos[1], pos[2]);
  const al = cena.alvo || alvo;
  camera.lookAt(al[0], al[1], al[2]);
  camera.updateMatrixWorld();
  return null;
};

function campo(seed: number, n: number, x0: number, x1: number, z0: number, z1: number, livre = 1.2): Pessoa[] {
  const r = rng(seed);
  const out: Pessoa[] = [];
  let tent = 0;
  while (out.length < n && tent++ < n * 20) {
    const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0);
    if (Math.hypot(x, z) < livre) continue;
    if (livre > 0 && Math.abs(x) < 1.6 && z > -1) continue;
    if (out.some((o) => Math.hypot(o.x - x, o.z - z) < 0.62)) continue;
    out.push({x, z, r: (r() - 0.5) * 0.5, fase: r() * 6.28});
  }
  return out;
}

const Moedas: React.FC<{p: number; crescer?: boolean}> = ({p, crescer}) => {
  const pilhas = crescer ? [[0.9, 0.3], [1.5, -0.3], [2.1, 0.2], [-0.9, 0.3], [-1.5, -0.2]] : [[0.8, 0.3]];
  const geo = useMemo(() => new THREE.CylinderGeometry(0.22, 0.22, 0.06, 24), []);
  return (
    <group>
      {pilhas.map(([x, z], k) => {
        const n = Math.floor((crescer ? 8 + k * 5 : 14) * Math.min(1, p * 1.25));
        return Array.from({length: n}, (_, i) => (
          <mesh key={k + '_' + i} geometry={geo} position={[x, 0.03 + i * 0.065, z]} rotation={[0, i * 0.3, 0]}>
            <meshBasicMaterial color={i % 2 ? CIANO : '#9ff9ff'} />
          </mesh>
        ));
      })}
    </group>
  );
};

const Livro: React.FC<{t: number}> = ({t}) => (
  <mesh position={[0, 1.25 + Math.sin(t * 2) * 0.05, 0.42]} rotation={[0.5, t * 0.8, 0]}>
    <boxGeometry args={[0.36, 0.05, 0.28]} />
    <meshBasicMaterial color={CIANO} />
  </mesh>
);

const Torre: React.FC<{p: number}> = ({p}) => {
  const h = 0.9 + 10 * ease(Math.min(1, Math.max(0, (p - 0.3) / 0.7)));
  const andares = Math.floor(h / 0.6);
  return (
    <group position={[1.4, 0, -0.5]}>
      <lineSegments position={[0, h / 2, 0]}>
        <edgesGeometry args={[new THREE.BoxGeometry(1.1, h, 1.1)]} />
        <lineBasicMaterial color={CIANO} />
      </lineSegments>
      {Array.from({length: andares}, (_, i) => (
        <lineSegments key={i} position={[0, 0.6 * (i + 1), 0]}>
          <edgesGeometry args={[new THREE.BoxGeometry(1.1, 0.001, 1.1)]} />
          <lineBasicMaterial color={CIANO} transparent opacity={0.5} />
        </lineSegments>
      ))}
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={[1.08, h, 1.08]} />
        <meshBasicMaterial color={CIANO} transparent opacity={0.12} />
      </mesh>
    </group>
  );
};

const Escada: React.FC<{n: number}> = ({n}) => (
  <group>
    {Array.from({length: n}, (_, i) => (
      <group key={i} position={[0, 0.25 + i * 0.5, -i * 0.9]}>
        <mesh>
          <boxGeometry args={[1.6, 0.5, 0.9]} />
          <meshStandardMaterial color="#2a2c30" />
        </mesh>
        <lineSegments>
          <edgesGeometry args={[new THREE.BoxGeometry(1.6, 0.5, 0.9)]} />
          <lineBasicMaterial color={i % 3 === 0 ? CIANO : '#555'} />
        </lineSegments>
      </group>
    ))}
  </group>
);

export const Cena3D: React.FC<{cena: any; t: number; p: number}> = ({cena, t, p}) => {
  const tipo = cena.tipo;
  const gente = useMemo<Pessoa[]>(() => {
    switch (tipo) {
      case 'multidao': return campo(3, 150, -14, 14, -18, 3.5);
      case 'fila': return Array.from({length: 46}, (_, i) => ({x: (i % 2 ? 0.05 : -0.05), z: -1.1 - i * 0.85, r: Math.PI, fase: i * 0.9}));
      case 'divisao': return campo(5, 70, -8.5, -2.2, -6, 2.5, 0);
      case 'foco': case 'final': return campo(9, 120, -16, 16, -20, -5, 0);
      case 'moedas': return campo(4, 60, -9, 9, -12, -2.5, 0);
      case 'torre': return campo(6, 50, -12, -3, -14, 1, 0);
      case 'vazio': return campo(8, 40, -30, 30, -40, -25, 0);
      case 'escada': return campo(10, 80, -14, -3, -10, 4, 0);
      default: return [];
    }
  }, [tipo]);
  const andando = cena.andando || tipo === 'fila';
  const pessoas = andando ? gente.map((g) => ({...g, anda: 1, r: Math.PI, vz: -0.55})) : gente;

  let heroi: Pessoa = {x: 0, z: 0, r: 0, fase: 0};
  if (tipo === 'fila') heroi = {x: 0, z: 0, r: Math.PI, fase: 1.3, anda: 1, vz: -0.55};
  if (andando && tipo !== 'fila') heroi = {x: 0, z: 0, r: Math.PI, fase: 1.3, anda: 1, vz: -0.55};
  if (tipo === 'divisao') heroi = {x: 4, z: 0, r: -0.3, fase: 0};
  if (tipo === 'vazio') heroi = {x: 0, z: 0, r: t * 1.6, fase: 0};
  if (tipo === 'escada') {
    const k = Math.min(9, ease(p) * 9);
    heroi = {x: 0, z: -k * 0.9 + 0.1, r: Math.PI, fase: 0, anda: 1};
  }
  if (tipo === 'final') heroi = {x: 0, z: -4, r: 0, fase: 0.5, anda: 1, vz: 1.1};

  const yEscada = tipo === 'escada' ? 0.5 + Math.min(9, ease(p) * 9) * 0.5 : 0;

  return (
    <>
      <color attach="background" args={['#020203']} />
      <fog attach="fog" args={['#020203', 10, tipo === 'vazio' ? 60 : 42]} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 8, 10]} intensity={1.1} />
      <Camera cena={cena} p={p} padrao={[[0, 2, 9], [0, 2, 7]]} alvo={[0, 1.2, 0]} />
      <Cenario t={t} />
      <Multidao pessoas={pessoas} t={t} opacidade={tipo === 'vazio' ? 0.6 : 1} />
      <group position={[0, yEscada, 0]}>
        <Heroi p={heroi} t={t} aura={cena.aura ?? 1} />
      </group>
      {tipo === 'moedas' && <Moedas p={p} crescer={cena.crescer} />}
      {cena.objeto === 'livro' && <Livro t={t} />}
      {tipo === 'torre' && <Torre p={p} />}
      {tipo === 'escada' && <Escada n={11} />}
      {tipo === 'divisao' && cena.rotulos3d && <>
        <Rotulo3D txt={cena.rotulos3d[0]} pos={[-5.3, 2.6, 0]} />
        <Rotulo3D txt={cena.rotulos3d[1]} pos={[4, 2.6, 0]} cor={CIANO} />
      </>}
      {tipo === 'fila' && cena.parede && (
        <lineSegments position={[0, 4, -32]}>
          <edgesGeometry args={[new THREE.BoxGeometry(14, 8, 1)]} />
          <lineBasicMaterial color="#777" />
        </lineSegments>
      )}
    </>
  );
};
