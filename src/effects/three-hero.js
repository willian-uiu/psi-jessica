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

// Véus orgânicos sutis na paleta Stone & Nogueira atrás do Split Hero claro (#F6F4F1)
const SILK_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec2 uResolution;
  uniform float uOpacity;
  uniform vec3 uColorStone;
  uniform vec3 uColorTaupe;
  uniform vec3 uColorWalnut;

  varying vec2 vUv;

  void main() {
    vec2 uv = vUv;
    vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
    vec2 p = (uv - 0.5) * aspect;
    vec2 m = (uMouse - 0.5) * aspect;

    float t = uTime;
    float f1 = sin(p.x * 1.85 + t * 0.5 + cos(p.y * 1.5 - t * 0.32));
    float f2 = cos(p.y * 2.05 - t * 0.42 + sin(p.x * 1.35 + t * 0.36));
    float silk = smoothstep(-0.35, 0.85, f1 * 0.55 + f2 * 0.45);

    float distMouse = length(p - m * 0.5);
    float mouseAura = exp(-distMouse * distMouse * 2.3);

    float edgeFade = 1.0 - smoothstep(0.28, 1.18, length(p * vec2(0.75, 0.95)));

    vec3 col = mix(uColorStone, uColorTaupe, smoothstep(0.22, 0.85, silk));
    col = mix(col, uColorWalnut, clamp(mouseAura * 0.28, 0.0, 0.35));

    float alpha = (silk * 0.48 + mouseAura * 0.24) * edgeFade * uOpacity;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.36));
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
    pos.y += sin(uTime * 0.42 + aPhase) * 0.065;
    pos.x += cos(uTime * 0.34 + aPhase * 1.2) * 0.05;
    pos.x += (uMouse.x - 0.5) * 0.06 * (0.35 + aScale * 0.65);
    pos.y += (uMouse.y - 0.5) * -0.05 * (0.35 + aScale * 0.65);

    vAlpha = 0.38 + 0.62 * sin(uTime * 0.72 + aPhase * 1.7);

    gl_Position = vec4(pos.xy, 0.0, 1.0);
    gl_PointSize = (4.5 + aScale * 9.5) * uPixelRatio;
  }
`;

const MOTES_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vAlpha;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float soft = smoothstep(0.5, 0.08, dist);
    gl_FragColor = vec4(uColor, soft * soft * vAlpha * uOpacity);
  }
`;

/**
 * Inicializa a camada ambiental Three.js sutil atrás do Split Hero (NormalBlending).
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
      uColorStone: { value: new Color('#E4DDD5') },
      uColorTaupe: { value: new Color('#C9B9AF') },
      uColorWalnut: { value: new Color('#8C6E5D') },
    },
  });
  scene.add(new Mesh(waveGeometry, waveMaterial));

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
      uColor: { value: new Color('#6E4F3F') },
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
