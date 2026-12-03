import React from 'react';
import { SlidersHorizontal, Globe, Layers, ArrowRight, ShieldCheck } from 'lucide-react';

export default function CustomizeCard({ onSelect }) {
  return (
    <div
      onClick={onSelect}
      className="group relative flex flex-col glass-panel p-6 border border-white/20 hover:border-purple-400/60 shadow-[0_16px_40px_rgba(0,0,0,0.4)] hover:shadow-[0_20px_50px_rgba(168,85,247,0.2)] transition-all duration-300 cursor-pointer overflow-hidden transform hover:-translate-y-1.5 text-left"
    >
      {/* Background radial highlight */}
      <div className="absolute top-0 right-0 w-44 h-44 bg-purple-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-purple-500/20 transition-all duration-500" />

      {/* Static Clean Celestial Visual Display (No Animation, per User Specification) */}
      <div className="relative w-full h-48 mb-4 rounded-2xl bg-black/40 border border-white/10 overflow-hidden flex flex-col items-center justify-center p-4">
        {/* Static Celestial Multi-Ring Graphic */}
        <div className="relative flex items-center justify-center">
          <div className="w-28 h-28 rounded-full border border-purple-400/30 flex items-center justify-center">
            <div className="w-20 h-20 rounded-full border border-purple-400/50 flex items-center justify-center">
              <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-700 flex items-center justify-center text-white shadow-[0_0_20px_rgba(168,85,247,0.4)]">
                <Globe className="w-6 h-6 text-purple-200" />
              </div>
            </div>
          </div>
          {/* Static orbital path line */}
          <div className="absolute w-36 h-12 border border-purple-300/20 rounded-[100%] rotate-[-25deg]" />
        </div>

        {/* Floating status tag */}
        <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-[10px] font-mono text-slate-300 flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-purple-400" />
          <span>MULTI-BODY ENGINE</span>
        </div>

        <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-purple-500/20 backdrop-blur-md border border-purple-400/40 text-[10px] font-mono text-purple-300">
          STATIC MODE
        </div>
      </div>

      {/* Card Info */}
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-2xl font-black tracking-wide text-white group-hover:text-purple-300 transition-colors">
          CUSTOMIZE
        </h3>
        <span className="text-xs font-mono px-2 py-0.5 rounded bg-white/10 text-slate-300">
          Any Body
        </span>
      </div>

      <p className="text-xs text-slate-300 font-sans leading-relaxed mb-4 flex-1">
        Select from Earth, Mercury, Venus, or custom planetary coordinate sets. Preprocesses terrain roughness, slope match calculations, air and soil moisture metrics, and geological composition.
      </p>

      {/* Telemetry pill specs */}
      <div className="grid grid-cols-2 gap-2 text-[11px] font-mono text-slate-300 mb-5 p-2.5 rounded-xl bg-white/5 border border-white/10">
        <div>
          <span className="text-slate-500 block text-[10px]">ANALYSIS ENGINE</span>
          <span>Roughness & Slope Match</span>
        </div>
        <div>
          <span className="text-slate-500 block text-[10px]">DATA SOURCES</span>
          <span>USGS DEM • CRISM • MDIS</span>
        </div>
      </div>

      {/* Action CTA */}
      <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs font-semibold text-purple-400 group-hover:text-purple-300">
        <span className="flex items-center gap-1.5">
          <SlidersHorizontal className="w-4 h-4" />
          <span>Configure Planetary Parameters</span>
        </span>
        <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1.5 transition-transform" />
      </div>
    </div>
  );
}
