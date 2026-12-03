import React, { useState, useEffect } from 'react';
import GlassInput from '../ui/GlassInput';
import GlassButton from '../ui/GlassButton';
import { MapPin, Compass, Search, Sparkles, Navigation, Globe } from 'lucide-react';

export const MOON_PRESETS = [
  { name: 'Apollo 11 (Mare Tranquillitatis)', lat: 0.674, lon: 23.473, desc: 'First human lunar landing' },
  { name: 'Shackleton Crater (South Pole)', lat: -89.9, lon: 0.0, desc: 'Deep PSR water ice deposits' },
  { name: 'Tycho Crater (Impact Ray Basin)', lat: -43.31, lon: -11.36, desc: 'Prominent 85 km impact crater' },
  { name: 'Oceanus Procellarum', lat: 18.4, lon: -57.4, desc: 'Vast dark basaltic mare plain' },
];

export const MARS_PRESETS = [
  { name: 'Gale Crater (Curiosity Landing Site)', lat: -4.59, lon: 137.44, desc: 'Ancient lakebed & Mount Sharp' },
  { name: 'Jezero Crater (Perseverance Rover)', lat: 18.38, lon: 77.58, desc: 'River delta with biosignature targets' },
  { name: 'Olympus Mons Caldera', lat: 18.65, lon: -133.8, desc: 'Largest shield volcano in Solar System' },
  { name: 'Valles Marineris (Grand Canyon)', lat: -13.9, lon: -59.2, desc: '4000 km tectonic rift system' },
  { name: 'Korolev Crater (Water-Ice Sheet)', lat: 72.8, lon: 164.5, desc: '2200 km³ circular ice mound' },
];

export default function CoordinateForm({ body = 'moon', onQuery, loading = false }) {
  const isMars = body.toLowerCase() === 'mars';
  const presets = isMars ? MARS_PRESETS : MOON_PRESETS;

  const [lat, setLat] = useState(isMars ? '-4.59' : '0.674');
  const [lon, setLon] = useState(isMars ? '137.44' : '23.473');
  const [error, setError] = useState('');

  // Update initial coordinates when target body switches
  useEffect(() => {
    if (isMars) {
      setLat('-4.59');
      setLon('137.44');
    } else {
      setLat('0.674');
      setLon('23.473');
    }
    setError('');
  }, [body, isMars]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const latitude = parseFloat(lat);
    const longitude = parseFloat(lon);

    if (isNaN(latitude) || latitude < -90 || latitude > 90) {
      setError('Latitude must be between -90.0° and +90.0°');
      return;
    }
    if (isNaN(longitude) || longitude < -180 || longitude > 180) {
      setError('Longitude must be between -180.0° and +180.0°');
      return;
    }

    onQuery({ lat: latitude, lon: longitude });
  };

  const handleApplyPreset = (preset) => {
    setLat(preset.lat.toString());
    setLon(preset.lon.toString());
    setError('');
    onQuery({ lat: preset.lat, lon: preset.lon });
  };

  return (
    <div className="w-full glass-panel p-6 sm:p-8 border border-white/20 shadow-[0_16px_40px_rgba(0,0,0,0.4)] text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10 mb-6">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-sky-400 font-semibold flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5" />
            <span>Target Coordinates Required</span>
          </span>
          <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            50 KM {body.toUpperCase()} Satellite Swath Acquisition
          </h3>
        </div>

        <div className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[11px] font-mono text-slate-300 self-start sm:self-auto">
          <span>Zero manual entry: Lat/Lon derives all 10 science fields</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {error && (
          <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <GlassInput
            label="Target Latitude (Degrees -90° to +90°)"
            icon={MapPin}
            type="number"
            step="any"
            placeholder={isMars ? 'e.g. -4.5895' : 'e.g. 0.67408'}
            value={lat}
            onChange={(e) => setLat(e.target.value)}
            required
          />

          <GlassInput
            label="Target Longitude (Degrees -180° to +180°)"
            icon={Navigation}
            type="number"
            step="any"
            placeholder={isMars ? 'e.g. 137.4417' : 'e.g. 23.47297'}
            value={lon}
            onChange={(e) => setLon(e.target.value)}
            required
          />
        </div>

        {/* Target Landmark Presets for Moon or Mars */}
        <div className="pt-2">
          <span className="text-[11px] font-mono text-slate-400 block mb-2">
            FEATURED {body.toUpperCase()} LANDMARK PRESETS:
          </span>
          <div className="flex flex-wrap gap-2">
            {presets.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleApplyPreset(p)}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-xs font-sans text-slate-200 hover:text-white transition-all text-left"
              >
                <span className="font-semibold block">{p.name}</span>
                <span className="text-[10px] text-slate-400 font-mono">
                  {p.lat}°, {p.lon}°
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="pt-2">
          <GlassButton
            type="submit"
            variant="primary"
            loading={loading}
            icon={Search}
            className="w-full py-3.5 text-sm font-bold tracking-wide shadow-[0_4px_24px_rgba(37,99,235,0.4)]"
          >
            Acquire 50 KM {body.toUpperCase()} Satellite Imagery & Telemetry
          </GlassButton>
        </div>
      </form>
    </div>
  );
}
