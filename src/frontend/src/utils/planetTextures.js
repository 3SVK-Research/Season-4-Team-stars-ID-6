import * as THREE from 'three';

/**
 * AAA Aerospace Photorealistic Procedural Planetary Texture & Bump Generators
 * Generates high-resolution diffuse albedo and bump relief textures for Moon and Mars.
 * Eliminates external texture download latency while ensuring 100% offline aerospace fidelity.
 */

// --- 1. MOON TEXTURES ---

export function createMoonTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Base lunar regolith grey gradient (anorthositic highlands)
  const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
  bg.addColorStop(0, '#94a3b8');
  bg.addColorStop(0.3, '#cbd5e1');
  bg.addColorStop(0.7, '#a1a1aa');
  bg.addColorStop(1, '#64748b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Micro-regolith noise grain
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const grain = (Math.random() - 0.5) * 28;
    data[i] = Math.min(255, Math.max(0, data[i] + grain));
    data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + grain));
    data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + grain));
  }
  ctx.putImageData(imgData, 0, 0);

  // Lunar Maria (Oceanus Procellarum, Mare Tranquillitatis, Mare Imbrium)
  const maria = [
    { x: 260, y: 190, rx: 110, ry: 75, rot: 0.2 },
    { x: 380, y: 180, rx: 80, ry: 65, rot: -0.1 },
    { x: 440, y: 240, rx: 90, ry: 70, rot: 0.3 },
    { x: 220, y: 280, rx: 70, ry: 60, rot: -0.2 },
    { x: 310, y: 290, rx: 85, ry: 55, rot: 0.1 },
    { x: 780, y: 230, rx: 65, ry: 45, rot: -0.3 },
  ];

  maria.forEach((m) => {
    const grad = ctx.createRadialGradient(m.x, m.y, 10, m.x, m.y, Math.max(m.rx, m.ry));
    grad.addColorStop(0, 'rgba(40, 48, 64, 0.85)');
    grad.addColorStop(0.5, 'rgba(55, 65, 81, 0.65)');
    grad.addColorStop(0.85, 'rgba(75, 85, 99, 0.3)');
    grad.addColorStop(1, 'rgba(148, 163, 184, 0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(m.x, m.y, m.rx, m.ry, m.rot, 0, Math.PI * 2);
    ctx.fill();
  });

  // Major rayed impact craters with bright ejecta systems (e.g. Tycho, Copernicus)
  const rayCraters = [
    { x: 340, y: 390, size: 14, rayCount: 16, rayLen: 120 }, // Tycho
    { x: 290, y: 200, size: 11, rayCount: 12, rayLen: 75 },  // Copernicus
    { x: 230, y: 180, size: 9, rayCount: 10, rayLen: 60 },   // Kepler
  ];

  rayCraters.forEach((c) => {
    // Ejecta rays
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < c.rayCount; i++) {
      const angle = (i * (2 * Math.PI)) / c.rayCount + (Math.random() - 0.5) * 0.2;
      const len = c.rayLen * (0.6 + Math.random() * 0.7);
      ctx.beginPath();
      ctx.moveTo(c.x, c.y);
      ctx.lineTo(c.x + Math.cos(angle) * len, c.y + Math.sin(angle) * len);
      ctx.stroke();
    }

    // Bright crater floor
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.size, 0, Math.PI * 2);
    ctx.fill();

    // Central peak
    ctx.fillStyle = 'rgba(203, 213, 225, 0.9)';
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.size * 0.35, 0, Math.PI * 2);
    ctx.fill();
  });

  // Dense crater bombardment field across highlands
  for (let i = 0; i < 180; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    const size = 2 + Math.random() * 12;

    // Rim highlight (illuminated side)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.lineWidth = Math.max(0.8, size * 0.16);
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.stroke();

    // Crater interior shadow
    const craterGrad = ctx.createRadialGradient(x - size * 0.25, y - size * 0.25, 1, x, y, size);
    craterGrad.addColorStop(0, 'rgba(20, 26, 38, 0.8)');
    craterGrad.addColorStop(0.7, 'rgba(45, 55, 72, 0.5)');
    craterGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = craterGrad;
    ctx.beginPath();
    ctx.arc(x, y, size * 0.9, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}

export function createMoonBumpMap() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Neutral baseline height (mid grey 128)
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Maria depressions (darker height)
  const maria = [
    { x: 130, y: 95, rx: 55, ry: 38 },
    { x: 190, y: 90, rx: 40, ry: 32 },
    { x: 220, y: 120, rx: 45, ry: 35 },
    { x: 110, y: 140, rx: 35, ry: 30 },
  ];
  maria.forEach((m) => {
    const grad = ctx.createRadialGradient(m.x, m.y, 5, m.x, m.y, Math.max(m.rx, m.ry));
    grad.addColorStop(0, '#505050');
    grad.addColorStop(0.8, '#707070');
    grad.addColorStop(1, '#808080');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(m.x, m.y, m.rx, m.ry, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  // Elevated crater rims (white highlights) & depressed floors (dark shadows)
  for (let i = 0; i < 90; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    const size = 3 + Math.random() * 10;

    // Rim ridge (elevated)
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(1, size * 0.2);
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.stroke();

    // Crater pit (recessed)
    ctx.fillStyle = '#303030';
    ctx.beginPath();
    ctx.arc(x, y, size * 0.8, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}

// --- 2. MARS TEXTURES ---

export function createMarsTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Base Martian iron-oxide regolith gradient
  const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
  bg.addColorStop(0, '#7f1d1d');
  bg.addColorStop(0.25, '#c2410c');
  bg.addColorStop(0.5, '#ea580c');
  bg.addColorStop(0.75, '#9a3412');
  bg.addColorStop(1, '#6c2810');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Micro-sand dune dust noise
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const grain = (Math.random() - 0.5) * 32;
    data[i] = Math.min(255, Math.max(0, data[i] + grain));
    data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + grain * 0.6));
    data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + grain * 0.3));
  }
  ctx.putImageData(imgData, 0, 0);

  // Dark volcanic basalt albedo features (Syrtis Major, Sinus Sabaeus, Acidalia)
  const albedoProvinces = [
    { x: 380, y: 220, rx: 110, ry: 60, rot: -0.2 },
    { x: 520, y: 270, rx: 140, ry: 70, rot: 0.1 },
    { x: 210, y: 190, rx: 90, ry: 50, rot: 0.3 },
    { x: 760, y: 260, rx: 130, ry: 65, rot: -0.15 },
  ];

  albedoProvinces.forEach((p) => {
    const darkGrad = ctx.createRadialGradient(p.x, p.y, 10, p.x, p.y, Math.max(p.rx, p.ry));
    darkGrad.addColorStop(0, 'rgba(55, 15, 8, 0.85)');
    darkGrad.addColorStop(0.5, 'rgba(100, 35, 12, 0.6)');
    darkGrad.addColorStop(0.85, 'rgba(180, 65, 15, 0.25)');
    darkGrad.addColorStop(1, 'rgba(234, 88, 12, 0)');

    ctx.fillStyle = darkGrad;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.rx, p.ry, p.rot, 0, Math.PI * 2);
    ctx.fill();
  });

  // Valles Marineris Grand Canyon Chasm
  ctx.strokeStyle = 'rgba(40, 10, 5, 0.85)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(canvas.width * 0.32, canvas.height * 0.54);
  ctx.bezierCurveTo(
    canvas.width * 0.42, canvas.height * 0.50,
    canvas.width * 0.52, canvas.height * 0.58,
    canvas.width * 0.68, canvas.height * 0.52
  );
  ctx.stroke();

  // Secondary tributary chasm branches
  ctx.strokeStyle = 'rgba(60, 18, 10, 0.65)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(canvas.width * 0.45, canvas.height * 0.52);
  ctx.lineTo(canvas.width * 0.51, canvas.height * 0.46);
  ctx.moveTo(canvas.width * 0.55, canvas.height * 0.56);
  ctx.lineTo(canvas.width * 0.62, canvas.height * 0.61);
  ctx.stroke();

  // Olympus Mons Shield Volcano & Tharsis Montes
  const volcanoes = [
    { x: 190, y: 220, r: 28 }, // Olympus Mons
    { x: 260, y: 250, r: 18 }, // Ascraeus
    { x: 240, y: 290, r: 18 }, // Pavonis
    { x: 220, y: 330, r: 18 }, // Arsia
  ];

  volcanoes.forEach((v) => {
    const vGrad = ctx.createRadialGradient(v.x, v.y, 2, v.x, v.y, v.r);
    vGrad.addColorStop(0, '#f97316');
    vGrad.addColorStop(0.3, '#ea580c');
    vGrad.addColorStop(0.8, '#9a3412');
    vGrad.addColorStop(1, 'rgba(124, 45, 18, 0)');
    ctx.fillStyle = vGrad;
    ctx.beginPath();
    ctx.arc(v.x, v.y, v.r, 0, Math.PI * 2);
    ctx.fill();

    // Caldera pit
    ctx.fillStyle = '#431407';
    ctx.beginPath();
    ctx.arc(v.x, v.y, v.r * 0.22, 0, Math.PI * 2);
    ctx.fill();
  });

  // Polar Ice Caps (Water ice & Frozen CO2 dry ice)
  const polarCaps = [
    { y: 0, rY: 48, col: '#f8fafc' }, // North Polar Cap
    { y: canvas.height, rY: 42, col: '#f1f5f9' }, // South Polar Cap
  ];

  polarCaps.forEach(({ y, rY, col }) => {
    const iceGrad = ctx.createRadialGradient(canvas.width * 0.5, y, 10, canvas.width * 0.5, y, canvas.width * 0.45);
    iceGrad.addColorStop(0, col);
    iceGrad.addColorStop(0.12, 'rgba(240, 249, 255, 0.95)');
    iceGrad.addColorStop(0.24, 'rgba(186, 230, 253, 0.45)');
    iceGrad.addColorStop(0.35, 'rgba(194, 65, 12, 0)');

    ctx.fillStyle = iceGrad;
    ctx.fillRect(0, y === 0 ? 0 : canvas.height - rY * 1.6, canvas.width, rY * 2);
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}

export function createMarsBumpMap() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Baseline Martian datum elevation (mid grey 128)
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Olympus Mons elevation spike (bright white)
  const vGrad = ctx.createRadialGradient(95, 110, 1, 95, 110, 22);
  vGrad.addColorStop(0, '#ffffff');
  vGrad.addColorStop(0.5, '#c0c0c0');
  vGrad.addColorStop(1, '#808080');
  ctx.fillStyle = vGrad;
  ctx.beginPath();
  ctx.arc(95, 110, 22, 0, Math.PI * 2);
  ctx.fill();

  // Valles Marineris canyon chasm (deep dark rift)
  ctx.strokeStyle = '#202020';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(canvas.width * 0.32, canvas.height * 0.54);
  ctx.bezierCurveTo(
    canvas.width * 0.42, canvas.height * 0.50,
    canvas.width * 0.52, canvas.height * 0.58,
    canvas.width * 0.68, canvas.height * 0.52
  );
  ctx.stroke();

  // Impact craters
  for (let i = 0; i < 60; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    const size = 2 + Math.random() * 8;

    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#404040';
    ctx.beginPath();
    ctx.arc(x, y, size * 0.8, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}
