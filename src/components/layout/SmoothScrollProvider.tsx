'use client';

import React, { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePortfolio } from '@/context/PortfolioContext';

gsap.registerPlugin(ScrollTrigger);

export function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { reducedMotion, activeProject, scrollVelocityRef } = usePortfolio();
  const lenisRef = React.useRef<Lenis | null>(null);

  useEffect(() => {
    if (reducedMotion) {
      scrollVelocityRef.current = 0;
      return;
    }

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.1,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', (instance: Lenis) => {
      scrollVelocityRef.current = instance.velocity;
      ScrollTrigger.update();
    });

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
      scrollVelocityRef.current = 0;
    };
  }, [reducedMotion, scrollVelocityRef]);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (activeProject) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [activeProject]);

  return <>{children}</>;
}
