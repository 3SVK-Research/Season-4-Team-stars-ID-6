import React, { useState } from 'react';
import GlassInput from '../ui/GlassInput';
import GlassButton from '../ui/GlassButton';
import { User, AtSign, Mail, Lock, ShieldCheck, AlertCircle, ArrowRight, Zap, CheckCircle2 } from 'lucide-react';
import { authApi } from '../../api/authApi';
import { useAuthStore } from '../../store/authStore';
import { sound } from '../../utils/soundEffects';

export default function RegisterForm({ onRegistered, onSwitchToLogin, agency = 'nasa' }) {
  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    sound.playClick();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.register(formData);
      sound.playSuccess();
      useAuthStore.setState({ user: res.user, isAuthenticated: true, isLoading: false, error: null });
      // Instant login & registration — direct entry into planetary portal
      onRegistered(res);
    } catch (err) {
      setError(err.message || 'Registration failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3.5 text-left">
      {error && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-red-200 text-xs">
          <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Immediate Activation Notice (No Email Verification Delay) */}
      <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-[11px] font-mono text-emerald-300">
        <Zap className="w-4 h-4 text-emerald-400 flex-shrink-0" />
        <span>INSTANT ACCESS ACTIVATION: Direct login granted upon dispatch.</span>
      </div>

      <GlassInput
        label="Astronaut / Specialist Full Name"
        icon={User}
        placeholder="e.g. Commander Neil Armstrong"
        value={formData.fullName}
        onChange={(e) => handleChange('fullName', e.target.value)}
        required
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <GlassInput
          label="Flight Callsign (Username)"
          icon={AtSign}
          placeholder="e.g. apollo_commander"
          value={formData.username}
          onChange={(e) => handleChange('username', e.target.value)}
          required
        />

        <GlassInput
          label="Official Communication Email"
          type="email"
          icon={Mail}
          placeholder="e.g. commander@nasa.gov"
          value={formData.email}
          onChange={(e) => handleChange('email', e.target.value)}
          required
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <GlassInput
          label="Security Keycode"
          type="password"
          icon={Lock}
          placeholder="Min. 8 characters"
          value={formData.password}
          onChange={(e) => handleChange('password', e.target.value)}
          required
        />

        <GlassInput
          label="Confirm Keycode"
          type="password"
          icon={ShieldCheck}
          placeholder="Repeat keycode"
          value={formData.confirmPassword}
          onChange={(e) => handleChange('confirmPassword', e.target.value)}
          required
        />
      </div>

      <GlassButton
        type="submit"
        variant="primary"
        loading={loading}
        className="w-full mt-2 py-3.5 text-sm font-bold tracking-wide shadow-[0_8px_24px_rgba(2,132,199,0.4)]"
      >
        Issue Flight Credentials & Enter Portal
      </GlassButton>

      <div className="text-center pt-2 border-t border-white/10 flex items-center justify-between text-xs">
        <span className="text-slate-400">Already registered?</span>
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onSwitchToLogin();
          }}
          className="text-sky-400 hover:text-sky-300 font-semibold underline underline-offset-4 ml-1 flex items-center gap-1"
        >
          <span>Sign In Directly</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </form>
  );
}
