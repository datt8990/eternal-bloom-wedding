// Parametric 3D Botanical Geometry & Bark Normal Map Builder
// Replaces 2D sticker cards with true 3D Fibonacci-spiral sculpted roses, folded leaves & tapered bark branches.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { heightCanvasToNormalTexture } from './normalMapGenerator';

// 1. Sculpted 3D Garden Rose (15 Fibonacci-spiral petals with baked vertex AO from deep heart to sunlit tips)
export function buildSculpted3DRoseGeometry() {
  const petalGeos = [];
  const totalPetals = 15;
  const goldenAngle = 2.39996323;

  for (let p = 0; p < totalPetals; p++) {
    const t = p / (totalPetals - 1); // 0 = innermost bud, 1 = outermost petal
    const angle = p * goldenAngle;

    // Subdivided petal patch (5 cols x 5 rows)
    const segU = 4;
    const segV = 5;
    const width = 0.055 + t * 0.068;
    const height = 0.075 + t * 0.072;
    const tiltOut = 0.18 + Math.pow(t, 0.85) * 1.02; // inner petals stay tight, outer open gracefully
    const radialOffset = 0.012 + t * 0.042;

    const geo = new THREE.PlaneGeometry(width, height, segU, segV);
    geo.translate(0, height * 0.45, 0); // pivot at petal base

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const u = x / (width * 0.5); // -1..1
      const v = Math.min(1, Math.max(0, y / height)); // 0..1

      // Narrow base flaring into rounded rose petal top
      const flare = Math.sin(v * Math.PI * 0.78) * 1.15 + 0.18;
      const nx = x * flare;

      // Cup inward around flower center + curl top petal edge outward like a real garden rose
      const cup = -(u * u) * (0.016 + t * 0.014) + Math.sin(v * Math.PI) * 0.016;
      const tipCurl = Math.pow(Math.max(0, v - 0.65) / 0.35, 2) * (0.014 + t * 0.022);
      const ruffle = Math.sin(u * 3.1 + p) * 0.004 * v;

      pos.setXYZ(i, nx, y, cup - tipCurl + ruffle);

      // Baked Ambient Occlusion & Petal Color Gradient:
      // Warm deep blush/rose inside bud heart -> soft sunlit ivory-blush along outer petal tips
      const shade = THREE.MathUtils.lerp(0.58, 1.0, v * 0.68 + t * 0.38);
      colors[i * 3] = Math.min(1, shade * 1.04);
      colors[i * 3 + 1] = shade * (0.88 + v * 0.1);
      colors[i * 3 + 2] = shade * (0.9 + v * 0.08);
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.rotateX(tiltOut);
    geo.translate(0, 0, radialOffset);
    geo.rotateY(angle);
    geo.computeVertexNormals();
    petalGeos.push(geo);
  }

  const merged = mergeGeometries(petalGeos, false);
  petalGeos.forEach((g) => g.dispose());
  merged.computeVertexNormals();
  return merged;
}

// 2. Sculpted Curved 3D Botanical Leaf (Eucalyptus / Rose leaf with natural midrib fold & arch)
export function buildSculpted3DLeafGeometry() {
  const geo = new THREE.PlaneGeometry(0.16, 0.28, 4, 6);
  geo.translate(0, 0.14, 0); // pivot at stem base
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const u = x / 0.08; // -1..1
    const v = Math.min(1, Math.max(0, y / 0.28)); // 0..1

    // Taper to pointed leaf tip & rounded base
    const profile = Math.sin(Math.pow(v, 0.72) * Math.PI);
    const nx = x * profile;
    // V-fold along center vein + gentle downward droop
    const vFold = Math.abs(u) * 0.018 * profile;
    const droop = -Math.pow(v, 1.8) * 0.055;

    pos.setXYZ(i, nx, y, vFold + droop);

    // Subtle olive-emerald shading (darker base -> warm sunlit tip)
    const bright = THREE.MathUtils.lerp(0.62, 1.02, v);
    colors[i * 3] = 0.22 * bright;
    colors[i * 3 + 1] = 0.36 * bright;
    colors[i * 3 + 2] = 0.24 * bright;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

// 3. Tapered Organic Tree Trunk & Branch Geometry (Wide gnarly base tapering smoothly to slender twigs)
export function buildTaperedBranchGeometry(curve, radiusStart = 0.16, radiusEnd = 0.028, radialSegs = 10, tubularSegs = 22) {
  const frames = curve.computeFrenetFrames(tubularSegs, false);
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    const p = curve.getPointAt(t);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const radius = THREE.MathUtils.lerp(radiusStart, radiusEnd, Math.pow(t, 0.85));

    for (let j = 0; j <= radialSegs; j++) {
      const v = (j / radialSegs) * Math.PI * 2;
      const sin = Math.sin(v);
      const cos = -Math.cos(v);
      // Slight organic bark gnarling
      const gnarl = 1 + Math.sin(v * 3 + t * 8) * 0.07 * (1 - t * 0.5);
      const r = radius * gnarl;

      const nx = cos * N.x + sin * B.x;
      const ny = cos * N.y + sin * B.y;
      const nz = cos * N.z + sin * B.z;

      positions.push(p.x + r * nx, p.y + r * ny, p.z + r * nz);
      normals.push(nx, ny, nz);
      uvs.push(j / radialSegs, t * 4);
    }
  }

  for (let i = 0; i < tubularSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * (radialSegs + 1) + j;
      const b = (i + 1) * (radialSegs + 1) + j;
      const c = (i + 1) * (radialSegs + 1) + (j + 1);
      const d = i * (radialSegs + 1) + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setIndex(indices);
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  return geo;
}

// 4. Fissured Natural Wood Bark Albedo + Tangent-Space Normal Map
export function createBarkMaps() {
  const size = 512;
  const aCanvas = document.createElement('canvas');
  aCanvas.width = size;
  aCanvas.height = size;
  const aCtx = aCanvas.getContext('2d');

  const hCanvas = document.createElement('canvas');
  hCanvas.width = size;
  hCanvas.height = size;
  const hCtx = hCanvas.getContext('2d');

  aCtx.fillStyle = '#362721';
  aCtx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 480; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const h = 30 + Math.random() * 110;
    const w = 2 + Math.random() * 7;

    aCtx.fillStyle = Math.random() > 0.45 ? '#241914' : '#4a3830';
    aCtx.globalAlpha = 0.45;
    aCtx.fillRect(x, y, w, h);

    hCtx.fillStyle = Math.random() > 0.5 ? '#353535' : '#c8c8c8';
    hCtx.globalAlpha = 0.55;
    hCtx.fillRect(x, y, w, h);
  }
  aCtx.globalAlpha = 1;
  hCtx.globalAlpha = 1;

  const map = new THREE.CanvasTexture(aCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;

  const normalMap = heightCanvasToNormalTexture(hCanvas, 2.8, 1);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;

  return { map, normalMap };
}
