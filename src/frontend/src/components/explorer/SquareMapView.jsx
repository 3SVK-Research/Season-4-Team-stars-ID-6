import React, { useState } from 'react';
import { Crosshair, Eye, Compass, Layers, ShieldCheck, MapPin, Scan, Radio } from 'lucide-react';

/**
 * AAA NASA Orbital Reconnaissance 50 KM Square Map View
 * Features:
 * - Strict 1:1 square aspect ratio
 * - Compulsory pulsing red pin marker (#FF3B30) with multi-ring shockwave radar pulses
 * - Vertical continuous LiDAR laser sweep scanning line across satellite swath
 * - Aerospace HUD reticles, elevation scale bar, and dynamic orbital telemetry badges
 */
export default function SquareMapView({ data }) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [showLidarSweep, setShowLidarSweep] = useState(true);

  if (!data) return null;

  const { coordinates, bbox, imagery, body } = data;
  const lat = coordinates.latitude;
  const lon = coordinates.longitude;
  const tileUrl = imagery?.tileUrl;

  const formatCoord = (val, isLat) => {
    const num = Math.abs(val);
    const dir = isLat ? (val >= 0 ? 'N' : 'S') : (val >= 0 ? 'E' : 'W');
    return `${num.toFixed(4)}° ${dir}`;
  };

  return (
    <div className="w-full glass-panel p-6 border border-white/20 shadow-[0_16px_50px_rgba(0,0,0,0.5)] text-left">
      {/* Header Bar with Telemetry Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10 mb-4">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-sky-400 font-semibold flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5 text-sky-400 animate-pulse" />
            <span>NASA ORBITAL RECONNAISSANCE · 50 KM SWATH</span>
          </span>
          <h4 className="text-xl font-bold text-white tracking-wide">
            50 KM Square Satellite Swath
          </h4>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono">
          <button
            onClick={() => setShowLidarSweep(!showLidarSweep)}
            className={`px-3 py-1 rounded-full border transition-all flex items-center gap-1.5 ${
              showLidarSweep
                ? 'bg-sky-500/20 text-sky-300 border-sky-400/50 shadow-[0_0_12px_rgba(56,189,248,0.3)]'
                : 'bg-white/5 text-slate-400 border-white/10'
            }`}
          >
            <Scan className="w-3.5 h-3.5" />
            <span>LiDAR Sweep: {showLidarSweep ? 'ACTIVE' : 'STANDBY'}</span>
          </button>
          <span className="px-2.5 py-1 rounded-full bg-white/10 text-slate-300 border border-white/10">
            Aspect: 1:1 Square
          </span>
        </div>
      </div>

      {/* Strict 1:1 Square Map Container */}
      <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-black/90 border border-white/20 shadow-2xl">
        {/* Orbital Satellite Image Tile */}
        {!imageError && tileUrl ? (
          <img
            src={tileUrl}
            alt={`${body} 50km satellite view at ${lat}, ${lon}`}
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageError(true)}
            className={`w-full h-full object-cover transition-opacity duration-700 ${
              imageLoaded ? 'opacity-100' : 'opacity-20'
            }`}
          />
        ) : (
          /* Procedural Radar Satellite Fallback if WMTS Tile is offline */
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-tr from-slate-900 via-slate-950 to-neutral-900 p-6 text-center">
            {/* Concentric distance radar rings */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-3/4 h-3/4 rounded-full border border-sky-500/20" />
              <div className="w-1/2 h-1/2 rounded-full border border-sky-500/25" />
              <div className="w-1/4 h-1/4 rounded-full border border-sky-500/30" />
              {/* 50 km boundary box */}
              <div className="absolute inset-8 border border-sky-400/20 border-dashed" />
            </div>
            <p className="text-xs text-slate-400 font-mono z-10">
              NASA WMTS Orbiter Grid Calibrated
            </p>
          </div>
        )}

        {/* --- High-Tech LiDAR Laser Scanning Wavefront (Vertical Continuous Loop) --- */}
        {showLidarSweep && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden z-25">
            {/* Sweeping laser line with gradient beam */}
            <div
              className="w-full h-32 absolute top-0 left-0 bg-gradient-to-b from-sky-400/0 via-sky-400/10 to-sky-400/30 border-b-2 border-sky-300 shadow-[0_4px_16px_rgba(56,189,248,0.6)]"
              style={{
                animation: 'lidarSweep 4.5s ease-in-out infinite alternate',
              }}
            />
            {/* Fine holographic coordinate raster scan lines */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(56,189,248,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(56,189,248,0.03)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none opacity-60" />
          </div>
        )}

        {/* --- Aerospace Corner Framing Brackets --- */}
        <div className="absolute top-3 left-3 w-6 h-6 border-t-2 border-l-2 border-sky-400/60 pointer-events-none z-20" />
        <div className="absolute top-3 right-3 w-6 h-6 border-t-2 border-r-2 border-sky-400/60 pointer-events-none z-20" />
        <div className="absolute bottom-3 left-3 w-6 h-6 border-b-2 border-l-2 border-sky-400/60 pointer-events-none z-20" />
        <div className="absolute bottom-3 right-3 w-6 h-6 border-b-2 border-r-2 border-sky-400/60 pointer-events-none z-20" />

        {/* --- Top Left HUD: Satellite Sensor Info --- */}
        <div className="absolute top-4 left-4 z-20 px-3 py-1.5 rounded-xl bg-black/75 backdrop-blur-md border border-white/15 text-[11px] font-mono text-slate-200">
          <span className="text-sky-400 font-bold block">{imagery?.mission || 'NASA Orbiter'}</span>
          <span className="text-slate-400 text-[10px]">{imagery?.instrument || '100m/px Multispectral Basemap'}</span>
        </div>

        {/* --- Top Right HUD: 50 KM Scale Bar --- */}
        <div className="absolute top-4 right-4 z-20 flex flex-col items-end gap-1">
          <div className="px-3 py-1.5 rounded-xl bg-black/75 backdrop-blur-md border border-white/15 text-right font-mono">
            <span className="text-xs font-bold text-white block">50 KM</span>
            <div className="w-24 h-1 bg-white/40 rounded-full mt-1 relative">
              <div className="absolute left-0 top-0 bottom-0 w-1/2 bg-sky-400 rounded-full" />
              <span className="absolute -top-3 left-0 text-[8px] text-slate-400">0</span>
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-[8px] text-slate-400">25</span>
              <span className="absolute -top-3 right-0 text-[8px] text-slate-400">50km</span>
            </div>
          </div>
        </div>

        {/* --- Center: Animated Pulsing Red Pin Marker with Radar Rings (#FF3B30) --- */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
          {/* Outermost Radiating Shockwave Ring */}
          <div
            className="absolute w-32 h-32 rounded-full border-2 border-red-500/35 animate-ping"
            style={{ animationDuration: '2.8s' }}
          />

          {/* Secondary Pulse Ring */}
          <div
            className="absolute w-20 h-20 rounded-full border border-red-500/55 animate-ping"
            style={{ animationDuration: '1.9s' }}
          />

          {/* Precision Circular Target Reticle */}
          <div className="absolute w-11 h-11 rounded-full border border-red-400/90 bg-red-500/15 shadow-[0_0_24px_rgba(255,59,48,0.8)]" />

          {/* Crosshair Lines */}
          <div className="absolute w-16 h-px bg-red-400/80" />
          <div className="absolute h-16 w-px bg-red-400/80" />

          {/* Center Red Beacon Core (#FF3B30) */}
          <div className="relative w-4 h-4 rounded-full bg-[#FF3B30] shadow-[0_0_16px_#FF3B30] border-2 border-white ring-4 ring-red-500/30" />

          {/* Hovering Coordinate Target Flag Badge */}
          <div className="absolute -top-9 px-2.5 py-0.5 rounded-md bg-black/90 backdrop-blur-md border border-red-500/60 text-[10px] font-mono text-red-200 tracking-wider whitespace-nowrap shadow-xl">
            TARGET: {formatCoord(lat, true)}, {formatCoord(lon, false)}
          </div>
        </div>

        {/* --- Bottom Left HUD: Bounding Coordinates --- */}
        <div className="absolute bottom-4 left-4 z-20 px-3 py-1.5 rounded-xl bg-black/75 backdrop-blur-md border border-white/15 text-[11px] font-mono text-slate-300">
          <div className="flex items-center gap-1.5 text-white font-bold">
            <MapPin className="w-3.5 h-3.5 text-[#FF3B30]" />
            <span>PIN: {formatCoord(lat, true)}, {formatCoord(lon, false)}</span>
          </div>
          <span className="text-[10px] text-slate-400 block mt-0.5">
            BBox: [{bbox?.minLat}°, {bbox?.minLon}°] to [{bbox?.maxLat}°, {bbox?.maxLon}°]
          </span>
        </div>

        {/* --- Bottom Right HUD: Compass & Date --- */}
        <div className="absolute bottom-4 right-4 z-20 flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/75 backdrop-blur-md border border-white/15 text-[11px] font-mono text-slate-300">
          <Compass className="w-4 h-4 text-sky-400 animate-spin" style={{ animationDuration: '24s' }} />
          <div>
            <span className="text-white block font-semibold">{imagery?.captureDate || '2026-08-20'}</span>
            <span className="text-[10px] text-slate-400">{imagery?.solarSol || 'LRO Mosaic 303P'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
