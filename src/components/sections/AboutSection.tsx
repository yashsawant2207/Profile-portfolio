'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CurtainLink } from '@/components/layout/CurtainLink';
import { usePortfolio } from '@/context/PortfolioContext';
import { TEDX_VIDEO_URL } from '@/data/portfolio';

gsap.registerPlugin(ScrollTrigger);

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { reducedMotion } = usePortfolio();

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const blocks = gsap.utils.toArray<HTMLElement>('[data-about-reveal]');
      gsap.from(blocks, {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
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

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative z-20 bg-archival text-ink-dark py-20 sm:py-28 border-b border-dark-hairline"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Editorial Statement + Practice Pillars */}
          <div className="lg:col-span-5" data-about-reveal>
            <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-signal mb-3">
              About
            </p>
            <h2 className="font-display font-bold text-[clamp(2rem,3.8vw,3.2rem)] leading-[1.03] tracking-editorial text-ink-dark">
              Between physical{' '}
              <span className="font-serif italic font-normal">
                measurement
              </span>{' '}
              and machine intelligence.
            </h2>

            {/* Compact factual snapshot table */}
            <dl className="mt-10 border-t border-dark-hairline divide-y divide-dark-hairline">
              <div className="py-4 flex items-baseline justify-between gap-4">
                <dt className="font-mono text-[11px] tracking-[0.08em] uppercase text-ink-muted">
                  Location
                </dt>
                <dd className="font-sans text-[14px] font-medium text-ink-dark">
                  Mumbai, India
                </dd>
              </div>
              <div className="py-4 flex items-baseline justify-between gap-4">
                <dt className="font-mono text-[11px] tracking-[0.08em] uppercase text-ink-muted">
                  Degree
                </dt>
                <dd className="font-sans text-[14px] font-medium text-ink-dark text-right">
                  B.Tech IT · VIT Mumbai (CGPA 9.14/10)
                </dd>
              </div>
              <div className="py-4 flex items-baseline justify-between gap-4">
                <dt className="font-mono text-[11px] tracking-[0.08em] uppercase text-ink-muted">
                  Focus
                </dt>
                <dd className="font-sans text-[14px] font-medium text-ink-dark text-right">
                  AI/ML · Data Science · Robotics
                </dd>
              </div>
              <div className="py-4 flex items-baseline justify-between gap-4">
                <dt className="font-mono text-[11px] tracking-[0.08em] uppercase text-ink-muted">
                  Instruments &amp; Chess
                </dt>
                <dd className="font-sans text-[14px] font-medium text-ink-dark text-right">
                  Harmonium · Competitive Chess
                </dd>
              </div>
            </dl>
          </div>

          {/* Right Column: Human Voice Narrative + Visual Discipline Strip */}
          <div className="lg:col-span-7 space-y-6" data-about-reveal>
            <p className="font-sans text-[17px] sm:text-[19px] leading-[1.6] text-ink-dark font-medium">
              I am Yash Sawant, an Information Technology engineering student at
              Vidyalankar Institute of Technology in Mumbai, building applied
              systems across Deep Learning, Computer Vision, and Digital Signal
              Processing.
            </p>

            <p className="font-sans text-[15px] leading-[1.75] text-ink-dark/80">
              My work gravitates toward problems grounded in real physical or
              domain structure rather than isolated benchmarks. At{' '}
              <strong className="font-semibold text-ink-dark">
                RAXAR Technologies (SINE, IIT Bombay)
              </strong>
              , I investigate Himalayan hanging glacier dynamics using satellite
              remote sensing and geospatial analysis. Previously, at{' '}
              <strong className="font-semibold text-ink-dark">
                Rajyog Health and Fitness
              </strong>
              , I built a React Native yoga posture tracker using MediaPipe
              landmarks and joint-angle geometry backed by Supabase.
            </p>

            <p className="font-sans text-[15px] leading-[1.75] text-ink-dark/80">
              Alongside computer vision and statutory NLP pipelines such as{' '}
              <strong className="font-semibold text-ink-dark">LawShift</strong>{' '}
              and{' '}
              <strong className="font-semibold text-ink-dark">
                Detectron2 cellular segmentation
              </strong>
              , I study Hindustani classical music on the harmonium. That
              background led to{' '}
              <strong className="font-semibold text-ink-dark">SHADAJ</strong>—a
              hybrid symbolic-grammar and PyTorch DDSP system trained on
              self-recorded flute and harmonium audio—which I demonstrated live
              on stage at{' '}
              <a
                href={TEDX_VIDEO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-ink-dark underline decoration-signal/60 underline-offset-4 hover:text-signal transition-colors"
              >
                TEDx
              </a>
              .
              Outside engineering, I play competitive chess and read
              literature, poetry, and history.
            </p>

            {/* 3-Domain Visual Proof Strip */}
            <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* 01 — Remote Sensing: SAR Orbital Swath & Glacier Topography */}
              <div className="group border border-dark-hairline bg-paper p-4 hover:border-signal/60 transition-colors">
                <svg
                  viewBox="0 0 220 72"
                  className="w-full h-14 block mb-3"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="sarFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#D95D39" stopOpacity="0.18" />
                      <stop offset="100%" stopColor="#D95D39" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  {/* Topographic mountain / glacier ridges */}
                  <path
                    d="M8 60 Q 42 54, 68 38 T 126 24 T 178 34 T 212 18 L 212 64 L 8 64 Z"
                    fill="url(#sarFill)"
                  />
                  <path
                    d="M8 60 Q 42 54, 68 38 T 126 24 T 178 34 T 212 18"
                    fill="none"
                    stroke="var(--ink-dark)"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                  <path
                    d="M12 63 Q 50 56, 78 46 T 136 37 T 208 32"
                    fill="none"
                    stroke="var(--ink-dark)"
                    strokeOpacity="0.35"
                    strokeWidth="1"
                    strokeDasharray="2 3"
                  />

                  {/* Orbital trajectory arc & satellite node */}
                  <path
                    d="M 24 14 Q 112 2, 198 20"
                    fill="none"
                    stroke="#D95D39"
                    strokeOpacity="0.55"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  <circle cx="88" cy="10" r="2.8" fill="#D95D39" />
                  <circle
                    cx="88"
                    cy="10"
                    r="6"
                    fill="none"
                    stroke="#D95D39"
                    strokeOpacity="0.35"
                    strokeWidth="0.9"
                  />

                  {/* SAR radar swath cone & pulse arcs */}
                  <line
                    x1="88"
                    y1="10"
                    x2="68"
                    y2="38"
                    stroke="#D95D39"
                    strokeOpacity="0.32"
                    strokeWidth="0.9"
                  />
                  <line
                    x1="88"
                    y1="10"
                    x2="126"
                    y2="24"
                    stroke="#D95D39"
                    strokeOpacity="0.32"
                    strokeWidth="0.9"
                  />
                  <path
                    d="M 79 20 A 14 14 0 0 0 100 18"
                    fill="none"
                    stroke="#D95D39"
                    strokeOpacity="0.7"
                    strokeWidth="1.1"
                  />
                  <path
                    d="M 74 28 A 23 23 0 0 0 111 22"
                    fill="none"
                    stroke="#D95D39"
                    strokeOpacity="0.45"
                    strokeWidth="1"
                  />
                </svg>
                <p className="font-mono text-[10px] tracking-[0.08em] uppercase text-signal">
                  Remote Sensing
                </p>
                <p className="font-sans text-[13px] font-medium text-ink-dark mt-0.5">
                  SAR &amp; Satellite Pipelines
                </p>
              </div>

              {/* 02 — Computer Vision: Precision Reticle, Instance Mask & Landmark Graph */}
              <div className="group border border-dark-hairline bg-paper p-4 hover:border-signal/60 transition-colors">
                <svg
                  viewBox="0 0 220 72"
                  className="w-full h-14 block mb-3"
                  aria-hidden="true"
                >
                  {/* Corner detection brackets */}
                  <g
                    fill="none"
                    stroke="var(--ink-dark)"
                    strokeOpacity="0.55"
                    strokeWidth="1.2"
                  >
                    <path d="M 46 20 L 46 11 L 56 11" />
                    <path d="M 164 11 L 174 11 L 174 20" />
                    <path d="M 46 52 L 46 61 L 56 61" />
                    <path d="M 164 61 L 174 61 L 174 52" />
                  </g>

                  {/* Organic overlapping instance segmentation masks */}
                  <path
                    d="M 72 36 C 72 22, 92 17, 105 24 C 117 30, 114 48, 99 53 C 85 57, 72 49, 72 36 Z"
                    fill="var(--ink-dark)"
                    fillOpacity="0.06"
                    stroke="var(--ink-dark)"
                    strokeWidth="1.25"
                  />
                  <path
                    d="M 103 38 C 103 24, 124 18, 139 25 C 151 31, 150 49, 134 54 C 119 58, 103 50, 103 38 Z"
                    fill="#D95D39"
                    fillOpacity="0.16"
                    stroke="#D95D39"
                    strokeWidth="1.35"
                  />

                  {/* Spatial landmark skeleton edges & keypoints */}
                  <polyline
                    points="85,36 104,28 124,38 142,30"
                    fill="none"
                    stroke="var(--ink-dark)"
                    strokeOpacity="0.65"
                    strokeWidth="1"
                  />
                  <line
                    x1="104"
                    y1="28"
                    x2="112"
                    y2="48"
                    stroke="#D95D39"
                    strokeOpacity="0.7"
                    strokeWidth="1"
                  />
                  <circle cx="85" cy="36" r="2.2" fill="var(--ink-dark)" />
                  <circle cx="104" cy="28" r="2.4" fill="#D95D39" />
                  <circle cx="124" cy="38" r="2.4" fill="#D95D39" />
                  <circle cx="142" cy="30" r="2.2" fill="var(--ink-dark)" />
                  <circle cx="112" cy="48" r="2" fill="var(--ink-dark)" />
                </svg>
                <p className="font-mono text-[10px] tracking-[0.08em] uppercase text-signal">
                  Computer Vision
                </p>
                <p className="font-sans text-[13px] font-medium text-ink-dark mt-0.5">
                  Pose Tracking &amp; Segmentation
                </p>
              </div>

              {/* 03 — Neural Audio: Harmonic Standing Wave & Spectral Envelope */}
              <div className="group border border-dark-hairline bg-paper p-4 hover:border-signal/60 transition-colors">
                <svg
                  viewBox="0 0 220 72"
                  className="w-full h-14 block mb-3"
                  aria-hidden="true"
                >
                  <line
                    x1="12"
                    y1="36"
                    x2="208"
                    y2="36"
                    stroke="var(--border-dark-hairline)"
                    strokeWidth="1"
                  />

                  {/* Tapered spectral bars */}
                  {Array.from({ length: 23 }, (_, idx) => {
                    const x = 22 + idx * 8;
                    const t = idx / 22;
                    const env = Math.sin(t * Math.PI);
                    const h = (3 + Math.abs(Math.sin(idx * 0.72 + 0.4)) * 19) * env;
                    const y = (36 - h).toFixed(2);
                    const barH = (h * 2).toFixed(2);
                    const accent = idx === 7 || idx === 11 || idx === 15;
                    return (
                      <rect
                        key={x}
                        x={x - 1}
                        y={y}
                        width="2"
                        height={barH}
                        rx="1"
                        fill={accent ? '#D95D39' : 'var(--ink-dark)'}
                        fillOpacity={accent ? 0.85 : 0.22}
                      />
                    );
                  })}

                  {/* Intertwined harmonic sine curves (fundamental + raga overtone) */}
                  <path
                    d="M 14 36 C 42 10, 68 10, 96 36 C 124 62, 150 62, 178 36 C 190 25, 198 25, 206 36"
                    fill="none"
                    stroke="var(--ink-dark)"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 14 36 C 36 56, 58 56, 80 36 C 102 16, 124 16, 146 36 C 168 56, 188 52, 206 36"
                    fill="none"
                    stroke="#D95D39"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                  />

                  {/* Swar / harmonic nodes on zero-crossings */}
                  <circle cx="96" cy="36" r="2.3" fill="#D95D39" />
                  <circle cx="146" cy="36" r="2" fill="var(--ink-dark)" />
                  <circle cx="55" cy="17" r="1.8" fill="var(--ink-dark)" />
                </svg>
                <p className="font-mono text-[10px] tracking-[0.08em] uppercase text-signal">
                  Neural Audio
                </p>
                <p className="font-sans text-[13px] font-medium text-ink-dark mt-0.5">
                  DDSP &amp; Symbolic Raga AI
                </p>
              </div>
            </div>

            <div className="pt-4 flex flex-wrap items-center gap-6">
              <CurtainLink
                href="/work"
                className="font-sans font-semibold text-[14px] text-ink-dark hover:text-signal transition-colors"
              >
                Explore selected work →
              </CurtainLink>
              <CurtainLink
                href="/experience"
                className="font-sans font-semibold text-[14px] text-ink-dark hover:text-signal transition-colors"
              >
                View experience &amp; research →
              </CurtainLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
