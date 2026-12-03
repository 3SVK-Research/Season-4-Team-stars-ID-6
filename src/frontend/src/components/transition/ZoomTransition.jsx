import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

export default function ZoomTransition({ isTransitioning, onComplete, children }) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (isTransitioning && containerRef.current) {
      const tl = gsap.timeline({
        onComplete: () => {
          if (onComplete) onComplete();
        },
      });

      // Cinematic Zoom-out camera pull back choreography
      tl.to(containerRef.current, {
        scale: 0.72,
        opacity: 0,
        filter: 'blur(10px)',
        duration: 0.85,
        ease: 'power2.inOut',
      })
      .set(containerRef.current, {
        scale: 1.25,
        filter: 'blur(14px)',
      })
      .to(containerRef.current, {
        scale: 1,
        opacity: 1,
        filter: 'blur(0px)',
        duration: 0.95,
        ease: 'power3.out',
      });
    }
  }, [isTransitioning, onComplete]);

  return (
    <div ref={containerRef} className="w-full h-full">
      {children}
    </div>
  );
}
