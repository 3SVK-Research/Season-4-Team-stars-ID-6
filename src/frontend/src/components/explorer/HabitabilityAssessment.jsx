import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Dna,
  Home,
  Droplets,
  Sun,
  Activity,
  Layers,
  ChevronDown,
  ChevronUp,
  Flame,
  Radio,
  Sparkles,
  Info,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { planetApi } from '../../api/planetApi';

export default function HabitabilityAssessment({ body = 'moon', lat, lon }) {
  const [assessment, setAssessment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedSectorId, setExpandedSectorId] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const fetchHabitability = async () => {
      setLoading(true);
      try {
        const data = await planetApi.getHabitability(body, lat, lon);
        if (isMounted && data) {
          setAssessment(data);
        }
      } catch (err) {
        console.warn('Failed to fetch habitability assessment:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    if (lat !== undefined && lon !== undefined) {
      fetchHabitability();
    }

    return () => {
      isMounted = false;
    };
  }, [body, lat, lon]);

  if (loading) {
    return (
      <div className="w-full glass-panel p-6 border border-white/20 animate-pulse text-left">
        <div className="h-5 w-72 bg-white/10 rounded mb-4" />
        <div className="space-y-4">
          <div className="h-28 rounded-2xl bg-white/5 border border-white/10" />
          <div className="h-28 rounded-2xl bg-white/5 border border-white/10" />
        </div>
      </div>
    );
  }

  if (!assessment) return null;

  const {
    overallSuitabilityScore,
    scoreMax = 100,
    summary,
    sectors = [],
    livingThingsTelemetry,
  } = assessment;

  // Split sectors into non-living and viable habitat
  // User Requirement 1: "non living conditions places in that 50KM range should be shown at the top and the follow the other palces listing also based on these conditions"
  const nonLivingPlaces = sectors.filter((s) => s.type === 'non_living');
  const viableHabitatPlaces = sectors.filter((s) => s.type !== 'non_living');

  return (
    <div className="w-full flex flex-col gap-6 text-left animate-fade-in">
      {/* ============================================================== */}
      {/* 1. REGIONAL HABITABILITY SUMMARY BANNER */}
      {/* ============================================================== */}
      <div className="glass-panel p-6 sm:p-7 border border-white/20 shadow-[0_16px_50px_rgba(0,0,0,0.5)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-5 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-semibold flex items-center gap-1.5">
                <Home className="w-3.5 h-3.5" />
                <span>50 KM REGIONAL HABITAT & SUSTAINABLE DEVELOPMENT EVALUATION</span>
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Habitability Zoning & Environmental Settlement Assessment
            </h3>
            <p className="text-xs text-slate-300 font-sans mt-1 max-w-2xl leading-relaxed">
              {summary}
            </p>
          </div>

          {/* Regional Score Gauge */}
          <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/10 flex-shrink-0">
            <div className="text-right font-mono">
              <span className="text-[10px] uppercase text-slate-400 block font-semibold">
                Settlement Suitability
              </span>
              <div className="flex items-baseline gap-1 justify-end">
                <span className="text-3xl font-black text-white">{overallSuitabilityScore}</span>
                <span className="text-xs text-slate-400">/ {scoreMax}</span>
              </div>
            </div>
            <div className="w-14 h-14 rounded-full border-4 border-white/10 flex items-center justify-center relative">
              <div
                className="absolute inset-0 rounded-full border-4 border-emerald-400"
                style={{
                  clipPath: `polygon(0 0, 100% 0, 100% ${overallSuitabilityScore}%, 0 ${overallSuitabilityScore}%)`,
                }}
              />
              <span className="text-xs font-mono font-bold text-emerald-300">
                {overallSuitabilityScore}%
              </span>
            </div>
          </div>
        </div>

        {/* Quick Legend Bar */}
        <div className="pt-4 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
          <div className="flex items-center gap-4 text-slate-400 text-[11px]">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-[0_0_8px_#EF4444]" />
              <span>Non-Living Hazard Places ({nonLivingPlaces.length})</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10B981]" />
              <span>Viable Habitat Places ({viableHabitatPlaces.length})</span>
            </span>
          </div>

          <span className="px-2.5 py-1 rounded-md bg-white/5 text-[10px] text-slate-300">
            Sorting: Hostile / Non-Living Places Prioritized at Top
          </span>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. REQUIREMENT 1: NON-LIVING CONDITIONS PLACES (SHOWN AT TOP) */}
      {/* ============================================================== */}
      <div className="glass-panel p-6 sm:p-7 border border-red-500/30 shadow-[0_16px_50px_rgba(239,68,68,0.15)] bg-gradient-to-b from-red-950/20 to-black/40">
        <div className="flex items-center justify-between pb-4 border-b border-red-500/20 mb-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-red-500/20 border border-red-500/40 text-red-400">
              <ShieldAlert className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-red-500/30 text-red-200 border border-red-400/40">
                  TOP PRIORITY LISTING
                </span>
                <span className="text-xs font-mono text-red-300 uppercase tracking-widest font-semibold">
                  NON-LIVING CONDITION PLACES (50 KM RANGE)
                </span>
              </div>
              <h4 className="text-lg font-black text-white mt-0.5">
                Hostile & Uninhabitable Sectors (Shown First at the Top)
              </h4>
            </div>
          </div>

          <span className="hidden sm:inline-block px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-xs font-mono text-red-300">
            {nonLivingPlaces.length} Critical Hazard Sectors Flagged
          </span>
        </div>

        {/* Non-Living Sectors Card List */}
        <div className="space-y-4">
          {nonLivingPlaces.map((sector) => {
            const isExpanded = expandedSectorId === sector.id;

            return (
              <div
                key={sector.id}
                className="rounded-2xl glass-panel-subtle border border-red-500/30 hover:border-red-400/50 transition-all p-5 bg-black/40"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-xl bg-red-500/15 border border-red-500/30 text-red-400 flex-shrink-0 mt-0.5">
                      <AlertTriangle className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h5 className="text-base font-bold text-white tracking-wide">
                          {sector.name}
                        </h5>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-red-500/20 text-red-300 border border-red-500/30">
                          {sector.category}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1 font-mono">
                        Threat Level: <strong className="text-red-400">{sector.threatLevel}</strong> • Offset: {sector.coordinates.offsetKm} km from target center
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setExpandedSectorId(isExpanded ? null : sector.id)}
                      className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-xs font-mono text-slate-200 flex items-center gap-1.5 transition-colors"
                    >
                      <span>{isExpanded ? 'Hide Hazard Audit' : 'Inspect Hazard Audit'}</span>
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Telemetry Micro-Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 pt-3 border-t border-white/10 text-[11px] font-mono">
                  <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-slate-400 block text-[10px]">Radiation Intensity:</span>
                    <span className="text-red-300 font-semibold">{sector.radiationExposure}</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-slate-400 block text-[10px]">Thermal Swing:</span>
                    <span className="text-amber-300 font-semibold">{sector.thermalRange}</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-slate-400 block text-[10px]">Ambient Pressure:</span>
                    <span className="text-sky-300 font-semibold">{sector.vacuumPressure}</span>
                  </div>
                </div>

                {/* Expanded In-Depth Non-Living Reasons */}
                {isExpanded && (
                  <div className="mt-4 pt-4 border-t border-red-500/20 text-xs space-y-3 animate-fade-in">
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-wider text-red-300 font-bold block mb-1.5">
                        Scientific Criteria Preventing Biological Life & Habitats:
                      </span>
                      <ul className="space-y-1.5 text-slate-300">
                        {sector.reasonsNonLiving.map((reason, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <XCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                            <span>{reason}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-200 font-mono text-[11px]">
                      <strong>NASA Exploration Directive:</strong> {sector.recommendation}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. VIABLE HABITAT & SUSTAINABLE DEVELOPMENT PLACES (FOLLOWING) */}
      {/* ============================================================== */}
      <div className="glass-panel p-6 sm:p-7 border border-emerald-500/30 shadow-[0_16px_50px_rgba(16,185,129,0.1)] bg-gradient-to-b from-emerald-950/20 to-black/40">
        <div className="flex items-center justify-between pb-4 border-b border-emerald-500/20 mb-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-mono text-emerald-300 uppercase tracking-widest font-semibold block">
                SUSTAINABLE SETTLEMENT CANDIDATES
              </span>
              <h4 className="text-lg font-black text-white mt-0.5">
                Viable Habitat & Sustainable Development Places
              </h4>
            </div>
          </div>

          <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-mono text-emerald-300">
            {viableHabitatPlaces.length} Candidate Sites Identified
          </span>
        </div>

        {/* Viable Habitat Sectors Card List */}
        <div className="space-y-4">
          {viableHabitatPlaces.map((sector) => {
            const isExpanded = expandedSectorId === sector.id;

            return (
              <div
                key={sector.id}
                className="rounded-2xl glass-panel-subtle border border-emerald-500/30 hover:border-emerald-400/50 transition-all p-5 bg-black/40"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex-shrink-0 mt-0.5">
                      <Home className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h5 className="text-base font-bold text-white tracking-wide">
                          {sector.name}
                        </h5>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          {sector.category}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1 font-mono">
                        Suitability Index: <strong className="text-emerald-400">{sector.suitabilityScore}/100</strong> • Distance: {sector.coordinates.offsetKm} km
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setExpandedSectorId(isExpanded ? null : sector.id)}
                      className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-xs font-mono text-slate-200 flex items-center gap-1.5 transition-colors"
                    >
                      <span>{isExpanded ? 'Hide Specs' : 'View Sustainable ISRU Data'}</span>
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Key Metrics Overview */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 pt-3 border-t border-white/10 text-[11px] font-mono">
                  <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-slate-400 block text-[10px]">Natural Radiation Protection:</span>
                    <span className="text-emerald-300 font-semibold">{sector.shielding}</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-slate-400 block text-[10px]">Thermal Environment:</span>
                    <span className="text-sky-300 font-semibold">{sector.thermalEnvironment}</span>
                  </div>
                </div>

                {/* Expanded Sustainable Development & ISRU Specs */}
                {isExpanded && (
                  <div className="mt-4 pt-4 border-t border-emerald-500/20 text-xs space-y-3 animate-fade-in">
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-300 font-bold block mb-2">
                        Sustainable Colony Development & In-Situ Resource Utilization (ISRU):
                      </span>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-slate-300 font-mono text-[11px]">
                        {Object.entries(sector.sustainableDevelopment).map(([key, val]) => (
                          <div key={key} className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                            <span className="text-slate-400 capitalize block text-[10px]">
                              {key.replace(/([A-Z])/g, ' $1')}:
                            </span>
                            <span className="text-white font-semibold">{val}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 font-mono text-[11px]">
                      <strong>Habitat Engineering Assessment:</strong> {sector.recommendation}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ============================================================== */}
      {/* 4. REQUIREMENT 2: LIVING THINGS & ASTROBIOLOGY TELEMETRY TRACKER */}
      {/* ============================================================== */}
      {livingThingsTelemetry && (
        <div className="glass-panel p-6 sm:p-7 border border-sky-500/30 shadow-[0_16px_50px_rgba(56,189,248,0.15)] bg-gradient-to-b from-sky-950/20 to-black/40">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-sky-500/20 mb-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-sky-500/20 border border-sky-400/40 text-sky-400">
                <Dna className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-sky-500/25 text-sky-200 border border-sky-400/30">
                    ASTROBIOLOGY SENSOR SUITE
                  </span>
                  <span className="text-xs font-mono text-sky-300 uppercase tracking-widest font-semibold">
                    LIVING THINGS TELEMETRY TRACKER
                  </span>
                </div>
                <h4 className="text-lg font-black text-white mt-0.5">
                  Extraterrestrial Biosignature & Life Detection Surveillance
                </h4>
              </div>
            </div>

            {/* Biosignature Index Badge */}
            <div className="flex items-center gap-2">
              <span className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold border ${
                livingThingsTelemetry.detected
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                  : 'bg-slate-500/20 text-slate-300 border-slate-500/30'
              }`}>
                {livingThingsTelemetry.status}
              </span>
            </div>
          </div>

          {/* Living Things Telemetry Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
            <div className="p-3.5 rounded-2xl glass-panel-subtle border border-white/10">
              <div className="flex items-center gap-2 text-slate-400 text-xs font-mono mb-1">
                <Activity className="w-3.5 h-3.5 text-sky-400" />
                <span>Organic Carbon:</span>
              </div>
              <p className="text-xs font-bold text-white">
                {livingThingsTelemetry.organicCarbonConcentration}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl glass-panel-subtle border border-white/10">
              <div className="flex items-center gap-2 text-slate-400 text-xs font-mono mb-1">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span>Methane Spikes (CH₄):</span>
              </div>
              <p className="text-xs font-bold text-white">
                {livingThingsTelemetry.methanePlumeSpikes}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl glass-panel-subtle border border-white/10">
              <div className="flex items-center gap-2 text-slate-400 text-xs font-mono mb-1">
                <Droplets className="w-3.5 h-3.5 text-blue-400" />
                <span>Subsurface Brines:</span>
              </div>
              <p className="text-xs font-bold text-white">
                {livingThingsTelemetry.subsurfaceBrineHabitability}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl glass-panel-subtle border border-white/10">
              <div className="flex items-center gap-2 text-slate-400 text-xs font-mono mb-1">
                <Radio className="w-3.5 h-3.5 text-emerald-400" />
                <span>Extremophile Viability:</span>
              </div>
              <p className="text-xs font-bold text-white">
                {livingThingsTelemetry.microbialExtremophileSuitability}
              </p>
            </div>
          </div>

          {/* Active Biosignature Targets (If Mars) */}
          {livingThingsTelemetry.trackedBiosignatures && (
            <div className="mb-5 p-4 rounded-2xl bg-black/40 border border-white/10">
              <span className="text-xs font-mono font-bold text-white block mb-3">
                ROVER INSTRUMENT SPECTROMETRY LOGS:
              </span>
              <div className="space-y-2">
                {livingThingsTelemetry.trackedBiosignatures.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs font-mono gap-2"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-sky-400 animate-ping" />
                      <strong className="text-white">{item.name}</strong>
                    </div>
                    <span className="text-slate-400">{item.instrument}</span>
                    <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 font-bold border border-sky-400/30">
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Scientific Reality-Check Notice */}
          <div className="p-3.5 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-start gap-2.5 text-xs text-sky-200">
            <Info className="w-4 h-4 flex-shrink-0 mt-0.5 text-sky-400" />
            <p className="leading-relaxed">
              <strong>NASA Astrobiology Verification Protocol:</strong> {livingThingsTelemetry.scientificDisclaimer}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
