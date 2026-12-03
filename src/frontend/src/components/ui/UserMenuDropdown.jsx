import React, { useState, useRef, useEffect } from 'react';
import { User, LogOut, Bookmark, ChevronDown, Sparkles } from 'lucide-react';

export default function UserMenuDropdown({ user, onOpenProfile, onSignOut }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const displayName = user?.full_name || user?.username || 'Explorer';
  const initials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  return (
    <div className="relative" ref={menuRef}>
      {/* Top Right Profile Logo Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2.5 p-1.5 pr-3 rounded-full glass-panel-subtle hover:bg-white/15 transition-all duration-200 border border-white/20 select-none cursor-pointer group"
      >
        {/* Avatar Logo Icon */}
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center text-xs font-bold text-white shadow-[0_0_12px_rgba(56,189,248,0.5)] border border-white/30 group-hover:scale-105 transition-transform">
          {initials || <User className="w-4 h-4" />}
        </div>

        {/* Username & Caret */}
        <span className="hidden sm:inline text-xs font-medium text-slate-200 group-hover:text-white">
          {displayName}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 group-hover:text-slate-200 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Glassmorphic Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 glass-panel p-2 shadow-[0_16px_40px_rgba(0,0,0,0.5)] border border-white/20 z-50 animate-scale-up text-left">
          {/* Header Info */}
          <div className="px-3 py-2 border-b border-white/10 mb-1">
            <p className="text-xs font-bold text-white truncate">{displayName}</p>
            <p className="text-[11px] font-mono text-sky-400 truncate">@{user?.username}</p>
          </div>

          {/* Option 1: Profile (complete details) */}
          <button
            type="button"
            onClick={() => {
              setIsOpen(false);
              onOpenProfile();
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-200 hover:text-white hover:bg-white/15 transition-colors"
          >
            <User className="w-4 h-4 text-sky-400" />
            <span>Profile Dossier</span>
          </button>

          {/* Option 2: Saved Coordinates */}
          <button
            type="button"
            onClick={() => {
              setIsOpen(false);
              onOpenProfile();
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-200 hover:text-white hover:bg-white/15 transition-colors"
          >
            <Bookmark className="w-4 h-4 text-amber-400" />
            <span>Saved Coordinates</span>
          </button>

          {/* Option 3: Sign Out (redirects to cover page) */}
          <div className="pt-1 mt-1 border-t border-white/10">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onSignOut();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
