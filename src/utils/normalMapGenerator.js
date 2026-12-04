// Procedural PBR Heightmap -> Tangent-Space Normal Map, Roughness & Albedo Generator
import * as THREE from 'three';

export function heightCanvasToNormalTexture(heightCanvas, strength = 2.6, repeat = 1) {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const hCtx = heightCanvas.getContext('2d');
  const src = hCtx.getImageData(0, 0, w, h).data;

  const normalCanvas = document.createElement('canvas');
  normalCanvas.width = w;
  normalCanvas.height = h;
  const nCtx = normalCanvas.getContext('2d');
  const dst = nCtx.createImageData(w, h);
  const out = dst.data;

  const sample = (x, y) => {
    const cx = (x + w) % w;
    const cy = (y + h) % h;
    return src[(cy * w + cx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const t = sample(x, y - 1);
      const b = sample(x, y + 1);

      const dx = (l - r) * strength;
      const dy = (t - b) * strength;
      const dz = 1.0;
      const len = Math.sqrt(dx * dx + dy * dy + dz * dz);

      const idx = (y * w + x) * 4;
      out[idx] = Math.round(((dx / len) * 0.5 + 0.5) * 255);
      out[idx + 1] = Math.round(((dy / len) * 0.5 + 0.5) * 255);
      out[idx + 2] = Math.round(((dz / len) * 0.5 + 0.5) * 255);
      out[idx + 3] = 255;
    }
  }

  nCtx.putImageData(dst, 0, 0);
  const tex = new THREE.CanvasTexture(normalCanvas);
  if (repeat > 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat, repeat);
  }
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

// 1. Handmade Cotton Rag Paper Albedo + Normal Map
export function createCottonRagMaps(baseHex = '#f5ede0', isDark = false) {
  const size = 1024;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d');

  const heightCanvas = document.createElement('canvas');
  heightCanvas.width = size;
  heightCanvas.height = size;
  const hCtx = heightCanvas.getContext('2d');

  aCtx.fillStyle = baseHex;
  aCtx.fillRect(0, 0, size, size);

  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);

  // Subtle multi-scale cold-press cotton grain
  for (let i = 0; i < 16000; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const rx = 2 + Math.random() * 14;
    const ry = 1 + Math.random() * 5;
    const rot = Math.random() * Math.PI;
    const delta = (Math.random() - 0.5) * 22;

    aCtx.save();
    aCtx.translate(x, y);
    aCtx.rotate(rot);
    aCtx.fillStyle = isDark
      ? `rgba(255, 236, 214, ${0.008 + Math.random() * 0.015})`
      : `rgba(128, 102, 78, ${0.012 + Math.random() * 0.02})`;
    aCtx.fillRect(-rx / 2, -ry / 2, rx, ry);
    aCtx.restore();

    const g = Math.max(0, Math.min(255, Math.round(128 + delta)));
    hCtx.save();
    hCtx.translate(x, y);
    hCtx.rotate(rot);
    hCtx.fillStyle = `rgba(${g},${g},${g},0.35)`;
    hCtx.fillRect(-rx / 2, -ry / 2, rx, ry);
    hCtx.restore();
  }

  // Soft natural vignette / subtle paper warmth
  const grad = aCtx.createRadialGradient(size / 2, size / 2, size * 0.16, size / 2, size / 2, size * 0.72);
  grad.addColorStop(0, 'rgba(255,255,255,0.03)');
  grad.addColorStop(1, isDark ? 'rgba(0,0,0,0.28)' : 'rgba(130, 98, 68, 0.11)');
  aCtx.fillStyle = grad;
  aCtx.fillRect(0, 0, size, size);

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(0.32, 0.32);
  map.anisotropy = 8;

  const normalMap = heightCanvasToNormalTexture(heightCanvas, 1.35, 1);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(0.32, 0.32);

  return { map, normalMap };
}

// 2. Photorealistic Molten Wax Seal Maps (Heightmap -> Tangent Normal + Albedo + Roughness)
export function createWaxSealMaps(initials = 'M & B', waxHex = '#8c2d3d', accentHex = '#d8b473') {
  const size = 1024;
  const cx = size / 2;
  const cy = size / 2;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d');

  const heightCanvas = document.createElement('canvas');
  heightCanvas.width = size;
  heightCanvas.height = size;
  const hCtx = heightCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  // Base deep poured wax albedo
  aCtx.fillStyle = waxHex;
  aCtx.fillRect(0, 0, size, size);

  // Darker edge shadow & warm translucent core glow in albedo
  const waxGrad = aCtx.createRadialGradient(cx - 40, cy - 50, 30, cx, cy, 480);
  waxGrad.addColorStop(0, 'rgba(255,255,255,0.12)');
  waxGrad.addColorStop(0.55, 'rgba(0,0,0,0)');
  waxGrad.addColorStop(1, 'rgba(20,4,8,0.45)');
  aCtx.fillStyle = waxGrad;
  aCtx.fillRect(0, 0, size, size);

  // Heightmap: outer molten rim ridge (bright = high), recessed inner stamped well (dark = deep), embossed crest (bright = raised)
  hCtx.fillStyle = '#383838';
  hCtx.fillRect(0, 0, size, size);

  // Outer molten wax rounded collar
  const outerGrad = hCtx.createRadialGradient(cx, cy, 240, cx, cy, 470);
  outerGrad.addColorStop(0, '#555555');
  outerGrad.addColorStop(0.45, '#e8e8e8'); // high thick wax rim displaced by brass stamp
  outerGrad.addColorStop(0.78, '#b5b5b5');
  outerGrad.addColorStop(1, '#252525');
  hCtx.fillStyle = outerGrad;
  hCtx.beginPath();
  hCtx.arc(cx, cy, 470, 0, Math.PI * 2);
  hCtx.fill();

  // Recessed inner flat stamped wax basin
  hCtx.fillStyle = '#5a5a5a';
  hCtx.beginPath();
  hCtx.arc(cx, cy, 285, 0, Math.PI * 2);
  hCtx.fill();

  // Subtle organic molten wax micro-ripples across surface
  for (let i = 0; i < 650; i++) {
    const a = Math.random() * Math.PI * 2;
    const rad = Math.random() * 440;
    const px = cx + Math.cos(a) * rad;
    const py = cy + Math.sin(a) * rad;
    const sz = 4 + Math.random() * 14;
    hCtx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.035)';
    hCtx.beginPath();
    hCtx.arc(px, py, sz, 0, Math.PI * 2);
    hCtx.fill();
  }

  // Roughness: outer glossy molten wax (darker = smoother), recessed matte stamped inner well (lighter = rougher)
  rCtx.fillStyle = '#484848'; // glossy ~0.28 roughness
  rCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#757575'; // ~0.46 slightly satin inside stamp
  rCtx.beginPath();
  rCtx.arc(cx, cy, 282, 0, Math.PI * 2);
  rCtx.fill();

  // Embossed Botanical Ring & Initials (both raised in Heightmap AND subtly gold-rubbed on top in Albedo!)
  const drawEmbossedDetails = (ctx, strokeColor, fillColor, lineScale = 1, blur = 0) => {
    ctx.save();
    if (blur > 0) ctx.filter = `blur(${blur}px)`;
    ctx.strokeStyle = strokeColor;
    ctx.fillStyle = fillColor;

    // Fine beaded outer stamp border
    ctx.lineWidth = 10 * lineScale;
    ctx.beginPath();
    ctx.arc(cx, cy, 258, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 4 * lineScale;
    ctx.beginPath();
    ctx.arc(cx, cy, 232, 0, Math.PI * 2);
    ctx.stroke();

    // Botanical wreath dots / tiny leaves along lower arc
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const rx = cx + Math.cos(a) * 245;
      const ry = cy + Math.sin(a) * 245;
      ctx.beginPath();
      ctx.arc(rx, ry, 3.6 * lineScale, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp Serif Monogram
    ctx.font = '600 132px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(initials, cx, cy + 6);
    ctx.restore();
  };

  // Raised relief in heightmap (slightly soft edge for genuine molded wax look)
  drawEmbossedDetails(hCtx, '#e6e6e6', '#efefef', 1.15, 2.2);
  // Subtle gold-leaf guilding brush on the raised relief (looks hand-rubbed with antique gold!)
  drawEmbossedDetails(aCtx, accentHex, accentHex, 0.92, 0);
  // Lower roughness on gold-guilded crest so metallic sheen catches light
  drawEmbossedDetails(rCtx, '#303030', '#303030', 0.95, 0);

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 12;

  const normalMap = heightCanvasToNormalTexture(heightCanvas, 4.4, 1);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = 8;

  const displacementMap = new THREE.CanvasTexture(heightCanvas);
  displacementMap.anisotropy = 8;

  return { map, normalMap, roughnessMap, displacementMap };
}

// 3. Honed Travertine / Limestone Courtyard Floor Maps
export function createTravertineStoneMaps(baseColor = '#2a2224', veinColor = '#403437', groutColor = '#1c1618') {
  const size = 1024;
  const aCanvas = document.createElement('canvas');
  aCanvas.width = size;
  aCanvas.height = size;
  const aCtx = aCanvas.getContext('2d');

  const hCanvas = document.createElement('canvas');
  hCanvas.width = size;
  hCanvas.height = size;
  const hCtx = hCanvas.getContext('2d');

  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rCtx = rCanvas.getContext('2d');

  aCtx.fillStyle = baseColor;
  aCtx.fillRect(0, 0, size, size);

  hCtx.fillStyle = '#c8c8c8';
  hCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#7a7a7a'; // honed semi-matte stone
  rCtx.fillRect(0, 0, size, size);

  // Organic limestone sedimentary veins & speckles
  for (let i = 0; i < 420; i++) {
    const y = Math.random() * size;
    const x = Math.random() * size;
    const w = 40 + Math.random() * 220;
    const h = 1 + Math.random() * 3.5;
    aCtx.fillStyle = veinColor;
    aCtx.globalAlpha = 0.08 + Math.random() * 0.14;
    aCtx.fillRect(x, y, w, h);

    hCtx.fillStyle = Math.random() > 0.5 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.05)';
    hCtx.fillRect(x, y, w, h);
  }
  aCtx.globalAlpha = 1;

  // Natural subtle stone gloss patches (evening dew / polished areas)
  for (let i = 0; i < 24; i++) {
    const px = Math.random() * size;
    const py = Math.random() * size;
    const rad = 60 + Math.random() * 140;
    const rg = rCtx.createRadialGradient(px, py, 5, px, py, rad);
    rg.addColorStop(0, 'rgba(38,38,38,0.6)');
    rg.addColorStop(1, 'rgba(122,122,122,0)');
    rCtx.fillStyle = rg;
    rCtx.beginPath();
    rCtx.arc(px, py, rad, 0, Math.PI * 2);
    rCtx.fill();
  }

  // Classical Large-Format Limestone Tile Grout Grid (4x4 slabs)
  const step = size / 4;
  aCtx.strokeStyle = groutColor;
  aCtx.lineWidth = 4;
  hCtx.strokeStyle = '#383838';
  hCtx.lineWidth = 6;
  rCtx.strokeStyle = '#d8d8d8';
  rCtx.lineWidth = 6;

  for (let i = 0; i <= 4; i++) {
    const p = i * step;
    [aCtx, hCtx, rCtx].forEach((ctx) => {
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(size, p);
      ctx.stroke();
    });
  }

  const map = new THREE.CanvasTexture(aCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(9, 12);
  map.anisotropy = 8;

  const normalMap = heightCanvasToNormalTexture(hCanvas, 1.8, 9);
  normalMap.repeat.set(9, 12);

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(9, 12);
  roughnessMap.anisotropy = 8;

  return { map, normalMap, roughnessMap };
}
