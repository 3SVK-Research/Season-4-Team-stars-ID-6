import React, { useState, useEffect } from 'react';
import PortalScene from '../components/portal/PortalScene';
import NasaLogo from '../components/ui/NasaLogo';
import UserMenuDropdown from '../components/ui/UserMenuDropdown';
import ProfileModal from '../components/ui/ProfileModal';
import Moon3DCard from '../components/portal/Moon3DCard';
import Mars3DCard from '../components/portal/Mars3DCard';
import CustomizeCard from '../components/portal/CustomizeCard';
import PlanetExplorer from '../components/explorer/PlanetExplorer';
import CustomizeExplorer from '../components/explorer/CustomizeExplorer';
import { Orbit, Sparkles, Compass, Radio, ShieldCheck, UserCheck, Terminal } from 'lucide-react';
import { sound } from '../utils/soundEffects';

export default function MainPortalPage({ user, onSignOut }) {
  const [selectedTarget, setSelectedTarget] = useState(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [utcTime, setUtcTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setUtcTime(now.toISOString().replace('T', ' ').substring(0, 19) + ' UTC');
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleSelectTarget = (targetId) => {
    sound.playClick();
    setSelectedTarget(targetId);
  };

  return (
    <div className="relative min-h-screen w-full bg-[#04060f] text-white flex flex-col font-sans overflow-x-hidden select-none">
      {/* 3D Distinct Orbital Command Scene */}
      <PortalScene />

      {/* Top Navigation Bar with Mission Control Telemetry */}
      <header className="relative z-30 flex items-center justify-between px-4 sm:px-8 py-3.5 border-b border-white/10 backdrop-blur-xl bg-white/[0.02]">
        <div className="flex items-center gap-4">
          <NasaLogo className="h-8 sm:h-9 w-auto" />
          <div className="hidden lg:flex items-center gap-2.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] font-mono text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-white font-semibold">ORBITAL OBSERVATORY: ACTIVE</span>
            <span className="text-slate-500">•</span>
            <span className="text-sky-400">DSN UPLINK 70M NOMINAL</span>
          </div>
        </div>

        {/* Center Live Mission Clock (UTC) */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full glass-panel-subtle text-xs font-mono text-slate-300 border border-white/10">
          <Radio className="w-3.5 h-3.5 text-sky-400 animate-pulse" />
          <span className="text-slate-400">MISSION CLOCK:</span>
          <span className="text-white font-bold tracking-wider">{utcTime || '2026-09-27 00:00:00 UTC'}</span>
        </div>

        {/* Top Right: User Profile Logo with Dropdown */}
        <div className="flex items-center gap-3">
          {user && (
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-400/30 text-[11px] font-mono text-sky-300">
              <UserCheck className="w-3.5 h-3.5 text-sky-400" />
              <span>{user.username || user.full_name}</span>
            </div>
          )}
          <UserMenuDropdown
            user={user}
            onOpenProfile={() => {
              sound.playClick();
              setIsProfileOpen(true);
            }}
            onSignOut={onSignOut}
          />
        </div>
      </header>

      {/* Main Content Workspace */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex flex-col">
        {selectedTarget ? (
          /* Active Planet Explorer (Moon, Mars, Customize) */
          selectedTarget === 'customize' ? (
            <CustomizeExplorer
              onBack={() => {
                sound.playClick();
                setSelectedTarget(null);
              }}
            />
          ) : (
            <PlanetExplorer
              body={selectedTarget}
              onBack={() => {
                sound.playClick();
                setSelectedTarget(null);
              }}
            />
          )
        ) : (
          /* Dashboard Selection View */
          <>
            {/* Title & Introduction */}
            <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full glass-panel-subtle text-xs font-mono text-sky-400 border border-sky-400/30 mb-3 shadow-[0_0_16px_rgba(56,189,248,0.2)]">
                <Sparkles className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '8s' }} />
                <span>MISSION OPERATIONS · TARGET COMMAND</span>
              </div>

              <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight mb-3">
                SELECT EXPLORATION TARGET
              </h2>
              <p className="text-xs sm:text-sm md:text-base text-slate-300 font-sans leading-relaxed">
                Choose a celestial body to access 50 km square orbiter imagery, comprehensive preprocessed environmental telemetry, 3-epoch timelines, and habitability rankings.
              </p>
            </div>

            {/* The Three Dashboard Buttons Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 flex-1 items-stretch">
              {/* Dashboard Button 1: Moon (Animated 3D Lunar Sphere) */}
              <Moon3DCard onSelect={() => handleSelectTarget('moon')} />

              {/* Dashboard Button 2: Mars (Animated 3D Martian Sphere) */}
              <Mars3DCard onSelect={() => handleSelectTarget('mars')} />

              {/* Dashboard Button 3: Customize (Static, No Animation Per Spec) */}
              <CustomizeCard onSelect={() => handleSelectTarget('customize')} />
            </div>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-4 px-6 border-t border-white/10 text-center text-xs font-mono text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2 bg-black/40">
        <span>NASA EXPLORER · SPACEX STARLINK DSN · ISRO ISTRAC BYALALU</span>
        <span className="text-slate-400">DATASETS: LROC WMTS • MRO CTX/HiRISE • USGS ASTROGEOLOGY</span>
      </footer>

      {/* Complete Profile Dossier Modal */}
      <ProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        user={user}
        onSignOut={onSignOut}
      />
    </div>
  );
}
