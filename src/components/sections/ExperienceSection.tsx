'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  RAJYOG_GITHUB_URL,
  TEDX_VIDEO_URL,
  type ExperienceItem,
} from '@/data/portfolio';
import { usePortfolio } from '@/context/PortfolioContext';

gsap.registerPlugin(ScrollTrigger);

interface ExperienceSectionProps {
  experiences: ExperienceItem[];
}

function getExperienceImage(item: ExperienceItem): string {
  const org = item.organization.toLowerCase();
  if (org.includes('raxar')) return '/experience/raxar.jpg';
  if (org.includes('rajyog')) return '/experience/rajyog.jpg';
  if (org.includes('tedx')) return '/experience/tedx.jpg';
  return '/experience/ieee.jpg';
}

function getExperienceLink(
  item: ExperienceItem
): { href: string; label: string; ariaLabel: string } | null {
  const org = item.organization.toLowerCase();
  if (item.id === 'exp-tedx' || org.includes('tedx')) {
    return {
      href: TEDX_VIDEO_URL,
      label: 'Watch TEDx talk on YouTube',
      ariaLabel: `Watch ${item.organization} on YouTube`,
    };
  }
  if (item.id === 'exp-rajyog' || org.includes('rajyog')) {
    return {
      href: RAJYOG_GITHUB_URL,
      label: 'View on GitHub',
      ariaLabel: `View ${item.organization} project on GitHub`,
    };
  }
  return null;
}

function formatTimeframe(timeframe: string): string {
  return timeframe.replace(/–/g, '-').toUpperCase();
}

function renderFormattedSummary(summary: string) {
  const highlights = [
    'Hanging Glacier Dynamics',
    'satellite remote sensing',
    'geospatial analysis',
    'React Native',
    'MediaPipe spatial landmarks',
    'joint-angle calculation',
    'Supabase',
    'live stage demonstration',
    'neural audio synthesis',
    'organizational workflows',
  ];

  const regex = new RegExp(
    `(${highlights
      .map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .join('|')})`,
    'g'
  );
  const parts = summary.split(regex);

  return parts.map((part, idx) =>
    highlights.includes(part) ? (
      <strong key={idx} className="font-semibold text-ink-primary">
        {part}
      </strong>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

export function ExperienceSection({ experiences }: ExperienceSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { theme, reducedMotion } = usePortfolio();

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const rows = gsap.utils.toArray<HTMLElement>('[data-ledger-row]');
      gsap.from(rows, {
        y: 24,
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

      const parallaxTargets =
        gsap.utils.toArray<HTMLElement>('[data-exp-parallax]');
      parallaxTargets.forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="relative z-20 bg-obsidian pt-28 pb-20 sm:pt-32 sm:pb-28 border-b border-hairline"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-12 border-b border-hairline">
          <div className="lg:col-span-5">
            <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-signal mb-2">
              Experience &amp; Leadership
            </p>
            <h1 className="font-display font-bold text-[clamp(2.1rem,4vw,3.4rem)] leading-[1.02] tracking-editorial text-ink-primary">
              Research &amp;{' '}
              <span className="font-serif italic font-normal">
                Applied Engineering
              </span>
            </h1>
          </div>

          <div className="lg:col-span-7 flex items-end">
            <p className="font-sans text-[15px] leading-[1.65] text-ink-secondary max-w-2xl">
              Work spanning Himalayan satellite glaciology at SINE IIT Bombay,
              real-time mobile pose estimation, live Hindustani neural audio
              demonstrations, and IEEE student branch operations.
            </p>
          </div>
        </div>

        <div className="divide-y divide-hairline border-b border-hairline">
          {experiences.map((item) => {
            const imgSrc = getExperienceImage(item);
            const extLink = getExperienceLink(item);
            const imageFrame = (
              <div
                className={`relative aspect-[16/10] w-full overflow-hidden rounded-[10px] ${
                  theme === 'light'
                    ? 'bg-elevated border border-dark-hairline shadow-[0_8px_24px_rgba(18,18,20,0.08)]'
                    : 'bg-obsidian'
                }`}
              >
                <div
                  data-exp-parallax
                  className="w-full h-[116%] -mt-[8%] will-change-transform"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imgSrc}
                    alt={item.organization}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                {theme !== 'light' && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(ellipse 82% 82% at 50% 50%, transparent 40%, rgba(11, 11, 12, 0.94) 100%), linear-gradient(to bottom, rgba(11, 11, 12, 0.72) 0%, transparent 18%, transparent 82%, rgba(11, 11, 12, 0.78) 100%)',
                    }}
                  />
                )}
              </div>
            );

            return (
              <article
                key={item.id}
                data-ledger-row
                className="group grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 py-10 sm:py-12 items-center"
              >
                {/* Atmospheric blend in dark mode; crisp gallery-framed print in light mode */}
                <div className="lg:col-span-3">
                  {extLink ? (
                    <a
                      href={extLink.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={extLink.ariaLabel}
                      className="block"
                    >
                      {imageFrame}
                    </a>
                  ) : (
                    imageFrame
                  )}
                </div>

                {/* Date/Status + Title + Muted Role */}
                <div className="lg:col-span-4">
                  <p className="font-mono text-[11px] tracking-[0.1em] uppercase text-signal mb-2">
                    {formatTimeframe(item.timeframe)}
                  </p>
                  <h2 className="font-display font-bold text-xl sm:text-[23px] leading-[1.18] text-ink-primary">
                    {item.organization}
                  </h2>
                  {item.role && (
                    <p className="font-sans text-[14px] text-ink-secondary mt-1.5">
                      {item.role}
                    </p>
                  )}
                </div>

                {/* Clean Editorial Body Copy */}
                <div className="lg:col-span-5">
                  <p className="font-sans text-[15px] leading-[1.75] text-ink-primary/80">
                    {renderFormattedSummary(item.summary)}
                  </p>
                  {extLink && (
                    <a
                      href={extLink.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.1em] uppercase text-signal hover:text-ink-primary transition-colors"
                    >
                      <span>{extLink.label}</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
