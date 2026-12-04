// Custom WebGL2 / GLSL Shaders for Luxury Atmospheric Sky, Optical Bokeh & Silk Water Reflections
import * as THREE from 'three';

export const skyVertexShader = /* glsl */ `
  varying vec3 vWorldPosition;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const skyFragmentShader = /* glsl */ `
  uniform vec3 uTopColor;
  uniform vec3 uMidColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uGlowColor;
  uniform float uTime;
  varying vec3 vWorldPosition;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.04;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vWorldPosition);
    // At dir.y <= 0, sky matches scene fogColor (uMidColor) identically so reflective floor vanishes seamlessly
    float horizonBlend = smoothstep(-0.02, 0.24, dir.y);
    float upperBlend = smoothstep(0.18, 0.92, dir.y);

    vec3 skyGlowBand = mix(uMidColor, uHorizonColor, horizonBlend);
    vec3 baseSky = mix(skyGlowBand, uTopColor, upperBlend);

    // Soft distant sunlight / moonlight bloom fading cleanly into horizon mist
    vec3 sunDir = normalize(vec3(0.0, 0.18, -1.0));
    float sunAmt = max(dot(dir, sunDir), 0.0);
    float mistMask = smoothstep(-0.02, 0.22, dir.y);
    baseSky += uGlowColor * pow(sunAmt, 7.0) * 0.36 * mistMask;
    baseSky += uGlowColor * pow(sunAmt, 36.0) * 0.45 * mistMask;

    // Subtle organic drifting silk mist / twilight clouds
    vec2 cloudUv = dir.xz / (abs(dir.y) + 0.35);
    float n = fbm(cloudUv * 1.35 + vec2(uTime * 0.014, uTime * 0.008));
    float cloudMask = smoothstep(0.45, 0.82, n) * smoothstep(0.04, 0.35, dir.y) * smoothstep(0.9, 0.25, dir.y);
    baseSky = mix(baseSky, uGlowColor * 0.8 + uMidColor * 0.35, cloudMask * 0.24);

    gl_FragColor = vec4(baseSky, 1.0);
  }
`;

export const bokehVertexShader = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uSpeed;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    vec3 pos = position;
    pos.y += sin(uTime * 0.35 * uSpeed + aPhase) * 0.35;
    pos.x += cos(uTime * 0.25 * uSpeed + aPhase * 1.3) * 0.28;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float dist = max(1.0, -mvPosition.z);

    // Subtle cinematic twinkle
    vAlpha = 0.24 + 0.32 * (0.5 + 0.5 * sin(uTime * 0.9 * uSpeed + aPhase * 3.0));

    gl_PointSize = aScale * uPixelRatio * (190.0 / dist);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const bokehFragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv) * 2.0;
    if (d > 1.0) discard;

    // Authentic optical camera lens bokeh disc: soft feathered fill + delicate brighter ring rim
    float disc = smoothstep(1.0, 0.72, d);
    float ring = smoothstep(0.55, 0.84, d) * smoothstep(1.0, 0.84, d) * 0.45;
    float alpha = (disc * 0.55 + ring) * vAlpha;

    gl_FragColor = vec4(vColor, alpha);
  }
`;

export function createSilkPaperNormalTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#8080ff';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle woven cotton paper texture for crisp specular response
  for (let i = 0; i < 4800; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const shade = 122 + Math.floor(Math.random() * 16);
    ctx.fillStyle = `rgb(${shade}, ${shade}, 255)`;
    ctx.fillRect(x, y, 2.2, 0.9);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}
