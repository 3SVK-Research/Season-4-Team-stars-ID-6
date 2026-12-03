import { describe, it, expect, vi, beforeEach } from 'vitest';
import { planetApi } from '../api/planetApi.js';

describe('planetApi — Client Fallback & Telemetry Contracts', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns all 5 supported celestial bodies when offline', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('Network offline'));
    const bodies = await planetApi.getBodies();
    expect(bodies).toHaveLength(5);
    expect(bodies.map((b) => b.id)).toEqual(['moon', 'mars', 'earth', 'mercury', 'venus']);
  });

  it('produces a strict 1:1 50 km square bounding box and red pulsing pin in fallback mode', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('Network offline'));
    const data = await planetApi.exploreCoordinate('moon', -89.5, 0.0);
    expect(data.success).toBe(true);
    expect(data.body).toBe('moon');
    expect(data.bbox.spanKm).toBe(50);
    expect(data.bbox.aspectRatio).toBe('1:1');
    expect(data.imagery.aspectRatio).toBe('1:1');
    expect(data.coordinates.pin.color).toBe('#FF3B30');
  });

  it('returns null gracefully when timeline or habitability endpoints are unreachable', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('Network offline'));
    const timeline = await planetApi.getTimeline('mars', -4.5, 137.4);
    const habitability = await planetApi.getHabitability('mars', -4.5, 137.4);
    expect(timeline).toBeNull();
    expect(habitability).toBeNull();
  });
});
