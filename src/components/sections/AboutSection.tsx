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
              <div className="border border-dark-hairline bg-paper p-4">
                <svg viewBox="0 0 160 54" className="w-full h-12 block mb-3" aria-hidden="true">
                  <path d="M0 44 L26 28 L54 34 L88 10 L122 24 L160 8" fill="none" stroke="var(--ink-dark)" strokeWidth="1.4" />
                  <path d="M12 42 Q 58 22, 96 30 T 156 16" fill="none" stroke="#D95D39" strokeWidth="1.2" strokeDasharray="3 2" />
                </svg>
                <p className="font-mono text-[10px] tracking-[0.08em] uppercase text-signal">
                  Remote Sensing
                </p>
                <p className="font-sans text-[13px] font-medium text-ink-dark mt-0.5">
                  SAR &amp; Satellite Pipelines
                </p>
              </div>

              <div className="border border-dark-hairline bg-paper p-4">
                <svg viewBox="0 0 160 54" className="w-full h-12 block mb-3" aria-hidden="true">
                  <ellipse cx="52" cy="27" rx="22" ry="15" fill="rgba(148,118,168,0.2)" stroke="var(--ink-dark)" strokeWidth="1.3" />
                  <ellipse cx="96" cy="29" rx="24" ry="16" fill="rgba(217,93,57,0.22)" stroke="#D95D39" strokeWidth="1.4" />
                  <rect x="70" y="10" width="52" height="36" fill="none" stroke="var(--border-dark-hairline)" strokeDasharray="3 2" strokeWidth="1" />
                </svg>
                <p className="font-mono text-[10px] tracking-[0.08em] uppercase text-signal">
                  Computer Vision
                </p>
                <p className="font-sans text-[13px] font-medium text-ink-dark mt-0.5">
                  Pose Tracking &amp; Segmentation
                </p>
              </div>

              <div className="border border-dark-hairline bg-paper p-4">
                <svg viewBox="0 0 160 54" className="w-full h-12 block mb-3" aria-hidden="true">
                  <line x1="0" y1="27" x2="160" y2="27" stroke="var(--border-dark-hairline)" strokeWidth="1" />
                  {[12, 20, 28, 36, 44, 52, 60, 68, 76, 84, 92, 100, 108, 116, 124, 132, 140, 148].map((x, idx) => {
                    const h = 3 + Math.abs(Math.sin(idx * 0.65)) * 18;
                    return (
                      <rect
                        key={x}
                        x={x}
                        y={27 - h}
                        width="3"
                        height={h * 2}
                        fill={idx % 5 === 2 ? '#D95D39' : 'var(--ink-dark)'}
                      />
                    );
                  })}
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
