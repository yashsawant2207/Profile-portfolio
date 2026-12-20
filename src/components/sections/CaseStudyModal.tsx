'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { usePortfolio } from '@/context/PortfolioContext';
import {
  PROJECT_GITHUB_URLS,
  PROJECT_LIVE_URLS,
  PROJECTS_DATA,
  type ProjectCaseStudy,
} from '@/data/portfolio';

interface GallerySlide {
  src: string;
  caption: string;
}

const PROJECT_GALLERIES: Record<string, GallerySlide[]> = {
  shadaj: [
    { src: '/projects/shadaj/01-app-mockup.jpg', caption: 'Shadaj AI — App Concept' },
    { src: '/projects/shadaj/02-studio-home.jpg', caption: 'Home — The Classical Studio' },
    { src: '/projects/shadaj/03-ragas-collection.jpg', caption: 'Ragas — 10 Identities Collection' },
    { src: '/projects/shadaj/04-kaal-chakra.jpg', caption: 'Kaal Chakra — 24-Hour Raga Cycle' },
    { src: '/projects/shadaj/05-create-studio.jpg', caption: 'Create — Alaap Shape & Grammar' },
    { src: '/projects/shadaj/06-audio-synthesis.jpg', caption: 'Audio Studio — Harmonic Synthesis' },
    { src: '/projects/shadaj/07-sign-in.jpg', caption: 'Sign In — Creative Space' },
  ],
  lawshift: [
    { src: '/projects/lawshift/01-landing-en.jpg', caption: 'Landing — Date-Aware Legal Applicability (EN)' },
    { src: '/projects/lawshift/02-landing-mr.jpg', caption: 'Multilingual Interface — Marathi (MR)' },
    { src: '/projects/lawshift/03-workspace.jpg', caption: 'Workspace — Case Facts & Verification' },
    { src: '/projects/lawshift/04-mapping-lookup.jpg', caption: 'Mapping — IPC to BNS Section Lookup' },
    { src: '/projects/lawshift/05-mapping-comparison.jpg', caption: 'Mapping — Side-by-Side Statutory Comparison' },
    { src: '/projects/lawshift/06-documents.jpg', caption: 'Documents — Date Extraction Upload' },
    { src: '/projects/lawshift/07-rulings-archive.jpg', caption: 'Rulings — Court Judgments Archive' },
    { src: '/projects/lawshift/08-rulings-featured.jpg', caption: 'Rulings — Featured Supreme Court Decisions' },
    { src: '/projects/lawshift/09-settings.jpg', caption: 'Settings — Default Answer Language & Account' },
  ],
  orbital: [
    { src: '/projects/orbital/01-overview.png', caption: 'Overview — Tracked Orbital Population & Composition' },
    { src: '/projects/orbital/02-3d-environment.jpg', caption: '3D Environment — Orbital Observatory Controls' },
    { src: '/projects/orbital/03-3d-globe-focus.jpg', caption: '3D Focus View — 40,000-Object Orbital Shell' },
  ],
  avani: [{ src: '/projects/avani.jpg', caption: 'AVANI — Visual Output' }],
  'cellular-segmentation': [
    { src: '/projects/cellular.jpg', caption: 'Cellular Segmentation — Visual Output' },
  ],
  taskflow: [
    { src: '/projects/taskflow/01-splash.jpg', caption: 'TaskFlow — Intelligent Context & Time Flow' },
    { src: '/projects/taskflow/02-today-ranked.jpg', caption: 'Today — AI-Ranked Context Queue & JARVIS' },
    { src: '/projects/taskflow/03-add-task.jpg', caption: 'New Task — Context Mode, Effort & Energy' },
    { src: '/projects/taskflow/04-deep-work-hub.jpg', caption: 'Deep Work Hub — Pomodoro & Task Focus' },
    { src: '/projects/taskflow/05-calendar-schedule.jpg', caption: 'Calendar Schedule — Upcoming & Completed Log' },
    { src: '/projects/taskflow/06-history-logbook.jpg', caption: 'History & Logbook — 7-Day Completion Velocity' },
  ],
  spectravision: [
    {
      src: '/projects/spectravision.jpg',
      caption: 'SpectraVision — Sentinel-2 Multispectral Pipeline',
    },
  ],
  'movie-recommendation': [
    {
      src: '/projects/movie-recommendation.jpg',
      caption: 'Movie Recommendation System — Cosine Similarity Space',
    },
  ],
  'automod-ai': [
    { src: '/projects/automod-ai/01-hero.png', caption: 'Landing — AutoMod AI Showcase' },
    { src: '/projects/automod-ai/02-studio-before-after.png', caption: 'Studio — Fast Panel-Masked Before / After' },
    { src: '/projects/automod-ai/03-studio-detailed.png', caption: 'Studio — Detailed Body Kit Edit (Lip Spoiler)' },
    { src: '/projects/automod-ai/04-results-strip.png', caption: 'Detailed Engine — Side Skirts, Diffuser & Lip Spoiler' },
    { src: '/projects/automod-ai/05-my-builds.png', caption: 'My Builds — Saved Transformations Gallery' },
    { src: '/projects/automod-ai/06-advisor-hub.png', caption: 'Upgrade Advisor — Budget-Aware Fitment & Parts' },
  ],
};

function getProjectSlides(project: ProjectCaseStudy): GallerySlide[] {
  return (
    PROJECT_GALLERIES[project.slug] ?? [
      { src: '/projects/shadaj.jpg', caption: `${project.title} — Visual Output` },
    ]
  );
}

export function CaseStudyModal() {
  const { activeProject, openProject, closeProject, reducedMotion } = usePortfolio();
  const [slideIndex, setSlideIndex] = useState(0);
  const [isClosing, setIsClosing] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const closeTimerRef = useRef<number | null>(null);

  const slides = activeProject ? getProjectSlides(activeProject) : [];
  const slideCount = slides.length;

  useEffect(() => {
    setSlideIndex(0);
    setIsClosing(false);
    setIsLightboxOpen(false);
  }, [activeProject?.slug]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const handleClose = useCallback(() => {
    if (isClosing) return;
    setIsLightboxOpen(false);
    if (reducedMotion) {
      closeProject();
      return;
    }
    setIsClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      setIsClosing(false);
      closeProject();
    }, 200);
  }, [closeProject, isClosing, reducedMotion]);

  const stepProject = useCallback(
    (dir: -1 | 1) => {
      if (!activeProject) return;
      const idx = PROJECTS_DATA.findIndex((p) => p.slug === activeProject.slug);
      if (idx < 0) return;
      const next =
        PROJECTS_DATA[(idx + dir + PROJECTS_DATA.length) % PROJECTS_DATA.length];
      if (next) openProject(next);
    },
    [activeProject, openProject]
  );

  const stepSlide = useCallback(
    (dir: -1 | 1) => {
      if (slideCount <= 1) return;
      setSlideIndex((prev) => (prev + dir + slideCount) % slideCount);
    },
    [slideCount]
  );

  useEffect(() => {
    if (!activeProject) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (isLightboxOpen) {
          setIsLightboxOpen(false);
        } else {
          handleClose();
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (isLightboxOpen) {
          stepSlide(-1);
        } else {
          stepProject(-1);
        }
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (isLightboxOpen) {
          stepSlide(1);
        } else {
          stepProject(1);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeProject, handleClose, isLightboxOpen, stepProject, stepSlide]);

  if (!activeProject) return null;

  const isGallery = slides.length > 1;
  const activeSlide = slides[slideIndex] ?? slides[0];
  const githubUrl = PROJECT_GITHUB_URLS[activeProject.slug] ?? null;
  const liveUrl = PROJECT_LIVE_URLS[activeProject.slug] ?? null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleClose();
        }
      }}
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-obsidian/94 overflow-y-auto transition-opacity duration-200 ease-out ${
        isClosing ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div
        className={`relative w-full max-w-5xl bg-obsidian text-ink-primary border border-hairline-strong transition-[opacity,transform] duration-200 ease-out ${
          isClosing ? 'opacity-0 scale-[0.985]' : 'opacity-100 scale-100'
        }`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-hairline">
          {/* Left Column: Case Study Copy */}
          <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between gap-8">
            <div>
              <div className="flex items-center justify-between gap-4 mb-6">
                <span className="font-mono text-[11px] tracking-[0.08em] uppercase text-signal">
                  {activeProject.domain}
                </span>
                <span className="font-mono text-[11px] tracking-[0.08em] uppercase text-ink-secondary">
                  {activeProject.timeframe}
                </span>
              </div>

              <h2
                id="case-study-title"
                className="font-serif font-normal text-[clamp(2.5rem,4.6vw,4rem)] leading-[0.98] tracking-tight text-ink-primary"
              >
                {activeProject.title}
              </h2>

              <p className="mt-5 font-sans text-[15px] leading-[1.65] text-ink-primary/90">
                {activeProject.hook}
              </p>

              <div className="mt-7 pt-6 border-t border-hairline space-y-5">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.12em] uppercase text-signal mb-1.5">
                    Problem
                  </p>
                  <p className="font-sans text-[14px] leading-[1.65] text-ink-secondary">
                    {activeProject.problem}
                  </p>
                </div>

                <div>
                  <p className="font-mono text-[10px] tracking-[0.12em] uppercase text-signal mb-1.5">
                    Architecture
                  </p>
                  <p className="font-sans text-[14px] leading-[1.65] text-ink-primary/85">
                    {activeProject.architecture}
                  </p>
                </div>
              </div>

              <p className="mt-6 pt-5 border-t border-hairline font-mono text-[11px] tracking-[0.06em] text-ink-secondary">
                {activeProject.stack.join(' · ')}
              </p>
            </div>

            <div className="flex items-center justify-between gap-4 pt-4 border-t border-hairline">
              <div className="flex items-center gap-5">
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Close case study"
                  className="font-mono text-[11px] tracking-[0.1em] uppercase text-ink-secondary hover:text-signal transition-colors"
                >
                  × Close [Esc]
                </button>
                {liveUrl && (
                  <a
                    href={liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-[11px] tracking-[0.1em] uppercase text-signal hover:text-ink-primary transition-colors"
                  >
                    Live Showcase ↗
                  </a>
                )}
                {githubUrl && (
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-[11px] tracking-[0.1em] uppercase text-signal hover:text-ink-primary transition-colors"
                  >
                    View on GitHub ↗
                  </a>
                )}
              </div>

              <div className="flex items-center gap-3 font-mono text-[12px] text-ink-secondary">
                <button
                  type="button"
                  onClick={() => stepProject(-1)}
                  aria-label="Previous case study"
                  className="px-2 py-1 hover:text-ink-primary transition-colors"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => stepProject(1)}
                  aria-label="Next case study"
                  className="px-2 py-1 hover:text-ink-primary transition-colors"
                >
                  →
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Domain Visual / Gallery */}
          <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between gap-4 relative">
            <div className="flex items-center justify-between gap-4">
              <span className="font-sans text-[13px] text-ink-secondary truncate">
                {activeSlide.caption}
              </span>
              <div className="flex items-center gap-3 shrink-0">
                {isGallery && (
                  <span className="font-mono text-[11px] tracking-[0.08em] text-signal">
                    {String(slideIndex + 1).padStart(2, '0')} /{' '}
                    {String(slides.length).padStart(2, '0')}
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Close case study"
                  className="font-mono text-sm text-ink-secondary hover:text-signal transition-colors leading-none"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <div
                className={`group/preview relative w-full border border-hairline overflow-hidden bg-elevated ${
                  isGallery ? 'aspect-[16/10]' : 'aspect-square'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setIsLightboxOpen(true)}
                  aria-label={`Enlarge ${activeSlide.caption}`}
                  className="w-full h-full block cursor-zoom-in focus:outline-none"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeSlide.src}
                    alt={activeSlide.caption}
                    className={`w-full h-full block transition-transform duration-300 ease-out group-hover/preview:scale-[1.015] ${
                      isGallery ? 'object-contain' : 'object-cover'
                    }`}
                  />
                  <span className="pointer-events-none absolute right-2.5 bottom-2.5 px-2 py-1 border border-hairline bg-obsidian/85 font-mono text-[10px] tracking-[0.08em] uppercase text-ink-secondary group-hover/preview:text-ink-primary group-hover/preview:border-signal transition-colors">
                    Enlarge ⤢
                  </span>
                </button>

                {isGallery && (
                  <>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        stepSlide(-1);
                      }}
                      aria-label="Previous image"
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center border border-hairline bg-obsidian/80 text-ink-primary hover:border-signal hover:text-signal transition-colors font-mono text-sm"
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        stepSlide(1);
                      }}
                      aria-label="Next image"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center border border-hairline bg-obsidian/80 text-ink-primary hover:border-signal hover:text-signal transition-colors font-mono text-sm"
                    >
                      →
                    </button>
                  </>
                )}
              </div>

              {isGallery && (
                <div className="grid grid-cols-5 sm:flex gap-1.5">
                  {slides.map((slide, idx) => {
                    const selected = idx === slideIndex;
                    return (
                      <button
                        key={slide.src}
                        type="button"
                        onClick={() => setSlideIndex(idx)}
                        aria-label={`View ${slide.caption}`}
                        aria-pressed={selected}
                        className={`relative aspect-[16/10] sm:flex-1 overflow-hidden border transition-colors bg-elevated ${
                          selected
                            ? 'border-signal'
                            : 'border-hairline opacity-60 hover:opacity-100'
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={slide.src}
                          alt={slide.caption}
                          className={`w-full h-full block ${
                            activeProject.slug === 'taskflow'
                              ? 'object-contain'
                              : 'object-cover'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={handleClose}
                className="font-sans text-[13px] text-ink-primary hover:text-signal transition-colors"
              >
                Close view →
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Enlarged Image Lightbox */}
      {isLightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Enlarged view of ${activeSlide.caption}`}
          onClick={(e) => {
            e.stopPropagation();
            if (e.target === e.currentTarget) {
              setIsLightboxOpen(false);
            }
          }}
          className="fixed inset-0 z-[75] flex flex-col items-center justify-center p-4 sm:p-8 bg-obsidian/96 backdrop-blur-sm"
        >
          <div className="w-full max-w-6xl flex items-center justify-between gap-4 mb-3">
            <span className="font-sans text-[13px] sm:text-[14px] text-ink-primary truncate">
              {activeSlide.caption}
            </span>
            <div className="flex items-center gap-4 shrink-0">
              {isGallery && (
                <span className="font-mono text-[11px] tracking-[0.08em] text-signal">
                  {String(slideIndex + 1).padStart(2, '0')} /{' '}
                  {String(slides.length).padStart(2, '0')}
                </span>
              )}
              <button
                type="button"
                onClick={() => setIsLightboxOpen(false)}
                aria-label="Close enlarged image"
                className="px-2.5 py-1 border border-hairline bg-obsidian text-ink-secondary hover:border-signal hover:text-signal transition-colors font-mono text-[11px] tracking-[0.08em] uppercase"
              >
                × Close [Esc]
              </button>
            </div>
          </div>

          <div
            onClick={() => setIsLightboxOpen(false)}
            className="relative flex items-center justify-center max-w-[94vw] max-h-[82vh] cursor-zoom-out"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeSlide.src}
              alt={activeSlide.caption}
              onClick={(e) => e.stopPropagation()}
              className="max-w-[92vw] max-h-[82vh] w-auto h-auto object-contain border border-hairline-strong bg-elevated cursor-default shadow-2xl"
            />

            {isGallery && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    stepSlide(-1);
                  }}
                  aria-label="Previous enlarged image"
                  className="fixed left-3 sm:left-6 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center border border-hairline-strong bg-obsidian/90 text-ink-primary hover:border-signal hover:text-signal transition-colors font-mono text-base"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    stepSlide(1);
                  }}
                  aria-label="Next enlarged image"
                  className="fixed right-3 sm:right-6 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center border border-hairline-strong bg-obsidian/90 text-ink-primary hover:border-signal hover:text-signal transition-colors font-mono text-base"
                >
                  →
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
