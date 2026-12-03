import React, { useState, useEffect } from 'react';
import CustomizeCoordinateForm from './CustomizeCoordinateForm';
import CustomizeMetricsGrid from './CustomizeMetricsGrid';
import SquareMapView from './SquareMapView';
import TimelineStrip from './TimelineStrip';
import HabitabilityAssessment from './HabitabilityAssessment';
import { ArrowLeft, Orbit, Sparkles, ShieldAlert } from 'lucide-react';
import { planetApi } from '../../api/planetApi';
import { sound } from '../../utils/soundEffects';

export default function CustomizeExplorer({ onBack }) {
  const [targetBody, setTargetBody] = useState('earth');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Default coordinate initialization (e.g. Kennedy Space Center on Earth)
  useEffect(() => {
    fetchTarget({ body: 'earth', lat: 28.5721, lon: -80.648 });
  }, []);

  const fetchTarget = async ({ body, lat, lon }) => {
    setLoading(true);
    setError('');
    setTargetBody(body);
    try {
      const res = await planetApi.exploreCoordinate(body, lat, lon);
      sound.playRadarPing();
      setData(res);
    } catch (err) {
      setError(err.message || 'Failed to acquire 50 km satellite swath data for customized target.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full flex flex-col gap-8 pb-16 animate-fade-in text-left">
      {/* Top Breadcrumb Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              sound.playClick();
              onBack();
            }}
            className="p-2 rounded-xl glass-panel-subtle hover:bg-white/15 text-slate-300 hover:text-white transition-colors flex items-center gap-2 text-xs font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Target Dashboards</span>
          </button>

          <span className="text-slate-500">•</span>

          <div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-wide uppercase">
              Custom Celestial Body Exploration
            </h2>
            <span className="text-[11px] font-mono text-sky-400">
              Multi-Planet 50 KM Orbital Survey & Modern Preprocessed Telemetry
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3.5 py-1 rounded-full bg-sky-500/20 border border-sky-400/40 text-xs font-mono text-sky-300">
            Active Target: <strong className="text-white uppercase">{targetBody}</strong>
          </span>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs flex items-center gap-2 font-mono">
          <ShieldAlert className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 1. Custom Coordinate & Planet Selection Form */}
      <CustomizeCoordinateForm onQuery={fetchTarget} loading={loading} />

      {/* 2. 50 KM Square Map View with Animated Pulsing Red Pin */}
      {data && <SquareMapView data={data} />}

      {/* 3. 6 Preprocessed Parameters (Terrain Roughness, Slope Match, Moisture, Temperature, Environment, Geological Composition) */}
      {data?.metrics?.customizeMetrics && (
        <CustomizeMetricsGrid
          customizeMetrics={data.metrics.customizeMetrics}
          body={targetBody}
        />
      )}

      {/* 4. 3-Epoch Timeline (Past -5y, Present, AI-Simulated Future +5y) */}
      {data?.coordinates && (
        <TimelineStrip
          body={targetBody}
          lat={data.coordinates.latitude}
          lon={data.coordinates.longitude}
        />
      )}

      {/* 5. Habitat & Sustainable Development Assessment (Non-Living First at Top + Life Tracker) */}
      {data?.coordinates && (
        <HabitabilityAssessment
          body={targetBody}
          lat={data.coordinates.latitude}
          lon={data.coordinates.longitude}
        />
      )}
    </div>
  );
}
