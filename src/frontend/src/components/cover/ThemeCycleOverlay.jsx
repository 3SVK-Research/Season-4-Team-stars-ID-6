import React, { useEffect, useState } from 'react';
import { Rocket, ArrowDownToDot, Compass, Bot, FlaskConical, Mountain, Play, Pause } from 'lucide-react';

export const THEMES = [
  {
    id: 'launch',
    label: 'Launch',
    icon: Rocket,
    tag: 'T-00:00:00 / ORBITAL INSERTION',
    desc: 'High-thrust booster separation and telemetry satellite orbital trajectory tracking.',
    stats: 'Delta-V: 9.4 km/s • Max-Q: 32 kPa • Trajectory: Polar LEO',
  },
  {
    id: 'landing',
    label: 'Landing',
    icon: ArrowDownToDot,
    tag: 'EDL SEQUENCE / TERMINAL DESCENT',
    desc: 'Autonomous supersonic retro-propulsion and sky-crane soft touchdown alignment.',
    stats: 'Descent Rate: 0.75 m/s • Terrain Radar: Locked • Hazard Divert: Active',
  },
  {
    id: 'exploring',
    label: 'Exploring',
    icon: Compass,
    tag: 'SURFACE RECONNAISSANCE',
    desc: 'Extravehicular location scanning and multi-spectral habitat boundary surveying.',
    stats: 'Scan Radius: 50 km • Terrain Bounding: 1:1 Square • Optical Grid: 0.05°',
  },
  {
    id: 'rover_mobility',
    label: 'Rover Mobility',
    icon: Bot,
    tag: 'AUTONOMOUS NAVIGATION',
    desc: 'Rocker-bogie suspension traversal across sand ripples and steep regolith slopes.',
    stats: 'Max Incline: 30° • Slip Ratio: 4.2% • Pathfinding: AI Visual Odometry',
  },
  {
    id: 'soil_chemistry',
    label: 'Soil Chemistry',
    icon: FlaskConical,
    tag: 'SPECTRAL REGOLITH ANALYSIS',
    desc: 'Laser-induced breakdown spectroscopy measuring perchlorates, silicates, and hydration.',
    stats: 'Hydration: 1.8 wt% • Ferric Oxide: 18.2% • Regolith Abrasiveness: Class 4',
  },
  {
    id: 'geology',
    label: 'Geology',
    icon: Mountain,
    tag: 'STRATIGRAPHIC PROFILING',
    desc: 'Subsurface radar sounding and structural fault mapping across ancient impact basins.',
    stats: 'Crater Basin Depth: 1.4 km • Basaltic Bedrock: Detected • Seismic Flux: 0.02',
  },
];

export default function ThemeCycleOverlay({ activeThemeIndex, onSelectTheme }) {
  const [isAutoCycling, setIsAutoCycling] = useState(true);

  useEffect(() => {
    if (!isAutoCycling) return;

    const interval = setInterval(() => {
      onSelectTheme((prev) => (prev + 1) % THEMES.length);
    }, 6000);

    return () => clearInterval(interval);
  }, [isAutoCycling, onSelectTheme]);

  const activeTheme = THEMES[activeThemeIndex] || THEMES[0];
  const IconComponent = activeTheme.icon;

  return (
    <div className="absolute inset-x-0 bottom-6 z-20 flex flex-col items-center px-4 pointer-events-none">
      {/* Active Theme Telemetry HUD Card */}
      <div className="pointer-events-auto max-w-xl w-full mb-4 glass-panel p-4 text-left border border-white/20 transition-all duration-500 transform hover:scale-[1.01]">
        <div className="flex items-center justify-between gap-3 mb-2">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-sky-500/20 text-sky-400 border border-sky-500/30">
              <IconComponent className="w-5 h-5 animate-pulse" />
            </span>
            <div>
              <span className="text-xs font-mono tracking-widest text-sky-400 uppercase font-semibold">
                {activeTheme.tag}
              </span>
              <h3 className="text-lg font-bold text-white tracking-wide">
                {activeTheme.label} Operations
              </h3>
            </div>
          </div>

          <button
            onClick={() => setIsAutoCycling(!isAutoCycling)}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono bg-white/10 hover:bg-white/20 text-slate-300 border border-white/15 transition-all"
            title={isAutoCycling ? 'Pause automatic cycle' : 'Resume automatic cycle'}
          >
            {isAutoCycling ? (
              <>
                <Pause className="w-3 h-3 text-amber-400" />
                <span>Auto</span>
              </>
            ) : (
              <>
                <Play className="w-3 h-3 text-emerald-400" />
                <span>Paused</span>
              </>
            )}
          </button>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed mb-2 font-sans">
          {activeTheme.desc}
        </p>

        <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-slate-400">
          <span>{activeTheme.stats}</span>
          <span className="text-sky-300 font-semibold">
            Theme {activeThemeIndex + 1} / {THEMES.length}
          </span>
        </div>
      </div>

      {/* 6 Theme Badges Bar */}
      <div className="pointer-events-auto flex flex-wrap justify-center items-center gap-2 p-1.5 glass-panel border border-white/15 max-w-3xl">
        {THEMES.map((theme, idx) => {
          const ThemeIcon = theme.icon;
          const isActive = idx === activeThemeIndex;

          return (
            <button
              key={theme.id}
              onClick={() => {
                onSelectTheme(idx);
                setIsAutoCycling(false);
              }}
              className={`flex items-center gap-2 px-3 py-2 rounded-full text-xs font-medium transition-all duration-300 ${
                isActive
                  ? 'bg-sky-500/30 text-white border border-sky-400/60 shadow-[0_0_16px_rgba(56,189,248,0.4)] scale-105'
                  : 'bg-white/5 hover:bg-white/15 text-slate-300 border border-transparent'
              }`}
            >
              <ThemeIcon className={`w-3.5 h-3.5 ${isActive ? 'text-sky-400' : 'text-slate-400'}`} />
              <span className="tracking-wide">{theme.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
