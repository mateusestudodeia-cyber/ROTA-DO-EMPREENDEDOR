// Mundo 3D do canal motivacional: vazio preto, grade no chão, retângulos flutuando, multidão cinza e o herói ciano.
import React, {useMemo, useLayoutEffect, useRef} from 'react';
import * as THREE from 'three';

export const CIANO = '#39f3ff';
const CINZA = '#9b9ea3';

export function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Pessoa = {x: number; z: number; r: number; fase: number; anda?: number; escala?: number; vx?: number; vz?: number};

// esqueleto simples: cabeça, tronco, quadril, 2 braços, 2 pernas
const PARTES = ['cabeca', 'tronco', 'quadril', 'bracoE', 'bracoD', 'pernaE', 'pernaD'] as const;
const GEO: Record<string, THREE.BufferGeometry> = {
  cabeca: new THREE.SphereGeometry(0.13, 14, 10),
  tronco: new THREE.CapsuleGeometry(0.17, 0.4, 4, 10),
  quadril: new THREE.CapsuleGeometry(0.15, 0.08, 4, 10),
  bracoE: new THREE.CapsuleGeometry(0.055, 0.5, 4, 8),
  bracoD: new THREE.CapsuleGeometry(0.055, 0.5, 4, 8),
  pernaE: new THREE.CapsuleGeometry(0.07, 0.68, 4, 8),
  pernaD: new THREE.CapsuleGeometry(0.07, 0.68, 4, 8),
};

/** matriz de cada parte para uma pessoa num instante (balanço de caminhada quando anda>0) */
const raiz = new THREE.Object3D();
const filho = new THREE.Object3D();
raiz.add(filho);
function poseParte(p: Pessoa, parte: string, t: number, m: THREE.Matrix4) {
  const anda = p.anda ?? 0;
  const s = p.escala ?? 1;
  const ciclo = Math.sin(t * 6.2 + p.fase) * 0.55 * anda;
  const resp = Math.sin(t * 1.7 + p.fase) * 0.012;
  raiz.position.set(p.x + (p.vx ?? 0) * t, Math.abs(Math.cos(t * 6.2 + p.fase)) * 0.04 * anda, p.z + (p.vz ?? 0) * t);
  raiz.rotation.set(0, p.r, 0);
  raiz.scale.setScalar(s);
  filho.rotation.set(0, 0, 0);
  filho.position.set(0, 0, 0);
  const balanco = (x: number, y: number, ang: number, comp: number, angZ = 0) => {
    // pivô no topo do membro
    filho.position.set(x, y, 0);
    filho.rotation.set(ang, 0, angZ);
    filho.updateMatrix();
    const off = new THREE.Matrix4().makeTranslation(0, -comp / 2, 0);
    raiz.updateMatrix();
    m.copy(raiz.matrix).multiply(filho.matrix).multiply(off);
  };
  switch (parte) {
    case 'cabeca': filho.position.set(0, 1.63 + resp, 0); break;
    case 'tronco': filho.position.set(0, 1.2 + resp, 0); break;
    case 'quadril': filho.position.set(0, 0.92, 0); break;
    case 'bracoE': return balanco(-0.25, 1.43 + resp, -ciclo, 0.56, 0.08);
    case 'bracoD': return balanco(0.25, 1.43 + resp, ciclo, 0.56, -0.08);
    case 'pernaE': return balanco(-0.1, 0.92, ciclo, 0.82);
    case 'pernaD': return balanco(0.1, 0.92, -ciclo, 0.82);
  }
  filho.updateMatrix();
  raiz.updateMatrix();
  m.copy(raiz.matrix).multiply(filho.matrix);
}

/** multidão instanciada: 7 chamadas de desenho para qualquer número de pessoas */
export const Multidao: React.FC<{pessoas: Pessoa[]; t: number; opacidade?: number}> = ({pessoas, t, opacidade = 1}) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({color: CINZA, roughness: 0.85, metalness: 0, transparent: opacidade < 1, opacity: opacidade}), [opacidade]);
  const refs = useRef<Record<string, THREE.InstancedMesh | null>>({});
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    for (const parte of PARTES) {
      const im = refs.current[parte];
      if (!im) continue;
      pessoas.forEach((p, i) => { poseParte(p, parte, t, m); im.setMatrixAt(i, m); });
      im.count = pessoas.length;
      im.instanceMatrix.needsUpdate = true;
    }
  });
  if (!pessoas.length) return null;
  return (
    <group>
      {PARTES.map((parte) => (
        <instancedMesh key={parte} ref={(r) => { refs.current[parte] = r; }} args={[GEO[parte], mat, Math.max(1, pessoas.length)]} frustumCulled={false} />
      ))}
    </group>
  );
};

let _brilho: THREE.Texture | null = null;
function texturaBrilho() {
  if (_brilho) return _brilho;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.25, 'rgba(255,255,255,.45)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  _brilho = new THREE.CanvasTexture(c);
  return _brilho;
}

/** o herói: mesmo corpo, ciano luminoso, aura, auréola sobre a cabeça e anel no chão */
export const Heroi: React.FC<{p: Pessoa; t: number; aura?: number}> = ({p, t, aura = 1}) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({color: CIANO}), []);
  const refs = useRef<Record<string, THREE.Mesh | null>>({});
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    for (const parte of PARTES) {
      const me = refs.current[parte];
      if (!me) continue;
      poseParte(p, parte, t, m);
      me.matrixAutoUpdate = false;
      me.matrix.copy(m);
    }
  });
  const x = p.x + (p.vx ?? 0) * t, z = p.z + (p.vz ?? 0) * t, s = p.escala ?? 1;
  const pulso = 1 + Math.sin(t * 3) * 0.06;
  return (
    <group>
      {PARTES.map((parte) => <mesh key={parte} ref={(r) => { refs.current[parte] = r; }} geometry={GEO[parte]} material={mat} />)}
      <sprite position={[x, 1.15 * s, z]} scale={[2.6 * aura * pulso * s, 3.6 * aura * pulso * s, 1]}>
        <spriteMaterial map={texturaBrilho()} color={CIANO} transparent opacity={0.42} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
      <mesh position={[x, 1.93 * s, z]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.16 * s, 0.012 * s, 6, 40]} />
        <meshBasicMaterial color={CIANO} />
      </mesh>
      <mesh position={[x, 0.012, z]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.42 * s, 0.47 * s, 48]} />
        <meshBasicMaterial color={CIANO} transparent opacity={0.8} />
      </mesh>
      <pointLight position={[x, 1.4, z + 0.6]} color={CIANO} intensity={2.2 * aura} distance={6} decay={2} />
    </group>
  );
};

/** grade, paredes de arame ao longe e retângulos flutuando (o "ar" do vídeo de referência) */
export const Cenario: React.FC<{t: number}> = ({t}) => {
  const placas = useMemo(() => {
    const r = rng(7);
    return Array.from({length: 140}, () => ({x: (r() - 0.5) * 70, y: 2 + r() * 16, z: -r() * 60 + 8, w: 0.3 + r() * 0.9,
      h: 0.2 + r() * 0.6, rx: r() * 6, ry: r() * 6, v: 0.1 + r() * 0.3}));
  }, []);
  const caixas = useMemo(() => {
    const r = rng(11);
    return Array.from({length: 14}, () => ({x: (r() - 0.5) * 80, z: -15 - r() * 45, w: 4 + r() * 10, h: 8 + r() * 22, d: 4 + r() * 10}));
  }, []);
  return (
    <group>
      <gridHelper args={[160, 160, '#4a4a4a', '#2c2c2c']} position={[0, 0, -20]} />
      {caixas.map((c, i) => (
        <lineSegments key={i} position={[c.x, c.h / 2, c.z]}>
          <edgesGeometry args={[new THREE.BoxGeometry(c.w, c.h, c.d)]} />
          <lineBasicMaterial color="#3d3d3d" />
        </lineSegments>
      ))}
      {placas.map((p, i) => (
        <mesh key={i} position={[p.x, p.y + Math.sin(t * p.v + i) * 0.4, p.z]} rotation={[p.rx + t * p.v * 0.3, p.ry + t * p.v * 0.2, 0]}>
          <planeGeometry args={[p.w, p.h]} />
          <meshBasicMaterial color="#5a5a5a" side={THREE.DoubleSide} transparent opacity={0.75} />
        </mesh>
      ))}
    </group>
  );
};

/** rótulo em 3D (textura de canvas), como "POPULAÇÃO"/"EMPREENDEDORES" da referência */
export const Rotulo3D: React.FC<{txt: string; pos: [number, number, number]; cor?: string; escala?: number}> = ({txt, pos, cor = '#ffffff', escala = 1}) => {
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 128;
    const g = c.getContext('2d')!;
    g.font = '86px Anton';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = cor;
    g.fillText(txt, 256, 66);
    return new THREE.CanvasTexture(c);
  }, [txt, cor]);
  return (
    <sprite position={pos} scale={[2.4 * escala, 0.6 * escala, 1]}>
      <spriteMaterial map={tex} transparent depthWrite={false} />
    </sprite>
  );
};
