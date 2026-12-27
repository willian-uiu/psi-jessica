import { EFFECTS_CONFIG } from '../config/site.js';

const SILK_VERT = `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

// Véus orgânicos adaptados ao tema Claro (Linho/Areia/Sálvia) e Escuro (Expresso/Areia/Sálvia)
const SILK_FRAG = `
  precision mediump float;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec2 uResolution;
  uniform float uOpacity;
  uniform float uDark;
  varying vec2 vUv;

  void main() {
    vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
    vec2 p = (vUv - 0.5) * aspect;
    vec2 m = (uMouse - 0.5) * aspect;

    float t = uTime;
    float f1 = sin(p.x * 1.85 + t * 0.5 + cos(p.y * 1.5 - t * 0.32));
    float f2 = cos(p.y * 2.05 - t * 0.42 + sin(p.x * 1.35 + t * 0.36));
    float silk = smoothstep(-0.35, 0.85, f1 * 0.55 + f2 * 0.45);

    float distMouse = length(p - m * 0.5);
    float mouseAura = exp(-distMouse * distMouse * 2.3);
    float edgeFade = 1.0 - smoothstep(0.28, 1.18, length(p * vec2(0.75, 0.95)));

    // Paleta Claro (agendamento-web: #e9e0d1, #d8c1a2, #2f5d47)
    vec3 lBase = vec3(0.914, 0.878, 0.820);
    vec3 lMid  = vec3(0.847, 0.757, 0.635);
    vec3 lAcc  = vec3(0.184, 0.365, 0.278);

    // Paleta Escuro (agendamento-web .dark: #2b221d, #624b3a, #8fc4a6)
    vec3 dBase = vec3(0.169, 0.133, 0.114);
    vec3 dMid  = vec3(0.384, 0.294, 0.227);
    vec3 dAcc  = vec3(0.561, 0.769, 0.651);

    vec3 cBase = mix(lBase, dBase, uDark);
    vec3 cMid  = mix(lMid, dMid, uDark);
    vec3 cAcc  = mix(lAcc, dAcc, uDark);

    vec3 col = mix(cBase, cMid, smoothstep(0.22, 0.85, silk));
    col = mix(col, cAcc, clamp(mouseAura * 0.24, 0.0, 0.30));

    float alpha = (silk * 0.46 + mouseAura * 0.24) * edgeFade * uOpacity * mix(1.0, 0.85, uDark);
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.36));
  }
`;

const MOTES_VERT = `
  attribute vec2 aPos;
  attribute float aScale;
  attribute float aPhase;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uPixelRatio;
  varying float vAlpha;

  void main() {
    vec2 pos = aPos;
    pos.y += sin(uTime * 0.42 + aPhase) * 0.065;
    pos.x += cos(uTime * 0.34 + aPhase * 1.2) * 0.05;
    pos.x += (uMouse.x - 0.5) * 0.06 * (0.35 + aScale * 0.65);
    pos.y += (uMouse.y - 0.5) * -0.05 * (0.35 + aScale * 0.65);

    vAlpha = 0.38 + 0.62 * sin(uTime * 0.72 + aPhase * 1.7);
    gl_Position = vec4(pos, 0.0, 1.0);
    gl_PointSize = (4.5 + aScale * 9.5) * uPixelRatio;
  }
`;

const MOTES_FRAG = `
  precision mediump float;
  uniform float uOpacity;
  uniform float uDark;
  varying float vAlpha;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float soft = smoothstep(0.5, 0.08, dist);
    // Café expresso (#4a2c19) no claro, areia suave (#d8c1a2) no escuro
    vec3 col = mix(vec3(0.290, 0.173, 0.098), vec3(0.847, 0.757, 0.635), uDark);
    gl_FragColor = vec4(col, soft * soft * vAlpha * uOpacity);
  }
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl, vertSrc, fragSrc) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  if (!vs || !fs) return null;
  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

/**
 * Camada ambiental WebGL nativa leve (~2,5 KB gzip) sincronizada com o tema Claro/Escuro.
 */
export function initHeroWebGL(container, sectionEl) {
  const cfg = EFFECTS_CONFIG.webgl;
  if (!container || !sectionEl) return () => {};

  const canvas = document.createElement('canvas');
  canvas.className = 'w-full h-full block';
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'low-power',
    premultipliedAlpha: false,
  });
  if (!gl) return () => {};

  const silkProg = createProgram(gl, SILK_VERT, SILK_FRAG);
  const motesProg = createProgram(gl, MOTES_VERT, MOTES_FRAG);
  if (!silkProg || !motesProg) return () => {};

  container.appendChild(canvas);

  const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
  let width = 1;
  let height = 1;

  const resizeCanvas = () => {
    width = container.clientWidth || window.innerWidth;
    height = container.clientHeight || window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  resizeCanvas();

  const quadBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

  const count = cfg.particleCount;
  const moteData = new Float32Array(count * 4);
  for (let i = 0; i < count; i += 1) {
    moteData[i * 4] = (Math.random() * 2 - 1) * 0.94;
    moteData[i * 4 + 1] = (Math.random() * 2 - 1) * 0.9;
    moteData[i * 4 + 2] = Math.random();
    moteData[i * 4 + 3] = Math.random() * Math.PI * 2;
  }
  const moteBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, moteBuf);
  gl.bufferData(gl.ARRAY_BUFFER, moteData, gl.STATIC_DRAW);

  const sLoc = {
    aPos: gl.getAttribLocation(silkProg, 'aPos'),
    uTime: gl.getUniformLocation(silkProg, 'uTime'),
    uMouse: gl.getUniformLocation(silkProg, 'uMouse'),
    uResolution: gl.getUniformLocation(silkProg, 'uResolution'),
    uOpacity: gl.getUniformLocation(silkProg, 'uOpacity'),
    uDark: gl.getUniformLocation(silkProg, 'uDark'),
  };

  const mLoc = {
    aPos: gl.getAttribLocation(motesProg, 'aPos'),
    aScale: gl.getAttribLocation(motesProg, 'aScale'),
    aPhase: gl.getAttribLocation(motesProg, 'aPhase'),
    uTime: gl.getUniformLocation(motesProg, 'uTime'),
    uMouse: gl.getUniformLocation(motesProg, 'uMouse'),
    uPixelRatio: gl.getUniformLocation(motesProg, 'uPixelRatio'),
    uOpacity: gl.getUniformLocation(motesProg, 'uOpacity'),
    uDark: gl.getUniformLocation(motesProg, 'uDark'),
  };

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  let targetX = 0.5;
  let targetY = 0.5;
  let curX = 0.5;
  let curY = 0.5;
  let isDark = document.documentElement.classList.contains('dark') ? 1 : 0;
  let darkBlend = isDark;
  let rafId = null;
  let isVisible = true;
  let isDisposed = false;
  let lastTime = performance.now();
  let elapsed = 0;

  const themeObserver = new MutationObserver(() => {
    isDark = document.documentElement.classList.contains('dark') ? 1 : 0;
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  const render = (now) => {
    if (isDisposed || !isVisible || document.hidden) {
      rafId = null;
      return;
    }

    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    elapsed += dt * cfg.speed;

    curX += (targetX - curX) * cfg.mouseLerp;
    curY += (targetY - curY) * cfg.mouseLerp;
    darkBlend += (isDark - darkBlend) * 0.08;

    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(silkProg);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.enableVertexAttribArray(sLoc.aPos);
    gl.vertexAttribPointer(sLoc.aPos, 2, gl.FLOAT, false, 0, 0);
    gl.uniform1f(sLoc.uTime, elapsed);
    gl.uniform2f(sLoc.uMouse, curX, curY);
    gl.uniform2f(sLoc.uResolution, width, height);
    gl.uniform1f(sLoc.uOpacity, cfg.waveOpacity);
    gl.uniform1f(sLoc.uDark, darkBlend);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    gl.useProgram(motesProg);
    gl.bindBuffer(gl.ARRAY_BUFFER, moteBuf);
    gl.enableVertexAttribArray(mLoc.aPos);
    gl.vertexAttribPointer(mLoc.aPos, 2, gl.FLOAT, false, 16, 0);
    gl.enableVertexAttribArray(mLoc.aScale);
    gl.vertexAttribPointer(mLoc.aScale, 1, gl.FLOAT, false, 16, 8);
    gl.enableVertexAttribArray(mLoc.aPhase);
    gl.vertexAttribPointer(mLoc.aPhase, 1, gl.FLOAT, false, 16, 12);
    gl.uniform1f(mLoc.uTime, elapsed);
    gl.uniform2f(mLoc.uMouse, curX, curY);
    gl.uniform1f(mLoc.uPixelRatio, dpr);
    gl.uniform1f(mLoc.uOpacity, cfg.particleOpacity);
    gl.uniform1f(mLoc.uDark, darkBlend);
    gl.drawArrays(gl.POINTS, 0, count);

    rafId = window.requestAnimationFrame(render);
  };

  const start = () => {
    if (isDisposed || rafId !== null || !isVisible || document.hidden) return;
    lastTime = performance.now();
    rafId = window.requestAnimationFrame(render);
  };

  const stop = () => {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  const onPointerMove = (e) => {
    const rect = sectionEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    targetX = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    targetY = Math.min(Math.max(1 - (e.clientY - rect.top) / rect.height, 0), 1);
  };

  const onResize = () => {
    if (isDisposed) return;
    if (window.innerWidth < cfg.minViewportWidth) {
      dispose();
      return;
    }
    resizeCanvas();
  };

  const onVisibility = () => (document.hidden ? stop() : start());

  const observer = new IntersectionObserver(
    (entries) => {
      isVisible = Boolean(entries[0]?.isIntersecting);
      if (isVisible) start();
      else stop();
    },
    { threshold: 0.05 }
  );

  observer.observe(sectionEl);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);

  start();

  function dispose() {
    if (isDisposed) return;
    isDisposed = true;
    stop();
    observer.disconnect();
    themeObserver.disconnect();
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVisibility);
    gl.deleteBuffer(quadBuf);
    gl.deleteBuffer(moteBuf);
    gl.deleteProgram(silkProg);
    gl.deleteProgram(motesProg);
    if (canvas.parentNode === container) container.removeChild(canvas);
  }

  return dispose;
}
