import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  IcosahedronGeometry,
  Mesh,
  MeshBasicMaterial,
  NormalBlending,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  TorusGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { EFFECTS_CONFIG } from '../config/site.js';

// Deformação orgânica suave em ritmo de respiração (sem picos agressivos)
const SCULPTURE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uDistortion;

  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying float vDisplacement;

  float organicField(vec3 p, float t) {
    float n1 = sin(p.x * 1.85 + t * 0.9) * cos(p.y * 1.65 - t * 0.65);
    float n2 = sin(p.y * 2.15 + p.z * 1.55 + t * 0.55) * 0.65;
    float n3 = cos(p.z * 2.25 - p.x * 1.35 - t * 0.75) * 0.45;
    return (n1 + n2 + n3) / 2.1;
  }

  void main() {
    vec3 dir = normalize(position);
    float eps = 0.015;

    // Pulso calmo de respiração (~6s por ciclo)
    float breath = 1.0 + sin(uTime * 1.05) * 0.028;

    float d0 = organicField(dir, uTime);
    vec3 displaced = position * breath + normal * (d0 * uDistortion);

    // Recalcula normal aproximada para iluminação sedosa precisa
    vec3 tangent = normalize(abs(dir.y) < 0.95 ? cross(dir, vec3(0.0, 1.0, 0.0)) : cross(dir, vec3(1.0, 0.0, 0.0)));
    vec3 bitangent = normalize(cross(dir, tangent));

    vec3 p1 = normalize(dir + tangent * eps);
    vec3 p2 = normalize(dir + bitangent * eps);
    vec3 dPos1 = p1 * length(position) * breath + p1 * (organicField(p1, uTime) * uDistortion);
    vec3 dPos2 = p2 * length(position) * breath + p2 * (organicField(p2, uTime) * uDistortion);

    vec3 computedNormal = normalize(cross(dPos1 - displaced, dPos2 - displaced));
    if (dot(computedNormal, normal) < 0.0) {
      computedNormal = -computedNormal;
    }

    vDisplacement = d0;
    vNormal = normalize(normalMatrix * computedNormal);
    vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
    vViewPos = -mvPosition.xyz;

    gl_Position = projectionMatrix * mvPosition;
  }
`;

// Iluminação de estúdio suave na paleta Stone & Nogueira (porcelana -> taupe -> nogueira)
const SCULPTURE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColorStone;
  uniform vec3 uColorTaupe;
  uniform vec3 uColorWalnut;
  uniform vec3 uColorRim;
  uniform vec3 uLightDir;

  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying float vDisplacement;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    vec3 L = normalize(uLightDir);
    vec3 L2 = normalize(vec3(-0.7, -0.45, 0.55));

    float diffKey = dot(N, L) * 0.5 + 0.5;
    float diffFill = dot(N, L2) * 0.5 + 0.5;
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.6);

    // Mistura orgânica entre nogueira nas sombras, taupe no meio e porcelana na luz
    vec3 col = mix(uColorWalnut, uColorTaupe, smoothstep(0.18, 0.68, diffKey));
    col = mix(col, uColorStone, smoothstep(0.52, 0.96, diffKey + vDisplacement * 0.18));

    // Preenchimento quente sutil nas dobras
    col = mix(col, uColorTaupe, diffFill * 0.18);

    // Contorno perolado suave (Fresnel) integrando ao fundo #F6F4F1
    col = mix(col, uColorRim, fresnel * 0.62);

    gl_FragColor = vec4(col, 0.96);
  }
`;

const MOTE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;

  attribute float aScale;
  attribute float aPhase;

  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.y += sin(uTime * 0.65 + aPhase) * 0.14;
    pos.x += cos(uTime * 0.5 + aPhase * 1.2) * 0.12;

    vAlpha = 0.35 + 0.65 * sin(uTime * 0.9 + aPhase * 1.7);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = (4.5 + aScale * 8.0) * uPixelRatio * (4.2 / max(-mvPosition.z, 1.0));
  }
`;

const MOTE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float soft = smoothstep(0.5, 0.1, dist);
    gl_FragColor = vec4(uColor, soft * soft * vAlpha * 0.38);
  }
`;

/**
 * Monta a escultura orgânica 3D "respirando" na coluna direita do Split Hero.
 * Retorna `dispose()` para liberar recursos WebGL de forma limpa.
 */
export function initHeroThree(canvasHost, sectionEl) {
  const cfg = EFFECTS_CONFIG.three;
  if (!canvasHost || !sectionEl) return () => {};

  let renderer;
  try {
    renderer = new WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'low-power',
    });
  } catch {
    return () => {};
  }

  const width = canvasHost.clientWidth || 460;
  const height = canvasHost.clientHeight || 460;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(width, height);
  renderer.domElement.className = 'w-full h-full block';
  canvasHost.appendChild(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(36, width / height, 0.1, 30);
  camera.position.set(0, 0, 5.2);

  const rootGroup = new Group();
  scene.add(rootGroup);

  // 1. Escultura orgânica central
  const sculptureGeo = new IcosahedronGeometry(1.28, 48);
  const sculptureMat = new ShaderMaterial({
    vertexShader: SCULPTURE_VERTEX_SHADER,
    fragmentShader: SCULPTURE_FRAGMENT_SHADER,
    transparent: true,
    blending: NormalBlending,
    uniforms: {
      uTime: { value: 0 },
      uDistortion: { value: cfg.distortionStrength },
      uColorStone: { value: new Color('#EFEAE3') },
      uColorTaupe: { value: new Color('#C2AFA4') },
      uColorWalnut: { value: new Color('#775948') },
      uColorRim: { value: new Color('#FAF8F5') },
      uLightDir: { value: new Vector3(0.65, 0.8, 0.72) },
    },
  });
  const sculptureMesh = new Mesh(sculptureGeo, sculptureMat);
  rootGroup.add(sculptureMesh);

  // 2. Dois anéis orbitais finos e delicados (tom taupe)
  const ringGeo1 = new TorusGeometry(1.74, 0.0045, 10, 120);
  const ringMat1 = new MeshBasicMaterial({
    color: new Color('#9A8478'),
    transparent: true,
    opacity: cfg.ringOpacity,
  });
  const ring1 = new Mesh(ringGeo1, ringMat1);
  ring1.rotation.set(Math.PI * 0.36, Math.PI * 0.14, 0);
  rootGroup.add(ring1);

  const ringGeo2 = new TorusGeometry(1.94, 0.0035, 10, 120);
  const ringMat2 = new MeshBasicMaterial({
    color: new Color('#6E4F3F'),
    transparent: true,
    opacity: cfg.ringOpacity * 0.72,
  });
  const ring2 = new Mesh(ringGeo2, ringMat2);
  ring2.rotation.set(-Math.PI * 0.32, Math.PI * 0.25, 0.2);
  rootGroup.add(ring2);

  // 3. Partículas delicadas em órbita ampla
  const count = cfg.particleCount;
  const positions = new Float32Array(count * 3);
  const scales = new Float32Array(count);
  const phases = new Float32Array(count);

  for (let i = 0; i < count; i += 1) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const radius = 1.65 + Math.random() * 0.65;
    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = radius * Math.cos(phi) * 0.6;
    scales[i] = Math.random();
    phases[i] = Math.random() * Math.PI * 2;
  }

  const motesGeo = new BufferGeometry();
  motesGeo.setAttribute('position', new BufferAttribute(positions, 3));
  motesGeo.setAttribute('aScale', new BufferAttribute(scales, 1));
  motesGeo.setAttribute('aPhase', new BufferAttribute(phases, 1));

  const motesMat = new ShaderMaterial({
    vertexShader: MOTE_VERTEX_SHADER,
    fragmentShader: MOTE_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: NormalBlending,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uColor: { value: new Color('#6E4F3F') },
    },
  });
  const motes = new Points(motesGeo, motesMat);
  rootGroup.add(motes);

  const targetMouse = new Vector2(0, 0);
  const currentMouse = new Vector2(0, 0);

  let rafId = null;
  let isVisible = true;
  let isDisposed = false;
  let lastTime = performance.now();
  let elapsed = 0;

  const renderLoop = (now) => {
    if (isDisposed || !isVisible || document.hidden) {
      rafId = null;
      return;
    }

    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    elapsed += dt * cfg.breathingSpeed;

    currentMouse.lerp(targetMouse, cfg.mouseLerp);

    sculptureMat.uniforms.uTime.value = elapsed;
    motesMat.uniforms.uTime.value = elapsed;

    // Rotação contemplativa + inclinação amortecida seguindo o ponteiro
    sculptureMesh.rotation.y = elapsed * 0.22 + currentMouse.x * cfg.mouseTilt;
    sculptureMesh.rotation.x = Math.sin(elapsed * 0.35) * 0.1 + currentMouse.y * cfg.mouseTilt * 0.7;

    ring1.rotation.z = elapsed * 0.12;
    ring2.rotation.z = -elapsed * 0.09;
    rootGroup.rotation.y = currentMouse.x * 0.16;
    rootGroup.rotation.x = currentMouse.y * 0.12;

    renderer.render(scene, camera);
    rafId = window.requestAnimationFrame(renderLoop);
  };

  const startLoop = () => {
    if (isDisposed || rafId !== null || !isVisible || document.hidden) return;
    lastTime = performance.now();
    rafId = window.requestAnimationFrame(renderLoop);
  };

  const stopLoop = () => {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  const onPointerMove = (event) => {
    const rect = sectionEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    targetMouse.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    targetMouse.y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
  };

  const onResize = () => {
    if (isDisposed) return;
    if (window.innerWidth < cfg.minViewportWidth) {
      dispose();
      return;
    }
    const w = canvasHost.clientWidth || 460;
    const h = canvasHost.clientHeight || 460;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };

  const onVisibilityChange = () => {
    if (document.hidden) {
      stopLoop();
    } else {
      startLoop();
    }
  };

  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      isVisible = Boolean(entry?.isIntersecting);
      if (isVisible) {
        startLoop();
      } else {
        stopLoop();
      }
    },
    { threshold: 0.05 }
  );

  observer.observe(sectionEl);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  document.addEventListener('visibilitychange', onVisibilityChange);

  startLoop();

  function dispose() {
    if (isDisposed) return;
    isDisposed = true;
    stopLoop();
    observer.disconnect();
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVisibilityChange);

    sculptureGeo.dispose();
    sculptureMat.dispose();
    ringGeo1.dispose();
    ringMat1.dispose();
    ringGeo2.dispose();
    ringMat2.dispose();
    motesGeo.dispose();
    motesMat.dispose();
    renderer.dispose();
    if (renderer.domElement.parentNode === canvasHost) {
      canvasHost.removeChild(renderer.domElement);
    }
  }

  return dispose;
}
