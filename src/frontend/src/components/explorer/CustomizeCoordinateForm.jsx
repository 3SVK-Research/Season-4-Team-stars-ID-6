import React, { useState } from 'react';
import GlassInput from '../ui/GlassInput';
import GlassButton from '../ui/GlassButton';
import { MapPin, Navigation, Search, Globe, Sparkles, Orbit, Compass } from 'lucide-react';

const PLANET_PRESETS = {
  earth: [
    { name: 'NASA Kennedy Space Center', lat: 28.5721, lon: -80.648, desc: 'Cape Canaveral Launch Complex' },
    { name: 'Grand Canyon Colorado Basin', lat: 36.1069, lon: -112.1129, desc: 'Erosional geological strata' },
    { name: 'Mauna Kea Astronomical Observatory', lat: 19.8206, lon: -155.4681, desc: 'High-altitude volcanic summit' },
  ],
  moon: [
    { name: 'Shackleton Crater (South Pole)', lat: -89.9, lon: 0.0, desc: 'Permanently Shadowed Water Ice' },
    { name: 'Apollo 11 Tranquility Base', lat: 0.674, lon: 23.473, desc: 'Historic Mare Basalt Landing' },
  ],
  mars: [
    { name: 'Jezero Crater (Perseverance)', lat: 18.38, lon: 77.58, desc: 'Fluvial delta biosignature site' },
    { name: 'Olympus Mons Shield Caldera', lat: 18.65, lon: -133.8, desc: 'Solar System largest shield volcano' },
  ],
  mercury: [
    { name: 'Caloris Basin Center', lat: 30.5, lon: -160.2, desc: 'Massive impact multi-ring basin' },
    { name: 'Discovery Rupes Fault Scarp', lat: -56.3, lon: -38.3, desc: 'Tectonic planetary contraction cliff' },
  ],
  venus: [
    { name: 'Maxwell Montes High Summit', lat: 65.2, lon: 3.3, desc: '11 km high peak with pyrite radar frost' },
    { name: 'Maat Mons Volcano Caldera', lat: 0.5, lon: 194.6, desc: 'Active 8 km volcanic shield' },
  ],
};

export default function CustomizeCoordinateForm({ onQuery, loading = false }) {
  const [planet, setPlanet] = useState('earth');
  const [customPlanetName, setCustomPlanetName] = useState('');
  const [lat, setLat] = useState('28.5721');
  const [lon, setLon] = useState('-80.6480');
  const [error, setError] = useState('');

  const activePlanetKey = planet === 'other'
    ? (customPlanetName.trim().toLowerCase() || 'earth')
    : planet;

  const currentPresets = PLANET_PRESETS[activePlanetKey] || [];

  const handlePlanetChange = (newPlanet) => {
    setPlanet(newPlanet);
    setError('');
    if (newPlanet !== 'other' && PLANET_PRESETS[newPlanet]?.[0]) {
      const p = PLANET_PRESETS[newPlanet][0];
      setLat(p.lat.toString());
      setLon(p.lon.toString());
    }
  };

  const handleApplyPreset = (p) => {
    setLat(p.lat.toString());
    setLon(p.lon.toString());
    onQuery({ body: activePlanetKey, lat: p.lat, lon: p.lon });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const targetBody = planet === 'other' ? customPlanetName.trim().toLowerCase() : planet;
    if (!targetBody) {
      setError('Please specify a planet or celestial body name.');
      return;
    }

    const latNum = parseFloat(lat);
    const lonNum = parseFloat(lon);

    if (isNaN(latNum) || latNum < -90 || latNum > 90) {
      setError('Latitude must be a valid number between -90.0° and +90.0°.');
      return;
    }

    if (isNaN(lonNum) || lonNum < -180 || lonNum > 180) {
      setError('Longitude must be a valid number between -180.0° and +180.0°.');
      return;
    }

    onQuery({ body: targetBody, lat: latNum, lon: lonNum });
  };

  return (
    <div className="w-full glass-panel p-6 sm:p-7 border border-white/20 shadow-[0_16px_50px_rgba(0,0,0,0.5)] text-left">
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        {/* Title */}
        <div className="pb-4 border-b border-white/10">
          <span className="text-[10px] font-mono uppercase tracking-widest text-sky-400 font-semibold flex items-center gap-1.5 mb-1">
            <Orbit className="w-3.5 h-3.5" />
            <span>CUSTOM CELESTIAL RECONNAISSANCE</span>
          </span>
          <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            Multi-Planet 50 KM Orbital Survey & Telemetry Acquisition
          </h3>
          <p className="text-xs text-slate-300 font-sans mt-0.5">
            Specify any planetary body and coordinates. Satellite imagery, 6 preprocessed parameters, timelines, and habitability rankings are computed automatically.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/20 border border-red-500/30 text-red-200 text-xs font-mono">
            {error}
          </div>
        )}

        {/* Planet Selection Strip */}
        <div>
          <label className="text-xs font-mono uppercase text-slate-300 block mb-2 font-semibold">
            1. Select Celestial Body / Planet Name:
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
            {[
              { id: 'earth', name: 'Earth', desc: '1.0g · 101 kPa' },
              { id: 'moon', name: 'Moon', desc: '0.17g · Vacuum' },
              { id: 'mars', name: 'Mars', desc: '0.38g · 610 Pa' },
              { id: 'mercury', name: 'Mercury', desc: '0.38g · Scorched' },
              { id: 'venus', name: 'Venus', desc: '0.90g · 93 atm' },
              { id: 'other', name: 'Other...', desc: 'Custom Planet' },
            ].map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => handlePlanetChange(b.id)}
                className={`p-3 rounded-2xl border text-left transition-all ${
                  planet === b.id
                    ? 'bg-sky-500/25 border-sky-400 text-white shadow-[0_0_20px_rgba(56,189,248,0.25)]'
                    : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
                }`}
              >
                <span className="text-xs font-bold block text-white">{b.name}</span>
                <span className="text-[10px] font-mono opacity-70 block mt-0.5">{b.desc}</span>
              </button>
            ))}
          </div>

          {/* Custom Planet Input if 'other' is selected */}
          {planet === 'other' && (
            <div className="mt-3">
              <GlassInput
                label="Enter Custom Celestial Body / Planet Name"
                icon={Globe}
                type="text"
                placeholder="e.g. Titan, Europa, Ganymede, Ceres..."
                value={customPlanetName}
                onChange={(e) => setCustomPlanetName(e.target.value)}
                required
              />
            </div>
          )}
        </div>

        {/* Latitude & Longitude Inputs */}
        <div>
          <label className="text-xs font-mono uppercase text-slate-300 block mb-2 font-semibold">
            2. Enter Target Coordinates (Latitude & Longitude):
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <GlassInput
              label="Latitude (-90.0° to +90.0°)"
              icon={MapPin}
              type="number"
              step="any"
              placeholder="e.g. 28.5721"
              value={lat}
              onChange={(e) => setLat(e.target.value)}
              required
            />
            <GlassInput
              label="Longitude (-180.0° to +180.0°)"
              icon={Navigation}
              type="number"
              step="any"
              placeholder="e.g. -80.6480"
              value={lon}
              onChange={(e) => setLon(e.target.value)}
              required
            />
          </div>
        </div>

        {/* Featured Landmark Presets */}
        {currentPresets.length > 0 && (
          <div>
            <span className="text-[11px] font-mono text-slate-400 block mb-2">
              FEATURED {activePlanetKey.toUpperCase()} LANDMARK PRESETS:
            </span>
            <div className="flex flex-wrap gap-2">
              {currentPresets.map((p, idx) => (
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
        )}

        {/* Action Button */}
        <div>
          <GlassButton
            type="submit"
            loading={loading}
            variant="primary"
            icon={Search}
            className="w-full py-4 text-sm font-bold tracking-wide shadow-[0_4px_24px_rgba(37,99,235,0.4)]"
          >
            Acquire 50 KM {activePlanetKey.toUpperCase()} Satellite Swath & Preprocessed Telemetry
          </GlassButton>
        </div>
      </form>
    </div>
  );
}
