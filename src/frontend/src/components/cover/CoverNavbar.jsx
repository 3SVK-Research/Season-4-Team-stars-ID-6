import React, { useState, useEffect } from 'react';
import NasaLogo from '../ui/NasaLogo';
import { Lock, Sparkles, Volume2, VolumeX, Radio, Globe, Shield } from 'lucide-react';
import { sound } from '../../utils/soundEffects';

export default function CoverNavbar({ onOpenAuth }) {
  const [utcTime, setUtcTime] = useState('');
  const [isMuted, setIsMuted] = useState(sound.isMuted());

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setUtcTime(
        now.toISOString().replace('T', ' ').substring(0, 19) + ' UTC'
      );
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleToggleAudio = () => {
    const muted = sound.toggleMute();
    setIsMuted(muted);
    if (!muted) {
      sound.playChime();
    }
  };

  return (
    <header className="absolute top-0 inset-x-0 z-30 flex items-center justify-between px-4 sm:px-8 py-4 sm:py-5 pointer-events-none">
      {/* Top Left: NASA & Deep Space Network Official Seals */}
      <div className="pointer-events-auto flex items-center gap-3">
        <NasaLogo className="h-9 sm:h-10 w-auto" />
        <div className="hidden lg:flex items-center gap-2 pl-3 border-l border-white/15 text-[11px] font-mono text-slate-300">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-white font-bold">DSN DEEP SPACE NETWORK</span>
          <span className="text-slate-500">•</span>
          <span className="text-sky-400">GOLDSTONE / BYALALU / CANBERRA</span>
        </div>
      </div>

      {/* Center: Live Mission Clock (UTC) & Status */}
      <div className="hidden md:flex pointer-events-auto items-center gap-3 px-3.5 py-1.5 rounded-full glass-panel-subtle text-xs font-mono text-slate-300 border border-white/15 shadow-sm">
        <Radio className="w-3.5 h-3.5 text-sky-400 animate-pulse" />
        <span className="text-slate-400">MISSION CLOCK:</span>
        <span className="text-white font-bold tracking-wider">{utcTime || '2026-09-27 00:00:00 UTC'}</span>
        <span className="text-slate-500">•</span>
        <span className="text-emerald-400 font-semibold">T-0 NOMINAL</span>
      </div>

      {/* Top Right: Aerospace Audio Toggle + Authentication Trigger */}
      <div className="pointer-events-auto flex items-center gap-2 sm:gap-3">
        {/* Audio Mute/Unmute Toggle */}
        <button
          onClick={handleToggleAudio}
          className="p-2 sm:px-3 sm:py-2 rounded-full glass-panel-subtle hover:bg-white/15 text-slate-300 hover:text-white transition-all text-xs font-mono flex items-center gap-1.5 border border-white/15"
          title={isMuted ? 'Unmute Aerospace Audio' : 'Mute Aerospace Audio'}
        >
          {isMuted ? (
            <VolumeX className="w-4 h-4 text-slate-400" />
          ) : (
            <Volume2 className="w-4 h-4 text-sky-400 animate-pulse" />
          )}
          <span className="hidden sm:inline text-[11px]">{isMuted ? 'AUDIO OFF' : 'AUDIO ON'}</span>
        </button>

        {/* Flight Credential Access Button */}
        <button
          onClick={() => {
            sound.playClick();
            onOpenAuth();
          }}
          className="group relative flex items-center gap-2 px-4 sm:px-6 py-2 sm:py-2.5 glass-button-primary text-xs sm:text-sm font-bold tracking-wide shadow-[0_4px_20px_rgba(2,132,199,0.5)]"
        >
          <Lock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sky-200 group-hover:rotate-12 transition-transform duration-300" />
          <span>Flight Clearance</span>
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping ml-0.5" />
        </button>
      </div>
    </header>
  );
}
