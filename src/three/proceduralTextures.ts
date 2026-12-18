import * as THREE from 'three';

function makeSeededRand(seedInit = 42) {
  let seed = seedInit;
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
  isColor = true,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

export function createTravertineMaps(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = 512;
  colorCanvas.height = 512;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 512;
  bumpCanvas.height = 512;
  const bCtx = bumpCanvas.getContext('2d')!;

  ctx.fillStyle = '#EAE4DA';
  ctx.fillRect(0, 0, 512, 512);
  bCtx.fillStyle = '#B8B8B8';
  bCtx.fillRect(0, 0, 512, 512);

  const rand = makeSeededRand(101);

  // Subtle horizontal limestone veining + stone pores
  for (let y = 0; y < 512; y += 2) {
    const wave = Math.sin(y * 0.045) * 5 + Math.cos(y * 0.14) * 2.5;
    const alpha = 0.025 + Math.abs(Math.sin(y * 0.08)) * 0.04;
    ctx.fillStyle = `rgba(176, 164, 148, ${alpha.toFixed(3)})`;
    ctx.fillRect(0, y + wave * 0.15, 512, 2);

    bCtx.fillStyle = `rgba(140, 140, 140, ${(alpha * 1.4).toFixed(3)})`;
    bCtx.fillRect(0, y, 512, 1.5);
  }

  for (let i = 0; i < 420; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const w = 4 + rand() * 18;
    const h = 1 + rand() * 2;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(195,184,168,0.18)' : 'rgba(248,244,238,0.22)';
    ctx.fillRect(x, y, w, h);
    bCtx.fillStyle = 'rgba(95,95,95,0.22)';
    bCtx.fillRect(x, y, w, h);
  }

  // Ashlar architectural panel joints
  ctx.strokeStyle = 'rgba(130, 122, 110, 0.34)';
  ctx.lineWidth = 2.5;
  bCtx.strokeStyle = '#323232';
  bCtx.lineWidth = 3;

  for (let y = 128; y < 512; y += 128) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();

    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.lineTo(512, y);
    bCtx.stroke();
  }
  for (let row = 0; row < 4; row++) {
    const offset = (row % 2) * 128;
    for (let x = offset; x < 512; x += 256) {
      ctx.beginPath();
      ctx.moveTo(x, row * 128);
      ctx.lineTo(x, (row + 1) * 128);
      ctx.stroke();

      bCtx.beginPath();
      bCtx.moveTo(x, row * 128);
      bCtx.lineTo(x, (row + 1) * 128);
      bCtx.stroke();
    }
  }

  return {
    map: finalizeTexture(colorCanvas, maxAnisotropy, 3, 2, true),
    bumpMap: finalizeTexture(bumpCanvas, maxAnisotropy, 3, 2, false),
  };
}

export function createTerrazzoMaps(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = 512;
  roughCanvas.height = 512;
  const rCtx = roughCanvas.getContext('2d')!;

  ctx.fillStyle = '#F3F6F9';
  ctx.fillRect(0, 0, 512, 512);

  // Low roughness (glossy honed stone) with faint subtle variation
  rCtx.fillStyle = '#363636';
  rCtx.fillRect(0, 0, 512, 512);

  const colors = ['#DCE4EC', '#C8D5E2', '#E6EBF0', '#B8CADB', '#FFFFFF', '#D8D3C8'];
  const rand = makeSeededRand(42);

  for (let i = 0; i < 900; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 0.8 + rand() * 2.8;
    ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    rCtx.fillStyle = rand() > 0.5 ? '#262626' : '#4C4C4C';
    rCtx.beginPath();
    rCtx.arc(x, y, r, 0, Math.PI * 2);
    rCtx.fill();
  }

  // Fine architectural brass/steel expansion joints
  ctx.strokeStyle = 'rgba(130, 146, 162, 0.22)';
  ctx.lineWidth = 1.5;
  rCtx.strokeStyle = '#909090';
  rCtx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();

    rCtx.beginPath();
    rCtx.moveTo(i, 0);
    rCtx.lineTo(i, 512);
    rCtx.stroke();
    rCtx.beginPath();
    rCtx.moveTo(0, i);
    rCtx.lineTo(512, i);
    rCtx.stroke();
  }

  return {
    map: finalizeTexture(canvas, maxAnisotropy, 10, 28, true),
    roughnessMap: finalizeTexture(roughCanvas, maxAnisotropy, 10, 28, false),
  };
}

export function createOakWoodMaps(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 512;
  bumpCanvas.height = 512;
  const bCtx = bumpCanvas.getContext('2d')!;

  ctx.fillStyle = '#C7A37B';
  ctx.fillRect(0, 0, 512, 512);
  bCtx.fillStyle = '#C0C0C0';
  bCtx.fillRect(0, 0, 512, 512);

  // Fine natural wood grain
  for (let y = 0; y < 512; y += 2) {
    const tone = Math.sin(y * 0.08) * 10 + Math.cos(y * 0.23) * 6;
    ctx.fillStyle = tone > 0 ? 'rgba(155, 116, 76, 0.16)' : 'rgba(226, 198, 162, 0.16)';
    ctx.fillRect(0, y, 512, 2);
  }

  // Architectural vertical fluted slats
  for (let x = 0; x < 512; x += 24) {
    ctx.fillStyle = 'rgba(78, 55, 34, 0.36)';
    ctx.fillRect(x, 0, 4, 512);
    ctx.fillStyle = 'rgba(245, 226, 200, 0.18)';
    ctx.fillRect(x + 4, 0, 3, 512);

    bCtx.fillStyle = '#303030';
    bCtx.fillRect(x, 0, 5, 512);
    bCtx.fillStyle = '#E0E0E0';
    bCtx.fillRect(x + 5, 0, 19, 512);
  }

  return {
    map: finalizeTexture(canvas, maxAnisotropy, 3, 2, true),
    bumpMap: finalizeTexture(bumpCanvas, maxAnisotropy, 3, 2, false),
  };
}

export function createPlazaPaverMaps(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 512;
  bumpCanvas.height = 512;
  const bCtx = bumpCanvas.getContext('2d')!;

  const rand = makeSeededRand(77);
  ctx.fillStyle = '#D3DBE2';
  ctx.fillRect(0, 0, 512, 512);
  bCtx.fillStyle = '#C8C8C8';
  bCtx.fillRect(0, 0, 512, 512);

  // Subtle tile-to-tile tonal variance
  for (let gy = 0; gy < 8; gy++) {
    for (let gx = 0; gx < 4; gx++) {
      const shade = 205 + Math.floor((rand() - 0.5) * 18);
      ctx.fillStyle = `rgb(${shade}, ${shade + 5}, ${shade + 10})`;
      ctx.fillRect(gx * 128 + 2, gy * 64 + 2, 124, 60);
    }
  }

  // Granite texture speckle
  for (let i = 0; i < 1600; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(130,140,152,0.14)' : 'rgba(255,255,255,0.16)';
    ctx.fillRect(x, y, 2, 2);
    bCtx.fillStyle = rand() > 0.5 ? 'rgba(95,95,95,0.22)' : 'rgba(220,220,220,0.2)';
    bCtx.fillRect(x, y, 2, 2);
  }

  // Mortar joints
  ctx.strokeStyle = 'rgba(105, 118, 130, 0.45)';
  ctx.lineWidth = 2;
  bCtx.strokeStyle = '#383838';
  bCtx.lineWidth = 3;
  for (let y = 0; y <= 512; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.lineTo(512, y);
    bCtx.stroke();
  }
  for (let x = 0; x <= 512; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
    bCtx.beginPath();
    bCtx.moveTo(x, 0);
    bCtx.lineTo(x, 512);
    bCtx.stroke();
  }

  return {
    map: finalizeTexture(canvas, maxAnisotropy, 6, 10, true),
    bumpMap: finalizeTexture(bumpCanvas, maxAnisotropy, 6, 10, false),
  };
}

export function createAsphaltTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const rand = makeSeededRand(303);

  ctx.fillStyle = '#39414A';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 4200; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const v = 45 + Math.floor(rand() * 34);
    ctx.fillStyle = `rgb(${v}, ${v + 4}, ${v + 9})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Crisp subtle drop-off lane dashed line
  ctx.fillStyle = 'rgba(244, 248, 252, 0.72)';
  for (let x = 24; x < 512; x += 96) {
    ctx.fillRect(x, 252, 52, 8);
  }

  return finalizeTexture(canvas, maxAnisotropy, 5, 1, true);
}

export function createLawnTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const rand = makeSeededRand(88);

  ctx.fillStyle = '#62835B';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle mowed grass stripes
  for (let x = 0; x < 512; x += 64) {
    ctx.fillStyle = (x / 64) % 2 === 0 ? 'rgba(122, 158, 108, 0.14)' : 'rgba(72, 104, 68, 0.12)';
    ctx.fillRect(x, 0, 64, 512);
  }

  for (let i = 0; i < 4500; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const len = 3 + rand() * 5;
    ctx.strokeStyle =
      rand() > 0.5 ? 'rgba(136, 174, 118, 0.35)' : 'rgba(62, 92, 58, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rand() - 0.5) * 2, y - len);
    ctx.stroke();
  }

  return finalizeTexture(canvas, maxAnisotropy, 28, 28, true);
}

export function createBarkTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const rand = makeSeededRand(55);

  // Realistic silver birch / warm grey-cream bark
  ctx.fillStyle = '#C8C1B6';
  ctx.fillRect(0, 0, 256, 512);

  for (let y = 0; y < 512; y += 3) {
    const v = 180 + Math.floor(rand() * 34);
    ctx.fillStyle = `rgba(${v}, ${v - 5}, ${v - 12}, 0.28)`;
    ctx.fillRect(0, y, 256, 3);
  }

  // Dark organic horizontal bark lenticels & fissures
  for (let i = 0; i < 160; i++) {
    const x = rand() * 256;
    const y = rand() * 512;
    const w = 12 + rand() * 44;
    const h = 1.5 + rand() * 3.5;
    ctx.fillStyle = `rgba(68, 60, 52, ${(0.35 + rand() * 0.4).toFixed(2)})`;
    ctx.fillRect(x, y, w, h);
  }

  return finalizeTexture(canvas, maxAnisotropy, 1, 2, true);
}

export function createFoliageClusterTexture(
  variant: 'birch' | 'shrub' | 'indoor',
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);

  const rand = makeSeededRand(variant === 'birch' ? 202 : variant === 'shrub' ? 404 : 606);

  const palettes = {
    birch: ['#4B7748', '#5E8D56', '#72A063', '#3D643C', '#82AC6D'],
    shrub: ['#3C6944', '#4B7B50', '#5A8B5B', '#2F5638', '#6B9A66'],
    indoor: ['#335E42', '#427351', '#538661', '#284D35', '#64986E'],
  };
  const greens = palettes[variant];

  // Fine dark botanical twigs radiating outward from cluster center
  ctx.strokeStyle = '#4E4337';
  ctx.lineWidth = 4;
  for (let b = 0; b < 9; b++) {
    const ang = (b / 9) * Math.PI * 2 + rand() * 0.3;
    const len = 110 + rand() * 75;
    ctx.beginPath();
    ctx.moveTo(256, 285);
    ctx.quadraticCurveTo(
      256 + Math.cos(ang) * len * 0.5,
      256 + Math.sin(ang) * len * 0.45,
      256 + Math.cos(ang) * len,
      256 + Math.sin(ang) * len,
    );
    ctx.stroke();
  }

  // Paint 120 pointed botanical leaves inside an organic rounded silhouette
  const leafCount = variant === 'shrub' ? 140 : 120;
  for (let i = 0; i < leafCount; i++) {
    const angle = rand() * Math.PI * 2;
    const radius = Math.pow(rand(), 0.55) * 195;
    const cx = 256 + Math.cos(angle) * radius;
    const cy = 256 + Math.sin(angle) * radius * 0.92;
    const rot = angle + (rand() - 0.5) * 1.1;
    const leafLen = (variant === 'indoor' ? 32 : 26) + rand() * 22;
    const leafWid = leafLen * (variant === 'indoor' ? 0.48 : 0.44);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);

    ctx.fillStyle = greens[Math.floor(rand() * greens.length)];
    ctx.beginPath();
    ctx.moveTo(-leafLen * 0.5, 0);
    ctx.quadraticCurveTo(0, -leafWid, leafLen * 0.55, 0);
    ctx.quadraticCurveTo(0, leafWid, -leafLen * 0.5, 0);
    ctx.closePath();
    ctx.fill();

    // Subtle midrib highlight
    ctx.strokeStyle = 'rgba(210, 236, 185, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-leafLen * 0.4, 0);
    ctx.lineTo(leafLen * 0.45, 0);
    ctx.stroke();

    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
  grad.addColorStop(0, 'rgba(14, 28, 44, 0.52)');
  grad.addColorStop(0.45, 'rgba(14, 28, 44, 0.24)');
  grad.addColorStop(0.8, 'rgba(14, 28, 44, 0.06)');
  grad.addColorStop(1, 'rgba(14, 28, 44, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createSkyDomeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#4E89BF');
  grad.addColorStop(0.28, '#7DB2DF');
  grad.addColorStop(0.47, '#BFE0F6');
  grad.addColorStop(0.54, '#E2EEF8');
  grad.addColorStop(0.65, '#CFDEEA');
  grad.addColorStop(1.0, '#B8C8D6');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Soft solar glow in upper-right daylight sky
  const sunGlow = ctx.createRadialGradient(730, 175, 12, 730, 175, 180);
  sunGlow.addColorStop(0, 'rgba(255, 250, 236, 0.92)');
  sunGlow.addColorStop(0.25, 'rgba(255, 246, 224, 0.42)');
  sunGlow.addColorStop(1, 'rgba(255, 246, 224, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 0, 1024, 512);

  // Delicate photographic high-altitude cloud wisps
  const rand = makeSeededRand(999);
  for (let c = 0; c < 36; c++) {
    const cx = rand() * 1024;
    const cy = 110 + rand() * 125;
    const rx = 50 + rand() * 110;
    const ry = 8 + rand() * 18;
    const cGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
    cGrad.addColorStop(0, 'rgba(255, 255, 255, 0.24)');
    cGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = cGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createSignageTexture(
  title: string,
  subtitle: string,
  bgHex = '#123B60',
  accentHex = '#EAF4FB',
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 1024, 256);

  ctx.fillStyle = '#1769AA';
  ctx.fillRect(0, 236, 1024, 20);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 66px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 512, 102);

  ctx.fillStyle = accentHex;
  ctx.font = '500 30px "DM Sans", sans-serif';
  ctx.fillText(subtitle, 512, 174);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createDirectoryDisplayTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0F2E4D';
  ctx.fillRect(0, 0, 512, 768);

  ctx.fillStyle = '#1769AA';
  ctx.fillRect(0, 0, 512, 110);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 34px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('MEDORA DIRECTORY', 36, 66);

  const entries = [
    ['LEVEL 1', 'Reception · Pediatrics · Pharmacy'],
    ['LEVEL 2', 'Cardiology · Neurology · Orthopedics'],
    ['LEVEL 3', 'Gynecology · Surgical Suites'],
    ['LEVEL 4', 'Oncology · Horizon Care Wing'],
    ['GARDEN', '3T MRI Radiology · Diagnostics'],
    ['GROUND', '24/7 Emergency Medicine'],
  ];

  let y = 175;
  for (const [lvl, desc] of entries) {
    ctx.fillStyle = '#7DC4F7';
    ctx.font = '600 20px "JetBrains Mono", monospace';
    ctx.fillText(lvl, 36, y);

    ctx.fillStyle = '#EAF4FB';
    ctx.font = '500 22px "DM Sans", sans-serif';
    ctx.fillText(desc, 36, y + 30);

    ctx.strokeStyle = 'rgba(234, 244, 251, 0.14)';
    ctx.beginPath();
    ctx.moveTo(36, y + 56);
    ctx.lineTo(476, y + 56);
    ctx.stroke();

    y += 90;
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createDiagnosticMonitorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0D253D';
  ctx.fillRect(0, 0, 512, 320);

  ctx.strokeStyle = 'rgba(125, 196, 247, 0.12)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 512; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 320);
    ctx.stroke();
  }
  for (let y = 0; y < 320; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  ctx.strokeStyle = '#56CCF2';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 24; x < 488; x += 2) {
    const phase = (x % 110) / 110;
    let y = 160;
    if (phase > 0.35 && phase < 0.42) y -= 14;
    else if (phase >= 0.42 && phase < 0.46) y += 10;
    else if (phase >= 0.46 && phase < 0.51) y -= 72;
    else if (phase >= 0.51 && phase < 0.56) y += 26;
    else if (phase >= 0.65 && phase < 0.78) y -= 18 * Math.sin(((phase - 0.65) / 0.13) * Math.PI);
    if (x === 24) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  ctx.fillStyle = '#EAF4FB';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText('CLINICAL TELEMETRY · NORMAL SINUS', 24, 38);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createEmrImagingTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0A1C30';
  ctx.fillRect(0, 0, 512, 320);

  // Header bar
  ctx.fillStyle = '#14385C';
  ctx.fillRect(0, 0, 512, 42);
  ctx.fillStyle = '#E6F2FA';
  ctx.font = '600 16px "DM Sans", sans-serif';
  ctx.fillText('MEDORA EMR · 3T AXIAL RECONSTRUCTION', 18, 26);

  // Left side: Stylized high-res axial MRI slice
  ctx.save();
  ctx.translate(145, 180);
  ctx.strokeStyle = 'rgba(180, 220, 250, 0.75)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(0, 0, 74, 88, 0, 0, Math.PI * 2);
  ctx.stroke();

  const innerGrad = ctx.createRadialGradient(0, 0, 12, 0, 0, 78);
  innerGrad.addColorStop(0, '#5A89B0');
  innerGrad.addColorStop(0.55, '#2E5475');
  innerGrad.addColorStop(1, '#12293F');
  ctx.fillStyle = innerGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 66, 80, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(130, 198, 245, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -68);
  ctx.lineTo(0, 68);
  ctx.stroke();
  ctx.restore();

  // Right side: Patient chart metrics
  const rows = [
    ['PATIENT VITALS', 'BP 118/76 mmHg · HR 68 bpm'],
    ['SPO2 / TEMP', '99% · 36.7 °C'],
    ['IMAGING SERIES', 'T2 FLAIR · CLEAR FINDINGS'],
    ['CONSULTATION', 'IN PROGRESS · SUITE 204'],
  ];
  let ry = 82;
  for (const [k, v] of rows) {
    ctx.fillStyle = '#7DC4F7';
    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.fillText(k, 256, ry);
    ctx.fillStyle = '#EAF4FB';
    ctx.font = '500 14px "DM Sans", sans-serif';
    ctx.fillText(v, 256, ry + 20);
    ry += 56;
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
