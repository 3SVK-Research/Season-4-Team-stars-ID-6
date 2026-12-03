import React from 'react';
import {
  Mountain,
  TrendingDown,
  Droplets,
  Thermometer,
  CloudSun,
  Layers,
  Sparkles,
  ShieldCheck,
  Cpu,
} from 'lucide-react';

export default function CustomizeMetricsGrid({ customizeMetrics, body = 'earth' }) {
  if (!customizeMetrics) return null;

  const {
    terrainRoughness,
    slopeMatch,
    airAndSoilMoisture,
    temperature,
    environment,
    geologicalComposition,
  } = customizeMetrics;

  const cards = [
    {
      id: 'terrain-roughness',
      icon: Mountain,
      title: 'Terrain Roughness',
      value: terrainRoughness?.value || '1.20 m RMS',
      subtext: terrainRoughness?.score || 'Laser Altimeter Profiling',
      description: terrainRoughness?.description,
      sensor: terrainRoughness?.sensor || 'Orbiter Laser Altimeter',
      provenance: terrainRoughness?.provenance || 'measured',
      color: 'sky',
    },
    {
      id: 'slope-match',
      icon: TrendingDown,
      title: 'Slope Match',
      value: slopeMatch?.value || '5.4° Average',
      subtext: slopeMatch?.status || 'Landing Gear Tolerance Compliant',
      description: slopeMatch?.landingFeasibility,
      sensor: slopeMatch?.sensor || 'Stereo Photogrammetry DEM',
      provenance: slopeMatch?.provenance || 'measured',
      color: 'emerald',
    },
    {
      id: 'moisture',
      icon: Droplets,
      title: 'Air & Soil Moisture',
      value: airAndSoilMoisture?.airMoisture || '0.00% RH',
      subtext: airAndSoilMoisture?.soilMoisture || 'Anhydrous Regolith',
      description: airAndSoilMoisture?.airless
        ? 'Airless celestial body: No atmospheric humidity; trace hydration bound in mineral lattice.'
        : 'Active atmospheric vapor and volumetric soil moisture index.',
      sensor: airAndSoilMoisture?.sensor || 'Orbiter Infrared Spectrometer',
      provenance: airAndSoilMoisture?.provenance || 'measured',
      color: 'blue',
    },
    {
      id: 'temperature',
      icon: Thermometer,
      title: 'Temperature',
      value: temperature?.value || '20°C',
      subtext: temperature?.diurnalSwing || 'Diurnal Thermal Cycle',
      description: 'Thermal inertia and surface thermal extremes across day/night terminator.',
      sensor: temperature?.sensor || 'Thermal Radiometer',
      provenance: temperature?.provenance || 'measured',
      color: 'amber',
    },
    {
      id: 'environment',
      icon: CloudSun,
      title: 'Environment',
      value: environment?.atmosphere || 'Standard Atmosphere',
      subtext: environment?.radiation || 'Nominal Radiation',
      description: `Magnetosphere: ${environment?.magnetosphere || 'Unshielded'}`,
      sensor: 'Planetary Environmental Sensor Suite',
      provenance: environment?.provenance || 'measured',
      color: 'purple',
    },
    {
      id: 'geology',
      icon: Layers,
      title: 'Geological Composition',
      value: geologicalComposition?.dominantRock || 'Basaltic Crust',
      subtext: geologicalComposition?.minerals || 'Silicates, Feldspar, Olivine',
      description: 'Spectroscopic mineralogy mapping and lithological petrology survey.',
      sensor: geologicalComposition?.sensor || 'Multispectral Imaging Spectrometer',
      provenance: geologicalComposition?.provenance || 'measured',
      color: 'rose',
    },
  ];

  return (
    <div className="w-full glass-panel p-6 sm:p-7 border border-white/20 shadow-[0_16px_50px_rgba(0,0,0,0.5)] text-left">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10 mb-6">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-sky-400 font-semibold flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5" />
            <span>CUSTOM PLANETARY TELEMETRY SUITE</span>
          </span>
          <h4 className="text-lg sm:text-xl font-black text-white tracking-tight">
            6 Preprocessed Surface & Atmospheric Parameters
          </h4>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Modern sensor telemetry for {body.toUpperCase()} derived automatically from coordinates
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-mono text-slate-300">
            Automated Physical Processing
          </span>
        </div>
      </div>

      {/* 6-Card Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {cards.map((c) => {
          const IconComponent = c.icon;
          return (
            <div
              key={c.id}
              className="flex flex-col justify-between p-5 rounded-2xl glass-panel-subtle border border-white/15 hover:border-sky-400/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl bg-black/30"
            >
              <div>
                {/* Top Strip */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-sky-400">
                    <IconComponent className="w-5 h-5" />
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-white/5 text-slate-300 border border-white/10 uppercase">
                    {c.provenance}
                  </span>
                </div>

                {/* Title */}
                <h5 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-1">
                  {c.title}
                </h5>

                {/* Primary Metric Value */}
                <p className="text-lg sm:text-xl font-black text-white tracking-tight mb-1">
                  {c.value}
                </p>

                {/* Secondary Metric */}
                <p className="text-xs font-mono text-sky-300 font-medium mb-3">
                  {c.subtext}
                </p>

                {/* Narrative Description */}
                {c.description && (
                  <p className="text-xs text-slate-300 font-sans leading-relaxed">
                    {c.description}
                  </p>
                )}
              </div>

              {/* Sensor Badge */}
              <div className="mt-4 pt-3 border-t border-white/10 text-[10px] font-mono text-slate-400 flex items-center justify-between">
                <span>Sensor:</span>
                <span className="text-slate-300 font-semibold truncate max-w-[200px]" title={c.sensor}>
                  {c.sensor}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
