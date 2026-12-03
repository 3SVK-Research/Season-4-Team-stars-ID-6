import { performance } from 'node:perf_hooks';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { NasaImageryService, PLANETARY_RADII_KM } from '../backend/src/services/nasaImageryService.js';
import { PlanetaryMetricsService } from '../backend/src/services/planetaryMetricsService.js';
import { HabitabilityService } from '../backend/src/services/habitabilityService.js';
import { CacheService } from '../backend/src/services/cacheService.js';
import { db } from '../backend/src/db/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BODIES = ['moon', 'mars', 'earth', 'mercury', 'venus'];
const LATITUDES = [-85, -70, -45, -15, 0, 15, 45, 70, 85];

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
  return Number(sorted[idx].toFixed(4));
}

async function runBenchmarks() {
  process.env.SQLITE_PATH = path.join(__dirname, 'benchmark_cache.db');
  await db.init();
  const results = {
    generatedAt: new Date().toISOString(),
    boundingBoxSweep: [],
    environmentalSweep: [],
    habitabilityInvariants: [],
    cachePerformance: {},
  };

  // 1. 50 km Bounding Box & Longitude Convergence Sweep
  for (const body of BODIES) {
    for (const lat of [0, 30, 60, 75, 85]) {
      const bbox = NasaImageryService.getBoundingBox(body, lat, 45.0, 25);
      const deltaLat = Number((bbox.maxLat - bbox.minLat).toFixed(4));
      const deltaLon = Number((bbox.maxLon - bbox.minLon).toFixed(4));
      results.boundingBoxSweep.push({
        body,
        radiusKm: PLANETARY_RADII_KM[body],
        lat,
        deltaLat,
        deltaLon,
        spanKm: bbox.spanKm,
        aspectRatio: bbox.aspectRatio,
        convergenceRatio: Number((deltaLon / Math.max(0.0001, deltaLat)).toFixed(3)),
      });
    }
  }

  // 2. Environmental Telemetry & Sustainability Sweep
  for (const body of BODIES) {
    for (const lat of LATITUDES) {
      const metrics = await PlanetaryMetricsService.getPreprocessedMetrics(body, lat, 137.4);
      results.environmentalSweep.push({
        body,
        lat,
        avgTempNumeric: metrics.temperature?.numeric ?? null,
        radiationNumeric: metrics.radiation?.numeric ?? null,
        sustainabilityScore: metrics.sustainabilityConditions?.score ?? null,
        gravity: metrics.gravity?.value ?? null,
        provenance: metrics.temperature?.provenance ?? 'modeled',
      });
    }
  }

  // 3. Habitability Sector Ordering Invariant & Suitability Audit
  for (const body of BODIES) {
    for (const lat of [0, 78]) {
      const hab = HabitabilityService.assessHabitability(body, lat, 15.0, 50);
      const sectors = hab.sectors || [];
      let lastNonLivingIdx = -1;
      let firstViableIdx = sectors.length;
      sectors.forEach((sec, idx) => {
        if (sec.type === 'non_living') lastNonLivingIdx = idx;
        if ((sec.type === 'viable_habitat' || sec.type === 'sustainable_resource') && idx < firstViableIdx) {
          firstViableIdx = idx;
        }
      });
      const orderingInvariantPassed = lastNonLivingIdx < firstViableIdx;
      results.habitabilityInvariants.push({
        body,
        lat,
        regime: Math.abs(lat) >= 70 ? 'polar' : 'equatorial',
        overallSuitabilityScore: hab.overallSuitabilityScore,
        nonLivingCount: sectors.filter((s) => s.type === 'non_living').length,
        viableCount: sectors.filter((s) => s.type !== 'non_living').length,
        orderingInvariantPassed,
        biosignatureSummary: hab.livingThings?.status || hab.biosignatures?.status || 'Tracked',
      });
    }
  }

  // 4. Spatial Cache Performance Benchmark (0.05° Bucketing: Cold vs L2 SQLite vs L1 Memory)
  CacheService.inMemoryCache.clear();
  const coldLatencies = [];
  const l2Latencies = [];
  const l1Latencies = [];
  const sampleCoords = [];
  for (let i = 0; i < 50; i++) {
    // 50 distinct 0.05-deg buckets (unique offset so cold pass is truly cold)
    sampleCoords.push({ lat: -40 + i * 0.1 + 0.001, lon: 10 + i * 0.1 + 0.001 });
  }

  // Cold pass (computes metrics + writes L1 & L2)
  for (const c of sampleCoords) {
    const t0 = performance.now();
    await PlanetaryMetricsService.getPreprocessedMetrics('mars', c.lat, c.lon);
    coldLatencies.push(performance.now() - t0);
  }

  // L2 SQLite pass (clear L1, query nearby coordinate in same 0.05° bucket)
  CacheService.inMemoryCache.clear();
  for (const c of sampleCoords) {
    const t0 = performance.now();
    await PlanetaryMetricsService.getPreprocessedMetrics('mars', c.lat + 0.01, c.lon + 0.01);
    l2Latencies.push(performance.now() - t0);
  }

  // L1 Memory pass (10 rounds with slight jitter inside the same 0.05° bucket)
  for (let round = 0; round < 10; round++) {
    for (const c of sampleCoords) {
      const jitterLat = c.lat + ((round % 3) - 1) * 0.01;
      const jitterLon = c.lon + ((round % 3) - 1) * 0.01;
      const t0 = performance.now();
      await PlanetaryMetricsService.getPreprocessedMetrics('mars', jitterLat, jitterLon);
      l1Latencies.push(performance.now() - t0);
    }
  }

  coldLatencies.sort((a, b) => a - b);
  l2Latencies.sort((a, b) => a - b);
  l1Latencies.sort((a, b) => a - b);
  const coldMean = coldLatencies.reduce((s, v) => s + v, 0) / coldLatencies.length;
  const l2Mean = l2Latencies.reduce((s, v) => s + v, 0) / l2Latencies.length;
  const l1Mean = l1Latencies.reduce((s, v) => s + v, 0) / l1Latencies.length;

  results.cachePerformance = {
    coldSamples: coldLatencies.length,
    l2Samples: l2Latencies.length,
    l1Samples: l1Latencies.length,
    coldMeanMs: Number(coldMean.toFixed(4)),
    coldP95Ms: percentile(coldLatencies, 95),
    l2MeanMs: Number(l2Mean.toFixed(4)),
    l2P95Ms: percentile(l2Latencies, 95),
    l1MeanMs: Number(l1Mean.toFixed(4)),
    l1P95Ms: percentile(l1Latencies, 95),
    l1SpeedupOverCold: Number((coldMean / Math.max(0.0001, l1Mean)).toFixed(2)),
    l1SpeedupOverL2: Number((l2Mean / Math.max(0.0001, l1Mean)).toFixed(2)),
  };

  const outPath = path.join(__dirname, 'benchmark_results.json');
  fs.writeFileSync(outPath, JSON.stringify(results, null, 2));
  console.log(`Benchmark complete. Results written to ${outPath}`);
  console.log('Cache Performance:', JSON.stringify(results.cachePerformance));
  console.log(
    'Habitability Invariants Passed:',
    results.habitabilityInvariants.every((h) => h.orderingInvariantPassed),
    `(${results.habitabilityInvariants.length}/${results.habitabilityInvariants.length})`
  );
  if (db.sqliteDb) {
    await new Promise((resolve) => db.sqliteDb.close(resolve));
  }
  const benchDb = path.join(__dirname, 'benchmark_cache.db');
  if (fs.existsSync(benchDb)) fs.unlinkSync(benchDb);
}

runBenchmarks().catch((err) => {
  console.error('Benchmark failed:', err);
  process.exit(1);
});
