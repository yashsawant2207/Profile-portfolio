'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import gsap from 'gsap';
import { usePortfolio } from '@/context/PortfolioContext';
import {
  getRouteLabel,
  getSkeletonVariant,
  PageSkeleton,
} from '@/components/ui/PageSkeleton';

const SESSION_KEY = 'yash_sawant_preloader_seen';
const ROUTE_LOADING_SUSTAIN_MS = 1000;

const GREETINGS: Array<{ text: string; durationMs: number }> = [
  { text: 'Hello', durationMs: 750 },
  { text: 'नमस्कार', durationMs: 280 },
  { text: 'नमस्ते', durationMs: 270 },
  { text: 'Bonjour', durationMs: 260 },
  { text: 'Ciao', durationMs: 250 },
  { text: 'Olá', durationMs: 250 },
  { text: 'こんにちは', durationMs: 260 },
  { text: 'Guten Tag', durationMs: 280 },
  { text: 'Hallo', durationMs: 600 },
];

function buildCurtainPath(edgeY: number, curveOffset: number): string {
  const clampedEdge = Math.max(0, edgeY);
  const controlY = Math.max(0, clampedEdge + curveOffset);
  return `M0,0 L1440,0 L1440,${clampedEdge.toFixed(2)} Q720,${controlY.toFixed(2)} 0,${clampedEdge.toFixed(2)} Z`;
}

export function PreloaderCurtain() {
  const router = useRouter();
  const pathname = usePathname();
  const { reducedMotion, routeCurtainHref, clearRouteCurtain } = usePortfolio();

  const [mode, setMode] = useState<'idle' | 'preloader' | 'route'>('idle');
  const [greetingIndex, setGreetingIndex] = useState(0);
  const [showRouteSkeleton, setShowRouteSkeleton] = useState(false);

  const pathRef = useRef<SVGPathElement>(null);
  const textWrapRef = useRef<HTMLDivElement>(null);
  const isExitingRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const dropCompleteRef = useRef(false);
  const minHoldElapsedRef = useRef(false);
  const routeArrivedRef = useRef(false);
  const routeDropTweenRef = useRef<gsap.core.Tween | null>(null);
  const minHoldTimerRef = useRef<number | null>(null);

  const runCurvedExit = useCallback((duration = 0.7, onDone?: () => void) => {
    if (isExitingRef.current) return;
    isExitingRef.current = true;
    setShowRouteSkeleton(false);

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    const pathEl = pathRef.current;
    const textEl = textWrapRef.current;

    if (!pathEl) {
      setMode('idle');
      isExitingRef.current = false;
      onDone?.();
      return;
    }

    const state = { edgeY: 1000 };

    const tl = gsap.timeline({
      onComplete: () => {
        setMode('idle');
        isExitingRef.current = false;
        onDone?.();
      },
    });

    if (textEl) {
      tl.to(
        textEl,
        {
          y: -26,
          opacity: 0,
          duration: 0.2,
          ease: 'power2.in',
        },
        0
      );
    }

    tl.to(
      state,
      {
        edgeY: 0,
        duration,
        ease: 'power4.inOut',
        onUpdate: () => {
          const progress = 1 - state.edgeY / 1000;
          const arch = Math.sin(progress * Math.PI) * 190;
          pathEl.setAttribute('d', buildCurtainPath(state.edgeY, arch));
        },
      },
      0.02
    );
  }, []);

  useLayoutEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      document.documentElement.setAttribute('data-preloader', 'done');
      try {
        window.sessionStorage.setItem(SESSION_KEY, '1');
      } catch {
        // ignore storage restrictions
      }
      return;
    }

    let seen = false;
    try {
      seen = window.sessionStorage.getItem(SESSION_KEY) === '1';
    } catch {
      seen = false;
    }

    if (!seen) {
      setGreetingIndex(0);
      setMode('preloader');
    } else {
      document.documentElement.setAttribute('data-preloader', 'done');
    }
  }, []);

  useEffect(() => {
    if (mode !== 'preloader') return;
    document.documentElement.setAttribute('data-preloader', 'done');

    if (pathRef.current) {
      pathRef.current.setAttribute('d', buildCurtainPath(1000, 0));
    }
    if (textWrapRef.current) {
      gsap.set(textWrapRef.current, { y: 0, opacity: 1 });
    }

    let cancelled = false;
    let current = 0;

    const advance = () => {
      if (cancelled || isExitingRef.current) return;
      const step = GREETINGS[current];
      timerRef.current = window.setTimeout(() => {
        if (cancelled || isExitingRef.current) return;
        if (current < GREETINGS.length - 1) {
          current += 1;
          setGreetingIndex(current);
          advance();
        } else {
          try {
            window.sessionStorage.setItem(SESSION_KEY, '1');
          } catch {
            // ignore
          }
          runCurvedExit();
        }
      }, step.durationMs);
    };

    advance();

    const skip = () => {
      try {
        window.sessionStorage.setItem(SESSION_KEY, '1');
      } catch {
        // ignore
      }
      runCurvedExit();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        skip();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      cancelled = true;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mode, runCurvedExit]);

  // Start route navigation immediately while dropping the curved curtain + skeleton
  useEffect(() => {
    if (!routeCurtainHref) return;

    if (reducedMotion) {
      router.push(routeCurtainHref);
      window.scrollTo({ top: 0, behavior: 'auto' });
      clearRouteCurtain();
      return;
    }

    routeDropTweenRef.current?.kill();
    if (minHoldTimerRef.current !== null) {
      window.clearTimeout(minHoldTimerRef.current);
      minHoldTimerRef.current = null;
    }
    isExitingRef.current = false;
    dropCompleteRef.current = false;
    minHoldElapsedRef.current = false;
    routeArrivedRef.current = false;
    setShowRouteSkeleton(false);
    setMode('route');

    // Navigate immediately so network/chunk loading runs in parallel with the 220ms curtain drop
    router.push(routeCurtainHref);
    window.scrollTo({ top: 0, behavior: 'auto' });

    const beginSkeletonSustain = () => {
      dropCompleteRef.current = true;
      setShowRouteSkeleton(true);
      minHoldTimerRef.current = window.setTimeout(() => {
        minHoldTimerRef.current = null;
        minHoldElapsedRef.current = true;
        if (routeArrivedRef.current) {
          runCurvedExit(0.42, () => clearRouteCurtain());
        }
      }, ROUTE_LOADING_SUSTAIN_MS);
    };

    const raf = window.requestAnimationFrame(() => {
      const pathEl = pathRef.current;
      if (!pathEl) {
        beginSkeletonSustain();
        return;
      }

      const state = { edgeY: 0 };
      routeDropTweenRef.current = gsap.to(state, {
        edgeY: 1000,
        duration: 0.22,
        ease: 'power3.inOut',
        onUpdate: () => {
          const progress = state.edgeY / 1000;
          const arch = Math.sin(progress * Math.PI) * 140;
          pathEl.setAttribute('d', buildCurtainPath(state.edgeY, arch));
        },
        onComplete: beginSkeletonSustain,
      });
    });

    // Safety fallback so a failed/cancelled transition never traps the curtain down
    const safetyTimer = window.setTimeout(() => {
      runCurvedExit(0.35, () => clearRouteCurtain());
    }, 9000);

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(safetyTimer);
      if (minHoldTimerRef.current !== null) {
        window.clearTimeout(minHoldTimerRef.current);
        minHoldTimerRef.current = null;
      }
      routeDropTweenRef.current?.kill();
    };
  }, [clearRouteCurtain, reducedMotion, routeCurtainHref, router, runCurvedExit]);

  // Lift curtain once the target pathname finishes mounting AND the 1s skeleton hold elapsed
  useEffect(() => {
    if (
      mode === 'route' &&
      routeCurtainHref &&
      pathname === routeCurtainHref
    ) {
      routeArrivedRef.current = true;
      if (dropCompleteRef.current && minHoldElapsedRef.current) {
        runCurvedExit(0.42, () => clearRouteCurtain());
      }
    }
  }, [clearRouteCurtain, mode, pathname, routeCurtainHref, runCurvedExit]);

  if (mode === 'idle') return null;

  const activeGreeting = GREETINGS[greetingIndex] ?? GREETINGS[0];

  return (
    <div
      role="status"
      aria-live="polite"
      onClick={() => {
        if (mode === 'preloader') {
          try {
            window.sessionStorage.setItem(SESSION_KEY, '1');
          } catch {
            // ignore
          }
          runCurvedExit();
        }
      }}
      className={`fixed inset-0 select-none ${
        mode === 'preloader'
          ? 'z-[100] pointer-events-auto cursor-pointer'
          : 'z-[35] pointer-events-auto overflow-hidden'
      }`}
    >
      <svg
        viewBox="0 0 1440 1000"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full block"
      >
        <path
          ref={pathRef}
          d={buildCurtainPath(mode === 'preloader' ? 1000 : 0, 0)}
          fill="var(--bg-obsidian)"
        />
      </svg>

      {mode === 'route' && showRouteSkeleton && (
        <div className="relative z-10 w-full h-full overflow-hidden">
          <PageSkeleton
            variant={getSkeletonVariant(routeCurtainHref)}
            label={getRouteLabel(routeCurtainHref)}
          />
        </div>
      )}

      {mode === 'preloader' && (
        <div
          ref={textWrapRef}
          className="relative z-10 w-full h-full flex flex-col items-center justify-center px-6"
        >
          <div className="flex items-center gap-4">
            <span
              aria-hidden="true"
              className="inline-block w-2 h-2 rounded-full bg-signal shrink-0"
            />
            <span className="font-display font-medium text-[clamp(1.75rem,3.6vw,3rem)] tracking-tight text-ink-primary">
              {activeGreeting.text}
            </span>
          </div>

          <span className="absolute bottom-8 font-mono text-[10px] tracking-index uppercase text-ink-secondary/60">
            CLICK OR ESC TO SKIP
          </span>
        </div>
      )}
    </div>
  );
}
