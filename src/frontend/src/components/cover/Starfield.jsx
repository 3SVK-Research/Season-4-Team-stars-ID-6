import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * AAA Aerospace Multi-Layer Starfield & Dynamic Cosmic Nebula
 * Features deep stellar stratification, pulsating beacon stars, and theme-reactive nebula clouds
 */
export default function Starfield({ count = 4200, themeColor = '#38bdf8' }) {
  const deepStarsRef = useRef();
  const brightStarsRef = useRef();
  const nebulaRef = useRef();

  // 1. Deep Field Stratified Stars
  const [deepPositions, deepColors] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const palette = [
      new THREE.Color('#ffffff'), // Pure white
      new THREE.Color('#bae6fd'), // Sky blue
      new THREE.Color('#e0e7ff'), // Indigo tint
      new THREE.Color('#fed7aa'), // Stellar gold
      new THREE.Color('#fbcfe8'), // Distant magenta
    ];

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const radius = 40 + Math.random() * 180;
      const theta = 2 * Math.PI * Math.random();
      const phi = Math.acos(2 * Math.random() - 1);

      pos[i3] = radius * Math.sin(phi) * Math.cos(theta);
      pos[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      pos[i3 + 2] = radius * Math.cos(phi);

      const c = palette[Math.floor(Math.random() * palette.length)];
      col[i3] = c.r;
      col[i3 + 1] = c.g;
      col[i3 + 2] = c.b;
    }
    return [pos, col];
  }, [count]);

  // 2. Bright Focal Navigational Stars (Pulsating)
  const brightCount = 180;
  const [brightPositions, brightColors] = useMemo(() => {
    const pos = new Float32Array(brightCount * 3);
    const col = new Float32Array(brightCount * 3);
    const brightPalette = [
      new THREE.Color('#ffffff'),
      new THREE.Color('#38bdf8'),
      new THREE.Color('#facc15'),
      new THREE.Color('#a855f7'),
    ];

    for (let i = 0; i < brightCount; i++) {
      const i3 = i * 3;
      const radius = 25 + Math.random() * 70;
      const theta = 2 * Math.PI * Math.random();
      const phi = Math.acos(2 * Math.random() - 1);

      pos[i3] = radius * Math.sin(phi) * Math.cos(theta);
      pos[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      pos[i3 + 2] = radius * Math.cos(phi);

      const c = brightPalette[Math.floor(Math.random() * brightPalette.length)];
      col[i3] = c.r;
      col[i3 + 1] = c.g;
      col[i3 + 2] = c.b;
    }
    return [pos, col];
  }, [brightCount]);

  // 3. Volumetric Theme Nebula Cloud Particles
  const nebulaCount = 650;
  const [nebulaPositions] = useMemo(() => {
    const pos = new Float32Array(nebulaCount * 3);
    for (let i = 0; i < nebulaCount; i++) {
      const i3 = i * 3;
      // Clustered along galactic plane
      const u = Math.random();
      const spread = 28;
      pos[i3] = (Math.random() - 0.5) * spread * 2;
      pos[i3 + 1] = (Math.random() - 0.5) * spread * 0.8 + 2;
      pos[i3 + 2] = -12 + (Math.random() - 0.5) * spread;
    }
    return [pos];
  }, [nebulaCount]);

  // Frame Animation Loop
  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime();
    const mouse = state.pointer;

    // Slow ambient rotation with smooth cursor parallax damping
    if (deepStarsRef.current) {
      deepStarsRef.current.rotation.y = time * 0.008 + mouse.x * 0.05;
      deepStarsRef.current.rotation.x = time * 0.004 - mouse.y * 0.03;
    }

    if (brightStarsRef.current) {
      brightStarsRef.current.rotation.y = time * 0.012 + mouse.x * 0.08;
      brightStarsRef.current.rotation.x = time * 0.006 - mouse.y * 0.05;
    }

    if (nebulaRef.current) {
      nebulaRef.current.rotation.z = Math.sin(time * 0.1) * 0.08;
      nebulaRef.current.position.y = Math.sin(time * 0.3) * 0.5;
    }
  });

  return (
    <group>
      {/* Deep Stellar Background */}
      <points ref={deepStarsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={deepPositions.length / 3}
            array={deepPositions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={deepColors.length / 3}
            array={deepColors}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.65}
          vertexColors
          transparent
          opacity={0.88}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      {/* Bright Navigational Focal Stars */}
      <points ref={brightStarsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={brightPositions.length / 3}
            array={brightPositions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={brightColors.length / 3}
            array={brightColors}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={1.4}
          vertexColors
          transparent
          opacity={0.95}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      {/* Volumetric Theme-Reactive Nebula Cloud */}
      <points ref={nebulaRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={nebulaPositions.length / 3}
            array={nebulaPositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={3.8}
          color={themeColor}
          transparent
          opacity={0.16}
          sizeAttenuation
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
}
