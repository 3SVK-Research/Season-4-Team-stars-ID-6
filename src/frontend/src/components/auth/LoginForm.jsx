import React, { useState } from 'react';
import GlassInput from '../ui/GlassInput';
import GlassButton from '../ui/GlassButton';
import { AtSign, Lock, AlertCircle, Sparkles, CheckCircle2, ArrowRight, ShieldCheck, Terminal, Cpu } from 'lucide-react';
import { authApi } from '../../api/authApi';
import { useAuthStore } from '../../store/authStore';
import { sound } from '../../utils/soundEffects';

export default function LoginForm({ onSuccess, onSwitchToRegister, agency = 'nasa' }) {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (error) setError('');
  };

  const handleQuickDemoFill = (person) => {
    sound.playClick();
    if (person === 'armstrong') {
      setFormData({
        username: 'armstrong',
        password: 'ApolloPassword#1969',
      });
    } else if (person === 'kalpana') {
      setFormData({
        username: 'kchawla',
        password: 'ColumbiaPass#2003',
      });
    } else if (person === 'sarabhai') {
      setFormData({
        username: 'sarabhai',
        password: 'RohiniThumba#1963',
      });
    } else {
      setFormData({
        username: 'starship_commander',
        password: 'SuperHeavyRaptor#2026',
      });
    }
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    sound.playClick();
    setError('');
    setLoading(true);

    try {
      const res = await authApi.login({
        username: formData.username,
        password: formData.password,
      });
      sound.playSuccess();
      useAuthStore.setState({ user: res.user, isAuthenticated: true, isLoading: false, error: null });
      onSuccess(res);
    } catch (err) {
      setError(err.message || 'Mission authorization failed. Invalid security credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-left">
      {error && (
        <div className="flex items-center gap-2.5 p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-red-200 text-xs">
          <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Terminal Telemetry Header */}
      <div className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-black/40 border border-white/10 text-[10px] font-mono text-slate-400">
        <span className="flex items-center gap-1.5 text-sky-400">
          <Terminal className="w-3.5 h-3.5" />
          <span>DSN CRYPTO TERMINAL: ONLINE</span>
        </span>
        <span className="text-slate-500">AES-256 GCM</span>
      </div>

      <GlassInput
        label="Flight Call-sign or Official Email"
        icon={AtSign}
        placeholder="e.g. armstrong or commander@nasa.gov"
        value={formData.username}
        onChange={(e) => handleChange('username', e.target.value)}
        required
      />

      <GlassInput
        label="Mission Clearance Keycode"
        type="password"
        icon={Lock}
        placeholder="Enter encrypted security password"
        value={formData.password}
        onChange={(e) => handleChange('password', e.target.value)}
        required
      />

      {/* Quick Flight Roster Demo Fill Shortcuts */}
      <div className="flex flex-col gap-1.5 pt-1">
        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-sky-400" />
          <span>Instant Mission Dossier Prefill:</span>
        </span>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => handleQuickDemoFill('armstrong')}
            className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-[11px] font-mono text-sky-300 hover:text-sky-200 flex items-center justify-between transition-colors"
          >
            <span>🇺🇸 N. Armstrong</span>
            <span className="text-[9px] text-slate-400">Apollo 11</span>
          </button>
          <button
            type="button"
            onClick={() => handleQuickDemoFill('kalpana')}
            className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-[11px] font-mono text-emerald-300 hover:text-emerald-200 flex items-center justify-between transition-colors"
          >
            <span>🇮🇳 K. Chawla</span>
            <span className="text-[9px] text-slate-400">STS-107</span>
          </button>
          <button
            type="button"
            onClick={() => handleQuickDemoFill('sarabhai')}
            className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-[11px] font-mono text-amber-300 hover:text-amber-200 flex items-center justify-between transition-colors"
          >
            <span>🇮🇳 V. Sarabhai</span>
            <span className="text-[9px] text-slate-400">ISRO Founder</span>
          </button>
          <button
            type="button"
            onClick={() => handleQuickDemoFill('spacex')}
            className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-[11px] font-mono text-cyan-300 hover:text-cyan-200 flex items-center justify-between transition-colors"
          >
            <span>🚀 Starship Cmd</span>
            <span className="text-[9px] text-slate-400">SpaceX Crew</span>
          </button>
        </div>
      </div>

      <GlassButton
        type="submit"
        variant="primary"
        loading={loading}
        className="w-full py-3.5 font-bold text-sm tracking-wide mt-2 shadow-[0_8px_24px_rgba(2,132,199,0.4)]"
      >
        Authorize Flight Clearance & Enter Portal
      </GlassButton>

      <div className="text-center pt-2 border-t border-white/10 flex items-center justify-between text-xs">
        <span className="text-slate-400">New flight personnel?</span>
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onSwitchToRegister();
          }}
          className="text-sky-400 hover:text-sky-300 font-semibold underline underline-offset-4 ml-1 flex items-center gap-1"
        >
          <span>Register Credentials</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </form>
  );
}
