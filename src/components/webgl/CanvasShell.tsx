'use client';

import React, { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { View } from '@react-three/drei';
import { usePortfolio } from '@/context/PortfolioContext';
import { DisintegrationScene } from './DisintegrationScene';

export function CanvasShell() {
  const {
    appShellRef,
    disintegration,
    clearDisintegration,
    hasActiveWebGLView,
    reducedMotion,
  } = usePortfolio();

  const [tabVisible, setTabVisible] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const onVisibility = () => {
      setTabVisible(document.visibilityState === 'visible');
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  if (!mounted) {
    return null;
  }

  const shouldAnimate = tabVisible && hasActiveWebGLView && (!reducedMotion || disintegration !== null);

  return (
    <>
      {/* Full-viewport overlay track solely for modal/block particle disintegration */}
      {disintegration && (
        <View
          aria-hidden="true"
          className="fixed inset-0 w-full h-full z-[70] pointer-events-none"
        >
          <DisintegrationScene
            key={disintegration.id}
            request={disintegration}
            onComplete={clearDisintegration}
          />
        </View>
      )}

      {/* Single persistent WebGL <Canvas> across the entire application */}
      <div
        aria-hidden="true"
        className={`fixed inset-0 pointer-events-none ${
          disintegration ? 'z-[60]' : 'z-10'
        }`}
      >
        <Canvas
          className="w-full h-full"
          dpr={[1, 2]}
          frameloop={shouldAnimate ? 'always' : 'demand'}
          eventSource={appShellRef as React.RefObject<HTMLElement>}
          eventPrefix="client"
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
          }}
          camera={{ position: [0, 0, 5], fov: 45, near: 0.1, far: 100 }}
        >
          <View.Port />
        </Canvas>
      </div>
    </>
  );
}
