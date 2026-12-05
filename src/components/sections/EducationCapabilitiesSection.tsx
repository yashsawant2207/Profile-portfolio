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

function TopographicSignalCanvas({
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
    };

    const drawFrame = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      ctx.strokeStyle = theme === 'light' ? '#121214' : '#F2F0EB';
      ctx.lineWidth = 1;

      const bands = 14;
      for (let i = 0; i < bands; i++) {
        const baseY = (height / (bands + 1)) * (i + 1);
        ctx.beginPath();
        for (let x = 0; x <= width; x += 24) {
          const nx = x / Math.max(width, 1);
          const wave =
            Math.sin(nx * 5.5 + t * 0.25 + i * 0.55) * 18 +
            Math.cos(nx * 11.0 - t * 0.18 + i * 0.35) * 9;
          const y = baseY + wave;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    };

    const loop = (ms: number) => {
      if (!isVisible) {
        rafId = null;
        return;
      }
      drawFrame(ms * 0.001);
      rafId = window.requestAnimationFrame(loop);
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
          } else if (rafId === null) {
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
    drawFrame(0);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, [reducedMotion, sectionRef, theme]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 opacity-[0.06] overflow-hidden"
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
      <TopographicSignalCanvas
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
