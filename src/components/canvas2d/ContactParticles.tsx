'use client';

import React, { useEffect, useRef } from 'react';
import { usePortfolio } from '@/context/PortfolioContext';

interface ContactParticlesProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
}

interface Boid {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  isAccent: boolean;
  phase: number;
  speedScale: number;
}

const BOID_COUNT = 320;
const SEPARATION_RADIUS = 15;
const ALIGNMENT_RADIUS = 58;
const COHESION_RADIUS = 78;
const EVADE_RADIUS = 115;
const EDGE_MARGIN = 26;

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
    let boids: Boid[] = [];
    let rafId: number | null = null;
    let isVisible = false;
    let lastTimeMs = 0;

    const pointer = {
      x: -9999,
      y: -9999,
      active: false,
    };

    const seedBoids = (w: number, h: number) => {
      // Seed 3 distinct migratory schools moving across different regions
      const schools = [
        { cx: w * 0.22, cy: h * 0.34, angle: -0.22 },
        { cx: w * 0.56, cy: h * 0.72, angle: 0.18 },
        { cx: w * 0.82, cy: h * 0.26, angle: -0.12 },
      ];

      boids = Array.from({ length: BOID_COUNT }, (_, i) => {
        const school = schools[i % schools.length];
        const spreadAngle = Math.random() * Math.PI * 2;
        const spreadDist = Math.pow(Math.random(), 0.7) * Math.min(w, h) * 0.16;
        const x =
          ((school.cx + Math.cos(spreadAngle) * spreadDist * 1.45) % w + w) % w;
        const y =
          ((school.cy + Math.sin(spreadAngle) * spreadDist * 0.85) % h + h) % h;

        const speed = 0.85 + Math.random() * 0.55;
        const heading = school.angle + (Math.random() - 0.5) * 0.35;

        return {
          x,
          y,
          vx: Math.cos(heading) * speed,
          vy: Math.sin(heading) * speed,
          radius: i % 5 === 0 ? 3.5 : i % 2 === 0 ? 2.65 : 1.95,
          alpha: 0.24 + Math.random() * 0.34,
          isAccent: i % 9 === 2,
          phase: Math.random() * Math.PI * 2,
          speedScale: 0.85 + Math.random() * 0.35,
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

      seedBoids(width, height);
    };

    const isLight = theme === 'light';
    const primaryRgb = isLight ? '18, 18, 20' : '242, 240, 235';
    const accentRgb = '217, 93, 57';

    const drawBoid = (b: Boid) => {
      ctx.fillStyle = b.isAccent
        ? `rgba(${accentRgb}, ${Math.min(b.alpha + 0.14, 0.72)})`
        : `rgba(${primaryRgb}, ${b.alpha})`;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < boids.length; i++) {
        drawBoid(boids[i]);
      }
    };

    const step = (timeMs: number) => {
      if (!isVisible || document.visibilityState !== 'visible') {
        rafId = null;
        return;
      }

      const dtScale = lastTimeMs
        ? Math.min((timeMs - lastTimeMs) / 16.667, 2.2)
        : 1;
      lastTimeMs = timeMs;
      const t = timeMs * 0.001;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < boids.length; i++) {
        const b = boids[i];

        let sepX = 0;
        let sepY = 0;
        let alignX = 0;
        let alignY = 0;
        let cohX = 0;
        let cohY = 0;
        let alignCount = 0;
        let cohCount = 0;

        for (let j = 0; j < boids.length; j++) {
          if (i === j) continue;
          const other = boids[j];
          const dx = other.x - b.x;
          const dy = other.y - b.y;
          const distSq = dx * dx + dy * dy;

          if (distSq <= 0.0001 || distSq > COHESION_RADIUS * COHESION_RADIUS) {
            continue;
          }

          const dist = Math.sqrt(distSq);

          if (dist < SEPARATION_RADIUS) {
            const push = (SEPARATION_RADIUS - dist) / SEPARATION_RADIUS;
            sepX -= (dx / dist) * push;
            sepY -= (dy / dist) * push;
          }

          if (dist < ALIGNMENT_RADIUS) {
            alignX += other.vx;
            alignY += other.vy;
            alignCount++;
          }

          cohX += other.x;
          cohY += other.y;
          cohCount++;
        }

        let ax = sepX * 0.055;
        let ay = sepY * 0.055;

        if (alignCount > 0) {
          ax += (alignX / alignCount - b.vx) * 0.045;
          ay += (alignY / alignCount - b.vy) * 0.045;
        }

        if (cohCount > 0) {
          const cx = cohX / cohCount - b.x;
          const cy = cohY / cohCount - b.y;
          ax += cx * 0.0014;
          ay += cy * 0.0014;
        }

        // Smooth regional migratory current guiding schools across the canvas
        const nx = b.x / Math.max(width, 1);
        const ny = b.y / Math.max(height, 1);
        const currentAngle =
          Math.sin(nx * 3.4 + t * 0.22) * 0.48 +
          Math.cos(ny * 2.8 - t * 0.18) * 0.32;
        const currentVx = Math.cos(currentAngle) * 1.15 * b.speedScale;
        const currentVy = Math.sin(currentAngle) * 1.15 * b.speedScale;

        ax += (currentVx - b.vx) * 0.018;
        ay += (currentVy - b.vy) * 0.018;

        // Gentle cursor avoidance so schools part smoothly around the pointer
        if (pointer.active) {
          const dx = b.x - pointer.x;
          const dy = b.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < EVADE_RADIUS * EVADE_RADIUS && distSq > 0.001) {
            const dist = Math.sqrt(distSq);
            const evade = (1 - dist / EVADE_RADIUS) * 0.24;
            ax += (dx / dist) * evade;
            ay += (dy / dist) * evade;
          }
        }

        b.vx += ax * dtScale;
        b.vy += ay * dtScale;

        // Clamp speed to keep movement fluid and unhurried
        const speed = Math.hypot(b.vx, b.vy);
        const minSpeed = 0.65 * b.speedScale;
        const maxSpeed = 1.65 * b.speedScale;
        if (speed > maxSpeed) {
          b.vx = (b.vx / speed) * maxSpeed;
          b.vy = (b.vy / speed) * maxSpeed;
        } else if (speed < minSpeed && speed > 0.0001) {
          b.vx = (b.vx / speed) * minSpeed;
          b.vy = (b.vy / speed) * minSpeed;
        }

        b.x += b.vx * dtScale;
        b.y += b.vy * dtScale;

        // Wrap across container bounds so schools continuously travel from one region to another
        if (b.x > width + EDGE_MARGIN) b.x = -EDGE_MARGIN;
        else if (b.x < -EDGE_MARGIN) b.x = width + EDGE_MARGIN;

        if (b.y > height + EDGE_MARGIN) b.y = -EDGE_MARGIN;
        else if (b.y < -EDGE_MARGIN) b.y = height + EDGE_MARGIN;

        drawBoid(b);
      }

      rafId = window.requestAnimationFrame(step);
    };

    const startLoop = () => {
      if (reducedMotion) {
        drawStatic();
        return;
      }
      if (
        rafId === null &&
        isVisible &&
        document.visibilityState === 'visible'
      ) {
        lastTimeMs = 0;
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

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        startLoop();
      } else if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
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
    document.addEventListener('visibilitychange', onVisibilityChange);

    if (reducedMotion) {
      drawStatic();
    }

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibilityChange);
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
