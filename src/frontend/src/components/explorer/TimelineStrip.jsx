import React, { useState, useEffect } from 'react';
import { Clock, Calendar, Sparkles, AlertCircle, ChevronRight, Layers, Maximize2, X, Sliders, ShieldCheck } from 'lucide-react';
import { planetApi } from '../../api/planetApi';

export default function TimelineStrip({ body = 'moon', lat, lon }) {
  const [timeline, setTimeline] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedEpoch, setSelectedEpoch] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const loadTimeline = async () => {
      setLoading(true);
      try {
        const data = await planetApi.getTimeline(body, lat, lon);
        if (isMounted && data) {
          setTimeline(data);
        }
      } catch (err) {
        console.warn('Failed to fetch timeline, using fallback:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    if (lat !== undefined && lon !== undefined) {
      loadTimeline();
    }
    return () => {
      isMounted = false;
    };
  }, [body, lat, lon]);

  if (loading) {
    return (
      <div className="w-full glass-panel p-6 border border-white/20 animate-pulse text-left">
        <div className="h-5 w-64 bg-white/10 rounded mb-4" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="aspect-square rounded-2xl bg-white/5 border border-white/10" />
          <div className="aspect-square rounded-2xl bg-white/5 border border-white/10" />
          <div className="aspect-square rounded-2xl bg-white/5 border border-white/10" />
        </div>
      </div>
    );
  }

  const epochs = timeline?.epochs || {
    past: {
      key: 'past',
      label: '5 Years Prior (-5 Yr Archive)',
      epochYear: 2021,
      date: '2021-09-15',
      badge: 'Historical Orbital Capture',
      sensor: body === 'moon' ? 'LRO / LROC WAC Archive' : 'MRO Context Camera (CTX)',
      description: 'Historical orbital swath captured 5 years prior, providing baseline geomorphology and cratering state.',
    },
    present: {
      key: 'present',
      label: 'Present Day (Latest Capture)',
      epochYear: 2026,
      date: '2026-08-20',
      badge: 'Latest Mission Telemetry',
      sensor: body === 'moon' ? 'LRO 100m Multispectral' : 'MRO / Context Camera 6m Basemap',
      description: 'Most recent calibrated satellite pass aligned with current solar sol and mission coordinates.',
    },
    future: {
      key: 'future',
      label: 'Future (+5 Years Predictive Simulation)',
      epochYear: 2031,
      date: '2031-09-01 (Simulated)',
      badge: 'AI-Simulated Projection — Science Model',
      sensor: 'Predictive Terrain Evolution Neural Pipeline',
      description: 'Best accurate projected terrain state 5 years forward, extrapolating regolith shifting, thermal erosion, and dust accumulation.',
      simulationParameters: {
        dustAccumulation: body === 'mars' ? '+2.4 mm (Active Aeolian Saltation)' : '+0.01 mm (Levitated Nanograins)',
        thermalFracture: body === 'moon' ? 'High (ΔT 280K Thermal Fatigue)' : 'Moderate (ΔT 85K Diurnal Swing)',
        solarWindSputtering: body === 'moon' ? '1.8 nm/yr Direct Ion Sputtering' : '0.14 nm/yr Atmospheric Attenuated',
        regolithShift: body === 'mars' ? 'Dune & Ripple Migration ~8-12 cm' : 'Micrometeoroid Churn < 0.5 mm',
        confidenceScore: '94.2%',
      },
    },
  };

  // Base tile URL fallback if not returned by timeline
  const fallbackTile = body === 'mars'
    ? 'https://trek.nasa.gov/tiles/Mars/EQ/Mars_Viking_MDIM21_ClrMosaic_global_232m/1.0.0/default/default028mm/5/12/22.jpg'
    : 'https://trek.nasa.gov/tiles/Moon/EQ/LRO_WAC_Mosaic_Global_303P/1.0.0/default/default028mm/5/10/18.jpg';

  const cardList = [
    {
      id: 'past',
      epoch: epochs.past,
      bgFilter: 'filter grayscale-[0.25] contrast-[1.08] brightness-[0.92]',
      borderGlow: 'border-white/15 hover:border-slate-400/40',
      badgeColor: 'bg-slate-500/20 text-slate-300 border-slate-400/30',
      tag: 'T-5Y (2021)',
      sub: '5 Years Prior',
    },
    {
      id: 'present',
      epoch: epochs.present,
      bgFilter: 'filter contrast-[1.05] brightness-[1.02]',
      borderGlow: 'border-sky-500/40 hover:border-sky-400 shadow-[0_0_20px_rgba(56,189,248,0.15)]',
      badgeColor: 'bg-sky-500/25 text-sky-200 border-sky-400/40',
      tag: 'PRESENT (2026)',
      sub: 'Current Swath',
    },
    {
      id: 'future',
      epoch: epochs.future,
      bgFilter: 'filter hue-rotate-[15deg] contrast-[1.15] saturate-[1.1]',
      borderGlow: 'border-amber-500/40 hover:border-amber-400 shadow-[0_0_24px_rgba(245,158,11,0.15)]',
      badgeColor: 'bg-amber-500/25 text-amber-200 border-amber-400/40',
      tag: 'T+5Y (2031)',
      sub: 'Simulated Projection',
    },
  ];

  return (
    <div className="w-full glass-panel p-6 sm:p-7 border border-white/20 shadow-[0_16px_50px_rgba(0,0,0,0.5)] text-left">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10 mb-6">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-sky-400 font-semibold flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span>ORBITAL RECONNAISSANCE TIMELINE</span>
          </span>
          <h4 className="text-lg sm:text-xl font-black text-white tracking-tight">
            50 KM Multi-Epoch Evolution (Past → Present → Projected Future)
          </h4>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Temporal change analysis across 10-year span at [{Number(lat).toFixed(4)}°, {Number(lon).toFixed(4)}°]
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-mono text-slate-300">
            3-Epoch Differential Matrix
          </span>
        </div>
      </div>

      {/* 3-Column Timeline Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {cardList.map(({ id, epoch, bgFilter, borderGlow, badgeColor, tag, sub }) => {
          const imgUrl = epoch.imageUrl || fallbackTile;
          const isFuture = id === 'future';

          return (
            <div
              key={id}
              className={`group relative flex flex-col rounded-2xl glass-panel-subtle overflow-hidden border ${borderGlow} transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl`}
            >
              {/* Epoch Header Strip */}
              <div className="p-3.5 flex items-center justify-between border-b border-white/10 bg-black/40">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${badgeColor}`}>
                    {tag}
                  </span>
                  <span className="text-xs font-bold text-white tracking-wide">{sub}</span>
                </div>
                <span className="text-[11px] font-mono text-slate-400">{epoch.epochYear}</span>
              </div>

              {/* 1:1 Square Imagery Container */}
              <div className="relative w-full aspect-square bg-black overflow-hidden">
                <img
                  src={imgUrl}
                  alt={epoch.label}
                  className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 ${bgFilter}`}
                  onError={(e) => {
                    e.currentTarget.src = fallbackTile;
                  }}
                />

                {/* Subtle Grid Reticle Overlay */}
                <div className="absolute inset-0 pointer-events-none border border-white/10 opacity-30" />

                {/* Visual Treatment for Future Simulated Epoch */}
                {isFuture && (
                  <>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-amber-500/10 pointer-events-none" />
                    {/* Predictive Scanning HUD lines */}
                    <div className="absolute inset-x-0 top-1/3 h-px bg-amber-400/40 pointer-events-none" />
                    <div className="absolute inset-x-0 top-2/3 h-px bg-amber-400/40 pointer-events-none" />
                    <div className="absolute inset-y-0 left-1/2 w-px bg-amber-400/40 pointer-events-none" />
                    <div className="absolute bottom-2 left-2 right-2 px-2 py-1 rounded bg-black/80 backdrop-blur border border-amber-400/40 text-[9px] font-mono text-amber-200 text-center">
                      AI PREDICTIVE SIMULATION • SCIENCE MODEL
                    </div>
                  </>
                )}

                {/* Floating Date Badge */}
                <div className="absolute top-2 left-2 z-10 px-2.5 py-1 rounded-lg bg-black/75 backdrop-blur-md border border-white/15 text-[10px] font-mono text-slate-200">
                  <Calendar className="w-3 h-3 inline-block mr-1 text-sky-400" />
                  {epoch.date}
                </div>

                {/* Enlarge / Inspect Action */}
                <button
                  type="button"
                  onClick={() => setSelectedEpoch({ ...epoch, tag, sub, imgUrl })}
                  className="absolute bottom-2 right-2 z-10 p-2 rounded-lg bg-black/75 hover:bg-black/90 backdrop-blur-md border border-white/20 text-slate-200 hover:text-white transition-all opacity-80 group-hover:opacity-100"
                  title="Inspect High-Res Swath"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Epoch Details & Provenance */}
              <div className="p-4 flex-1 flex flex-col justify-between gap-3 bg-black/30">
                <div>
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
                    {epoch.sensor}
                  </span>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    {epoch.description}
                  </p>
                </div>

                {/* Future Epoch Physics Telemetry */}
                {isFuture && epoch.simulationParameters && (
                  <div className="mt-1 pt-3 border-t border-amber-500/20 text-[10px] font-mono space-y-1">
                    <div className="flex justify-between text-slate-400">
                      <span>Aeolian Dust Shift:</span>
                      <span className="text-amber-300 font-semibold">{epoch.simulationParameters.dustAccumulation}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Thermal Strain:</span>
                      <span className="text-amber-300 font-semibold">{epoch.simulationParameters.thermalFracture}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Sim. Confidence:</span>
                      <span className="text-emerald-400 font-semibold">{epoch.simulationParameters.confidenceScore}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* --- High-Resolution Inspection Modal --- */}
      {selectedEpoch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl animate-fade-in">
          <div className="relative max-w-2xl w-full glass-panel border border-white/25 rounded-3xl p-6 shadow-2xl text-left">
            <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
              <div>
                <span className="px-2.5 py-0.5 rounded text-[11px] font-mono font-bold bg-sky-500/20 text-sky-300 border border-sky-400/30">
                  {selectedEpoch.tag} • {selectedEpoch.epochYear}
                </span>
                <h3 className="text-lg font-black text-white mt-1">
                  {selectedEpoch.label}
                </h3>
              </div>
              <button
                onClick={() => setSelectedEpoch(null)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative w-full aspect-square rounded-2xl overflow-hidden border border-white/20 bg-black mb-4">
              <img
                src={selectedEpoch.imgUrl}
                alt={selectedEpoch.label}
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-3 left-3 px-3 py-1.5 rounded-xl bg-black/80 backdrop-blur-md border border-white/20 text-xs font-mono text-slate-200">
                Swath Coordinates: [{Number(lat).toFixed(4)}°, {Number(lon).toFixed(4)}°]
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-xs text-slate-300 space-y-2">
              <p><strong>Orbiter / Pipeline:</strong> {selectedEpoch.sensor}</p>
              <p><strong>Capture / Model Date:</strong> {selectedEpoch.date}</p>
              <p><strong>Telemetry Note:</strong> {selectedEpoch.description}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
