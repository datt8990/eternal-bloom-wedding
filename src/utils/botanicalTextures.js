// High-Resolution Alpha-Cutout Botanical Foliage, Garden Roses, Sakura Boughs & Dappled Light Maps
import * as THREE from 'three';

function drawOrganicLeaf(ctx, x, y, len, width, angle, colorDark, colorLight) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  const grad = ctx.createLinearGradient(0, 0, len, 0);
  grad.addColorStop(0, colorDark);
  grad.addColorStop(0.65, colorLight);
  grad.addColorStop(1, colorDark);

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(len * 0.3, -width, len * 0.78, -width * 0.72, len, 0);
  ctx.bezierCurveTo(len * 0.78, width * 0.72, len * 0.3, width, 0, 0);
  ctx.fill();

  // Central leaf vein
  ctx.strokeStyle = 'rgba(255,255,220,0.22)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(4, 0);
  ctx.lineTo(len * 0.9, 0);
  ctx.stroke();

  ctx.restore();
}

function drawLayeredGardenRose(ctx, cx, cy, radius, outerHex, innerHex) {
  ctx.save();
  ctx.translate(cx, cy);

  // Soft ambient shadow behind bloom
  ctx.fillStyle = 'rgba(18, 8, 12, 0.25)';
  ctx.beginPath();
  ctx.arc(4, 5, radius * 1.04, 0, Math.PI * 2);
  ctx.fill();

  const rings = [
    { count: 7, r: radius * 0.95, spread: 0.78, col: outerHex, alpha: 0.92 },
    { count: 6, r: radius * 0.72, spread: 0.72, col: innerHex, alpha: 0.96 },
    { count: 5, r: radius * 0.48, spread: 0.68, col: outerHex, alpha: 0.98 },
    { count: 4, r: radius * 0.26, spread: 0.62, col: innerHex, alpha: 1.0 },
  ];

  rings.forEach((ring, rIdx) => {
    for (let i = 0; i < ring.count; i++) {
      const a = (i / ring.count) * Math.PI * 2 + rIdx * 0.55;
      ctx.save();
      ctx.rotate(a);

      const pGrad = ctx.createRadialGradient(0, -ring.r * 0.35, 2, 0, -ring.r * 0.5, ring.r * 0.95);
      pGrad.addColorStop(0, ring.col);
      pGrad.addColorStop(0.75, outerHex);
      pGrad.addColorStop(1, 'rgba(255,250,248,0.92)');

      ctx.globalAlpha = ring.alpha;
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(
        -ring.r * ring.spread,
        -ring.r * 0.35,
        -ring.r * ring.spread * 0.78,
        -ring.r * 1.05,
        0,
        -ring.r
      );
      ctx.bezierCurveTo(
        ring.r * ring.spread * 0.78,
        -ring.r * 1.05,
        ring.r * ring.spread,
        -ring.r * 0.35,
        0,
        0
      );
      ctx.fill();

      // Delicate shaded petal rim
      ctx.strokeStyle = 'rgba(110, 48, 62, 0.16)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.restore();
    }
  });

  // Warm golden-rose center bud
  ctx.fillStyle = 'rgba(195, 118, 92, 0.55)';
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.14, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function createBotanicalSprayTexture(primaryFlower = '#f4c6d0', secondaryFlower = '#fff4f2', isSakura = false) {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Slender woody garden stems
  ctx.strokeStyle = '#382a23';
  ctx.lineCap = 'round';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(512, 980);
  ctx.bezierCurveTo(470, 740, 560, 480, 490, 120);
  ctx.stroke();

  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(502, 680);
  ctx.quadraticCurveTo(320, 560, 190, 340);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(520, 540);
  ctx.quadraticCurveTo(700, 440, 840, 260);
  ctx.stroke();

  // Lush serrated-feel botanical eucalyptus & garden leaves
  const leafSpots = [
    [470, 820, 115, 34, -2.3],
    [540, 760, 120, 36, -0.7],
    [350, 580, 110, 32, -2.6],
    [240, 450, 95, 28, -2.0],
    [660, 470, 115, 34, -0.5],
    [770, 340, 95, 28, -0.9],
    [440, 340, 105, 30, -2.1],
    [560, 260, 100, 28, -0.9],
    [410, 190, 85, 24, -1.9],
  ];

  leafSpots.forEach(([lx, ly, len, w, ang]) => {
    drawOrganicLeaf(ctx, lx, ly, len, w, ang, '#263a2a', '#48664a');
  });

  // Layered multi-petal blossoms
  const blooms = [
    [505, 420, 96],
    [340, 460, 82],
    [680, 380, 86],
    [495, 230, 88],
    [235, 320, 72],
    [805, 255, 70],
    [415, 625, 76],
    [605, 595, 72],
  ];

  blooms.forEach(([bx, by, br], idx) => {
    drawLayeredGardenRose(
      ctx,
      bx,
      by,
      isSakura ? br * 0.72 : br,
      idx % 2 === 0 ? primaryFlower : secondaryFlower,
      idx % 2 === 0 ? secondaryFlower : primaryFlower
    );
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function createRealisticPetalTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Soft translucent natural rose/sakura petal silhouette
  const grad = ctx.createLinearGradient(128, 230, 128, 22);
  grad.addColorStop(0, 'rgba(255, 244, 240, 0.95)');
  grad.addColorStop(0.55, 'rgba(255, 255, 255, 0.98)');
  grad.addColorStop(1, 'rgba(255, 232, 236, 0.88)');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(128, 236);
  ctx.bezierCurveTo(38, 196, 18, 88, 72, 34);
  ctx.bezierCurveTo(106, 12, 124, 34, 128, 42);
  ctx.bezierCurveTo(132, 34, 150, 12, 184, 34);
  ctx.bezierCurveTo(238, 88, 218, 196, 128, 236);
  ctx.fill();

  // Subtle organic botanical petal veins
  ctx.strokeStyle = 'rgba(215, 165, 175, 0.22)';
  ctx.lineWidth = 1.6;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(128, 226);
    ctx.quadraticCurveTo(128 + i * 24, 130, 128 + i * 34, 52);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function createDappledGoboTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#080608';
  ctx.fillRect(0, 0, size, size);

  // Soft warm sunlight patches filtering through tree leaves
  for (let i = 0; i < 18; i++) {
    const x = 60 + Math.random() * 392;
    const y = 60 + Math.random() * 392;
    const r = 35 + Math.random() * 80;
    const g = ctx.createRadialGradient(x, y, 4, x, y, r);
    g.addColorStop(0, 'rgba(255, 240, 215, 0.78)');
    g.addColorStop(1, 'rgba(255, 240, 215, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
