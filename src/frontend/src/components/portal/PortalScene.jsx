import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * AAA Aerospace 3D Main Portal Scene — Planetary Observatory & Orbital Command
 * Features:
 * - Multi-axis celestial astrolabe with calibrated degree markings
 * - Orbiting telemetry probe nodes traveling along harmonic paths
 * - Distant planetary horizon limb with atmospheric Rayleigh scattering edge glow
 * - Stratified cosmic particle field with smooth cursor parallax damping
 */

function CelestialAstrolabe() {
  const outerRingRef = useRef();
  const middleRingRef = useRef();
  const innerRingRef = useRef();
  const probeNodesRef = useRef();

  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime();
    const mouse = state.pointer;

    // Harmonic rotation of concentric astrolabe gimbal rings
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = time * 0.04 + mouse.x * 0.05;
      outerRingRef.current.rotation.x = 0.45 + mouse.y * 0.03;
    }
    if (middleRingRef.current) {
      middleRingRef.current.rotation.y = -time * 0.06 - mouse.x * 0.04;
      middleRingRef.current.rotation.z = -0.35 + mouse.y * 0.02;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.x = time * 0.08 + mouse.y * 0.04;
      innerRingRef.current.rotation.y = 0.6 + mouse.x * 0.02;
    }

    // Telemetry probe beacons orbiting along paths
    if (probeNodesRef.current) {
      probeNodesRef.current.rotation.z = time * 0.15;
    }
  });

  return (
    <group position={[0, 0, -4]}>
      {/* 1. Outer Equator Astrolabe Ring (Sky Blue) */}
      <group ref={outerRingRef}>
        <mesh>
          <torusGeometry args={[9.5, 0.035, 12, 120]} />
          <meshBasicMaterial
            color="#38bdf8"
            transparent
            opacity={0.4}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        {/* Degree Calibrations Tick Marks */}
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
          const rad = (deg * Math.PI) / 180;
          return (
            <mesh key={deg} position={[Math.cos(rad) * 9.5, Math.sin(rad) * 9.5, 0]}>
              <boxGeometry args={[0.22, 0.04, 0.02]} />
              <meshBasicMaterial color="#7dd3fc" opacity={0.65} transparent />
            </mesh>
          );
        })}
      </group>

      {/* 2. Middle Meridian Astrolabe Ring (Deep Violet / Indigo) */}
      <group ref={middleRingRef}>
        <mesh>
          <torusGeometry args={[13.2, 0.03, 12, 120]} />
          <meshBasicMaterial
            color="#a855f7"
            transparent
            opacity={0.3}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        {/* Orbital telemetry data nodes */}
        {[0, 120, 240].map((deg, i) => {
          const rad = (deg * Math.PI) / 180;
          return (
            <group key={i} position={[Math.cos(rad) * 13.2, Math.sin(rad) * 13.2, 0]}>
              <mesh>
                <sphereGeometry args={[0.12, 12, 12]} />
                <meshBasicMaterial color="#c084fc" />
              </mesh>
              <pointLight color="#c084fc" intensity={1.8} distance={3} />
            </group>
          );
        })}
      </group>

      {/* 3. Inner Ecliptic Plane Ring (Martian Amber / Coral) */}
      <group ref={innerRingRef}>
        <mesh>
          <torusGeometry args={[6.8, 0.03, 12, 100]} />
          <meshBasicMaterial
            color="#f87171"
            transparent
            opacity={0.35}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        {/* Fast Orbiting Beacon */}
        <group ref={probeNodesRef}>
          <mesh position={[6.8, 0, 0]}>
            <sphereGeometry args={[0.09, 12, 12]} />
            <meshBasicMaterial color="#fca5a5" />
          </mesh>
        </group>
      </group>
    </group>
  );
}

function DistantPlanetaryLimb() {
  const planetRef = useRef();

  useFrame((_, delta) => {
    if (planetRef.current) {
      planetRef.current.rotation.y += delta * 0.015;
    }
  });

  return (
    <group position={[0, -32, -18]}>
      {/* Giant curved planetary horizon sphere */}
      <mesh ref={planetRef}>
        <sphereGeometry args={[28, 64, 64]} />
        <meshStandardMaterial
          color="#0b132b"
          roughness={0.8}
          metalness={0.2}
          emissive="#030712"
        />
      </mesh>

      {/* Atmospheric Rayleigh Scattering Edge Glow */}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[28.45, 48, 48]} />
        <meshBasicMaterial
          color="#38bdf8"
          transparent
          opacity={0.15}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[28.8, 36, 36]} />
        <meshBasicMaterial
          color="#60a5fa"
          transparent
          opacity={0.06}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

function DeepCosmicParticles({ count = 2600 }) {
  const pointsRef = useRef();

  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const palette = [
      new THREE.Color('#38bdf8'),
      new THREE.Color('#818cf8'),
      new THREE.Color('#c084fc'),
      new THREE.Color('#f8fafc'),
      new THREE.Color('#34d399'),
    ];

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      pos[i3] = (Math.random() - 0.5) * 90;
      pos[i3 + 1] = (Math.random() - 0.5) * 80;
      pos[i3 + 2] = (Math.random() - 0.5) * 60 - 15;

      const c = palette[Math.floor(Math.random() * palette.length)];
      col[i3] = c.r;
      col[i3 + 1] = c.g;
      col[i3 + 2] = c.b;
    }
    return [pos, col];
  }, [count]);

  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime();
    const mouse = state.pointer;

    if (pointsRef.current) {
      pointsRef.current.rotation.y = time * 0.008 + mouse.x * 0.04;
      pointsRef.current.rotation.x = -time * 0.004 - mouse.y * 0.03;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={colors.length / 3}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.65}
        vertexColors
        transparent
        opacity={0.75}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

export default function PortalScene() {
  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden select-none bg-[#04060f]">
      <Canvas
        camera={{ position: [0, 0, 22], fov: 48 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.45} />
        <directionalLight position={[12, 12, 10]} intensity={1.6} color="#e0f2fe" />
        <pointLight position={[-12, -8, 5]} intensity={2.2} color="#38bdf8" />
        <pointLight position={[12, 8, -5]} intensity={1.8} color="#a855f7" />

        {/* Stratified Deep Space Particles */}
        <DeepCosmicParticles />

        {/* Multi-Axis Planetary Astrolabe */}
        <CelestialAstrolabe />

        {/* Distant Planetary Curved Horizon Limb */}
        <DistantPlanetaryLimb />
      </Canvas>

      {/* Atmospheric vignette overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#04060f] via-transparent to-[#04060f]/80" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(4,6,15,0.72)_100%)]" />
    </div>
  );
}
