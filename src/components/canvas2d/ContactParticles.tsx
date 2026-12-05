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
  bucket: number;
  speedScale: number;
}

const BOID_COUNT = 1500;
const SEPARATION_RADIUS = 14;
const ALIGNMENT_RADIUS = 54;
const COHESION_RADIUS = 72;
const EVADE_RADIUS = 115;
const EDGE_MARGIN = 26;

const PRIMARY_ALPHAS = [0.11, 0.17, 0.24, 0.32];
const ACCENT_ALPHAS = [0.24, 0.38];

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
    let cols = 1;
    let rows = 1;
    let gridHead = new Int32Array(1);
    const boidNext = new Int32Array(BOID_COUNT);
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
      // Seed 4 distinct migratory schools moving across different regions
      const schools = [
        { cx: w * 0.2, cy: h * 0.32, angle: -0.22 },
        { cx: w * 0.52, cy: h * 0.72, angle: 0.18 },
        { cx: w * 0.8, cy: h * 0.28, angle: -0.14 },
        { cx: w * 0.36, cy: h * 0.52, angle: 0.12 },
      ];

      boids = Array.from({ length: BOID_COUNT }, (_, i) => {
        const school = schools[i % schools.length];
        const spreadAngle = Math.random() * Math.PI * 2;
        const spreadDist = Math.pow(Math.random(), 0.65) * Math.min(w, h) * 0.22;
        const x =
          ((school.cx + Math.cos(spreadAngle) * spreadDist * 1.55) % w + w) % w;
        const y =
          ((school.cy + Math.sin(spreadAngle) * spreadDist * 0.9) % h + h) % h;

        const speed = 0.85 + Math.random() * 0.55;
        const heading = school.angle + (Math.random() - 0.5) * 0.35;
        const isAccent = i % 10 === 2;
        const bucket = isAccent
          ? 4 + (i % ACCENT_ALPHAS.length)
          : i % PRIMARY_ALPHAS.length;

        return {
          x,
          y,
          vx: Math.cos(heading) * speed,
          vy: Math.sin(heading) * speed,
          radius: i % 6 === 0 ? 1.65 : i % 2 === 0 ? 1.25 : 0.925,
          bucket,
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

      cols = Math.max(1, Math.ceil((width + EDGE_MARGIN * 2) / COHESION_RADIUS));
      rows = Math.max(1, Math.ceil((height + EDGE_MARGIN * 2) / COHESION_RADIUS));
      gridHead = new Int32Array(cols * rows);

      seedBoids(width, height);
    };

    const isLight = theme === 'light';
    const primaryRgb = isLight ? '18, 18, 20' : '242, 240, 235';
    const accentRgb = '217, 93, 57';
    const bucketStyles = [
      ...PRIMARY_ALPHAS.map((a) => `rgba(${primaryRgb}, ${a})`),
      ...ACCENT_ALPHAS.map((a) => `rgba(${accentRgb}, ${a})`),
    ];

    const renderBoids = () => {
      ctx.clearRect(0, 0, width, height);
      for (let bIdx = 0; bIdx < bucketStyles.length; bIdx++) {
        ctx.fillStyle = bucketStyles[bIdx];
        ctx.beginPath();
        for (let i = 0; i < boids.length; i++) {
          const b = boids[i];
          if (b.bucket !== bIdx) continue;
          ctx.moveTo(b.x + b.radius, b.y);
          ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        }
        ctx.fill();
      }
    };

    const sepSqLimit = SEPARATION_RADIUS * SEPARATION_RADIUS;
    const alignSqLimit = ALIGNMENT_RADIUS * ALIGNMENT_RADIUS;
    const cohSqLimit = COHESION_RADIUS * COHESION_RADIUS;
    const evadeSqLimit = EVADE_RADIUS * EVADE_RADIUS;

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

      // Rebuild spatial hash grid in O(N) with zero allocations
      gridHead.fill(-1);
      for (let i = 0; i < boids.length; i++) {
        const b = boids[i];
        const cx = Math.min(
          cols - 1,
          Math.max(0, Math.floor((b.x + EDGE_MARGIN) / COHESION_RADIUS))
        );
        const cy = Math.min(
          rows - 1,
          Math.max(0, Math.floor((b.y + EDGE_MARGIN) / COHESION_RADIUS))
        );
        const cell = cy * cols + cx;
        boidNext[i] = gridHead[cell];
        gridHead[cell] = i;
      }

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

        const cx = Math.min(
          cols - 1,
          Math.max(0, Math.floor((b.x + EDGE_MARGIN) / COHESION_RADIUS))
        );
        const cy = Math.min(
          rows - 1,
          Math.max(0, Math.floor((b.y + EDGE_MARGIN) / COHESION_RADIUS))
        );

        const minY = Math.max(0, cy - 1);
        const maxY = Math.min(rows - 1, cy + 1);
        const minX = Math.max(0, cx - 1);
        const maxX = Math.min(cols - 1, cx + 1);

        for (let nyCell = minY; nyCell <= maxY; nyCell++) {
          const rowOffset = nyCell * cols;
          for (let nxCell = minX; nxCell <= maxX; nxCell++) {
            let j = gridHead[rowOffset + nxCell];
            while (j !== -1) {
              if (j !== i) {
                const other = boids[j];
                const dx = other.x - b.x;
                const dy = other.y - b.y;
                const distSq = dx * dx + dy * dy;

                if (distSq > 0.0001 && distSq <= cohSqLimit) {
                  if (distSq < sepSqLimit) {
                    const dist = Math.sqrt(distSq);
                    const push = (SEPARATION_RADIUS - dist) / SEPARATION_RADIUS;
                    sepX -= (dx / dist) * push;
                    sepY -= (dy / dist) * push;
                  }

                  if (distSq < alignSqLimit) {
                    alignX += other.vx;
                    alignY += other.vy;
                    alignCount++;
                  }

                  cohX += other.x;
                  cohY += other.y;
                  cohCount++;
                }
              }
              j = boidNext[j];
            }
          }
        }

        let ax = sepX * 0.048;
        let ay = sepY * 0.048;

        if (alignCount > 0) {
          ax += (alignX / alignCount - b.vx) * 0.042;
          ay += (alignY / alignCount - b.vy) * 0.042;
        }

        if (cohCount > 0) {
          const targetX = cohX / cohCount - b.x;
          const targetY = cohY / cohCount - b.y;
          ax += targetX * 0.0013;
          ay += targetY * 0.0013;
        }

        // Smooth regional migratory current guiding schools across the canvas
        const nx = b.x / Math.max(width, 1);
        const ny = b.y / Math.max(height, 1);
        const currentAngle =
          Math.sin(nx * 3.4 + t * 0.22) * 0.48 +
          Math.cos(ny * 2.8 - t * 0.18) * 0.32;
        const currentVx = Math.cos(currentAngle) * 1.15 * b.speedScale;
        const currentVy = Math.sin(currentAngle) * 1.15 * b.speedScale;

        ax += (currentVx - b.vx) * 0.02;
        ay += (currentVy - b.vy) * 0.02;

        // Gentle cursor avoidance so schools part smoothly around the pointer
        if (pointer.active) {
          const dx = b.x - pointer.x;
          const dy = b.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < evadeSqLimit && distSq > 0.001) {
            const dist = Math.sqrt(distSq);
            const evade = (1 - dist / EVADE_RADIUS) * 0.26;
            ax += (dx / dist) * evade;
            ay += (dy / dist) * evade;
          }
        }

        b.vx += ax * dtScale;
        b.vy += ay * dtScale;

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

        if (b.x > width + EDGE_MARGIN) b.x = -EDGE_MARGIN;
        else if (b.x < -EDGE_MARGIN) b.x = width + EDGE_MARGIN;

        if (b.y > height + EDGE_MARGIN) b.y = -EDGE_MARGIN;
        else if (b.y < -EDGE_MARGIN) b.y = height + EDGE_MARGIN;
      }

      renderBoids();
      rafId = window.requestAnimationFrame(step);
    };

    const startLoop = () => {
      if (reducedMotion) {
        renderBoids();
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
      if (reducedMotion) renderBoids();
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
      renderBoids();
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
