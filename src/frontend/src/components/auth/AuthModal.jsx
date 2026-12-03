import React, { useState } from 'react';
import { X, ShieldCheck, Database, Cpu, Radio, Award, Fingerprint, Lock, Zap, CheckCircle2 } from 'lucide-react';
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';
import NasaLogo from '../ui/NasaLogo';
import { authApi } from '../../api/authApi';
import { sound } from '../../utils/soundEffects';

export default function AuthModal({ isOpen, onClose, onAuthSuccess }) {
  const [tab, setTab] = useState('login'); // 'login' | 'register'
  const [agency, setAgency] = useState('nasa'); // 'nasa' | 'spacex' | 'isro'
  const [isMockMode, setIsMockMode] = useState(false);

  if (!isOpen) return null;

  const handleToggleMock = (e) => {
    const enabled = e.target.checked;
    setIsMockMode(enabled);
    authApi.setMockMode(enabled);
    sound.playClick();
  };

  const handleRegistered = (authData) => {
    if (onAuthSuccess) {
      onAuthSuccess(authData);
    }
  };

  const agencyThemes = {
    nasa: {
      name: 'NASA Artemis',
      badge: '🇺🇸 NASA DEEP SPACE',
      border: 'border-sky-500/50',
      glow: 'shadow-[0_0_30px_rgba(56,189,248,0.25)]',
      accent: 'text-sky-400',
      banner: 'bg-gradient-to-r from-sky-950 via-slate-900 to-blue-950',
      chipColor: '#38bdf8',
    },
    spacex: {
      name: 'SpaceX Starship',
      badge: '🚀 SPACEX COMMERCIAL CREW',
      border: 'border-cyan-500/50',
      glow: 'shadow-[0_0_30px_rgba(6,182,212,0.25)]',
      accent: 'text-cyan-400',
      banner: 'bg-gradient-to-r from-neutral-950 via-slate-900 to-cyan-950',
      chipColor: '#00f0ff',
    },
    isro: {
      name: 'ISRO Gaganyaan',
      badge: '🇮🇳 ISRO ISTRAC BYALALU',
      border: 'border-orange-500/50',
      glow: 'shadow-[0_0_30px_rgba(249,115,22,0.25)]',
      accent: 'text-orange-400',
      banner: 'bg-gradient-to-r from-orange-950 via-slate-900 to-emerald-950',
      chipColor: '#f97316',
    },
  };

  const currentTheme = agencyThemes[agency] || agencyThemes.nasa;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xl animate-fade-in overflow-y-auto">
      {/* Click outside to close backdrop */}
      <div className="fixed inset-0" onClick={onClose} />

      {/* Main Mission Authentication Console */}
      <div
        className={`relative w-full max-w-2xl glass-panel p-5 sm:p-7 z-10 border ${currentTheme.border} ${currentTheme.glow} transition-all duration-500 my-auto text-left shadow-2xl`}
      >
        {/* Top Header Bar */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
          <div className="flex items-center gap-3">
            <NasaLogo className="h-8 w-auto" showText={false} />
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 block">
                MISSION OPERATIONS COMMAND
              </span>
              <h3 className="text-base sm:text-lg font-black text-white tracking-wide flex items-center gap-2">
                <span>Flight Credential Access Terminal</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-mono border border-emerald-500/30">
                  CLEARANCE TIER 4
                </span>
              </h3>
            </div>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            title="Close Terminal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Agency Clearance Badges Selector */}
        <div className="mb-4">
          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1.5">
            Select Space Agency Operations Protocol:
          </span>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'nasa', label: 'NASA Artemis', flag: '🇺🇸' },
              { id: 'spacex', label: 'SpaceX Starship', flag: '🚀' },
              { id: 'isro', label: 'ISRO Gaganyaan', flag: '🇮🇳' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  sound.playClick();
                  setAgency(item.id);
                }}
                className={`py-2 px-3 rounded-xl border text-xs font-mono flex items-center justify-center gap-1.5 transition-all ${
                  agency === item.id
                    ? `${currentTheme.banner} text-white border-white/40 shadow-md font-bold`
                    : 'bg-white/5 border-white/10 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>{item.flag}</span>
                <span className="hidden sm:inline">{item.label}</span>
                <span className="sm:hidden">{item.id.toUpperCase()}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Holographic Flight Clearance ID Badge Preview Strip */}
        <div
          className={`p-3.5 rounded-2xl ${currentTheme.banner} border border-white/15 mb-4 relative overflow-hidden flex flex-col sm:flex-row items-center justify-between gap-3`}
        >
          {/* Holographic Watermark Scanline */}
          <div className="absolute inset-0 pointer-events-none opacity-20 bg-[linear-gradient(rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[size:100%_4px]" />

          <div className="flex items-center gap-3 relative z-10">
            {/* Microchip Graphic */}
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-600 to-yellow-400 p-1 flex items-center justify-center shadow-lg flex-shrink-0">
              <Fingerprint className="w-6 h-6 text-slate-900" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold font-mono text-white tracking-wider">
                  {currentTheme.badge}
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              </div>
              <span className="text-[10px] font-mono text-slate-300 block">
                DSN CRYPTO: SHA-384 ENCRYPTED · ZERO-LATENCY DIRECT AUTH
              </span>
            </div>
          </div>

          <div className="text-right font-mono text-[10px] text-slate-300 relative z-10">
            <span className="text-slate-400 block">ENCRYPTION PROTOCOL</span>
            <span className={currentTheme.accent}>PASSKEY-DIRECT // ACTIVE</span>
          </div>
        </div>

        {/* Tab Selector: Sign In vs Create Account */}
        <div className="grid grid-cols-2 p-1 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold mb-4">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setTab('login');
            }}
            className={`py-2 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 ${
              tab === 'login'
                ? 'bg-white/20 text-white shadow-sm border border-white/20 font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Sign In to Flight Roster</span>
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setTab('register');
            }}
            className={`py-2 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 ${
              tab === 'register'
                ? 'bg-white/20 text-white shadow-sm border border-white/20 font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Register New Astronaut</span>
          </button>
        </div>

        {/* Forms Container */}
        {tab === 'login' ? (
          <LoginForm
            agency={agency}
            onSuccess={onAuthSuccess}
            onSwitchToRegister={() => setTab('register')}
          />
        ) : (
          <RegisterForm
            agency={agency}
            onRegistered={handleRegistered}
            onSwitchToLogin={() => setTab('login')}
          />
        )}

        {/* Terminal Footer with API Health & Mock Mode */}
        <div className="mt-5 pt-3.5 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
          <div className="flex items-center gap-2 font-mono">
            <Radio className="w-3.5 h-3.5 text-sky-400 animate-pulse" />
            <span>
              {isMockMode ? 'MOCKED CLIENT API (DEV)' : 'LIVE NODE / POSTGRESQL / SQLITE BACKEND'}
            </span>
          </div>

          <label className="flex items-center gap-2 cursor-pointer select-none">
            <span className="text-[10px] text-slate-400 font-mono">Mock Mode</span>
            <input
              type="checkbox"
              checked={isMockMode}
              onChange={handleToggleMock}
              className="accent-sky-500 rounded"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
