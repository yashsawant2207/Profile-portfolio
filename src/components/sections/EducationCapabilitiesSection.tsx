'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CAPABILITIES_DATA, EDUCATION_DATA } from '@/data/portfolio';
import { usePortfolio, type ThemeMode } from '@/context/PortfolioContext';

gsap.registerPlugin(ScrollTrigger);

const SKILL_RELATIONS: Record<string, string> = {
  'Deep Learning':
    'SHADAJ (PYTORCH DDSP) · CELLULAR SEGMENTATION (DETECTRON2)',
  LLMs: 'LAWSHIFT (QWEN2.5, INLEGALBERT)',
  'Fine-Tuning': 'LAWSHIFT · SHADAJ NEURAL PERFORMER',
  RAG: 'LAWSHIFT STATUTORY RETRIEVAL',
  'Data Analytics':
    'ORBITAL (ARROW / PARQUET) · RAXAR GLACIER ANALYSIS · MATHWORKS MATLAB',
  Detectron2: 'CELLULAR SEGMENTATION (BLOOD CELL INSTANCE SEGMENTATION)',
  'Multispectral Satellite Image Processing':
    'AVANI · RAXAR (SINE, IIT BOMBAY)',
  SAR: 'AVANI · RAXAR (SINE, IIT BOMBAY) · IITB SAR CERT',
  'Biomedical Imaging': 'CELLULAR SEGMENTATION (BLOOD CELL MICROSCOPY)',
  Python:
    'SHADAJ · LAWSHIFT · ORBITAL (FASTAPI & SGP4) · AVANI · CELLULAR SEGMENTATION',
  SQL: 'ORBITAL (SQLALCHEMY & ALEMBIC) · RAJYOG HEALTH AND FITNESS',
  MATLAB: 'MATHWORKS DATA PROCESSING & IMAGE PROCESSING ONRAMP',
  'React Native': 'RAJYOG HEALTH AND FITNESS (REAL-TIME YOGA POSTURE APP)',
  Supabase: 'RAJYOG HEALTH AND FITNESS (BACKEND STATE & WORKFLOWS)',
  'Web Technologies': 'ORBITAL (REACT, THREE.JS & FASTAPI) · FULL-STACK NEXT.JS',
  'Robotic Process Automation (RPA)':
    'B.TECH IT MINOR IN ROBOTICS · IEEE WORKFLOW AUTOMATION',
};

interface ConstellationNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  isAccent: boolean;
  pulsePhase: number;
}

const NODE_COUNT = 68;
const LINK_DISTANCE = 148;
const CURSOR_LINK_DISTANCE = 175;

function ConstellationFieldCanvas({
  sectionRef,
  reducedMotion,
  theme,
}: {
  sectionRef: React.RefObject<HTMLElement | null>;
  reducedMotion: boolean;
  theme: ThemeMode;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = sectionRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId: number | null = null;
    let isVisible = false;
    let lastTimeMs = 0;
    let nodes: ConstellationNode[] = [];

    const pointer = {
      x: -9999,
      y: -9999,
      active: false,
    };

    const seedNodes = (w: number, h: number) => {
      nodes = Array.from({ length: NODE_COUNT }, (_, i) => {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.14 + Math.random() * 0.24;
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: i % 7 === 0 ? 2.6 : i % 3 === 0 ? 1.9 : 1.35,
          isAccent: i % 8 === 1,
          pulsePhase: Math.random() * Math.PI * 2,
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
      seedNodes(width, height);
    };

    const isLight = theme === 'light';
    const inkRgb = isLight ? '18, 18, 20' : '242, 240, 235';
    const accentRgb = '217, 93, 57';

    const drawFrame = (timeMs: number) => {
      if (!isVisible && !reducedMotion) return;

      const dtScale = lastTimeMs
        ? Math.min((timeMs - lastTimeMs) / 16.667, 2.2)
        : 1;
      lastTimeMs = timeMs;
      const t = timeMs * 0.001;

      if (!reducedMotion) {
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          n.x += n.vx * dtScale;
          n.y += n.vy * dtScale;

          if (n.x < -12) n.x = width + 12;
          else if (n.x > width + 12) n.x = -12;

          if (n.y < -12) n.y = height + 12;
          else if (n.y > height + 12) n.y = -12;
        }
      }

      ctx.clearRect(0, 0, width, height);

      // Subtle graph connections between nearby nodes
      const linkSq = LINK_DISTANCE * LINK_DISTANCE;
      ctx.lineWidth = 0.85;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const distSq = dx * dx + dy * dy;
          if (distSq > linkSq) continue;

          const falloff = 1 - Math.sqrt(distSq) / LINK_DISTANCE;
          const isAccentEdge = a.isAccent || b.isAccent;
          const baseAlpha = isLight ? 0.08 : 0.095;
          ctx.strokeStyle = isAccentEdge
            ? `rgba(${accentRgb}, ${(falloff * (isLight ? 0.14 : 0.16)).toFixed(3)})`
            : `rgba(${inkRgb}, ${(falloff * baseAlpha).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      // Interactive pointer proximity links
      if (pointer.active && !reducedMotion) {
        const cursorSq = CURSOR_LINK_DISTANCE * CURSOR_LINK_DISTANCE;
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          const dx = pointer.x - n.x;
          const dy = pointer.y - n.y;
          const distSq = dx * dx + dy * dy;
          if (distSq > cursorSq) continue;

          const falloff = 1 - Math.sqrt(distSq) / CURSOR_LINK_DISTANCE;
          ctx.strokeStyle = `rgba(${accentRgb}, ${(falloff * 0.24).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        }
      }

      // Render constellation nodes + faint orbital halos on accent nodes
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const pulse = 0.8 + 0.2 * Math.sin(t * 1.4 + n.pulsePhase);
        const nodeAlpha = n.isAccent
          ? (isLight ? 0.34 : 0.42) * pulse
          : (isLight ? 0.16 : 0.2) * pulse;

        ctx.fillStyle = n.isAccent
          ? `rgba(${accentRgb}, ${nodeAlpha.toFixed(3)})`
          : `rgba(${inkRgb}, ${nodeAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
        ctx.fill();

        if (n.isAccent) {
          ctx.strokeStyle = `rgba(${accentRgb}, ${(nodeAlpha * 0.45).toFixed(3)})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.radius * 3.1, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    };

    const loop = (ms: number) => {
      if (!isVisible || document.visibilityState !== 'visible') {
        rafId = null;
        return;
      }
      drawFrame(ms);
      rafId = window.requestAnimationFrame(loop);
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
      if (document.visibilityState === 'visible' && isVisible && !reducedMotion) {
        if (rafId === null) {
          lastTimeMs = 0;
          rafId = window.requestAnimationFrame(loop);
        }
      } else if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const ro = new ResizeObserver(() => {
      resize();
      if (reducedMotion || !isVisible) drawFrame(0);
    });

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = Boolean(entry?.isIntersecting);
        if (isVisible) {
          if (reducedMotion) {
            drawFrame(0);
          } else if (rafId === null && document.visibilityState === 'visible') {
            lastTimeMs = 0;
            rafId = window.requestAnimationFrame(loop);
          }
        } else if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { rootMargin: '120px' }
    );

    resize();
    ro.observe(container);
    io.observe(container);
    container.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerleave', onPointerLeave);
    document.addEventListener('visibilitychange', onVisibilityChange);
    drawFrame(0);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [reducedMotion, sectionRef, theme]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
}

export function EducationCapabilitiesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { theme, reducedMotion } = usePortfolio();
  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const blocks = gsap.utils.toArray<HTMLElement>('[data-edu-reveal]');
      gsap.from(blocks, {
        y: 20,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const activeRelation = hoveredSkill
    ? SKILL_RELATIONS[hoveredSkill] ?? null
    : null;

  return (
    <section
      id="capabilities"
      ref={sectionRef}
      className="relative z-20 bg-obsidian text-ink-primary pt-28 pb-20 sm:pt-32 sm:pb-28 border-b border-hairline overflow-hidden"
    >
      <ConstellationFieldCanvas
        sectionRef={sectionRef}
        reducedMotion={reducedMotion}
        theme={theme}
      />

      <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Academic Foundation & Certifications */}
          <div className="lg:col-span-5" data-edu-reveal>
            <p className="font-mono text-[11px] tracking-[0.14em] uppercase text-signal mb-2.5">
              Education &amp; Certifications
            </p>
            <h1 className="font-sans font-semibold text-[clamp(2rem,3.4vw,2.9rem)] leading-[1.06] tracking-tight text-ink-primary pb-8 border-b border-hairline">
              Academic{' '}
              <span className="font-serif italic font-normal text-[1.08em]">
                Foundation
              </span>
            </h1>

            <div className="py-8 border-b border-hairline">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tracking-[0.1em] uppercase">
                <span className="text-ink-secondary">JUN 2023 — MAY 2027</span>
                <span className="text-signal font-semibold">
                  {EDUCATION_DATA.cgpa}
                </span>
              </div>

              <h2 className="font-sans font-semibold text-2xl text-ink-primary mt-3.5">
                {EDUCATION_DATA.institution}
              </h2>
              <p className="font-sans text-[15px] text-ink-primary/85 mt-1">
                {EDUCATION_DATA.degree}
              </p>

              <p className="font-mono text-[12px] text-ink-secondary mt-3">
                AI/ML · Data Science · Robotics
              </p>

              <div className="mt-5 pt-4 border-t border-hairline flex flex-wrap items-center justify-between gap-3 font-mono text-[12px] text-ink-secondary">
                <span>HSC · 74.83%</span>
                <span>SSC · 91.60%</span>
              </div>
            </div>

            <div className="pt-8">
              <p className="font-mono text-[11px] tracking-[0.14em] uppercase text-ink-secondary mb-4">
                Certifications
              </p>
              <ul className="divide-y divide-hairline border-t border-b border-hairline">
                {EDUCATION_DATA.certifications.map((cert) => (
                  <li
                    key={cert}
                    className="group py-4 px-2 -mx-2 flex items-center justify-between gap-4 hover:bg-ink-primary/[0.03] transition-colors"
                  >
                    <span className="font-sans text-[14px] leading-[1.55] text-ink-primary/90 group-hover:text-ink-primary transition-colors">
                      {cert}
                    </span>
                    <span
                      aria-hidden="true"
                      className="font-mono text-xs text-ink-secondary group-hover:text-signal group-hover:translate-x-1 transition-all shrink-0"
                    >
                      →
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Column: Interactive Technical Disciplines */}
          <div className="lg:col-span-7" data-edu-reveal>
            <p className="font-mono text-[11px] tracking-[0.14em] uppercase text-signal mb-2.5">
              Capabilities
            </p>
            <h2 className="font-sans font-semibold text-[clamp(2rem,3.4vw,2.9rem)] leading-[1.06] tracking-tight text-ink-primary pb-8 border-b border-hairline">
              Technical{' '}
              <span className="font-serif italic font-normal text-[1.08em]">
                Disciplines
              </span>
            </h2>

            <div className="divide-y divide-hairline border-b border-hairline">
              {CAPABILITIES_DATA.map((group) => (
                <div
                  key={group.label}
                  className="py-7 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-baseline"
                >
                  <div className="sm:col-span-4">
                    <h3 className="font-sans font-semibold text-[15px] text-ink-primary">
                      {group.label}
                    </h3>
                  </div>

                  <div className="sm:col-span-8 flex flex-wrap items-baseline gap-y-2 font-mono text-[13px] leading-[1.7]">
                    {group.items.map((item, idx) => {
                      const isHovered = hoveredSkill === item;
                      const isDimmed = hoveredSkill !== null && !isHovered;

                      return (
                        <React.Fragment key={item}>
                          {idx > 0 && (
                            <span
                              aria-hidden="true"
                              className={`mx-2.5 transition-opacity duration-200 ${
                                hoveredSkill !== null
                                  ? 'text-ink-secondary/35'
                                  : 'text-ink-secondary/65'
                              }`}
                            >
                              ·
                            </span>
                          )}
                          <button
                            type="button"
                            onMouseEnter={() => setHoveredSkill(item)}
                            onMouseLeave={() => setHoveredSkill(null)}
                            onFocus={() => setHoveredSkill(item)}
                            onBlur={() => setHoveredSkill(null)}
                            className={`text-left transition-all duration-200 focus:outline-none ${
                              isHovered
                                ? 'text-signal underline decoration-signal/60 underline-offset-4'
                                : isDimmed
                                  ? 'text-ink-secondary opacity-35'
                                  : 'text-ink-primary/85 hover:text-signal'
                            }`}
                          >
                            {item}
                          </button>
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Single-line Live Cross-Reference Readout */}
            <div className="pt-5 flex items-center gap-3 font-mono text-[11px] tracking-[0.08em] uppercase min-h-[2.25rem]">
              <span
                aria-hidden="true"
                className={`inline-block w-1.5 h-1.5 rounded-full shrink-0 transition-colors ${
                  activeRelation ? 'bg-signal' : 'bg-ink-secondary/50'
                }`}
              />
              {activeRelation ? (
                <p className="text-ink-primary truncate">
                  <span className="text-signal">RELATED:</span> {activeRelation}
                </p>
              ) : (
                <p className="text-ink-secondary truncate">
                  HOVER OR FOCUS A DISCIPLINE TO INSPECT RELATED WORK
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
