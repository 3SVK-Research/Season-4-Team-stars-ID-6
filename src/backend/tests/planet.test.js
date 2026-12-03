import { test, before, after, describe } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import app from '../src/app.js';
import { db } from '../src/db/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const testDbPath = path.resolve(__dirname, '../../data/test_planet.db');

describe('NASA Explorer — Step 5: NASA/USGS Data Service Layer & Cache Suite', () => {
  before(async () => {
    if (fs.existsSync(testDbPath)) {
      try { fs.unlinkSync(testDbPath); } catch (_) {}
    }
    await db.initSqlite(testDbPath);
  });

  after(async () => {
    await db.close();
    if (fs.existsSync(testDbPath)) {
      try { fs.unlinkSync(testDbPath); } catch (_) {}
    }
  });

  test('GET /api/bodies — should list all supported celestial exploration bodies', async () => {
    const res = await request(app).get('/api/bodies');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(Array.isArray(res.body.bodies));
    const ids = res.body.bodies.map((b) => b.id);
    assert.ok(ids.includes('moon'));
    assert.ok(ids.includes('mars'));
    assert.ok(ids.includes('earth'));
    assert.ok(ids.includes('mercury'));
    assert.ok(ids.includes('venus'));
  });

  test('GET /api/planet/moon/explore — should return 50 km square imagery & 10 compulsory metrics', async () => {
    const res = await request(app).get('/api/planet/moon/explore?lat=-3.01&lon=23.42');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.body, 'moon');

    // Bounding Box (50 km 1:1 square)
    assert.equal(res.body.bbox.spanKm, 50);
    assert.equal(res.body.bbox.aspectRatio, '1:1');
    assert.equal(res.body.imagery.aspectRatio, '1:1');
    assert.ok(res.body.imagery.tileUrl);
    assert.ok(res.body.imagery.captureDate);

    // Red Pin Marker Animation Metadata
    assert.equal(res.body.coordinates.pin.style, 'red_marker');
    assert.equal(res.body.coordinates.pin.animation, 'pulsing_beacon');
    assert.equal(res.body.coordinates.pin.color, '#FF3B30');

    // 10 Compulsory Preprocessed Metrics
    const m = res.body.metrics;
    assert.ok(m.temperature);
    assert.ok(m.surfaceTemperature);
    assert.ok(m.radiation);
    assert.ok(m.dustMitigation);
    assert.ok(m.vacuumEffects);
    assert.ok(m.weather);
    assert.ok(m.sustainabilityConditions);
    assert.ok(m.waterAndAirPressure);
    assert.ok(m.gravity);

    // Physical Moon facts
    assert.equal(m.gravity.value, '1.62 m/s²');
    assert.equal(m.vacuumEffects.pressurePa, 1e-10);
    assert.match(m.weather.value, /Airless/i);

    // Provenance tagging
    assert.ok(m.temperature.provenance);
    assert.ok(m.radiation.provenance);
  });

  test('GET /api/planet/mars/explore — should preprocess Gale Crater telemetry', async () => {
    // Gale Crater Curiosity coordinates: -4.58, 137.44
    const res = await request(app).get('/api/planet/mars/explore?lat=-4.58&lon=137.44');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.body, 'mars');

    const m = res.body.metrics;
    assert.equal(m.gravity.value, '3.71 m/s²');
    assert.ok(m.waterAndAirPressure.airPressureKpa > 0);
    assert.ok(m.weather.activeAtmosphere);
    assert.match(m.dustMitigation.value, /Suspension/i);
    assert.ok(m.sustainabilityConditions.score >= 0 && m.sustainabilityConditions.score <= 100);
  });

  test('Spatial Cache — subsequent nearby query should hit the 0.05° spatial cache', async () => {
    // Query near the exact coordinate (within 0.05 degrees, both bucket to 18.40)
    const res1 = await request(app).get('/api/planet/mars/explore?lat=18.41&lon=-77.51');
    assert.equal(res1.status, 200);

    // Second hit in same bucket
    const res2 = await request(app).get('/api/planet/mars/explore?lat=18.42&lon=-77.51');
    assert.equal(res2.status, 200);
    assert.equal(res2.body.cached, true);
  });

  test('Coordinate Validation — should reject invalid coordinate bounds', async () => {
    const resNoCoords = await request(app).get('/api/planet/moon/explore');
    assert.equal(resNoCoords.status, 400);
    assert.match(resNoCoords.body.error, /compulsory/i);

    const resBadLat = await request(app).get('/api/planet/moon/explore?lat=95.0&lon=0');
    assert.equal(resBadLat.status, 400);
    assert.match(resBadLat.body.error, /Latitude/i);

    const resBadBody = await request(app).get('/api/planet/jupiter/explore?lat=0&lon=0');
    assert.equal(resBadBody.status, 400);
    assert.match(resBadBody.body.error, /Unsupported/i);
  });

  test('GET /api/planet/:body/timeline — should return 3-epoch imagery (Past, Present, Simulated Future)', async () => {
    const res = await request(app).get('/api/planet/mars/timeline?lat=-4.58&lon=137.44');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(res.body.timeline.epochs.past);
    assert.ok(res.body.timeline.epochs.present);
    assert.ok(res.body.timeline.epochs.future);
    assert.match(res.body.timeline.epochs.future.badge, /AI-Simulated/i);
  });

  test('GET /api/planet/:body/habitability — should list non-living zones at TOP and track biosignatures', async () => {
    const res = await request(app).get('/api/planet/mars/habitability?lat=-4.59&lon=137.44&radius_km=50');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(res.body.assessment);

    const { sectors, livingThingsTelemetry } = res.body.assessment;
    assert.ok(sectors.length >= 3);

    // Requirement 1: Non-living condition places MUST be at the top of the sectors list
    assert.equal(sectors[0].type, 'non_living');
    assert.match(sectors[0].category, /NON-LIVING/i);
    assert.ok(sectors[0].reasonsNonLiving.length > 0);

    // Later sectors should contain viable habitat candidates
    const hasViableHabitat = sectors.some((s) => s.type === 'viable_habitat');
    assert.ok(hasViableHabitat);

    // Requirement 2: Astrobiology / Living Things Tracking
    assert.ok(livingThingsTelemetry);
    assert.ok(livingThingsTelemetry.organicCarbonConcentration);
    assert.ok(livingThingsTelemetry.methanePlumeSpikes);
    assert.ok(livingThingsTelemetry.scientificDisclaimer);
  });
});
