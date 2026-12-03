import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'benchmark_results.json'), 'utf8'));
const assetsDir = path.resolve(__dirname, '../../assets');
fs.mkdirSync(assetsDir, { recursive: true });

const COLORS = {
  moon: '#94a3b8',
  mars: '#ef4444',
  earth: '#3b82f6',
  mercury: '#f59e0b',
  venus: '#a855f7',
};

const LABELS = {
  moon: 'Moon (Luna)',
  mars: 'Mars',
  earth: 'Earth',
  mercury: 'Mercury',
  venus: 'Venus',
};

// 1. Sustainability Score by Latitude SVG
function buildSustainabilityChart() {
  const W = 760;
  const H = 420;
  const pad = { top: 60, right: 165, bottom: 55, left: 65 };
  const pw = W - pad.left - pad.right;
  const ph = H - pad.top - pad.bottom;

  const lats = [-85, -70, -45, -15, 0, 15, 45, 70, 85];
  const xScale = (lat) => pad.left + ((lat + 90) / 180) * pw;
  const yScale = (score) => pad.top + ph - (score / 100) * ph;

  let grid = '';
  for (let y = 0; y <= 100; y += 20) {
    const yy = yScale(y).toFixed(1);
    grid += `<line x1="${pad.left}" y1="${yy}" x2="${pad.left + pw}" y2="${yy}" stroke="#e2e8f0" stroke-dasharray="4 4"/>`;
    grid += `<text x="${pad.left - 10}" y="${Number(yy) + 4}" text-anchor="end" font-size="11" fill="#475569">${y}</text>`;
  }
  for (const lat of lats) {
    const xx = xScale(lat).toFixed(1);
    grid += `<line x1="${xx}" y1="${pad.top}" x2="${xx}" y2="${pad.top + ph}" stroke="#f1f5f9"/>`;
    grid += `<text x="${xx}" y="${pad.top + ph + 20}" text-anchor="middle" font-size="11" fill="#475569">${lat}°</text>`;
  }

  let series = '';
  let legend = '';
  const bodies = ['earth', 'mars', 'moon', 'mercury', 'venus'];
  bodies.forEach((body, idx) => {
    const pts = data.environmentalSweep
      .filter((d) => d.body === body)
      .sort((a, b) => a.lat - b.lat);
    const dPath = pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xScale(p.lat).toFixed(1)} ${yScale(p.sustainabilityScore).toFixed(1)}`)
      .join(' ');
    series += `<path d="${dPath}" fill="none" stroke="${COLORS[body]}" stroke-width="2.6"/>`;
    pts.forEach((p) => {
      series += `<circle cx="${xScale(p.lat).toFixed(1)}" cy="${yScale(p.sustainabilityScore).toFixed(1)}" r="3.6" fill="${COLORS[body]}" stroke="#fff" stroke-width="1"/>`;
    });
    const ly = pad.top + 18 + idx * 24;
    legend += `<rect x="${pad.left + pw + 18}" y="${ly - 9}" width="14" height="4" rx="2" fill="${COLORS[body]}"/>`;
    legend += `<text x="${pad.left + pw + 38}" y="${ly - 4}" font-size="12" font-weight="600" fill="#1e293b">${LABELS[body]}</text>`;
  });

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="background:#ffffff;font-family:Inter,Segoe UI,Arial,sans-serif">
  <text x="${W / 2}" y="26" text-anchor="middle" font-size="16" font-weight="700" fill="#0f172a">Sustainability Index Across Latitude Bands (5 Celestial Bodies)</text>
  <text x="${W / 2}" y="44" text-anchor="middle" font-size="11.5" fill="#64748b">Measured from PlanetaryMetricsService.getPreprocessedMetrics(body, lat, 137.4°)</text>
  ${grid}
  <line x1="${pad.left}" y1="${pad.top}" x2="${pad.left}" y2="${pad.top + ph}" stroke="#334155" stroke-width="1.5"/>
  <line x1="${pad.left}" y1="${pad.top + ph}" x2="${pad.left + pw}" y2="${pad.top + ph}" stroke="#334155" stroke-width="1.5"/>
  ${series}
  ${legend}
  <text x="${pad.left + pw / 2}" y="${H - 12}" text-anchor="middle" font-size="12" font-weight="600" fill="#334155">Latitude (degrees)</text>
  <text x="18" y="${pad.top + ph / 2}" text-anchor="middle" font-size="12" font-weight="600" fill="#334155" transform="rotate(-90 18 ${pad.top + ph / 2})">Sustainability Score (0–100)</text>
</svg>`;
  fs.writeFileSync(path.join(assetsDir, 'sustainability_by_latitude.svg'), svg);
}

// 2. 3-Tier Spatial Cache Latency Chart SVG
function buildCacheLatencyChart() {
  const W = 720;
  const H = 360;
  const cp = data.cachePerformance;
  const tiers = [
    { label: 'Cold Compute + DB Write', mean: cp.coldMeanMs, p95: cp.coldP95Ms, color: '#ef4444' },
    { label: 'L2 SQLite Spatial Cache', mean: cp.l2MeanMs, p95: cp.l2P95Ms, color: '#f59e0b' },
    { label: 'L1 In-Memory Cache', mean: cp.l1MeanMs, p95: cp.l1P95Ms, color: '#10b981' },
  ];

  const pad = { top: 65, right: 40, bottom: 50, left: 195 };
  const pw = W - pad.left - pad.right;
  const ph = H - pad.top - pad.bottom;
  // Log scale from 0.001 ms to 30 ms
  const minLog = Math.log10(0.001);
  const maxLog = Math.log10(30);
  const xPos = (ms) => {
    const clamped = Math.max(0.001, ms);
    return pad.left + ((Math.log10(clamped) - minLog) / (maxLog - minLog)) * pw;
  };

  let grid = '';
  for (const tick of [0.001, 0.01, 0.1, 1, 10]) {
    const xx = xPos(tick).toFixed(1);
    grid += `<line x1="${xx}" y1="${pad.top}" x2="${xx}" y2="${pad.top + ph}" stroke="#e2e8f0" stroke-dasharray="4 4"/>`;
    grid += `<text x="${xx}" y="${pad.top + ph + 18}" text-anchor="middle" font-size="11" fill="#475569">${tick} ms</text>`;
  }

  let bars = '';
  tiers.forEach((t, i) => {
    const cy = pad.top + 35 + i * 72;
    const wMean = Math.max(4, xPos(t.mean) - pad.left);
    const wP95 = Math.max(4, xPos(t.p95) - pad.left);
    bars += `<text x="${pad.left - 12}" y="${cy + 14}" text-anchor="end" font-size="12" font-weight="600" fill="#1e293b">${t.label}</text>`;
    bars += `<rect x="${pad.left}" y="${cy}" width="${wMean.toFixed(1)}" height="18" rx="4" fill="${t.color}"/>`;
    bars += `<text x="${(pad.left + wMean + 8).toFixed(1)}" y="${cy + 13}" font-size="11" font-weight="600" fill="#0f172a">Mean: ${t.mean} ms</text>`;
    bars += `<rect x="${pad.left}" y="${cy + 22}" width="${wP95.toFixed(1)}" height="12" rx="3" fill="${t.color}" opacity="0.45"/>`;
    bars += `<text x="${(pad.left + wP95 + 8).toFixed(1)}" y="${cy + 32}" font-size="10.5" fill="#475569">P95: ${t.p95} ms</text>`;
  });

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="background:#ffffff;font-family:Inter,Segoe UI,Arial,sans-serif">
  <text x="${W / 2}" y="26" text-anchor="middle" font-size="16" font-weight="700" fill="#0f172a">0.05° Spatial Cache Latency Comparison (Log Scale)</text>
  <text x="${W / 2}" y="44" text-anchor="middle" font-size="11.5" fill="#64748b">L1 Memory achieves ${cp.l1SpeedupOverCold}× speedup over Cold Compute and ${cp.l1SpeedupOverL2}× over L2 SQLite</text>
  ${grid}
  <line x1="${pad.left}" y1="${pad.top}" x2="${pad.left}" y2="${pad.top + ph}" stroke="#334155" stroke-width="1.5"/>
  <line x1="${pad.left}" y1="${pad.top + ph}" x2="${pad.left + pw}" y2="${pad.top + ph}" stroke="#334155" stroke-width="1.5"/>
  ${bars}
  <text x="${pad.left + pw / 2}" y="${H - 10}" text-anchor="middle" font-size="12" font-weight="600" fill="#334155">Query Latency (ms, logarithmic scale)</text>
</svg>`;
  fs.writeFileSync(path.join(assetsDir, 'spatial_cache_latency.svg'), svg);
}

// 3. 50 km Bounding Box Longitude Convergence SVG
function buildConvergenceChart() {
  const W = 740;
  const H = 380;
  const pad = { top: 60, right: 155, bottom: 55, left: 65 };
  const pw = W - pad.left - pad.right;
  const ph = H - pad.top - pad.bottom;

  const xScale = (lat) => pad.left + (lat / 90) * pw;
  const yScale = (ratio) => pad.top + ph - ((ratio - 1) / 11.5) * ph;

  let grid = '';
  for (const r of [1, 3, 6, 9, 12]) {
    const yy = yScale(r).toFixed(1);
    grid += `<line x1="${pad.left}" y1="${yy}" x2="${pad.left + pw}" y2="${yy}" stroke="#e2e8f0" stroke-dasharray="4 4"/>`;
    grid += `<text x="${pad.left - 10}" y="${Number(yy) + 4}" text-anchor="end" font-size="11" fill="#475569">${r}×</text>`;
  }
  for (const lat of [0, 30, 60, 75, 85]) {
    const xx = xScale(lat).toFixed(1);
    grid += `<line x1="${xx}" y1="${pad.top}" x2="${xx}" y2="${pad.top + ph}" stroke="#f1f5f9"/>`;
    grid += `<text x="${xx}" y="${pad.top + ph + 20}" text-anchor="middle" font-size="11" fill="#475569">${lat}°</text>`;
  }

  const pts = data.boundingBoxSweep.filter((d) => d.body === 'moon').sort((a, b) => a.lat - b.lat);
  const dPath = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xScale(p.lat).toFixed(1)} ${yScale(p.convergenceRatio).toFixed(1)}`)
    .join(' ');

  let dots = '';
  pts.forEach((p) => {
    const xx = xScale(p.lat).toFixed(1);
    const yy = yScale(p.convergenceRatio).toFixed(1);
    dots += `<circle cx="${xx}" cy="${yy}" r="4.5" fill="#2563eb" stroke="#fff" stroke-width="1.5"/>`;
    dots += `<text x="${xx}" y="${Number(yy) - 10}" text-anchor="middle" font-size="10.5" font-weight="600" fill="#1e3a8a">${p.convergenceRatio}×</text>`;
  });

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="background:#ffffff;font-family:Inter,Segoe UI,Arial,sans-serif">
  <text x="${W / 2}" y="26" text-anchor="middle" font-size="16" font-weight="700" fill="#0f172a">50 km Square Swath Meridian Convergence (ΔLon / ΔLat)</text>
  <text x="${W / 2}" y="44" text-anchor="middle" font-size="11.5" fill="#64748b">Pole-singularity clamping (cos(φ) ≥ 0.08) preserves 1:1 aspect ratio at high latitudes</text>
  ${grid}
  <line x1="${pad.left}" y1="${pad.top}" x2="${pad.left}" y2="${pad.top + ph}" stroke="#334155" stroke-width="1.5"/>
  <line x1="${pad.left}" y1="${pad.top + ph}" x2="${pad.left + pw}" y2="${pad.top + ph}" stroke="#334155" stroke-width="1.5"/>
  <path d="${dPath}" fill="none" stroke="#2563eb" stroke-width="2.8"/>
  ${dots}
  <text x="${pad.left + pw + 18}" y="${pad.top + 30}" font-size="12" font-weight="600" fill="#1e293b">Invariant across all</text>
  <text x="${pad.left + pw + 18}" y="${pad.top + 48}" font-size="12" font-weight="600" fill="#1e293b">5 planetary radii</text>
  <text x="${pad.left + pw + 18}" y="${pad.top + 72}" font-size="11" fill="#64748b">Moon: 1,737.4 km</text>
  <text x="${pad.left + pw + 18}" y="${pad.top + 88}" font-size="11" fill="#64748b">Mercury: 2,439.7 km</text>
  <text x="${pad.left + pw + 18}" y="${pad.top + 104}" font-size="11" fill="#64748b">Mars: 3,389.5 km</text>
  <text x="${pad.left + pw + 18}" y="${pad.top + 120}" font-size="11" fill="#64748b">Venus: 6,051.8 km</text>
  <text x="${pad.left + pw + 18}" y="${pad.top + 136}" font-size="11" fill="#64748b">Earth: 6,371.0 km</text>
  <text x="${pad.left + pw / 2}" y="${H - 12}" text-anchor="middle" font-size="12" font-weight="600" fill="#334155">Absolute Latitude |φ| (degrees)</text>
  <text x="18" y="${pad.top + ph / 2}" text-anchor="middle" font-size="12" font-weight="600" fill="#334155" transform="rotate(-90 18 ${pad.top + ph / 2})">Longitude-to-Latitude Span Ratio</text>
</svg>`;
  fs.writeFileSync(path.join(assetsDir, 'meridian_convergence.svg'), svg);
}

// 4. System Architecture Diagram SVG
function buildArchitectureDiagram() {
  const W = 820;
  const H = 430;
  const box = (x, y, w, h, title, sub, bg, border) => `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${bg}" stroke="${border}" stroke-width="1.8"/>
    <text x="${x + w / 2}" y="${y + 24}" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">${title}</text>
    <text x="${x + w / 2}" y="${y + 42}" text-anchor="middle" font-size="10.5" fill="#475569">${sub}</text>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="background:#ffffff;font-family:Inter,Segoe UI,Arial,sans-serif">
  <defs>
    <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569"/>
    </marker>
  </defs>
  <text x="${W / 2}" y="28" text-anchor="middle" font-size="16" font-weight="700" fill="#0f172a">Project Lunar Terra — Cloud-Native System Architecture</text>

  <rect x="20" y="48" width="230" height="355" rx="12" fill="#eff6ff" stroke="#93c5fd" stroke-width="1.5"/>
  <text x="135" y="70" text-anchor="middle" font-size="13" font-weight="700" fill="#1d4ed8">Frontend (React 18 + R3F)</text>
  ${box(35, 86, 200, 56, '3D Cover & Observatory', 'Three.js Starfield + GSAP Zoom', '#ffffff', '#60a5fa')}
  ${box(35, 158, 200, 56, 'Glassmorphism Auth', 'JWT Access/Refresh Rotation', '#ffffff', '#60a5fa')}
  ${box(35, 230, 200, 56, '50 km Square Map View', 'Pulsing Red Beacon (#FF3B30)', '#ffffff', '#60a5fa')}
  ${box(35, 302, 200, 56, 'Habitability & Timeline', 'Non-Living Top + 3-Epoch Strip', '#ffffff', '#60a5fa')}

  <rect x="290" y="48" width="240" height="355" rx="12" fill="#f0fdf4" stroke="#86efac" stroke-width="1.5"/>
  <text x="410" y="70" text-anchor="middle" font-size="13" font-weight="700" fill="#15803d">Backend (Node.js + Express)</text>
  ${box(308, 86, 204, 56, 'Auth & User Router', 'Bcrypt-12 + Rate Limiter', '#ffffff', '#4ade80')}
  ${box(308, 158, 204, 56, 'NasaImageryService', '1:1 Swath + WMTS Tile Mapping', '#ffffff', '#4ade80')}
  ${box(308, 230, 204, 56, 'PlanetaryMetricsService', '10 Coordinate-Only Parameters', '#ffffff', '#4ade80')}
  ${box(308, 302, 204, 56, 'HabitabilityService', 'Hazard Ranking + Biosignatures', '#ffffff', '#4ade80')}

  <rect x="570" y="48" width="230" height="355" rx="12" fill="#fefce8" stroke="#fde047" stroke-width="1.5"/>
  <text x="685" y="70" text-anchor="middle" font-size="13" font-weight="700" fill="#a16207">Data &amp; Spatial Cache</text>
  ${box(585, 100, 200, 64, 'L1 In-Memory Cache', '0.05° Buckets (0.0014 ms)', '#ffffff', '#facc15')}
  ${box(585, 194, 200, 64, 'L2 Dual-Mode DB', 'PostgreSQL / SQLite (0.1708 ms)', '#ffffff', '#facc15')}
  ${box(585, 288, 200, 64, 'NASA / USGS WMTS', 'LRO, MRO, MODIS, MESSENGER', '#ffffff', '#facc15')}

  <line x1="235" y1="186" x2="306" y2="114" stroke="#475569" stroke-width="1.6" marker-end="url(#arrow)"/>
  <line x1="235" y1="258" x2="306" y2="186" stroke="#475569" stroke-width="1.6" marker-end="url(#arrow)"/>
  <line x1="235" y1="268" x2="306" y2="258" stroke="#475569" stroke-width="1.6" marker-end="url(#arrow)"/>
  <line x1="235" y1="330" x2="306" y2="330" stroke="#475569" stroke-width="1.6" marker-end="url(#arrow)"/>

  <line x1="512" y1="258" x2="583" y2="132" stroke="#475569" stroke-width="1.6" marker-end="url(#arrow)"/>
  <line x1="512" y1="264" x2="583" y2="226" stroke="#475569" stroke-width="1.6" marker-end="url(#arrow)"/>
  <line x1="512" y1="186" x2="583" y2="320" stroke="#475569" stroke-width="1.6" marker-end="url(#arrow)"/>
</svg>`;
  fs.writeFileSync(path.join(assetsDir, 'system_architecture.svg'), svg);
}

buildSustainabilityChart();
buildCacheLatencyChart();
buildConvergenceChart();
buildArchitectureDiagram();
console.log('Generated 4 SVG assets in', assetsDir);
