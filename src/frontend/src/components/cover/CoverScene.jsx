import React, { Suspense, useEffect, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import Starfield from './Starfield';
import LaunchSatellite from './LaunchSatellite';
import SearchingExplorer from './SearchingExplorer';
import gsap from 'gsap';

function CameraController({ cameraMode = 'wide' }) {
  const { camera } = useThree();

  useEffect(() => {
    let targetPos = [0, 0, 16];

    if (cameraMode === 'rocket') {
      targetPos = [-8, 2, 8];
    } else if (cameraMode === 'astronaut') {
      targetPos = [5.2, -2.6, 7.8];
    } else if (cameraMode === 'horizon') {
      targetPos = [0, -5, 13];
    } else {
      // wide
      targetPos = [0, 0, 16];
    }

    gsap.to(camera.position, {
      x: targetPos[0],
      y: targetPos[1],
      z: targetPos[2],
      duration: 1.6,
      ease: 'power3.inOut',
    });
  }, [cameraMode, camera]);

  return null;
}

export default function CoverScene({ activeThemeIndex, cameraMode = 'wide' }) {
  // Theme ambient lighting colors corresponding to the 6 exploration motifs
  const themeColors = [
    '#38bdf8', // Launch: sky blue
    '#fb923c', // Landing: warm orange retro
    '#06b6d4', // Exploring: cyan scan
    '#f87171', // Rover: mars red albedo
    '#a855f7', // Soil chemistry: violet spectral laser
    '#34d399', // Geology: emerald strata
  ];
  const activeColor = themeColors[activeThemeIndex] || '#38bdf8';

  return (
    <div className="absolute inset-0 w-full h-full bg-[#050711] overflow-hidden select-none">
      <Canvas
        camera={{ position: [0, 0, 16], fov: 50 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
      >
        <CameraController cameraMode={cameraMode} />
        <Suspense fallback={null}>
          {/* Deep Space Ambient Light */}
          <ambientLight intensity={0.48} />

          {/* Distant Solar Directional Beam */}
          <directionalLight
            position={[14, 12, 10]}
            intensity={2.0}
            color="#ffffff"
          />

          {/* Dynamic Theme Nebula Corona Point Light */}
          <pointLight
            position={[-8, 6, 2]}
            color={activeColor}
            intensity={2.6}
            distance={45}
          />

          {/* Procedural Stratified Starfield with Dynamic Theme Nebula */}
          <Starfield count={4200} themeColor={activeColor} />

          {/* Realistic Looping Rocket Launch & Telemetry Satellite */}
          <LaunchSatellite themeColor={activeColor} />

          {/* Searching Apollo/Artemis Explorer with Holographic LiDAR Fan */}
          <SearchingExplorer themeColor={activeColor} />
        </Suspense>
      </Canvas>

      {/* Atmospheric vignette gradient overlay for cinematic contrast */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#050711] via-transparent to-[#050711]/60" />
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_0%,rgba(5,7,17,0.45)_100%)]" />
    </div>
  );
}
