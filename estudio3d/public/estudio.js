// Motor de cena (JavaScript + Three.js + three-vrm). Roda no Chromium headless, só com CPU.
// window.quadro(f) posiciona a cena no quadro f e devolve true quando está pronta.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm';

const W = 720, H = 1280;
const BRACO_BAIXO = 1.2; // radianos a partir da pose em T até o braço relaxado ao lado do corpo

// Câmeras: posição, alvo e campo de visão (fov). Plongée = de cima; contra-plongée = de baixo.
const CAMERAS = {
  geral:          { pos: [0, 1.35, 3.6], alvo: [0, 1.05, 0], fov: 34 },
  medio:          { pos: [0, 1.40, 2.0], alvo: [0, 1.15, 0], fov: 30 },
  close:          { pos: [0, 1.50, 0.8], alvo: [0, 1.42, 0], fov: 24 },
  plongee:        { pos: [0, 2.90, 1.7], alvo: [0, 1.00, 0], fov: 30 },
  contra_plongee: { pos: [0, 0.35, 1.7], alvo: [0, 1.30, 0], fov: 30 },
};

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H);
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

const cena = new THREE.Scene();
// fundo quente em degradê (um plano atrás do personagem)
const fundoTex = (() => {
  const c = document.createElement('canvas'); c.width = 4; c.height = 256;
  const g = c.getContext('2d'); const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#3b2a22'); grad.addColorStop(1, '#8a5a3a');
  g.fillStyle = grad; g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
cena.background = fundoTex;

// Luz: chave quente de cima-frente, contraluz frio atrás, preenchimento âmbar.
const hemi = new THREE.HemisphereLight('#ffe3c2', '#2a1d16', 0.9);
cena.add(hemi);
const chave = new THREE.DirectionalLight('#ffb878', 2.6);
chave.position.set(2.2, 3.4, 2.6);
chave.castShadow = true;
chave.shadow.mapSize.set(1024, 1024);
chave.shadow.camera.left = -1.5; chave.shadow.camera.right = 1.5;
chave.shadow.camera.top = 2.5; chave.shadow.camera.bottom = -0.5;
chave.shadow.radius = 4;
cena.add(chave);
const contraluz = new THREE.DirectionalLight('#9fc4ff', 1.1);
contraluz.position.set(-2.5, 2.5, -2.2);
cena.add(contraluz);
const preench = new THREE.PointLight('#ffb070', 0.6, 8);
preench.position.set(-1.5, 1.2, 1.5);
cena.add(preench);

// ---------- Cenários procedurais (montados com primitivas; sem assets externos) ----------
const mat = (cor, o = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.8, ...o });
const caixa = (w, h, d, cor, x, y, z, o) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(cor, o));
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; cena.add(m); return m;
};
function piso(cor, o) {
  const p = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), mat(cor, o));
  p.rotation.x = -Math.PI / 2; p.receiveShadow = true; cena.add(p);
}
function luminaria(x, z) { // cúpula pendurada com luz âmbar
  caixa(0.01, 0.9, 0.01, '#222', x, 2.75, z);
  const cup = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.18, 24, 1, true), mat('#3a2a1c', { side: THREE.DoubleSide }));
  cup.position.set(x, 2.25, z); cena.add(cup);
  const bulbo = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 12), new THREE.MeshBasicMaterial({ color: '#ffd9a0' }));
  bulbo.position.set(x, 2.2, z); cena.add(bulbo);
  const l = new THREE.PointLight('#ffb15c', 1.6, 4.5, 1.6); l.position.set(x, 2.15, z); cena.add(l);
}
const CENARIOS = {
  estudio() { // fundo em degradê e chão de madeira
    cena.background = fundoTex; piso('#6b4a34', { roughness: 0.85 });
  },
  loja() { // loja aconchegante: parede de madeira, prateleiras coloridas, balcão e luminárias
    cena.background = new THREE.Color('#1c130e');
    piso('#5a3d29', { roughness: 0.6 });
    caixa(8, 3.2, 0.1, '#4a3022', 0, 1.6, -2.2);                       // parede do fundo
    caixa(0.1, 3.2, 5, '#3e281c', -3.2, 1.6, 0); caixa(0.1, 3.2, 5, '#3e281c', 3.2, 1.6, 0);
    const cores = ['#c0392b', '#2e86c1', '#f1c40f', '#27ae60', '#8e44ad', '#e67e22'];
    for (let r = 0; r < 4; r++) {                                       // 4 prateleiras com caixas
      const y = 0.7 + r * 0.55; caixa(5.6, 0.05, 0.4, '#2b1a10', 0, y, -1.95);
      for (let i = 0; i < 14; i++) {
        const h = 0.22 + ((i * 7 + r * 3) % 5) * 0.05;
        caixa(0.3, h, 0.28, cores[(i + r * 2) % cores.length], -2.6 + i * 0.4, y + h / 2 + 0.025, -1.95, { roughness: 0.55 });
      }
    }
    caixa(2.6, 1.0, 0.6, '#6e4a2f', 1.9, 0.5, -1.0, { roughness: 0.5 });  // balcão à direita, atrás
    // luminárias fora do eixo central: a câmera em plongée desce por x=0 e não pode atravessar nenhuma cúpula
    luminaria(-1.1, -0.6); luminaria(0.9, -0.6); luminaria(-1.5, 0.8);
  },
  rua() { // calçada molhada à noite, fachada de tijolos com janelas acesas e toldo listrado
    cena.background = new THREE.Color('#141a26');
    piso('#2a2f38', { roughness: 0.25, metalness: 0.35 });             // pedra molhada (reflete)
    caixa(10, 5, 0.2, '#5a2f25', 0, 2.5, -3.0, { roughness: 0.95 });    // fachada de tijolo
    for (let r = 0; r < 18; r++)                                        // fiadas de tijolo (relevo)
      caixa(10, 0.02, 0.02, '#3d1f18', 0, 0.15 + r * 0.27, -2.89);
    for (const x of [-2.2, -0.75, 0.75, 2.2]) {                         // vitrines com luz quente e caixilho
      const j = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 1.05), new THREE.MeshBasicMaterial({ color: '#d98a44' }));
      j.position.set(x, 1.45, -2.88); cena.add(j);
      caixa(0.95, 0.06, 0.06, '#1e130e', x, 2.0, -2.86); caixa(0.95, 0.06, 0.06, '#1e130e', x, 0.9, -2.86);
      caixa(0.06, 1.15, 0.06, '#1e130e', x - 0.45, 1.45, -2.86); caixa(0.06, 1.15, 0.06, '#1e130e', x + 0.45, 1.45, -2.86);
      caixa(0.04, 1.05, 0.04, '#1e130e', x, 1.45, -2.85);              // travessa central
      const l = new THREE.PointLight('#ff9a3c', 0.8, 3.2, 1.8); l.position.set(x, 1.45, -2.3); cena.add(l);
    }
    for (let i = 0; i < 12; i++) {                                      // toldo listrado inclinado
      const t = caixa(0.5, 0.03, 0.9, i % 2 ? '#e8dcc8' : '#7a4a36', -2.75 + i * 0.5, 2.35, -2.5);
      t.rotation.x = 0.55;
    }
    caixa(0.08, 2.8, 0.08, '#222', 2.6, 1.4, -1.2, { metalness: 0.6 });   // poste
    const poste = new THREE.PointLight('#ffc27a', 1.8, 6, 1.5); poste.position.set(2.5, 2.7, -1.1); cena.add(poste);
    const lampada = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 12), new THREE.MeshBasicMaterial({ color: '#ffe0b0' }));
    lampada.position.set(2.5, 2.75, -1.1); cena.add(lampada);
    hemi.intensity = 0.5; contraluz.intensity = 1.6;                    // noite: mais contraluz azul
  },
};

const camera = new THREE.PerspectiveCamera(30, W / H, 0.05, 50);

let vrm = null, roteiro = null;
const estado = { expr: {}, gestoAtual: 'nenhum' };

const pronto = (async () => {
  roteiro = await (await fetch('./shots.json')).json();
  (CENARIOS[roteiro.cenario] || CENARIOS.estudio)();
  const loader = new GLTFLoader();
  loader.register((p) => new VRMLoaderPlugin(p));
  const gltf = await loader.loadAsync('./' + (roteiro.personagem || 'personagem.vrm'));
  vrm = gltf.userData.vrm;
  VRMUtils.rotateVRM0(vrm); // alinha modelos de VRM 0.x para olhar para a câmera
  vrm.scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  cena.add(vrm.scene);
  // braços relaxados para começar
  const h = vrm.humanoid;
  const pose = (osso, x, y, z) => {
    const n = h.getNormalizedBoneNode(osso); if (n) n.rotation.set(x, y, z);
  };
  // No VRM normalizado o repouso é a pose em T: z negativo baixa o braço esquerdo, z positivo baixa o direito.
  pose('leftUpperArm', 0, 0, -BRACO_BAIXO);
  pose('rightUpperArm', 0, 0, BRACO_BAIXO);
  return true;
})();

// Ajuste de câmera por plano (interpola de/até no travelling).
function camPlano(s, t) {
  let base;
  if (s.camera === 'travelling') {
    const a = CAMERAS[s.de], b = CAMERAS[s.ate];
    const u = smooth((t - s.ini) / Math.max(1e-6, s.fim - s.ini));
    base = {
      pos: a.pos.map((v, i) => v + (b.pos[i] - v) * u),
      alvo: a.alvo.map((v, i) => v + (b.alvo[i] - v) * u),
      fov: a.fov + (b.fov - a.fov) * u,
    };
  } else {
    base = CAMERAS[s.camera];
  }
  // respiração de câmera: deriva suave de 2% para não ficar estática
  const d = Math.sin(t * 0.9) * 0.02;
  return { pos: [base.pos[0] + d, base.pos[1], base.pos[2]], alvo: base.alvo, fov: base.fov };
}

const smooth = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };

// Expressões: alvo por plano, com transição suave (ease) e blink a cada ~3,5 s.
function aplicarExpressao(s, t, f) {
  if (!vrm || !vrm.expressionManager) return;
  const em = vrm.expressionManager;
  const pesos = { happy: 0, angry: 0, sad: 0, relaxed: 0, surprised: 0, neutral: 0 };
  const alvo = s.expr;
  const u = smooth((t - s.ini) / 0.35);
  pesos[alvo] = 1;
  for (const k of Object.keys(pesos)) {
    const v = pesos[k] * (alvo === k ? u : 1);
    if (k === alvo) em.setValue(k, Math.max(v, 0));
    else em.setValue(k, 0);
  }
  // piscar
  const ciclo = (t % 3.5) / 3.5;
  const blink = ciclo > 0.96 ? Math.sin((ciclo - 0.96) / 0.04 * Math.PI) : 0;
  em.setValue('blink', blink);
  // boca: com narração, segue o envelope do áudio quadro a quadro; sem ela, abre uma vez por palavra
  let aa = 0;
  if (roteiro.envelope) {
    aa = roteiro.envelope[f] ?? 0;
  } else {
    for (const b of s.boca) {
      const rel = t - s.ini - b.t;
      if (rel >= 0 && rel <= b.d) aa = Math.max(aa, Math.sin((rel / b.d) * Math.PI));
    }
  }
  em.setValue('aa', aa * 0.8);
  em.setValue('oh', roteiro.envelope ? Math.max(0, aa - 0.6) * 0.6 : 0); // vogal arredondada nos picos
  // enquanto fala, a emoção cede parte do rosto para a boca (senão presets como "happy" travam a boca aberta)
  if (aa > 0) em.setValue(alvo, u * (1 - 0.5 * aa));
}

// Gestos: ângulos de osso (VRM normalizado). Cada gesto move só o braço/antebraço necessários.
function aplicarGesto(s, t) {
  if (!vrm) return;
  const h = vrm.humanoid;
  const rot = (osso, x, y, z) => { const n = h.getNormalizedBoneNode(osso); if (n) n.rotation.set(x, y, z); };
  const u = t - s.ini;
  const respira = Math.sin(t * 2.1) * 0.03; // respiração do torso
  rot('chest', respira, 0, 0);
  rot('spine', respira * 0.5, 0, 0);
  const ease = smooth(u / 0.4);
  const mix = (a, b) => a + (b - a) * ease; // do repouso (braço baixo) até a pose do gesto
  // repouso de todos os ossos de braço antes de aplicar o gesto
  rot('leftUpperArm', 0, 0, -BRACO_BAIXO); rot('rightUpperArm', 0, 0, BRACO_BAIXO);
  rot('leftLowerArm', 0, 0, 0); rot('rightLowerArm', 0, 0, 0);
  switch (s.gesto) {
    case 'acenar': { // braço direito erguido ao lado da cabeça, antebraço balançando
      rot('rightUpperArm', 0, 0, mix(BRACO_BAIXO, 0.15)); // cotovelo na altura do ombro
      const onda = Math.sin(t * 9) * 0.35 * ease;
      rot('rightLowerArm', 0, 0, mix(0, -1.5) + onda); // antebraço para cima, balançando
      break;
    }
    case 'apontar': // braço direito estendido para a frente
      rot('rightUpperArm', 0, mix(0, 1.3), mix(BRACO_BAIXO, 0.15));
      break;
    case 'bracos_abertos': // braços abertos, um pouco abaixo da horizontal
      rot('leftUpperArm', 0, 0.25 * ease, mix(-BRACO_BAIXO, -0.65));
      rot('rightUpperArm', 0, -0.25 * ease, mix(BRACO_BAIXO, 0.65));
      rot('leftLowerArm', 0, 0.35 * ease, 0);
      rot('rightLowerArm', 0, -0.35 * ease, 0);
      break;
    case 'bracos_cruzados': // braços para a frente do corpo, antebraços se cruzando
      rot('leftUpperArm', 0, mix(0, -0.9), mix(-BRACO_BAIXO, -1.0));
      rot('rightUpperArm', 0, mix(0, 0.9), mix(BRACO_BAIXO, 1.0));
      rot('leftLowerArm', 0, mix(0, -1.9), 0);
      rot('rightLowerArm', 0, mix(0, 1.9), 0);
      break;
    default:
      break;
  }
  // cabeça acompanha a emoção (triste: olha para baixo; surpreso: levanta)
  const cabeca = { sad: 0.15, surprised: -0.1, angry: 0.05, happy: -0.05, relaxed: 0, neutral: 0 }[s.expr] ?? 0;
  rot('head', cabeca, Math.sin(t * 0.7) * 0.05, 0);
}

window.quadro = async (f) => {
  await pronto;
  const t = f / roteiro.fps;
  const s = roteiro.shots.find((x) => t >= x.ini && t < x.fim) || roteiro.shots[roteiro.shots.length - 1];
  const c = camPlano(s, t);
  camera.fov = c.fov; camera.updateProjectionMatrix();
  camera.position.set(...c.pos);
  camera.lookAt(...c.alvo);
  aplicarExpressao(s, t, f);
  aplicarGesto(s, t);
  vrm.update(0); // atualiza expressões, ossos e molas sem avançar o tempo físico
  renderer.render(cena, camera);
  return true;
};
window.ESTUDIO_PRONTO = pronto.then(() => true);
