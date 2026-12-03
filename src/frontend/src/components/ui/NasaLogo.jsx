import React from 'react';

/**
 * NASA Official Insignia (Meatball) SVG vector component
 */
export default function NasaLogo({ className = 'h-10 w-auto', showText = true }) {
  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      <svg
        viewBox="0 0 120 100"
        className="h-10 w-12 drop-shadow-[0_0_12px_rgba(37,99,235,0.6)]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Deep Blue Planetary Sphere */}
        <circle cx="58" cy="50" r="42" fill="#0B3D91" stroke="#1d4ed8" strokeWidth="1.5" />

        {/* Distant Constellation Stars */}
        <circle cx="36" cy="30" r="1.5" fill="#FFFFFF" opacity="0.9" />
        <circle cx="48" cy="22" r="1.2" fill="#FFFFFF" opacity="0.8" />
        <circle cx="78" cy="28" r="1.6" fill="#FFFFFF" opacity="0.9" />
        <circle cx="88" cy="42" r="1.2" fill="#FFFFFF" opacity="0.7" />
        <circle cx="30" cy="58" r="1.4" fill="#FFFFFF" opacity="0.85" />
        <circle cx="44" cy="74" r="1.8" fill="#FFFFFF" opacity="0.95" />
        <circle cx="74" cy="72" r="1.3" fill="#FFFFFF" opacity="0.75" />
        <circle cx="82" cy="62" r="1.5" fill="#FFFFFF" opacity="0.8" />
        <circle cx="60" cy="36" r="1.1" fill="#FFFFFF" opacity="0.9" />

        {/* Orbital Trajectory Arc */}
        <ellipse
          cx="60"
          cy="50"
          rx="50"
          ry="18"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          transform="rotate(-28 60 50)"
          strokeDasharray="95 10"
          opacity="0.95"
        />

        {/* NASA Bold Typography */}
        <text
          x="58"
          y="56"
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
          fontWeight="900"
          fontSize="21"
          letterSpacing="2"
        >
          NASA
        </text>

        {/* Red Aeronautics Chevron Vector */}
        <path
          d="M 22 62 L 68 28 L 62 48 L 94 38 L 52 74 L 56 56 Z"
          fill="#FC3D21"
          opacity="0.92"
        />
      </svg>

      {showText && (
        <div className="flex flex-col text-left">
          <span className="font-extrabold tracking-widest text-white text-base leading-tight drop-shadow-sm font-sans">
            NASA <span className="text-sky-400 font-normal">EXPLORER</span>
          </span>
          <span className="text-[10px] tracking-wider uppercase text-slate-400 font-mono">
            Planetary Mission System
          </span>
        </div>
      )}
    </div>
  );
}
