import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * AAA Aerospace Looping Launch Vehicle & Orbiting Telemetry Reconnaissance Satellite
 * Features:
 * - Multi-stage launcher with dual strap-on boosters and engine gimbals
 * - Supersonic rocket exhaust with incandescent shock diamonds and trailing particle sparks
 * - Gold MLI-foil reconnaissance satellite with articulated solar arrays and expanding RF telemetry waves
 */
export default function LaunchSatellite({ themeColor = '#38bdf8' }) {
  const rocketGroup = useRef();
  const flameCoreRef = useRef();
  const flameOuterRef = useRef();
  const shockDiamondsRef = useRef();
  const satelliteGroup = useRef();
  const satDishRef = useRef();
  const telemetryRingsRef = useRef();
  const exhaustParticlesRef = useRef();

  // 1. Dynamic Exhaust Particle Trail (Sparks & Smoke)
  const particleCount = 160;
  const [particlePositions, particleData] = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    const data = [];
    for (let i = 0; i < particleCount; i++) {
      pos[i * 3] = 0;
      pos[i * 3 + 1] = -100; // start hidden offscreen
      pos[i * 3 + 2] = 0;
      data.push({
        x: 0,
        y: -100,
        z: 0,
        vx: (Math.random() - 0.5) * 0.15,
        vy: -(Math.random() * 0.4 + 0.3),
        vz: (Math.random() - 0.5) * 0.15,
        life: Math.random(),
        maxLife: 0.8 + Math.random() * 0.6,
      });
    }
    return [pos, data];
  }, [particleCount]);

  // 2. Satellite Telemetry RF Wave Pulse Rings
  const waveCount = 3;
  const waves = useMemo(
    () => [
      { radius: 0.6, opacity: 0.8 },
      { radius: 1.4, opacity: 0.5 },
      { radius: 2.2, opacity: 0.2 },
    ],
    []
  );

  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime();

    // --- A. Rocket Trajectory & Dynamics ---
    if (rocketGroup.current) {
      // Parabolic gravity-turn orbital ascent (repeats every 14 seconds)
      const cycleTime = 14;
      const progress = (time % cycleTime) / cycleTime; // 0 to 1

      // Ease along launch arc
      const t = progress;
      const x = -22 + t * 44;
      const y = -14 + Math.sin(t * Math.PI * 0.85) * 22 + t * 4;
      const z = -6 - t * 14;

      rocketGroup.current.position.set(x, y, z);

      // Pitch-over gravity turn angle
      const pitchAngle = -Math.PI / 4 + (t - 0.5) * 0.55;
      rocketGroup.current.rotation.z = pitchAngle;
      rocketGroup.current.rotation.x = Math.sin(time * 0.8) * 0.08;
      // Longitudinal roll
      rocketGroup.current.rotation.y = time * 0.4;

      // Flame & Shock Diamond Flickering
      if (flameCoreRef.current && flameOuterRef.current) {
        const jitter = 1 + Math.sin(time * 45) * 0.22 + Math.cos(time * 30) * 0.12;
        flameCoreRef.current.scale.set(jitter * 0.9, jitter * 1.4, jitter * 0.9);
        flameOuterRef.current.scale.set(jitter, jitter * 1.6, jitter);
      }

      if (shockDiamondsRef.current) {
        shockDiamondsRef.current.rotation.y = time * 2;
        shockDiamondsRef.current.scale.setScalar(1 + Math.sin(time * 60) * 0.15);
      }

      // Update exhaust particles in rocket frame
      if (exhaustParticlesRef.current) {
        const posArray = exhaustParticlesRef.current.geometry.attributes.position.array;
        for (let i = 0; i < particleCount; i++) {
          const p = particleData[i];
          p.life += delta;
          if (p.life > p.maxLife) {
            // Respawn at rocket engine bell
            p.life = 0;
            p.x = (Math.random() - 0.5) * 0.25;
            p.y = -1.2;
            p.z = (Math.random() - 0.5) * 0.25;
            p.vx = (Math.random() - 0.5) * 0.25;
            p.vy = -(Math.random() * 0.6 + 0.5);
            p.vz = (Math.random() - 0.5) * 0.25;
          } else {
            p.x += p.vx * delta * 8;
            p.y += p.vy * delta * 8;
            p.z += p.vz * delta * 8;
          }
          posArray[i * 3] = p.x;
          posArray[i * 3 + 1] = p.y;
          posArray[i * 3 + 2] = p.z;
        }
        exhaustParticlesRef.current.geometry.attributes.position.needsUpdate = true;
      }
    }

    // --- B. High-Altitude Reconnaissance Satellite Orbit ---
    if (satelliteGroup.current) {
      const satRadius = 26;
      const satSpeed = time * 0.22;
      const sx = Math.cos(satSpeed) * satRadius;
      const sy = 8.5 + Math.sin(satSpeed * 0.6) * 4.5;
      const sz = Math.sin(satSpeed) * satRadius - 12;

      satelliteGroup.current.position.set(sx, sy, sz);

      // Satellite attitude stabilization: steer dish toward planet/explorer
      satelliteGroup.current.rotation.y = satSpeed + Math.PI / 2;
      satelliteGroup.current.rotation.x = Math.sin(time * 0.4) * 0.12;

      // Parabolic dish continuous micro-tracking
      if (satDishRef.current) {
        satDishRef.current.rotation.z = Math.sin(time * 1.5) * 0.1;
      }

      // Telemetry RF wave expansion loop
      if (telemetryRingsRef.current) {
        telemetryRingsRef.current.children.forEach((ring, idx) => {
          const phase = (time * 1.2 + idx * 0.6) % 2;
          const scale = 0.5 + phase * 1.8;
          ring.scale.set(scale, scale, scale);
          ring.material.opacity = Math.max(0, (1 - phase / 2) * 0.65);
        });
      }
    }
  });

  return (
    <>
      {/* ======================================================== */}
      {/* 1. AEROSPACE LAUNCH VEHICLE (ROCKET)                      */}
      {/* ======================================================== */}
      <group ref={rocketGroup}>
        {/* Core First Stage Cryogenic Tank */}
        <mesh position={[0, 1.3, 0]}>
          <cylinderGeometry args={[0.34, 0.36, 2.8, 32]} />
          <meshStandardMaterial
            color="#f8fafc"
            metalness={0.75}
            roughness={0.2}
          />
        </mesh>

        {/* Black & White NASA Roll Marking Band */}
        <mesh position={[0, 1.8, 0]}>
          <cylinderGeometry args={[0.342, 0.342, 0.4, 32]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.5} />
        </mesh>

        {/* Interstage Structural Truss Ring */}
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.33, 0.35, 0.25, 24]} />
          <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.2} />
        </mesh>

        {/* Aerodynamic Ogive Payload Fairing (Nose Cone) */}
        <mesh position={[0, 3.2, 0]}>
          <coneGeometry args={[0.34, 1.1, 32]} />
          <meshStandardMaterial
            color="#0284c7"
            metalness={0.65}
            roughness={0.25}
          />
        </mesh>

        {/* Dual Strap-On Solid Rocket Boosters (SRBs) */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.52, 0.8, 0]}>
            {/* Booster Cylinder */}
            <mesh>
              <cylinderGeometry args={[0.16, 0.16, 2.2, 20]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.6} roughness={0.3} />
            </mesh>
            {/* Aerodynamic Booster Nose Cone */}
            <mesh position={[0, 1.3, 0]}>
              <coneGeometry args={[0.16, 0.5, 20]} />
              <meshStandardMaterial color="#ef4444" metalness={0.5} roughness={0.3} />
            </mesh>
            {/* Booster Gimbal Nozzle */}
            <mesh position={[0, -1.25, 0]}>
              <cylinderGeometry args={[0.1, 0.16, 0.3, 16]} />
              <meshStandardMaterial color="#1e293b" metalness={0.9} roughness={0.1} />
            </mesh>
            {/* Booster Attachment Struts */}
            <mesh position={[-side * 0.12, 0.3, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.03, 0.03, 0.24, 8]} />
              <meshStandardMaterial color="#64748b" metalness={0.8} />
            </mesh>
          </group>
        ))}

        {/* Core Engine Gimbal Cluster Bell */}
        <mesh position={[0, -0.3, 0]}>
          <cylinderGeometry args={[0.18, 0.32, 0.5, 24]} />
          <meshStandardMaterial
            color="#334155"
            metalness={0.92}
            roughness={0.15}
          />
        </mesh>

        {/* Aerodynamic Base Stabilizer Fins */}
        {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((angle, i) => (
          <mesh
            key={i}
            position={[Math.cos(angle) * 0.44, 0.1, Math.sin(angle) * 0.44]}
            rotation={[0, -angle, 0]}
          >
            <boxGeometry args={[0.22, 0.55, 0.04]} />
            <meshStandardMaterial color="#ef4444" metalness={0.5} roughness={0.3} />
          </mesh>
        ))}

        {/* --- Multi-Layer Supersonic Thrust Plume --- */}
        <group position={[0, -0.6, 0]}>
          {/* Inner Incandescent Plasma Core (White/Cyan) */}
          <mesh ref={flameCoreRef} position={[0, -0.5, 0]}>
            <coneGeometry args={[0.14, 1.2, 20]} />
            <meshBasicMaterial color="#e0f2fe" transparent opacity={0.95} />
          </mesh>

          {/* Shock Diamonds (Mach Disk glowing rings along plume axis) */}
          <group ref={shockDiamondsRef}>
            {[-0.3, -0.65, -1.0, -1.35].map((yOffset, idx) => (
              <mesh key={idx} position={[0, yOffset, 0]}>
                <torusGeometry args={[0.09 - idx * 0.015, 0.025, 8, 20]} />
                <meshBasicMaterial
                  color="#38bdf8"
                  transparent
                  opacity={0.85 - idx * 0.15}
                  blending={THREE.AdditiveBlending}
                />
              </mesh>
            ))}
          </group>

          {/* Outer Fiery Plasma Envelope (Golden/Orange) */}
          <mesh ref={flameOuterRef} position={[0, -0.9, 0]}>
            <coneGeometry args={[0.28, 2.0, 20]} />
            <meshBasicMaterial
              color="#ff7b00"
              transparent
              opacity={0.75}
              blending={THREE.AdditiveBlending}
            />
          </mesh>

          {/* Trailing Spark & Exhaust Embers Point Cloud */}
          <points ref={exhaustParticlesRef}>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                count={particlePositions.length / 3}
                array={particlePositions}
                itemSize={3}
              />
            </bufferGeometry>
            <pointsMaterial
              size={0.25}
              color="#fbbf24"
              transparent
              opacity={0.7}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </points>

          {/* Dynamic Rocket Thruster Point Light */}
          <pointLight color="#ff8800" intensity={6} distance={12} />
          <pointLight color="#38bdf8" intensity={3} distance={4} />
        </group>
      </group>

      {/* ======================================================== */}
      {/* 2. ORBITING RECONNAISSANCE SATELLITE                      */}
      {/* ======================================================== */}
      <group ref={satelliteGroup}>
        {/* Main Satellite Chassis Bus with Gold MLI Insulation Foil */}
        <mesh>
          <boxGeometry args={[1.0, 1.0, 1.4]} />
          <meshStandardMaterial
            color="#eab308"
            metalness={0.92}
            roughness={0.12}
            emissive="#ca8a04"
            emissiveIntensity={0.25}
          />
        </mesh>

        {/* Chassis Avionics Trim & Sensor Housing */}
        <mesh position={[0, 0, -0.72]}>
          <boxGeometry args={[0.75, 0.75, 0.12]} />
          <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.3} />
        </mesh>

        {/* High-Gain Steerable Parabolic Dish Antenna */}
        <group ref={satDishRef} position={[0, 0, 0.85]} rotation={[Math.PI / 2.2, 0, 0]}>
          {/* Parabolic Reflector Dish */}
          <mesh>
            <cylinderGeometry args={[0.65, 0.08, 0.18, 32]} />
            <meshStandardMaterial
              color="#f8fafc"
              metalness={0.85}
              roughness={0.15}
            />
          </mesh>
          {/* Sub-Reflector Feed Horn Tripod */}
          <mesh position={[0, 0.28, 0]}>
            <coneGeometry args={[0.12, 0.28, 12]} />
            <meshStandardMaterial color="#38bdf8" metalness={0.9} roughness={0.1} />
          </mesh>

          {/* --- Pulsing Telemetry RF Transmission Waves --- */}
          <group ref={telemetryRingsRef} position={[0, 0.35, 0]}>
            {waves.map((w, idx) => (
              <mesh key={idx} rotation={[Math.PI / 2, 0, 0]}>
                <ringGeometry args={[w.radius * 0.9, w.radius, 32]} />
                <meshBasicMaterial
                  color={themeColor}
                  transparent
                  opacity={w.opacity}
                  side={THREE.DoubleSide}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                />
              </mesh>
            ))}
          </group>
        </group>

        {/* Articulated Dual Photovoltaic Solar Wings (Left & Right) */}
        {[-1, 1].map((dir, i) => (
          <group key={i} position={[dir * 2.3, 0, 0]}>
            {/* Primary Solar Array Panel */}
            <mesh>
              <boxGeometry args={[3.0, 1.1, 0.04]} />
              <meshStandardMaterial
                color="#172554"
                metalness={0.92}
                roughness={0.08}
                emissive="#1d4ed8"
                emissiveIntensity={0.35}
              />
            </mesh>

            {/* Solar Cell Grid Divisors */}
            {[-1.0, 0, 1.0].map((divX, idx) => (
              <mesh key={idx} position={[divX, 0, 0.025]}>
                <boxGeometry args={[0.04, 1.08, 0.01]} />
                <meshBasicMaterial color="#93c5fd" opacity={0.6} transparent />
              </mesh>
            ))}

            {/* Stepper Motor Deployment Arm */}
            <mesh position={[-dir * 1.6, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.05, 0.05, 0.65, 12]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
            </mesh>
          </group>
        ))}

        {/* Telemetry Navigational Beacons (Flashing Green & Cyan) */}
        <mesh position={[0.48, 0.48, 0.7]}>
          <sphereGeometry args={[0.06, 12, 12]} />
          <meshBasicMaterial color="#10b981" />
        </mesh>
        <mesh position={[-0.48, 0.48, 0.7]}>
          <sphereGeometry args={[0.06, 12, 12]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>

        {/* Satellite Data Uplink Halo Light */}
        <pointLight color={themeColor} intensity={2.5} distance={9} />
      </group>
    </>
  );
}
