'use client';

import React, { useEffect, useRef } from 'react';
import { usePortfolio } from '@/context/PortfolioContext';

interface ContactParticlesProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
}

interface Particle {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  driftSpeed: number;
}

const PARTICLE_COUNT = 200;
const REPEL_RADIUS = 120;
const SPRING_K = 0.065;
const DAMPING = 0.92;

export function ContactParticles({ containerRef }: ContactParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme, reducedMotion } = usePortfolio();

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles: Particle[] = [];
    let rafId: number | null = null;
    let isVisible = false;

    const pointer = {
      x: -9999,
      y: -9999,
      active: false,
    };

    const seedParticles = (w: number, h: number) => {
      particles = Array.from({ length: PARTICLE_COUNT }, (_, i) => {
        const hx = Math.random() * w;
        const hy = Math.random() * h;
        return {
          homeX: hx,
          homeY: hy,
          x: hx,
          y: hy,
          vx: 0,
          vy: 0,
          size: i % 3 === 0 ? 2 : 1.25,
          alpha: 0.14 + Math.random() * 0.28,
          phase: Math.random() * Math.PI * 2,
          driftSpeed: 0.35 + Math.random() * 0.45,
        };
      });
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(rect.width, 1);
      height = Math.max(rect.height, 1);
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      seedParticles(width, height);
    };

    const particleRgb = theme === 'light' ? '18, 18, 20' : '242, 240, 235';

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        ctx.fillStyle = `rgba(${particleRgb}, ${p.alpha})`;
        ctx.fillRect(p.homeX, p.homeY, p.size, p.size);
      }
    };

    const step = (timeMs: number) => {
      if (!isVisible) {
        rafId = null;
        return;
      }

      const t = timeMs * 0.001;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Subtle ambient drift around home coordinate
        const targetX = p.homeX + Math.sin(t * p.driftSpeed + p.phase) * 3.5;
        const targetY = p.homeY + Math.cos(t * p.driftSpeed * 0.85 + p.phase) * 3.5;

        // Cursor repulsion within 120px radius
        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < REPEL_RADIUS * REPEL_RADIUS && distSq > 0.001) {
            const dist = Math.sqrt(distSq);
            const falloff = 1 - dist / REPEL_RADIUS;
            const force = falloff * falloff * 5.4;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }
        }

        // Spring return toward home + damping ~0.92
        p.vx = (p.vx + (targetX - p.x) * SPRING_K) * DAMPING;
        p.vy = (p.vy + (targetY - p.y) * SPRING_K) * DAMPING;

        p.x += p.vx;
        p.y += p.vy;

        ctx.fillStyle = `rgba(${particleRgb}, ${p.alpha})`;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }

      rafId = window.requestAnimationFrame(step);
    };

    const startLoop = () => {
      if (reducedMotion) {
        drawStatic();
        return;
      }
      if (rafId === null && isVisible) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (reducedMotion) drawStatic();
    });

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = Boolean(entry?.isIntersecting);
        if (isVisible) {
          startLoop();
        } else if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { rootMargin: '100px' }
    );

    resize();
    resizeObserver.observe(container);
    intersectionObserver.observe(container);
    container.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerleave', onPointerLeave);

    if (reducedMotion) {
      drawStatic();
    }

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [containerRef, reducedMotion, theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 z-0 pointer-events-none"
    />
  );
}
