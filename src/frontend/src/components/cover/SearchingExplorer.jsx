import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * AAA Aerospace Searching Astronaut Explorer with Holographic LiDAR Scanner
 * Features:
 * - High-detail Apollo/Artemis EMU space suit with gold mirror visor and PLSS backpack
 * - Realistic idle posture: breathing, micro-weight shifting, and cursor tracking
 * - Sculpted rocky planetary ridge pedestal with surface boulders
 * - Sweeping holographic LiDAR fan beam with ground point-cloud elevation pings
 * - Floating 3D coordinate reticle HUD displaying active planetary telemetry
 */
export default function SearchingExplorer({ themeColor = '#06b6d4' }) {
  const explorerGroup = useRef();
  const scanBeamRef = useRef();
  const visorRef = useRef();
  const targetReticleRef = useRef();
  const groundGridRef = useRef();
  const upperBodyRef = useRef();

  // 1. Planetary Surface Boulders on Ridge
  const boulders = useMemo(
    () => [
      { pos: [1.2, 0.1, 0.8], scale: [0.35, 0.22, 0.3], rot: [0.2, 0.5, 0.1] },
      { pos: [-1.4, 0.05, 0.6], scale: [0.45, 0.3, 0.38], rot: [0.4, -0.3, 0.2] },
      { pos: [0.8, -0.1, -1.1], scale: [0.55, 0.4, 0.45], rot: [-0.3, 0.8, 0] },
      { pos: [-0.9, -0.05, -0.9], scale: [0.3, 0.25, 0.3], rot: [0.1, -0.6, 0.3] },
      { pos: [1.6, -0.2, -0.2], scale: [0.25, 0.18, 0.22], rot: [0.5, 0.2, -0.4] },
    ],
    []
  );

  // 2. Holographic Ground Elevation Point Cloud Grid
  const gridPoints = useMemo(() => {
    const pts = [];
    for (let x = -2; x <= 2; x += 0.4) {
      for (let z = 0.5; z <= 3.8; z += 0.4) {
        pts.push({
          x,
          y: -0.45 + Math.sin(x * 1.5) * 0.15 + (Math.random() - 0.5) * 0.08,
          z,
          basePhase: Math.random() * Math.PI * 2,
        });
      }
    }
    const positions = new Float32Array(pts.length * 3);
    for (let i = 0; i < pts.length; i++) {
      positions[i * 3] = pts[i].x;
      positions[i * 3 + 1] = pts[i].y;
      positions[i * 3 + 2] = pts[i].z;
    }
    return { positions, pts };
  }, []);

  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime();
    const mouse = state.pointer;

    // --- A. Natural Astronaut Idle & Cursor Tracking ---
    if (explorerGroup.current) {
      // Subtle rhythmic breathing
      explorerGroup.current.position.y = -3.15 + Math.sin(time * 1.6) * 0.035;
      // Soft weight transfer shift
      explorerGroup.current.rotation.z = Math.sin(time * 0.8) * 0.015;
    }

    if (upperBodyRef.current) {
      // Torso & head smoothly lean to track cursor
      upperBodyRef.current.rotation.y = -0.35 + mouse.x * 0.32;
      upperBodyRef.current.rotation.x = 0.08 - mouse.y * 0.2;
    }

    // --- B. Sweeping Holographic LiDAR Scanner ---
    if (scanBeamRef.current) {
      const sweep = Math.sin(time * 2.2) * 0.55;
      scanBeamRef.current.rotation.y = sweep;
      scanBeamRef.current.rotation.z = Math.cos(time * 1.4) * 0.12;
    }

    // Floating 3D holographic coordinate reticle HUD
    if (targetReticleRef.current) {
      targetReticleRef.current.rotation.z = time * 0.8;
      const pulse = 1 + Math.sin(time * 4) * 0.12;
      targetReticleRef.current.scale.set(pulse, pulse, pulse);
    }

    // Holographic ground elevation point cloud wave
    if (groundGridRef.current) {
      const mat = groundGridRef.current.material;
      mat.opacity = 0.35 + Math.sin(time * 3) * 0.2;
    }
  });

  return (
    <group position={[4.6, -3.2, 2.5]}>
      {/* ======================================================== */}
      {/* 1. SCULPTED PLANETARY RIDGE PEDESTAL                      */}
      {/* ======================================================== */}
      {/* Core Terraced Bedrock */}
      <mesh position={[0, -0.65, 0]} receiveShadow>
        <cylinderGeometry args={[2.4, 3.6, 1.3, 24]} />
        <meshStandardMaterial
          color="#0f172a"
          roughness={0.92}
          metalness={0.15}
        />
      </mesh>

      {/* Surface Regolith Crust Tier */}
      <mesh position={[0, -0.05, 0]}>
        <cylinderGeometry args={[2.5, 2.7, 0.25, 24]} />
        <meshStandardMaterial
          color="#1e293b"
          roughness={0.88}
          metalness={0.2}
        />
      </mesh>

      {/* Scattered Surface Regolith Boulders */}
      {boulders.map((b, i) => (
        <mesh
          key={i}
          position={b.pos}
          scale={b.scale}
          rotation={b.rot}
        >
          <dodecahedronGeometry args={[1, 1]} />
          <meshStandardMaterial
            color="#334155"
            roughness={0.95}
            metalness={0.1}
          />
        </mesh>
      ))}

      {/* Ground Elevation Point Cloud Grid */}
      <points ref={groundGridRef} position={[0, 0.4, 0]}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={gridPoints.positions.length / 3}
            array={gridPoints.positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.1}
          color={themeColor}
          transparent
          opacity={0.45}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* ======================================================== */}
      {/* 2. ASTRONAUT EXPLORER (APOLLO / ARTEMIS EMU SUIT)         */}
      {/* ======================================================== */}
      <group ref={explorerGroup}>
        {/* Lower Body (Legs & Boots anchored to rock) */}
        {/* Left Leg */}
        <group position={[-0.22, 0.4, 0]}>
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[0.13, 0.15, 0.85, 16]} />
            <meshStandardMaterial color="#334155" roughness={0.75} />
          </mesh>
          {/* Left Boot */}
          <mesh position={[0, -0.45, 0.08]}>
            <boxGeometry args={[0.22, 0.16, 0.36]} />
            <meshStandardMaterial color="#0f172a" roughness={0.9} metalness={0.3} />
          </mesh>
        </group>

        {/* Right Leg */}
        <group position={[0.22, 0.4, 0]}>
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[0.13, 0.15, 0.85, 16]} />
            <meshStandardMaterial color="#334155" roughness={0.75} />
          </mesh>
          {/* Right Boot */}
          <mesh position={[0, -0.45, 0.08]}>
            <boxGeometry args={[0.22, 0.16, 0.36]} />
            <meshStandardMaterial color="#0f172a" roughness={0.9} metalness={0.3} />
          </mesh>
        </group>

        {/* Articulated Upper Body & Torso */}
        <group ref={upperBodyRef} position={[0, 0, 0]}>
          {/* Suit Torso (EVA Outer Layer) */}
          <mesh position={[0, 1.25, 0]}>
            <boxGeometry args={[0.66, 0.95, 0.46]} />
            <meshStandardMaterial
              color="#e2e8f0"
              roughness={0.55}
              metalness={0.25}
            />
          </mesh>

          {/* Chest DCM (Display and Control Module) */}
          <mesh position={[0, 1.35, 0.25]}>
            <boxGeometry args={[0.34, 0.32, 0.08]} />
            <meshStandardMaterial color="#0284c7" metalness={0.7} roughness={0.3} />
          </mesh>
          {/* DCM Status Light indicators */}
          <mesh position={[-0.1, 1.45, 0.3]}>
            <sphereGeometry args={[0.025, 8, 8]} />
            <meshBasicMaterial color="#10b981" />
          </mesh>
          <mesh position={[0.1, 1.45, 0.3]}>
            <sphereGeometry args={[0.025, 8, 8]} />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>

          {/* PLSS (Portable Life Support System) Backpack */}
          <mesh position={[0, 1.32, -0.32]}>
            <boxGeometry args={[0.56, 0.88, 0.28]} />
            <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.4} />
          </mesh>
          {/* Dual Oxygen Cylinder Tops */}
          {[-0.16, 0.16].map((ox, i) => (
            <mesh key={i} position={[ox, 1.82, -0.32]}>
              <cylinderGeometry args={[0.08, 0.08, 0.18, 12]} />
              <meshStandardMaterial color="#64748b" metalness={0.8} />
            </mesh>
          ))}
          {/* PLSS Comm Antenna */}
          <mesh position={[0.22, 2.05, -0.32]}>
            <cylinderGeometry args={[0.015, 0.015, 0.55, 8]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.9} />
          </mesh>

          {/* Helmet & Visor */}
          <mesh position={[0, 1.95, 0]}>
            <sphereGeometry args={[0.36, 28, 28]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.4} metalness={0.3} />
          </mesh>

          {/* Ultra-Reflective Gold Sun Visor */}
          <mesh ref={visorRef} position={[0, 1.95, 0.18]}>
            <sphereGeometry args={[0.27, 24, 24, 0, Math.PI * 2, 0, Math.PI / 1.9]} />
            <meshStandardMaterial
              color="#fbbf24"
              metalness={0.96}
              roughness={0.04}
              emissive="#f59e0b"
              emissiveIntensity={0.35}
            />
          </mesh>

          {/* Dual Helmet Survey Lamps (Left & Right) */}
          {[-0.32, 0.32].map((lx, i) => (
            <group key={i} position={[lx, 2.05, 0.12]}>
              <mesh>
                <boxGeometry args={[0.07, 0.07, 0.12]} />
                <meshStandardMaterial color="#475569" metalness={0.8} />
              </mesh>
              <pointLight color="#ffffff" intensity={1.5} distance={4} />
            </group>
          ))}

          {/* Left Arm Holding Scanner */}
          <mesh position={[-0.42, 1.25, 0.22]} rotation={[0.85, 0.25, -0.25]}>
            <cylinderGeometry args={[0.1, 0.1, 0.65, 12]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.6} />
          </mesh>

          {/* Right Arm Supporting Scanner */}
          <mesh position={[0.42, 1.25, 0.22]} rotation={[0.85, -0.25, 0.25]}>
            <cylinderGeometry args={[0.1, 0.1, 0.65, 12]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.6} />
          </mesh>

          {/* ======================================================== */}
          {/* 3. SCIENTIFIC HANDHELD HOLOGRAPHIC SPECTROMETER          */}
          {/* ======================================================== */}
          <group position={[0, 1.15, 0.58]}>
            {/* Device Main Chassis */}
            <mesh>
              <boxGeometry args={[0.32, 0.2, 0.36]} />
              <meshStandardMaterial color="#0284c7" metalness={0.85} roughness={0.15} />
            </mesh>

            {/* Display HUD Monitor (Angled toward astronaut) */}
            <mesh position={[0, 0.11, -0.05]} rotation={[-Math.PI / 3.5, 0, 0]}>
              <planeGeometry args={[0.26, 0.18]} />
              <meshBasicMaterial color="#38bdf8" />
            </mesh>

            {/* Optical LiDAR Scanner Emitter Lens */}
            <mesh position={[0, 0, 0.19]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.09, 0.09, 0.06, 16]} />
              <meshStandardMaterial color="#0f172a" metalness={0.9} />
            </mesh>

            {/* --- Sweeping Holographic LiDAR Conical Fan Beam --- */}
            <group ref={scanBeamRef} position={[0, 0.05, 0.25]}>
              {/* Volumetric Scan Fan Cone */}
              <mesh rotation={[-Math.PI / 4.2, 0, 0]} position={[0, 1.9, 2.4]}>
                <coneGeometry args={[2.2, 4.8, 32, 1, true]} />
                <meshBasicMaterial
                  color={themeColor}
                  transparent
                  opacity={0.18}
                  side={THREE.DoubleSide}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                />
              </mesh>

              {/* Sweeping Center Laser Beam Line */}
              <mesh rotation={[-Math.PI / 4.2, 0, 0]} position={[0, 1.9, 2.4]}>
                <cylinderGeometry args={[0.015, 0.015, 4.8, 8]} />
                <meshBasicMaterial
                  color="#ffffff"
                  transparent
                  opacity={0.85}
                  blending={THREE.AdditiveBlending}
                />
              </mesh>

              {/* Focal Laser Illumination Light */}
              <pointLight color={themeColor} intensity={3.5} distance={10} />

              {/* Floating 3D Holographic Reticle HUD at Target Distance */}
              <group ref={targetReticleRef} position={[0, 3.2, 4.2]}>
                {/* Outer Reticle Ring */}
                <mesh>
                  <ringGeometry args={[0.55, 0.6, 32]} />
                  <meshBasicMaterial
                    color={themeColor}
                    transparent
                    opacity={0.8}
                    side={THREE.DoubleSide}
                    blending={THREE.AdditiveBlending}
                  />
                </mesh>
                {/* Inner Crosshair Lines */}
                <mesh>
                  <boxGeometry args={[0.8, 0.03, 0.01]} />
                  <meshBasicMaterial color={themeColor} transparent opacity={0.7} />
                </mesh>
                <mesh>
                  <boxGeometry args={[0.03, 0.8, 0.01]} />
                  <meshBasicMaterial color={themeColor} transparent opacity={0.7} />
                </mesh>
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
