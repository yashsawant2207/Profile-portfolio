'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ACHIEVEMENTS_DATA,
  EDUCATION_DATA,
  INTERESTS_DATA,
  TEDX_VIDEO_URL,
} from '@/data/portfolio';
import { usePortfolio } from '@/context/PortfolioContext';

gsap.registerPlugin(ScrollTrigger);

export function AchievementsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { reducedMotion } = usePortfolio();

  const tedx = ACHIEVEMENTS_DATA.find((a) => a.id === 'ach-tedx');
  const aavishkar = ACHIEVEMENTS_DATA.find((a) => a.id === 'ach-aavishkar');
  const hackathon = ACHIEVEMENTS_DATA.find((a) => a.id === 'ach-hackathons');
  const ieee = ACHIEVEMENTS_DATA.find((a) => a.id === 'ach-ieee');
  const cgpa = ACHIEVEMENTS_DATA.find((a) => a.id === 'ach-cgpa');
  const rotary = ACHIEVEMENTS_DATA.find((a) => a.id === 'ach-rotary');

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const blocks = gsap.utils.toArray<HTMLElement>('[data-ach-reveal]');
      gsap.from(blocks, {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 82%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      className="relative z-20 bg-obsidian pt-24 pb-20 sm:pt-28 sm:pb-28 border-b border-hairline overflow-hidden"
    >
      <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Top Editorial Bar */}
        <div className="flex items-center justify-between pb-5 mb-12 border-b border-hairline">
          <h1 className="font-mono text-[12px] tracking-[0.14em] uppercase text-ink-primary">
            Achievements
          </h1>
          <span className="font-mono text-[11px] tracking-[0.14em] uppercase text-signal">
            01 — 06
          </span>
        </div>

        {/* Balanced 2-Column Editorial Photo Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: 01 TEDx Presenter + 04 IEEE + 05 Community Service */}
          <div className="lg:col-span-6 space-y-12">
            {/* 01 — TEDx Presenter (Portrait stage photo framed cleanly) */}
            <article className="group" data-ach-reveal>
              <a
                href={TEDX_VIDEO_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Watch Yash Sawant TEDx presentation on YouTube"
                className="block relative aspect-[4/5] sm:aspect-[5/6] w-full overflow-hidden border border-hairline bg-elevated"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/achievements/tedx-stage.jpg"
                  alt="Yash Sawant and Team Shadaj Pancham presenting live on the TEDx stage"
                  className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </a>

              <div className="mt-5">
                <p className="font-mono text-[12px] tracking-[0.12em] text-signal">
                  01
                </p>
                <h2 className="font-display font-medium text-[clamp(1.9rem,3.2vw,2.75rem)] leading-[1.06] tracking-tight text-ink-primary mt-1">
                  TEDx Presenter
                </h2>
                <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-ink-secondary mt-1.5">
                  {tedx?.context ?? 'Team Shadaj Pancham'} ·{' '}
                  {tedx?.timeframe ?? 'Mar 2026'}
                </p>
                {tedx && (
                  <p className="font-sans text-[14px] leading-[1.6] text-ink-secondary mt-2.5 max-w-lg">
                    {tedx.summary}
                  </p>
                )}
                <a
                  href={TEDX_VIDEO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3.5 inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.1em] uppercase text-signal hover:text-ink-primary transition-colors"
                >
                  <span>Watch TEDx talk on YouTube</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            </article>

            {/* 04 — IEEE Student Branch (Real IEEE Certificate of Recognition) */}
            <article className="lg:w-[86%] group" data-ach-reveal>
              <div className="relative aspect-[3/2] w-full overflow-hidden border border-hairline bg-elevated">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/achievements/ieee-branch.jpg"
                  alt="IEEE Student Branch VIT Certificate of Recognition awarded to Yash Sawant"
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>

              <div className="mt-4">
                <p className="font-mono text-[12px] tracking-[0.12em] text-signal">
                  04
                </p>
                <h2 className="font-display font-medium text-[clamp(1.45rem,2.3vw,2rem)] leading-[1.12] tracking-tight text-ink-primary mt-1">
                  IEEE Student Branch
                </h2>
                <p className="font-mono text-[11px] tracking-[0.1em] uppercase text-ink-secondary mt-1.5">
                  Internal Permissions Officer, VIT ·{' '}
                  {ieee?.timeframe ?? '2025 – 2026'}
                </p>
                {ieee && (
                  <p className="font-sans text-[13.5px] leading-[1.55] text-ink-secondary mt-2">
                    {ieee.summary}
                  </p>
                )}
              </div>
            </article>

            {/* 05 — Community Service (Real Rotary beach cleanup photo) */}
            <article className="lg:w-[86%] lg:ml-auto group" data-ach-reveal>
              <div className="relative aspect-[4/3] w-full overflow-hidden border border-hairline bg-elevated">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/achievements/community-service.jpg"
                  alt="Community beach cleanup drive organized with Rotary Club of Bombay West"
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>

              <div className="mt-4">
                <p className="font-mono text-[12px] tracking-[0.12em] text-signal">
                  05
                </p>
                <h2 className="font-display font-medium text-[clamp(1.5rem,2.3vw,2rem)] leading-[1.12] tracking-tight text-ink-primary mt-1">
                  Community Service
                </h2>
                <p className="font-mono text-[11px] tracking-[0.1em] uppercase text-ink-secondary mt-1.5">
                  {rotary?.context ?? 'Rotary Club of Bombay West'} ·{' '}
                  {rotary?.timeframe ?? 'Sep 2024'}
                </p>
                {rotary && (
                  <p className="font-sans text-[13.5px] leading-[1.6] text-ink-secondary mt-2">
                    {rotary.summary}
                  </p>
                )}
              </div>
            </article>
          </div>

          {/* Right Staggered Column: 02 21st Aavishkar + 03 Hackathons + 06 Music & Art */}
          <div className="lg:col-span-6 space-y-12">
            {/* 02 — Zonal Level Winners at the 21st Aavishkar */}
            <article className="lg:w-[94%] group" data-ach-reveal>
              <div className="relative aspect-[4/3] w-full overflow-hidden border border-hairline bg-elevated">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/achievements/aavishkar.jpg"
                  alt="Zonal Level Winners on stage at the 21st Aavishkar Research Convention"
                  className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>

              <div className="mt-4">
                <p className="font-mono text-[12px] tracking-[0.12em] text-signal">
                  02
                </p>
                <h2 className="font-display font-medium text-[clamp(1.5rem,2.3vw,2rem)] leading-[1.12] tracking-tight text-ink-primary mt-1">
                  Zonal Level Winners
                </h2>
                <p className="font-mono text-[11px] tracking-[0.1em] uppercase text-ink-secondary mt-1.5">
                  21st Aavishkar · University of Mumbai
                </p>
                {aavishkar && (
                  <p className="font-sans text-[13.5px] leading-[1.6] text-ink-secondary mt-2">
                    {aavishkar.summary}
                  </p>
                )}
              </div>
            </article>

            {/* 03 — Hackathons (Cognitive Clash, CESA) */}
            <article className="lg:w-[86%] lg:ml-auto group" data-ach-reveal>
              <div className="relative aspect-[4/3] w-full overflow-hidden border border-hairline bg-elevated">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/achievements/cognitive-clash.jpg"
                  alt="Winners holding 1st prize certificates at Cognitive Clash organized by CESA, VIT"
                  className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>

              <div className="mt-4">
                <p className="font-mono text-[12px] tracking-[0.12em] text-signal">
                  03
                </p>
                <h2 className="font-display font-medium text-[clamp(1.45rem,2.3vw,2rem)] leading-[1.12] tracking-tight text-ink-primary mt-1">
                  Hackathons
                </h2>
                <p className="font-mono text-[11px] tracking-[0.1em] uppercase text-ink-secondary mt-1.5">
                  1st Prize · Cognitive Clash · Organized by CESA
                </p>
                {hackathon && (
                  <p className="font-sans text-[13.5px] leading-[1.55] text-ink-secondary mt-2">
                    {hackathon.summary}
                  </p>
                )}
              </div>
            </article>

            {/* 06 — Music & Art (Real Harmonium performance photo) */}
            <article className="lg:w-[86%] group" data-ach-reveal>
              <div className="relative aspect-[4/3] w-full overflow-hidden border border-hairline bg-elevated">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/achievements/music-art.jpg"
                  alt="Yash Sawant playing the harmonium"
                  className="w-full h-full object-cover object-[50%_28%] transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>

              <div className="mt-4">
                <p className="font-mono text-[12px] tracking-[0.12em] text-signal">
                  06
                </p>
                <h2 className="font-display font-medium text-[clamp(1.45rem,2.3vw,2rem)] leading-[1.12] tracking-tight text-ink-primary mt-1">
                  Music &amp; Art
                </h2>
                <p className="font-mono text-[11px] tracking-[0.1em] uppercase text-ink-secondary mt-1.5">
                  Harmonium · Chess · Literature &amp; Poetry
                </p>
                <p className="font-sans text-[13.5px] leading-[1.55] text-ink-secondary mt-2">
                  {INTERESTS_DATA.map((i) => i.detail).join(' ')}
                </p>
              </div>
            </article>
          </div>
        </div>

        {/* Lower Editorial Ledger: Academic Standing & Technical Certifications */}
        <div
          className="mt-20 pt-12 border-t border-hairline grid grid-cols-1 md:grid-cols-2 gap-10"
          data-ach-reveal
        >
          <div>
            <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-signal mb-2">
              Academic Standing
            </p>
            <h3 className="font-display font-semibold text-xl text-ink-primary">
              CGPA 9.14 / 10 · VIT Mumbai
            </h3>
            <p className="font-sans text-[14px] leading-[1.65] text-ink-secondary mt-2">
              {cgpa?.summary}
            </p>
          </div>

          <div>
            <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-signal mb-2">
              Technical Certifications
            </p>
            <ul className="space-y-2 font-sans text-[14px] leading-[1.55] text-ink-primary/85">
              {EDUCATION_DATA.certifications.map((cert) => (
                <li key={cert}>{cert}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
