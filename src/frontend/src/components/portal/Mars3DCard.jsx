import React, { useRef, useMemo, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { createMarsTexture, createMarsBumpMap } from '../../utils/planetTextures';
import { Compass, Sparkles, Orbit, ArrowRight, Flame } from 'lucide-react';
import * as THREE from 'three';

function MarsSphere({ isHovered }) {
  const meshRef = useRef();
  const atmosphereRef = useRef();
  const groupRef = useRef();
  const dustRef = useRef();

  const marsTexture = useMemo(() => createMarsTexture(), []);
  const marsBump = useMemo(() => createMarsBumpMap(), []);

  // Floating Martian dust storm particle haze
  const dustCount = 45;
  const dustPositions = useMemo(() => {
    const pos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      const r = 1.7 + Math.random() * 0.35;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
    }
    return pos;
  }, [dustCount]);

  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime();
    const pointer = state.pointer;

    // Smooth planetary rotation with speed boost on hover
    const speed = isHovered ? 0.75 : 0.38;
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

    // Atmospheric breathing pulse
    if (atmosphereRef.current) {
      const pulse = 1.66 + Math.sin(time * 2.2) * 0.025;
      atmosphereRef.current.scale.set(pulse, pulse, pulse);
    }

    // Dust particles orbital drift
    if (dustRef.current) {
      dustRef.current.rotation.y += delta * 0.15;
    }
  });

  return (
    <group ref={groupRef}>
      {/* 3D Martian Sphere with Diffuse Albedo & Topographic Bump Relief */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[1.52, 48, 48]} />
        <meshStandardMaterial
          map={marsTexture}
          bumpMap={marsBump}
          bumpScale={0.09}
          roughness={0.78}
          metalness={0.12}
        />
      </mesh>

      {/* Primary Amber Rayleigh Atmospheric Haze Rim */}
      <mesh ref={atmosphereRef}>
        <sphereGeometry args={[1.0, 32, 32]} />
        <meshBasicMaterial
          color="#ea580c"
          transparent
          opacity={0.18}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Martian Twilight Blue Sunset Limb Glow (NASA Curiosity Observation) */}
      <mesh>
        <sphereGeometry args={[1.74, 24, 24]} />
        <meshBasicMaterial
          color="#38bdf8"
          transparent
          opacity={0.08}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Floating Dust Storm Particle Haze */}
      <points ref={dustRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={dustPositions.length / 3}
            array={dustPositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.06}
          color="#fed7aa"
          transparent
          opacity={0.5}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

export default function Mars3DCard({ onSelect }) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      onClick={onSelect}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative flex flex-col glass-panel p-6 border border-white/20 hover:border-red-500/60 shadow-[0_16px_40px_rgba(0,0,0,0.4)] hover:shadow-[0_20px_50px_rgba(239,68,68,0.28)] transition-all duration-300 cursor-pointer overflow-hidden transform hover:-translate-y-1.5 text-left"
    >
      {/* Background dynamic radial highlight */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-red-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-red-500/25 transition-all duration-500" />

      {/* 3D Animated Mars Canvas */}
      <div className="relative w-full h-52 mb-4 rounded-2xl bg-black/50 border border-white/10 overflow-hidden flex items-center justify-center">
        <Canvas camera={{ position: [0, 0, 4.3], fov: 44 }}>
          <ambientLight intensity={0.45} />
          {/* Oblique solar angle highlighting Valles Marineris & Olympus Mons */}
          <directionalLight position={[6, 3, 5]} intensity={2.8} color="#fff1e6" />
          <directionalLight position={[-6, -2, -3]} intensity={0.3} color="#f97316" />
          <MarsSphere isHovered={isHovered} />
        </Canvas>

        {/* Floating status tag */}
        <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/15 text-[10px] font-mono text-slate-300 flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-ping" />
          <span>MRO / CRISM GRID READY</span>
        </div>

        <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-red-500/20 backdrop-blur-md border border-red-400/40 text-[10px] font-mono text-red-300">
          24.1 km/s ORBIT
        </div>
      </div>

      {/* Card Info */}
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-2xl font-black tracking-wide text-white group-hover:text-red-300 transition-colors">
          MARS
        </h3>
        <span className="text-xs font-mono px-2 py-0.5 rounded bg-white/10 text-slate-300">
          0.379 g
        </span>
      </div>

      <p className="text-xs text-slate-300 font-sans leading-relaxed mb-4 flex-1">
        The Fourth Planet. Query coordinates to view high-resolution MRO satellite swaths, atmospheric dust dynamics, Curiosity/Perseverance biosignature indices, and 50 km habitability rankings.
      </p>

      {/* Telemetry pill specs */}
      <div className="grid grid-cols-2 gap-2 text-[11px] font-mono text-slate-300 mb-5 p-2.5 rounded-xl bg-white/5 border border-white/10">
        <div>
          <span className="text-slate-500 block text-[10px]">ATMOSPHERE</span>
          <span>CO₂ Thin (610 Pa)</span>
        </div>
        <div>
          <span className="text-slate-500 block text-[10px]">TEMP RANGE</span>
          <span>-140°C to +20°C</span>
        </div>
      </div>

      {/* Action CTA */}
      <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs font-semibold text-red-400 group-hover:text-red-300">
        <span className="flex items-center gap-1.5">
          <Compass className="w-4 h-4" />
          <span>Explore Martian Coordinates</span>
        </span>
        <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1.5 transition-transform" />
      </div>
    </div>
  );
}
