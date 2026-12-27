import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
} from 'three';
import { EFFECTS_CONFIG } from '../config/site.js';

const WAVE_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Ondas orgânicas suaves em tons quentes inspiradas na luz da janela do Hero
const WAVE_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec2 uResolution;
  uniform float uOpacity;
  uniform vec3 uColorWarm;
  uniform vec3 uColorSand;
  uniform vec3 uColorTerracotta;

  varying vec2 vUv;

  void main() {
    vec2 uv = vUv;
    vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
    vec2 p = (uv - 0.5) * aspect;
    vec2 m = (uMouse - 0.5) * aspect;

    float t = uTime;
    float w1 = sin(p.x * 2.1 + t * 0.7 + cos(p.y * 1.8 - t * 0.4));
    float w2 = cos(p.y * 2.4 - t * 0.55 + sin(p.x * 1.6 + t * 0.5));
    float field = (w1 * 0.5 + w2 * 0.5) * 0.5 + 0.5;

    // Halo suave que segue levemente o ponteiro
    float distMouse = length(p - m * 0.45);
    float mouseGlow = exp(-distMouse * distMouse * 2.2) * 0.55;

    // Vinheta suave para concentrar o brilho longe das bordas extremas
    float centerMask = 1.0 - smoothstep(0.15, 1.05, length(p * vec2(0.85, 1.05)));

    vec3 col = mix(uColorTerracotta, uColorSand, smoothstep(0.15, 0.85, field));
    col = mix(col, uColorWarm, clamp(mouseGlow + field * 0.25, 0.0, 1.0));

    float alpha = (field * 0.45 + mouseGlow * 0.65) * centerMask * uOpacity;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.45));
  }
`;

const PARTICLE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uPixelRatio;

  attribute float aScale;
  attribute float aPhase;

  varying float vAlpha;

  void main() {
    vec3 pos = position;

    // Deriva lenta e orgânica
    pos.y += sin(uTime * 0.45 + aPhase) * 0.08;
    pos.x += cos(uTime * 0.35 + aPhase * 1.3) * 0.06;

    // Resposta sutil ao ponteiro
    pos.x += (uMouse.x - 0.5) * 0.09 * (0.4 + aScale * 0.6);
    pos.y += (uMouse.y - 0.5) * -0.07 * (0.4 + aScale * 0.6);

    vAlpha = 0.45 + 0.55 * sin(uTime * 0.8 + aPhase * 2.0);

    gl_Position = vec4(pos.xy, 0.0, 1.0);
    gl_PointSize = (6.0 + aScale * 14.0) * uPixelRatio;
  }
`;

const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vAlpha;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;

    float softEdge = smoothstep(0.5, 0.05, dist);
    gl_FragColor = vec4(uColor, softEdge * softEdge * vAlpha * uOpacity);
  }
`;

/**
 * Inicializa a camada ambiental Three.js no Hero.
 * Retorna uma função `dispose()` para encerrar recursos WebGL de forma limpa.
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
    // Fallback silencioso caso o navegador/GPU não suporte WebGL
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

  // Camada 1: ondas orgânicas
  const waveGeometry = new PlaneGeometry(2, 2);
  const waveMaterial = new ShaderMaterial({
    vertexShader: WAVE_VERTEX_SHADER,
    fragmentShader: WAVE_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uMouse: { value: currentMouse },
      uResolution: { value: resolution },
      uOpacity: { value: cfg.waveOpacity },
      uColorWarm: { value: new Color('#F2EBE0') },
      uColorSand: { value: new Color('#C9BCAA') },
      uColorTerracotta: { value: new Color('#875F45') },
    },
  });
  const waveMesh = new Mesh(waveGeometry, waveMaterial);
  scene.add(waveMesh);

  // Camada 2: partículas flutuantes suaves
  const count = cfg.particleCount;
  const positions = new Float32Array(count * 3);
  const scales = new Float32Array(count);
  const phases = new Float32Array(count);

  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = (Math.random() * 2 - 1) * 0.95;
    positions[i * 3 + 1] = (Math.random() * 2 - 1) * 0.92;
    positions[i * 3 + 2] = 0;
    scales[i] = Math.random();
    phases[i] = Math.random() * Math.PI * 2;
  }

  const particleGeometry = new BufferGeometry();
  particleGeometry.setAttribute('position', new BufferAttribute(positions, 3));
  particleGeometry.setAttribute('aScale', new BufferAttribute(scales, 1));
  particleGeometry.setAttribute('aPhase', new BufferAttribute(phases, 1));

  const particleMaterial = new ShaderMaterial({
    vertexShader: PARTICLE_VERTEX_SHADER,
    fragmentShader: PARTICLE_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uMouse: { value: currentMouse },
      uPixelRatio: { value: pixelRatio },
      uColor: { value: new Color('#E2DED2') },
      uOpacity: { value: cfg.particleOpacity },
    },
  });
  const particles = new Points(particleGeometry, particleMaterial);
  scene.add(particles);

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
