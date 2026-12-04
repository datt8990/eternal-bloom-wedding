import * as THREE from 'three';

export function createSoftParticleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.28, 'rgba(255, 245, 224, 0.85)');
  grad.addColorStop(0.65, 'rgba(255, 224, 180, 0.24)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function createCottonPaperTexture(baseHex = '#f7efe3', isDark = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 1024, 1024);

  // Fine museum cotton rag paper grain
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const len = 3 + Math.random() * 12;
    const ang = Math.random() * Math.PI * 2;
    ctx.strokeStyle = isDark
      ? `rgba(255, 232, 200, ${0.014 + Math.random() * 0.025})`
      : `rgba(145, 118, 92, ${0.018 + Math.random() * 0.03})`;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }

  // Subtle edge shading for physical paper depth
  const grad = ctx.createRadialGradient(512, 512, 180, 512, 512, 720);
  grad.addColorStop(0, 'rgba(255,255,255,0)');
  grad.addColorStop(1, isDark ? 'rgba(0,0,0,0.34)' : 'rgba(150, 115, 82, 0.12)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function createWaxSealTexture(initials = 'M & B', bgHex = '#9e3b4d', accentHex = '#f2d399') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Deep luminous wax specular gradient
  const grad = ctx.createRadialGradient(200, 190, 24, 256, 256, 256);
  grad.addColorStop(0, '#ffffff45');
  grad.addColorStop(0.4, bgHex);
  grad.addColorStop(1, '#1a060a66');

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Fine stamped botanical ring
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(256, 256, 176, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(256, 256, 154, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    const x1 = 256 + Math.cos(a) * 165;
    const y1 = 256 + Math.sin(a) * 165;
    ctx.fillStyle = accentHex;
    ctx.beginPath();
    ctx.arc(x1, y1, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Embossed Couple Initials
  ctx.fillStyle = accentHex;
  ctx.font = '600 92px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  ctx.fillText(initials, 256, 260);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function createInvitationCardTexture(wedding, theme) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 682;
  const ctx = canvas.getContext('2d');

  const isDark = theme.mode === 'dark-luxury';
  ctx.fillStyle = isDark ? '#1a1217' : '#fcf6ec';
  ctx.fillRect(0, 0, 1024, 682);

  // Subtle cotton card grain
  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.015)' : 'rgba(130,100,70,0.02)';
    ctx.fillRect(Math.random() * 1024, Math.random() * 682, 2, 1);
  }

  // Double Hairline Gold Foil Frame
  ctx.strokeStyle = theme.scene3d.archGold;
  ctx.lineWidth = 3;
  ctx.strokeRect(32, 32, 960, 618);
  ctx.lineWidth = 1.2;
  ctx.strokeRect(46, 46, 932, 590);

  // Monogram Crest
  ctx.textAlign = 'center';
  ctx.fillStyle = isDark ? '#e6c580' : '#967139';
  ctx.font = '500 22px "Be Vietnam Pro", sans-serif';
  ctx.fillText('TRÂN TRỌNG KÍNH MỜI', 512, 148);

  // Couple Names
  ctx.fillStyle = isDark ? '#fbf2e7' : '#2e1d21';
  ctx.font = 'italic 600 84px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(`${wedding.couple.bride}  &  ${wedding.couple.groom}`, 512, 322);

  // Hairline divider
  ctx.strokeStyle = theme.scene3d.archGold;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(412, 376);
  ctx.lineTo(612, 376);
  ctx.stroke();

  // Date & Venue
  ctx.fillStyle = isDark ? '#e4c78b' : '#7a592b';
  ctx.font = '500 32px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(wedding.date.display, 512, 444);

  ctx.fillStyle = isDark ? '#cbb8a8' : '#6b5258';
  ctx.font = '400 24px "Be Vietnam Pro", sans-serif';
  ctx.fillText(wedding.venue.receptionName, 512, 514);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}
