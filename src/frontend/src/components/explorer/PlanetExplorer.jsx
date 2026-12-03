import React, { useState, useEffect } from 'react';
import CoordinateForm from './CoordinateForm';
import SquareMapView from './SquareMapView';
import MetricsGrid from './MetricsGrid';
import TimelineStrip from './TimelineStrip';
import HabitabilityAssessment from './HabitabilityAssessment';
import GlassButton from '../ui/GlassButton';
import { ArrowLeft, Orbit, Compass, Sparkles, CheckCircle2, ShieldAlert } from 'lucide-react';
import { planetApi } from '../../api/planetApi';
import { sound } from '../../utils/soundEffects';

export default function PlanetExplorer({ body = 'moon', onBack }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Default coordinate initialization (e.g. Apollo 11 for Moon, Gale Crater for Mars)
  useEffect(() => {
    const defaultCoords = body === 'moon' ? { lat: 0.674, lon: 23.473 } : { lat: -4.58, lon: 137.44 };
    fetchCoordinates(defaultCoords);
  }, [body]);

  const fetchCoordinates = async ({ lat, lon }) => {
    setLoading(true);
    setError('');
    try {
      const res = await planetApi.exploreCoordinate(body, lat, lon);
      sound.playRadarPing();
      setData(res);
    } catch (err) {
      setError(err.message || 'Failed to acquire 50 km satellite swath data.');
    } finally {
      setLoading(false);
    }
  };

  const bodyTitle = body === 'moon' ? 'Moon / Luna Exploration' : 'Mars Exploration';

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
              {bodyTitle}
            </h2>
            <span className="text-[11px] font-mono text-sky-400">
              NASA 50 KM Orbital Swath & Preprocessed Telemetry
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-mono text-slate-300">
            Target Body: <strong className="text-white uppercase">{body}</strong>
          </span>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Coordinate Form (User Enters Latitude & Longitude ONLY) */}
      <CoordinateForm body={body} onQuery={fetchCoordinates} loading={loading} />

      {/* 50 KM Square Map View with Animated Red Pin */}
      {data && <SquareMapView data={data} />}

      {/* 10 Preprocessed Environmental Parameters */}
      {data?.metrics && <MetricsGrid metrics={data.metrics} body={body} />}

      {/* 3-Epoch Timeline: Past (-5y), Present, and AI-Simulated Future (+5y) */}
      {data?.coordinates && (
        <TimelineStrip
          body={body}
          lat={data.coordinates.latitude}
          lon={data.coordinates.longitude}
        />
      )}

      {/* Habitat & Sustainable Development Assessment (Non-Living First at Top + Life Tracker) */}
      {data?.coordinates && (
        <HabitabilityAssessment
          body={body}
          lat={data.coordinates.latitude}
          lon={data.coordinates.longitude}
        />
      )}
    </div>
  );
}
