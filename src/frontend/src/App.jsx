import React, { useEffect, useState } from 'react';
import CoverPage from './pages/CoverPage';
import MainPortalPage from './pages/MainPortalPage';
import ZoomTransition from './components/transition/ZoomTransition';
import { useAuthStore } from './store/authStore';

export default function App() {
  const { user, isAuthenticated, isLoading, init, logout } = useAuthStore();
  const [isZooming, setIsZooming] = useState(false);
  const [showPortal, setShowPortal] = useState(false);

  useEffect(() => {
    init();
  }, [init]);

  // Sync portal display state with auth state
  useEffect(() => {
    if (isAuthenticated && user) {
      setShowPortal(true);
    } else {
      setShowPortal(false);
      setIsZooming(false);
    }
  }, [isAuthenticated, user]);

  const handleAuthenticated = () => {
    // Trigger GSAP zoom-out transition upon login
    setIsZooming(true);
  };

  const handleZoomComplete = () => {
    setIsZooming(false);
    setShowPortal(true);
  };

  const handleSignOut = async () => {
    await logout();
    setShowPortal(false);
    setIsZooming(false);
  };

  if (isLoading) {
    return (
      <div className="w-screen h-screen bg-[#050711] flex flex-col items-center justify-center text-white font-sans">
        <div className="w-12 h-12 border-2 border-sky-400 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-xs font-mono text-slate-400 tracking-widest uppercase">
          Initializing Planetary Telemetry...
        </p>
      </div>
    );
  }

  return (
    <div className="w-full h-full min-h-screen bg-[#050711] text-white">

      {/* View Switching with Zoom Transition */}
      <ZoomTransition isTransitioning={isZooming} onComplete={handleZoomComplete}>
        {showPortal && user ? (
          <MainPortalPage user={user} onSignOut={handleSignOut} />
        ) : (
          <CoverPage onAuthenticated={handleAuthenticated} />
        )}
      </ZoomTransition>
    </div>
  );
}
