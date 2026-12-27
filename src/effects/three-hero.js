import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Mesh,
  NormalBlending,
  OrthographicCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
} from 'three';
import { EFFECTS_CONFIG } from '../config/site.js';

const SILK_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Ondas orgânicas tipo aquarela/seda suave calibradas para fundo linho claro (#F7F3EC)
const SILK_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec2 uResolution;
  uniform float uOpacity;
  uniform vec3 uColorSand;
  uniform vec3 uColorClay;
  uniform vec3 uColorMist;

  varying vec2 vUv;

  void main() {
    vec2 uv = vUv;
    vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
    vec2 p = (uv - 0.5) * aspect;
    vec2 m = (uMouse - 0.5) * aspect;

    float t = uTime;

    // Camadas suaves de fluxo orgânico
    float flow1 = sin(p.x * 1.9 + t * 0.55 + cos(p.y * 1.6 - t * 0.35));
    float flow2 = cos(p.y * 2.1 - t * 0.45 + sin(p.x * 1.4 + t * 0.4));
    float ribbon = sin((p.x * 0.9 - p.y * 1.2) * 2.4 + flow1 * 0.8 + t * 0.3);

    float wave = smoothstep(-0.35, 0.85, (flow1 * 0.45 + flow2 * 0.35 + ribbon * 0.2));

    // Halo suave acompanhando levemente o ponteiro
    float distMouse = length(p - m * 0.55);
    float mouseTint = exp(-distMouse * distMouse * 2.4);

    // Mantém bordas sutis para integrar perfeitamente ao fundo linho
    float edgeFade = 1.0 - smoothstep(0.25, 1.15, length(p * vec2(0.75, 0.95)));

    vec3 col = mix(uColorSand, uColorClay, smoothstep(0.25, 0.9, wave));
    col = mix(col, uColorMist, clamp(mouseTint * 0.55 + smoothstep(0.55, 1.0, flow2 * 0.5 + 0.5) * 0.3, 0.0, 0.7));

    float alpha = (wave * 0.52 + mouseTint * 0.32) * edgeFade * uOpacity;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.42));
  }
`;

const MOTES_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uPixelRatio;

  attribute float aScale;
  attribute float aPhase;

  varying float vAlpha;

  void main() {
    vec3 pos = position;

    pos.y += sin(uTime * 0.4 + aPhase) * 0.07;
    pos.x += cos(uTime * 0.32 + aPhase * 1.25) * 0.05;

    pos.x += (uMouse.x - 0.5) * 0.07 * (0.35 + aScale * 0.65);
    pos.y += (uMouse.y - 0.5) * -0.05 * (0.35 + aScale * 0.65);

    vAlpha = 0.4 + 0.6 * sin(uTime * 0.75 + aPhase * 1.8);

    gl_Position = vec4(pos.xy, 0.0, 1.0);
    gl_PointSize = (5.0 + aScale * 11.0) * uPixelRatio;
  }
`;

const MOTES_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vAlpha;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;

    float softEdge = smoothstep(0.5, 0.08, dist);
    gl_FragColor = vec4(uColor, softEdge * softEdge * vAlpha * uOpacity);
  }
`;

/**
 * Inicializa a camada ambiental Three.js em fundo claro (NormalBlending) no Split Hero.
 * Retorna uma função `dispose()` para liberar os recursos WebGL.
 */
export function initHeroThree(container, sectionEl) {
  const cfg = EFFECTS_CONFIG.three;
  if (!container || !sectionEl) return () => {};

  let renderer;
  try {
    renderer = new WebGLRenderer({
      alpha: true,
      antialias: false,
      powerPreference: 'low-power',
    });
  } catch {
    return () => {};
  }

  const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.75);
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
  renderer.domElement.className = 'w-full h-full block';
  container.appendChild(renderer.domElement);

  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const targetMouse = new Vector2(0.5, 0.5);
  const currentMouse = new Vector2(0.5, 0.5);
  const resolution = new Vector2(container.clientWidth || 1, container.clientHeight || 1);

  // Camada 1: ondas orgânicas suaves estilo aquarela/seda
  const waveGeometry = new PlaneGeometry(2, 2);
  const waveMaterial = new ShaderMaterial({
    vertexShader: SILK_VERTEX_SHADER,
    fragmentShader: SILK_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: NormalBlending,
    uniforms: {
      uTime: { value: 0 },
      uMouse: { value: currentMouse },
      uResolution: { value: resolution },
      uOpacity: { value: cfg.waveOpacity },
      uColorSand: { value: new Color('#DFD4C4') },
      uColorClay: { value: new Color('#C9B59E') },
      uColorMist: { value: new Color('#B9C7D4') },
    },
  });
  scene.add(new Mesh(waveGeometry, waveMaterial));

  // Camada 2: partículas sutis em terracota translúcido
  const count = cfg.particleCount;
  const positions = new Float32Array(count * 3);
  const scales = new Float32Array(count);
  const phases = new Float32Array(count);

  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = (Math.random() * 2 - 1) * 0.94;
    positions[i * 3 + 1] = (Math.random() * 2 - 1) * 0.9;
    positions[i * 3 + 2] = 0;
    scales[i] = Math.random();
    phases[i] = Math.random() * Math.PI * 2;
  }

  const particleGeometry = new BufferGeometry();
  particleGeometry.setAttribute('position', new BufferAttribute(positions, 3));
  particleGeometry.setAttribute('aScale', new BufferAttribute(scales, 1));
  particleGeometry.setAttribute('aPhase', new BufferAttribute(phases, 1));

  const particleMaterial = new ShaderMaterial({
    vertexShader: MOTES_VERTEX_SHADER,
    fragmentShader: MOTES_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: NormalBlending,
    uniforms: {
      uTime: { value: 0 },
      uMouse: { value: currentMouse },
      uPixelRatio: { value: pixelRatio },
      uColor: { value: new Color('#875F45') },
      uOpacity: { value: cfg.particleOpacity },
    },
  });
  scene.add(new Points(particleGeometry, particleMaterial));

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
    elapsed += dt * cfg.speed;

    currentMouse.lerp(targetMouse, cfg.mouseLerp);
    waveMaterial.uniforms.uTime.value = elapsed;
    particleMaterial.uniforms.uTime.value = elapsed;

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
    targetMouse.x = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
    targetMouse.y = Math.min(Math.max(1 - (event.clientY - rect.top) / rect.height, 0), 1);
  };

  const onResize = () => {
    if (isDisposed) return;
    if (window.innerWidth < cfg.minViewportWidth) {
      dispose();
      return;
    }
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    resolution.set(width, height);
    renderer.setSize(width, height);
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

    waveGeometry.dispose();
    waveMaterial.dispose();
    particleGeometry.dispose();
    particleMaterial.dispose();
    renderer.dispose();
    if (renderer.domElement.parentNode === container) {
      container.removeChild(renderer.domElement);
    }
  }

  return dispose;
}
