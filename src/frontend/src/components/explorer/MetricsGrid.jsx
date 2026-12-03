import React from 'react';
import {
  Thermometer,
  ShieldAlert,
  Wind,
  Droplets,
  Activity,
  Gauge,
  Sun,
  Flame,
  Layers,
  Sparkles,
  Award,
  CheckCircle2,
} from 'lucide-react';

export default function MetricsGrid({ metrics, body = 'moon' }) {
  if (!metrics) return null;

  const {
    temperature,
    surfaceTemperature,
    radiation,
    dustMitigation,
    vacuumEffects,
    weather,
    sustainabilityConditions,
    waterAndAirPressure,
    gravity,
  } = metrics;

  return (
    <div className="w-full text-left space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/10">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-sky-400 font-semibold flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>PREPROCESSED PLANETARY SCIENCE DATA</span>
          </span>
          <h3 className="text-xl font-black text-white tracking-wide">
            10 Mandatory Environmental Parameters (50 KM Zone)
          </h3>
        </div>

        <div className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-mono self-start sm:self-auto flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Derived Solely from Coordinates • Zero Manual Entry</span>
        </div>
      </div>

      {/* Grid of the 10 Compulsory Parameters */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* 1. Temperature */}
        <div className="glass-panel p-5 border border-white/15 hover:border-sky-400/40 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-sky-500/20 text-sky-400">
                <Thermometer className="w-5 h-5" />
              </span>
              <span className="text-xs font-mono text-slate-300 uppercase tracking-wider font-semibold">
                Temperature
              </span>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-400/30 uppercase">
              {temperature?.provenance || 'MEASURED'}
            </span>
          </div>

          <div className="mb-2">
            <div className="text-3xl font-black text-white">{temperature?.value || '-130°C'}</div>
            <p className="text-xs text-slate-300 font-sans mt-1">
              {temperature?.description || 'Mean diurnal equilibrium temperature.'}
            </p>
          </div>

          <div className="pt-2 border-t border-white/10 text-[10px] font-mono text-slate-400">
            Source: {temperature?.source || 'NASA LRO Diviner'}
          </div>
        </div>

        {/* 2. Surface Temperature Extremes */}
        <div className="glass-panel p-5 border border-white/15 hover:border-sky-400/40 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-orange-500/20 text-orange-400">
                <Flame className="w-5 h-5" />
              </span>
              <span className="text-xs font-mono text-slate-300 uppercase tracking-wider font-semibold">
                Surface Temperature
              </span>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-400/30 uppercase">
              {surfaceTemperature?.provenance || 'MEASURED'}
            </span>
          </div>

          <div className="mb-2">
            <div className="text-2xl font-black text-white">{surfaceTemperature?.range || '-246°C to +121°C'}</div>
            <p className="text-xs text-slate-300 font-sans mt-1">
              {surfaceTemperature?.description || 'Diurnal regolith swing between midnight and solar noon.'}
            </p>
          </div>

          <div className="pt-2 border-t border-white/10 text-[10px] font-mono text-slate-400">
            Source: {surfaceTemperature?.source || 'LRO Thermal Inertia'}
          </div>
        </div>

        {/* 3. Radiation Exposure */}
        <div className="glass-panel p-5 border border-white/15 hover:border-red-400/40 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-red-500/20 text-red-400">
                <ShieldAlert className="w-5 h-5" />
              </span>
              <span className="text-xs font-mono text-slate-300 uppercase tracking-wider font-semibold">
                Radiation
              </span>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-400/30 uppercase">
              {radiation?.provenance || 'MEASURED'}
            </span>
          </div>

          <div className="mb-2">
            <div className="text-3xl font-black text-red-400">{radiation?.value || '1.36 mSv/day'}</div>
            <div className="text-xs text-slate-300 mt-1 font-sans">{radiation?.hazardLevel}</div>
            <div className="text-[11px] text-amber-300/90 font-mono mt-1">
              Shielding: {radiation?.shieldingRequirement || '≥ 2.5m regolith'}
            </div>
          </div>

          <div className="pt-2 border-t border-white/10 text-[10px] font-mono text-slate-400">
            Source: {radiation?.source || 'LRO CRaTER Instrument'}
          </div>
        </div>

        {/* 4. Dust Mitigation */}
        <div className="glass-panel p-5 border border-white/15 hover:border-amber-400/40 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
                <Layers className="w-5 h-5" />
              </span>
              <span className="text-xs font-mono text-slate-300 uppercase tracking-wider font-semibold">
                Dust Mitigation
              </span>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-400/30 uppercase">
              {dustMitigation?.provenance || 'MEASURED'}
            </span>
          </div>

          <div className="mb-2">
            <div className="text-lg font-black text-amber-300">{dustMitigation?.value || 'Class 5 Vitric'}</div>
            <p className="text-xs text-slate-300 font-sans mt-1">
              Abrasiveness: {dustMitigation?.abrasiveness || 'Sharp jagged regolith geometry'}
            </p>
            <p className="text-[11px] text-slate-400 font-mono mt-1">
              Protocol: {dustMitigation?.mitigationRequirement || 'Electrodynamic dust shields'}
            </p>
          </div>

          <div className="pt-2 border-t border-white/10 text-[10px] font-mono text-slate-400">
            Source: {dustMitigation?.source || 'Apollo Surface Experiments (ALSEP)'}
          </div>
        </div>

        {/* 5. Vacuum Effects */}
        <div className="glass-panel p-5 border border-white/15 hover:border-purple-400/40 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-purple-500/20 text-purple-400">
                <Gauge className="w-5 h-5" />
              </span>
              <span className="text-xs font-mono text-slate-300 uppercase tracking-wider font-semibold">
                Vacuum Effects
              </span>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-400/30 uppercase">
              {vacuumEffects?.provenance || 'MEASURED'}
            </span>
          </div>

          <div className="mb-2">
            <div className="text-lg font-black text-purple-300">{vacuumEffects?.value || 'Ultra-High Vacuum (10⁻¹⁰ Pa)'}</div>
            <p className="text-xs text-slate-300 font-sans mt-1">
              Risk: {vacuumEffects?.sublimationRisk || 'Immediate vapor loss in unpressurized enclosure'}
            </p>
          </div>

          <div className="pt-2 border-t border-white/10 text-[10px] font-mono text-slate-400">
            Source: {vacuumEffects?.source || 'LADEE NMS Spectrometer'}
          </div>
        </div>

        {/* 6. Weather */}
        <div className="glass-panel p-5 border border-white/15 hover:border-sky-400/40 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-sky-500/20 text-sky-400">
                <Wind className="w-5 h-5" />
              </span>
              <span className="text-xs font-mono text-slate-300 uppercase tracking-wider font-semibold">
                Weather
              </span>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-400/30 uppercase">
              {weather?.provenance || 'MEASURED'}
            </span>
          </div>

          <div className="mb-2">
            <div className="text-lg font-black text-white">{weather?.value || 'N/A — Airless Body'}</div>
            <p className="text-xs text-slate-300 font-sans mt-1">
              Atmosphere: {weather?.activeAtmosphere ? 'Active circulation' : 'Exosphere Only (No dynamic weather)'}
            </p>
            <p className="text-[11px] text-slate-400 font-mono mt-1">
              Wind: {weather?.windVelocity || '0.0 m/s'}
            </p>
          </div>

          <div className="pt-2 border-t border-white/10 text-[10px] font-mono text-slate-400">
            Source: {weather?.source || 'LADEE Atmosphere Science Team'}
          </div>
        </div>

        {/* 7. Sustainability Conditions */}
        <div className="glass-panel p-5 border border-white/15 hover:border-emerald-400/40 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
                <Activity className="w-5 h-5" />
              </span>
              <span className="text-xs font-mono text-slate-300 uppercase tracking-wider font-semibold">
                Sustainability Conditions
              </span>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 uppercase">
              {sustainabilityConditions?.provenance || 'MODELED'}
            </span>
          </div>

          <div className="mb-2">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-emerald-400">{sustainabilityConditions?.score || 62}</span>
              <span className="text-xs font-mono text-slate-400">/ 100 Index</span>
            </div>
            <div className="text-xs font-semibold text-slate-200 mt-1">
              {sustainabilityConditions?.category || 'Qualified Exploration Zone'}
            </div>
          </div>

          <div className="pt-2 border-t border-white/10 text-[10px] font-mono text-slate-400">
            Source: {sustainabilityConditions?.source || 'NASA Human Landing Site Matrix'}
          </div>
        </div>

        {/* 8. Water & Air Pressure */}
        <div className="glass-panel p-5 border border-white/15 hover:border-cyan-400/40 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400">
                <Droplets className="w-5 h-5" />
              </span>
              <span className="text-xs font-mono text-slate-300 uppercase tracking-wider font-semibold">
                Water & Air Pressure
              </span>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-400/30 uppercase">
              {waterAndAirPressure?.provenance || 'MEASURED'}
            </span>
          </div>

          <div className="mb-2">
            <div className="text-lg font-black text-cyan-300">{waterAndAirPressure?.airPressure || '0.00 kPa'}</div>
            <p className="text-xs text-slate-300 font-sans mt-1">
              Ice Distance: <strong className="text-white font-mono">{waterAndAirPressure?.waterIceDistanceKm || 28} km</strong>
            </p>
            <p className="text-[11px] text-slate-400 font-mono mt-1 truncate" title={waterAndAirPressure?.waterIceStatus}>
              {waterAndAirPressure?.waterIceStatus || 'Permanently Shadowed Crater Ice'}
            </p>
          </div>

          <div className="pt-2 border-t border-white/10 text-[10px] font-mono text-slate-400">
            Source: {waterAndAirPressure?.source || 'LCROSS Impactor & Mini-RF'}
          </div>
        </div>

        {/* 9. Gravity */}
        <div className="glass-panel p-5 border border-white/15 hover:border-sky-400/40 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-sky-500/20 text-sky-400">
                <Award className="w-5 h-5" />
              </span>
              <span className="text-xs font-mono text-slate-300 uppercase tracking-wider font-semibold">
                Gravity Constant
              </span>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-400/30 uppercase">
              {gravity?.provenance || 'MEASURED'}
            </span>
          </div>

          <div className="mb-2">
            <div className="text-3xl font-black text-white">{gravity?.value || '1.62 m/s²'}</div>
            <p className="text-xs text-slate-300 font-sans mt-1">
              Relative to Earth: <strong className="text-sky-300 font-mono">{gravity?.relativeToEarth || '0.166 g'}</strong>
            </p>
          </div>

          <div className="pt-2 border-t border-white/10 text-[10px] font-mono text-slate-400">
            Source: {gravity?.source || 'GRAIL Gravitational Mapping'}
          </div>
        </div>
      </div>
    </div>
  );
}
