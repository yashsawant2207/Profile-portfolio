'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View } from '@react-three/drei';
import {
  PROJECT_GITHUB_URLS,
  PROJECT_LIVE_URLS,
  type ProjectCaseStudy,
} from '@/data/portfolio';
import { usePortfolio } from '@/context/PortfolioContext';
import { CylinderCarouselScene } from '@/components/webgl/CylinderCarouselScene';

interface SelectedWorkSectionProps {
  projects: ProjectCaseStudy[];
}

function MagneticExploreButton({
  onClick,
  reducedMotion,
}: {
  onClick: () => void;
  reducedMotion: boolean;
}) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (reducedMotion || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const dx = ((e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)) * 8;
    const dy = ((e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)) * 6;
    setOffset({ x: dx, y: dy });
  };

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setOffset({ x: 0, y: 0 })}
      style={{
        transform: `translate3d(${offset.x.toFixed(1)}px, ${offset.y.toFixed(1)}px, 0)`,
      }}
      className="px-5 py-3 rounded bg-ink-primary text-obsidian font-sans font-medium text-[13px] tracking-wide hover:bg-signal hover:text-[#F2F0EB] transition-[background-color,color,transform] duration-200 ease-out whitespace-nowrap"
    >
      Explore Project ↗
    </button>
  );
}

const BACKDROP_TITLES: Record<string, string> = {
  shadaj: 'SHADAJ',
  lawshift: 'LAWSHIFT',
  orbital: 'ORBITAL',
  avani: 'AVANI',
  'cellular-segmentation': 'CELLULAR',
  taskflow: 'TASKFLOW',
  spectravision: 'SPECTRA',
  'movie-recommendation': 'RECOMMENDER',
  'automod-ai': 'AUTOMOD',
};

export function SelectedWorkSection({ projects }: SelectedWorkSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const {
    theme,
    activeProject,
    openProject,
    reducedMotion,
    scrollVelocityRef,
    setViewVisible,
  } = usePortfolio();

  const [activeIndex, setActiveIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  const count = Math.max(projects.length, 1);
  const currentProject = projects[activeIndex] ?? projects[0];
  const currentGithubUrl = currentProject
    ? PROJECT_GITHUB_URLS[currentProject.slug] ?? null
    : null;
  const currentLiveUrl = currentProject
    ? PROJECT_LIVE_URLS[currentProject.slug] ?? null
    : null;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = Boolean(entry?.isIntersecting);
        setIsVisible(visible);
        setViewVisible('carousel', visible);
      },
      { rootMargin: '160px' }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      setViewVisible('carousel', false);
    };
  }, [setViewVisible]);

  const stepPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  const stepNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % count);
  }, [count]);

  useEffect(() => {
    if (!isVisible || activeProject) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeProject, isVisible, stepNext, stepPrev]);

  const backdropWord = currentProject
    ? BACKDROP_TITLES[currentProject.slug] ?? currentProject.title.toUpperCase()
    : 'SHADAJ';

  return (
    <>
      <section
        id="work"
        ref={sectionRef}
        className="relative min-h-[calc(100svh-5rem)] flex flex-col justify-between pt-20 pb-8 sm:pt-24 sm:pb-10 overflow-hidden"
      >
      {/* Subtle warm gallery top spotlight behind the monumental serif title & 3D carousel */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          background:
            theme === 'light'
              ? 'radial-gradient(ellipse 52% 42% at 50% 0%, rgba(217, 93, 57, 0.08), transparent 72%)'
              : 'radial-gradient(ellipse 52% 42% at 50% 0%, rgba(242, 232, 214, 0.11), transparent 72%)',
        }}
      />

      {/* Monumental Serif Title behind the 3D Carousel (z-0 sits naturally behind <Canvas> z-10) */}
      <div
        aria-hidden="true"
        className="relative z-0 mx-auto w-full max-w-[1440px] px-4 pt-4 sm:pt-6 text-center pointer-events-none select-none"
      >
        <h1 className="font-serif font-normal uppercase text-[clamp(4.4rem,15.5vw,14.5rem)] leading-[0.8] tracking-[0.04em] text-ink-primary whitespace-nowrap transition-opacity duration-300">
          {backdropWord}
        </h1>
      </div>

      {/* Overlapping Wide-Stage 3D Cylinder Carousel */}
      <div
        tabIndex={0}
        role="region"
        aria-label="3D Project Cylinder Carousel"
        onKeyDown={(e) => {
          if (e.key === 'Enter' && currentProject) {
            openProject(currentProject);
          }
        }}
        className="relative -mt-10 sm:-mt-16 md:-mt-24 mx-auto w-full max-w-[1640px] px-2 sm:px-6 focus:outline-none"
      >
        <View
          ref={trackRef}
          className="relative w-full h-[430px] sm:h-[510px] md:h-[560px] cursor-grab active:cursor-grabbing"
        >
          <CylinderCarouselScene
            projects={projects}
            activeIndex={activeIndex}
            onActiveIndexChange={setActiveIndex}
            onSelectProject={openProject}
            scrollVelocityRef={scrollVelocityRef}
            reducedMotion={reducedMotion}
            isVisible={isVisible}
            trackRef={trackRef}
          />
        </View>
      </div>

      {/* Bottom Exhibition Bar: PREV / NEXT left, Hook + Stack center, Explore Project ↗ right */}
      <div className="relative z-20 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={stepPrev}
            aria-label="Previous project"
            className="font-mono text-[11px] tracking-[0.14em] uppercase text-ink-secondary hover:text-ink-primary transition-colors"
          >
            ← PREV
          </button>
          <button
            type="button"
            onClick={stepNext}
            aria-label="Next project"
            className="font-mono text-[11px] tracking-[0.14em] uppercase text-ink-secondary hover:text-ink-primary transition-colors"
          >
            NEXT →
          </button>
        </div>

        {currentProject && (
          <p className="hidden lg:block font-sans text-[13px] text-ink-secondary text-center max-w-xl truncate">
            <span className="text-ink-primary font-medium">
              {currentProject.title}
            </span>{' '}
            — {currentProject.hook}
          </p>
        )}

        <div className="flex items-center justify-between sm:justify-end gap-5">
          {currentProject && (
            <span className="font-mono text-[11px] tracking-[0.12em] text-ink-secondary">
              {currentProject.stack.slice(0, 3).join(' · ')}
            </span>
          )}
          {currentLiveUrl && (
            <a
              href={currentLiveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-3 rounded border border-hairline-strong font-mono text-[11px] tracking-[0.1em] uppercase text-ink-primary hover:border-signal hover:text-signal transition-colors whitespace-nowrap"
            >
              Live ↗
            </a>
          )}
          {currentGithubUrl && (
            <a
              href={currentGithubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-3 rounded border border-hairline-strong font-mono text-[11px] tracking-[0.1em] uppercase text-ink-primary hover:border-signal hover:text-signal transition-colors whitespace-nowrap"
            >
              GitHub ↗
            </a>
          )}
          {currentProject && (
            <MagneticExploreButton
              onClick={() => openProject(currentProject)}
              reducedMotion={reducedMotion}
            />
          )}
        </div>
      </div>
    </section>

      {/* Repositories & Builds Archive Grid (all projects from the 3D carousel) */}
      <section className="relative z-20 bg-obsidian border-t border-hairline py-20 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-10 border-b border-hairline">
            <div>
              <p className="font-mono text-[11px] tracking-[0.14em] uppercase text-signal mb-2">
                Project Index
              </p>
              <h2 className="font-display font-bold text-[clamp(1.85rem,3.4vw,2.8rem)] leading-[1.05] tracking-editorial text-ink-primary">
                Repositories{' '}
                <span className="font-serif italic font-normal">
                  &amp; Builds
                </span>
              </h2>
            </div>

            <a
              href="https://github.com/yashsawant2207?tab=repositories"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.1em] uppercase text-ink-secondary hover:text-signal transition-colors shrink-0"
            >
              <span>All repositories on GitHub</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-5">
            {projects.map((project, idx) => {
              const githubUrl = PROJECT_GITHUB_URLS[project.slug] ?? null;
              const liveUrl = PROJECT_LIVE_URLS[project.slug] ?? null;
              return (
                <article
                  key={project.slug}
                  className="group flex flex-col justify-between p-6 border border-hairline hover:border-signal transition-colors bg-obsidian"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-4 font-mono text-[10px] tracking-[0.1em] uppercase">
                      <span className="text-signal truncate">
                        {String(idx + 1).padStart(2, '0')} · {project.domain}
                      </span>
                      <span className="text-ink-secondary shrink-0">
                        {project.timeframe}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => openProject(project)}
                      className="w-full text-left flex items-start justify-between gap-3 focus:outline-none"
                    >
                      <h3 className="font-display font-semibold text-xl text-ink-primary group-hover:text-signal transition-colors">
                        {project.title}
                      </h3>
                      <span
                        aria-hidden="true"
                        className="font-mono text-sm text-ink-secondary group-hover:text-signal group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
                      >
                        ↗
                      </span>
                    </button>

                    <p className="mt-3 font-sans text-[13.5px] leading-[1.65] text-ink-secondary">
                      {project.hook}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-hairline flex items-center justify-between gap-3">
                    <span className="font-mono text-[11px] tracking-[0.04em] text-ink-primary/80 truncate">
                      {project.stack.slice(0, 3).join(' · ')}
                    </span>
                    <div className="flex items-center gap-3 shrink-0">
                      {liveUrl && (
                        <a
                          href={liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono text-[10px] tracking-[0.08em] uppercase text-ink-secondary hover:text-signal transition-colors"
                        >
                          Live ↗
                        </a>
                      )}
                      {githubUrl && (
                        <a
                          href={githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono text-[10px] tracking-[0.08em] uppercase text-ink-secondary hover:text-signal transition-colors"
                        >
                          GitHub ↗
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => openProject(project)}
                        className="font-mono text-[10px] tracking-[0.08em] uppercase text-signal hover:text-ink-primary transition-colors"
                      >
                        Case Study
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
