'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import gsap from 'gsap';
import { usePortfolio } from '@/context/PortfolioContext';

const SESSION_KEY = 'yash_sawant_preloader_seen';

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

  const pathRef = useRef<SVGPathElement>(null);
  const textWrapRef = useRef<HTMLDivElement>(null);
  const isExitingRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const pendingLiftRef = useRef(false);

  const runCurvedExit = useCallback((onDone?: () => void) => {
    if (isExitingRef.current) return;
    isExitingRef.current = true;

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
          duration: 0.24,
          ease: 'power2.in',
        },
        0
      );
    }

    tl.to(
      state,
      {
        edgeY: 0,
        duration: 0.7,
        ease: 'power4.inOut',
        onUpdate: () => {
          const progress = 1 - state.edgeY / 1000;
          const arch = Math.sin(progress * Math.PI) * 190;
          pathEl.setAttribute('d', buildCurtainPath(state.edgeY, arch));
        },
      },
      0.04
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

  // Trigger curved SVG curtain when navigating between pages
  useEffect(() => {
    if (!routeCurtainHref) return;

    if (reducedMotion) {
      router.push(routeCurtainHref);
      clearRouteCurtain();
      return;
    }

    pendingLiftRef.current = false;
    setMode('route');

    const raf = window.requestAnimationFrame(() => {
      const pathEl = pathRef.current;
      if (!pathEl) {
        router.push(routeCurtainHref);
        clearRouteCurtain();
        setMode('idle');
        return;
      }

      const state = { edgeY: 0 };
      gsap.to(state, {
        edgeY: 1000,
        duration: 0.42,
        ease: 'power3.inOut',
        onUpdate: () => {
          const progress = state.edgeY / 1000;
          const arch = Math.sin(progress * Math.PI) * 160;
          pathEl.setAttribute('d', buildCurtainPath(state.edgeY, arch));
        },
        onComplete: () => {
          pendingLiftRef.current = true;
          router.push(routeCurtainHref);
          window.scrollTo({ top: 0, behavior: 'auto' });
        },
      });
    });

    return () => window.cancelAnimationFrame(raf);
  }, [clearRouteCurtain, reducedMotion, routeCurtainHref, router]);

  // Lift curtain once the target pathname finishes mounting
  useEffect(() => {
    if (
      mode === 'route' &&
      pendingLiftRef.current &&
      routeCurtainHref &&
      pathname === routeCurtainHref
    ) {
      pendingLiftRef.current = false;
      const t = window.setTimeout(() => {
        runCurvedExit(() => clearRouteCurtain());
      }, 90);
      return () => window.clearTimeout(t);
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
      className={`fixed inset-0 z-[100] select-none ${
        mode === 'preloader' ? 'pointer-events-auto cursor-pointer' : 'pointer-events-auto'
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
