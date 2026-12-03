import React, { useRef, useMemo, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { createMoonTexture, createMoonBumpMap } from '../../utils/planetTextures';
import { Compass, Sparkles, Orbit, ArrowRight } from 'lucide-react';
import * as THREE from 'three';

function MoonSphere({ isHovered }) {
  const meshRef = useRef();
  const coronaRef = useRef();
  const groupRef = useRef();

  const moonTexture = useMemo(() => createMoonTexture(), []);
  const moonBump = useMemo(() => createMoonBumpMap(), []);

  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime();
    const pointer = state.pointer;

    // Smooth rotation with acceleration when hovered
    const speed = isHovered ? 0.85 : 0.42;
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * speed;
    }

    // Dynamic 3D tilt tracking pointer coordinates
    if (groupRef.current) {
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -pointer.y * 0.35,
        0.1
      );
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        pointer.x * 0.45,
        0.1
      );
    }

    // Corona pulsation
    if (coronaRef.current) {
      const pulse = 1.62 + Math.sin(time * 2.5) * 0.03;
      coronaRef.current.scale.set(pulse, pulse, pulse);
    }
  });

  return (
    <group ref={groupRef}>
      {/* 3D Lunar Sphere with Diffuse Albedo & Bump Relief Map */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[1.52, 48, 48]} />
        <meshStandardMaterial
          map={moonTexture}
          bumpMap={moonBump}
          bumpScale={0.08}
          roughness={0.88}
          metalness={0.08}
        />
      </mesh>

      {/* Primary Silver Atmospheric Corona Halo */}
      <mesh ref={coronaRef}>
        <sphereGeometry args={[1.0, 32, 32]} />
        <meshBasicMaterial
          color="#cbd5e1"
          transparent
          opacity={0.16}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Distant Celestial Sodium Exosphere Glow */}
      <mesh>
        <sphereGeometry args={[1.72, 24, 24]} />
        <meshBasicMaterial
          color="#38bdf8"
          transparent
          opacity={0.05}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

export default function Moon3DCard({ onSelect }) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      onClick={onSelect}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative flex flex-col glass-panel p-6 border border-white/20 hover:border-sky-400/60 shadow-[0_16px_40px_rgba(0,0,0,0.4)] hover:shadow-[0_20px_50px_rgba(56,189,248,0.28)] transition-all duration-300 cursor-pointer overflow-hidden transform hover:-translate-y-1.5 text-left"
    >
      {/* Background dynamic radial highlight */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-sky-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-sky-500/25 transition-all duration-500" />

      {/* 3D Animated Moon Canvas */}
      <div className="relative w-full h-52 mb-4 rounded-2xl bg-black/50 border border-white/10 overflow-hidden flex items-center justify-center">
        <Canvas camera={{ position: [0, 0, 4.3], fov: 44 }}>
          <ambientLight intensity={0.4} />
          {/* Oblique sun angle to cast realistic crater shadows via bump map */}
          <directionalLight position={[6, 3, 5]} intensity={2.6} color="#ffffff" />
          <directionalLight position={[-6, -2, -3]} intensity={0.25} color="#38bdf8" />
          <MoonSphere isHovered={isHovered} />
        </Canvas>

        {/* Floating status tag */}
        <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/15 text-[10px] font-mono text-slate-300 flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
          <span>LRO 50 KM GRID READY</span>
        </div>

        <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-sky-500/20 backdrop-blur-md border border-sky-400/40 text-[10px] font-mono text-sky-300">
          1.02 km/s ORBIT
        </div>
      </div>

      {/* Card Info */}
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-2xl font-black tracking-wide text-white group-hover:text-sky-300 transition-colors">
          MOON
        </h3>
        <span className="text-xs font-mono px-2 py-0.5 rounded bg-white/10 text-slate-300">
          0.166 g
        </span>
      </div>

      <p className="text-xs text-slate-300 font-sans leading-relaxed mb-4 flex-1">
        Earth’s natural satellite. Query coordinates to view high-resolution LROC satellite imagery, lunar mare craters, solar vacuum conditions, and permanently shadowed ice deposits.
      </p>

      {/* Telemetry pill specs */}
      <div className="grid grid-cols-2 gap-2 text-[11px] font-mono text-slate-300 mb-5 p-2.5 rounded-xl bg-white/5 border border-white/10">
        <div>
          <span className="text-slate-500 block text-[10px]">ATMOSPHERE</span>
          <span>Vacuum (10⁻¹⁰ Pa)</span>
        </div>
        <div>
          <span className="text-slate-500 block text-[10px]">TEMP RANGE</span>
          <span>-246°C to +121°C</span>
        </div>
      </div>

      {/* Action CTA */}
      <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs font-semibold text-sky-400 group-hover:text-sky-300">
        <span className="flex items-center gap-1.5">
          <Compass className="w-4 h-4" />
          <span>Explore Lunar Coordinates</span>
        </span>
        <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1.5 transition-transform" />
      </div>
    </div>
  );
}
