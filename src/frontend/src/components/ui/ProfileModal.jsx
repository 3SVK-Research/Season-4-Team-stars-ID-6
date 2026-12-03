import React from 'react';
import { X, User, Mail, ShieldCheck, Calendar, Hash, Award, LogOut, CheckCircle2 } from 'lucide-react';
import GlassButton from './GlassButton';

export default function ProfileModal({ isOpen, onClose, user, onSignOut }) {
  if (!isOpen || !user) return null;

  const formatDate = (isoString) => {
    if (!isoString) return 'Active Mission Sol';
    try {
      return new Date(isoString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (_) {
      return isoString;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative w-full max-w-lg glass-panel p-6 sm:p-8 z-10 border border-white/20 shadow-[0_20px_60px_rgba(0,0,0,0.6)] text-left animate-scale-up">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center text-white shadow-[0_0_20px_rgba(56,189,248,0.4)] border border-sky-300/40">
              <User className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-wide">
                {user.full_name || user.username}
              </h2>
              <span className="text-xs font-mono text-sky-400">@{user.username}</span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            title="Close dossier"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Verification Status Badge */}
        <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs mb-6">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span className="font-semibold">Email Identity Verified</span>
          </div>
          <span className="font-mono text-[11px] bg-emerald-500/20 px-2 py-0.5 rounded text-emerald-200">
            CLASS 1 ACCESS
          </span>
        </div>

        {/* Comprehensive User Profile Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-6 text-xs font-sans">
          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <span className="text-slate-400 font-mono text-[11px] flex items-center gap-1.5 mb-1">
              <Mail className="w-3.5 h-3.5 text-sky-400" />
              <span>Email Address</span>
            </span>
            <span className="text-white font-medium break-all">{user.email}</span>
          </div>

          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <span className="text-slate-400 font-mono text-[11px] flex items-center gap-1.5 mb-1">
              <Award className="w-3.5 h-3.5 text-sky-400" />
              <span>Security Clearance</span>
            </span>
            <span className="text-white font-medium">Orbital Flight Controller</span>
          </div>

          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <span className="text-slate-400 font-mono text-[11px] flex items-center gap-1.5 mb-1">
              <Calendar className="w-3.5 h-3.5 text-sky-400" />
              <span>Registration Timestamp</span>
            </span>
            <span className="text-slate-300">{formatDate(user.created_at)}</span>
          </div>

          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <span className="text-slate-400 font-mono text-[11px] flex items-center gap-1.5 mb-1">
              <Hash className="w-3.5 h-3.5 text-sky-400" />
              <span>Telemetry UUID</span>
            </span>
            <span className="text-slate-300 font-mono text-[11px] truncate block" title={user.id}>
              {user.id ? `${user.id.substring(0, 18)}...` : 'ACTIVE_SESSION'}
            </span>
          </div>
        </div>

        {/* Planetary Access Capabilities */}
        <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 mb-6">
          <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block mb-2">
            Enabled Planetary Capabilities
          </span>
          <div className="flex flex-wrap gap-2">
            <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-sky-500/20 text-sky-300 border border-sky-400/30">
              🌕 Lunar 50 km WMTS Tiles
            </span>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-red-500/20 text-red-300 border border-red-400/30">
              🔴 Mars Atmospheric & Dust Stream
            </span>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-purple-500/20 text-purple-300 border border-purple-400/30">
              🪐 Custom Planetary Engine
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/10">
          <button
            onClick={() => {
              onClose();
              onSignOut();
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out Session</span>
          </button>

          <GlassButton onClick={onClose} className="px-6 py-2 text-xs font-semibold">
            Close Dossier
          </GlassButton>
        </div>
      </div>
    </div>
  );
}
