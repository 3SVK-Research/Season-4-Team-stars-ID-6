import React, { useState } from 'react';
import CoverScene from '../components/cover/CoverScene';
import CoverNavbar from '../components/cover/CoverNavbar';
import ThemeCycleOverlay, { THEMES } from '../components/cover/ThemeCycleOverlay';
import AuthModal from '../components/auth/AuthModal';
import GlassButton from '../components/ui/GlassButton';
import { ArrowRight, Compass, Shield, Sparkles, Video, Play, Zap, Radio, Globe2 } from 'lucide-react';
import { sound } from '../utils/soundEffects';
import { authApi } from '../api/authApi';
import { useAuthStore } from '../store/authStore';

export default function CoverPage({ onAuthenticated }) {
  const [activeThemeIndex, setActiveThemeIndex] = useState(0);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [cameraMode, setCameraMode] = useState('wide'); // 'wide' | 'rocket' | 'astronaut' | 'horizon'
  const [userProfile, setUserProfile] = useState(null);

  const handleAuthSuccess = (authData) => {
    setUserProfile(authData.user);
    setIsAuthOpen(false);
    if (onAuthenticated) {
      onAuthenticated(authData);
    }
  };

  // Instant 1-click Quick Launch into the portal without any barrier
  const handleQuickDemoLaunch = async () => {
    sound.playSuccess();
    try {
      const res = await authApi.login({
        username: 'armstrong',
        password: 'ApolloPassword#1969',
      });
      useAuthStore.setState({ user: res.user, isAuthenticated: true, isLoading: false, error: null });
      handleAuthSuccess(res);
    } catch (_) {
      // In case mock or live, open modal
      setIsAuthOpen(true);
    }
  };

  const cameraOptions = [
    { id: 'wide', label: 'CAM 1: ORBIT' },
    { id: 'rocket', label: 'CAM 2: ROCKET' },
    { id: 'astronaut', label: 'CAM 3: EVA SURVEY' },
    { id: 'horizon', label: 'CAM 4: HORIZON' },
  ];

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#050711] text-white font-sans select-none">
      {/* 3D Animated Background Canvas with Dynamic Camera Switching */}
      <CoverScene activeThemeIndex={activeThemeIndex} cameraMode={cameraMode} />

      {/* Top Navbar with Live UTC Mission Clock & Audio Controls */}
      <CoverNavbar onOpenAuth={() => setIsAuthOpen(true)} />

      {/* SpaceX / NASA Style Multi-Angle Camera Switcher HUD (Top Left below nav) */}
      <div className="absolute top-20 left-4 sm:left-8 z-20 flex flex-wrap items-center gap-1.5 p-1 rounded-xl glass-panel-subtle border border-white/10 text-[11px] font-mono pointer-events-auto">
        <span className="px-2 py-1 text-slate-400 flex items-center gap-1">
          <Video className="w-3.5 h-3.5 text-sky-400" />
          <span className="hidden sm:inline">VIEW:</span>
        </span>
        {cameraOptions.map((opt) => (
          <button
            key={opt.id}
            onClick={() => {
              sound.playClick();
              setCameraMode(opt.id);
            }}
            className={`px-2.5 py-1 rounded-lg transition-all ${
              cameraMode === opt.id
                ? 'bg-sky-500/30 text-white border border-sky-400/50 shadow-sm font-bold'
                : 'text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Top Right Live Telemetry Ticker (SpaceX / NASA / ISRO ground telemetry) */}
      <div className="hidden xl:flex absolute top-20 right-8 z-20 flex-col items-end gap-1 font-mono text-[10px] text-slate-400 pointer-events-none">
        <div className="px-3 py-1.5 rounded-xl glass-panel-subtle border border-white/10 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
          <span className="text-slate-300">VELOCITY:</span>
          <span className="text-white font-bold">7.82 km/s (Mach 23)</span>
          <span className="text-slate-600">|</span>
          <span className="text-slate-300">ALTITUDE:</span>
          <span className="text-sky-300 font-bold">418.2 km LEO</span>
        </div>
      </div>

      {/* Hero Content Section */}
      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center pointer-events-none px-4 text-center">
        <div className="max-w-4xl pointer-events-auto flex flex-col items-center mt-6 sm:mt-0">
          {/* Subtle Aerospace Pill Tag */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-panel-subtle text-xs font-mono text-sky-300 border border-sky-400/30 mb-5 shadow-[0_0_20px_rgba(56,189,248,0.2)]">
            <Sparkles className="w-3.5 h-3.5 text-sky-400 animate-spin" style={{ animationDuration: '6s' }} />
            <span className="tracking-widest uppercase font-semibold">
              NASA · SPACEX · ISRO AEROSPACE EXPLORATION MATRIX
            </span>
          </div>

          {/* Main Hero Headline */}
          <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tight text-white mb-5 leading-none drop-shadow-[0_4px_30px_rgba(0,0,0,0.85)]">
            EXPLORE THE <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-blue-200 to-indigo-300">
              COSMIC FRONTIER
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-xs sm:text-sm md:text-base text-slate-300 max-w-2xl mb-8 leading-relaxed font-sans drop-shadow-md">
            Query high-resolution 50 km square satellite swaths across the Moon, Mars, and custom planetary bodies. Inspect preprocessed environmental telemetry, 3-epoch timelines, and physical habitability rankings.
          </p>

          {/* Call to Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <GlassButton
              variant="primary"
              onClick={() => {
                sound.playClick();
                setIsAuthOpen(true);
              }}
              className="px-8 py-4 text-base font-bold shadow-[0_8px_30px_rgba(37,99,235,0.5)] flex items-center gap-2"
              icon={ArrowRight}
            >
              Initiate Orbital Telemetry
            </GlassButton>

            {/* Instant Quick Launch Demo Shortcut */}
            <button
              onClick={handleQuickDemoLaunch}
              className="group px-6 py-4 glass-button text-xs sm:text-sm font-semibold text-slate-200 hover:text-white flex items-center gap-2 border border-white/20 hover:border-sky-400/50 shadow-lg transition-all"
            >
              <Zap className="w-4 h-4 text-amber-400 group-hover:scale-125 transition-transform" />
              <span>Instant Quick Launch (Armstrong)</span>
            </button>
          </div>
        </div>
      </div>

      {/* 6 Space Exploration Motifs Cycling Overlay */}
      <ThemeCycleOverlay
        activeThemeIndex={activeThemeIndex}
        onSelectTheme={setActiveThemeIndex}
      />

      {/* Aerospace Flight Credential Access Terminal (Auth Modal) */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />
    </div>
  );
}
