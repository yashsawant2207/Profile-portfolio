'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View } from '@react-three/drei';
import { HERO_DATA } from '@/data/portfolio';
import { usePortfolio } from '@/context/PortfolioContext';
import { HeroFluidScene } from '@/components/webgl/HeroFluidScene';
import { NameLiquidCrystalScene } from '@/components/webgl/NameLiquidCrystalScene';
import { CurtainLink } from '@/components/layout/CurtainLink';

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const bgTrackRef = useRef<HTMLDivElement>(null);
  const nameBoxRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLHeadingElement>(null);

  const { theme, reducedMotion, setViewVisible } = usePortfolio();
  const [isVisible, setIsVisible] = useState(true);
  const [nameTexturesReady, setNameTexturesReady] = useState(false);

  const handleTexturesReady = useCallback(() => {
    setNameTexturesReady(true);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = Boolean(entry?.isIntersecting);
        setIsVisible(visible);
        setViewVisible('hero', visible);
      },
      { rootMargin: '120px' }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      setViewVisible('hero', false);
    };
  }, [setViewVisible]);

  const useWebGLName = nameTexturesReady && !reducedMotion;

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative min-h-[100svh] flex flex-col justify-between pt-20 pb-10 sm:pb-12 border-b border-hairline overflow-hidden"
    >
      {/* Background WebGL <View> (index=1) */}
      <View
        index={1}
        ref={bgTrackRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <HeroFluidScene
          trackRef={bgTrackRef}
          reducedMotion={reducedMotion}
          isVisible={isVisible}
          theme={theme}
        />
      </View>

      {/* Architectural Swiss Hairline Grid Overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-10 pointer-events-none"
      >
        <div className="mx-auto h-full max-w-[1440px] px-5 sm:px-8 lg:px-12 grid grid-cols-4 lg:grid-cols-6">
          <div className="border-l border-ink-primary/[0.06]" />
          <div className="border-l border-ink-primary/[0.06]" />
          <div className="border-l border-ink-primary/[0.06]" />
          <div className="border-l border-ink-primary/[0.06]" />
          <div className="hidden lg:block border-l border-ink-primary/[0.06]" />
          <div className="hidden lg:block border-l border-r border-ink-primary/[0.06]" />
        </div>
        <div className="absolute inset-x-0 top-[28%] border-t border-ink-primary/[0.06]" />
        <div className="absolute inset-x-0 top-[68%] border-t border-ink-primary/[0.06]" />
      </div>

      {/* Main bold display typography */}
      <div className="relative z-20 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12 my-auto py-16 sm:py-24">
        <div className="w-full">
          {/* Unclipped inline-block title wrapper with exact inset-0 Liquid-Crystal <View> */}
          <div className="relative inline-block max-w-full pr-6 sm:pr-10">
            <View
              index={2}
              ref={nameBoxRef}
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              <NameLiquidCrystalScene
                containerRef={nameBoxRef}
                nameRef={nameRef}
                reducedMotion={reducedMotion}
                isVisible={isVisible}
                theme={theme}
                onTexturesReady={handleTexturesReady}
              />
            </View>

            <h1
              ref={nameRef}
              className={`relative z-10 font-display font-extrabold uppercase text-[clamp(3.6rem,9.2vw,8.4rem)] leading-[0.88] tracking-tightest pr-3 transition-opacity duration-200 ${
                useWebGLName
                  ? 'opacity-0 select-none'
                  : 'opacity-100 text-ink-primary'
              }`}
            >
              YASH
              <br />
              SAWANT
            </h1>
          </div>

          <p className="mt-7 max-w-3xl font-sans font-medium text-[clamp(1.25rem,2.4vw,2rem)] leading-[1.25] tracking-tight text-ink-primary">
            Engineer,{' '}
            <span className="font-serif italic font-normal text-[1.08em]">
              Musician,
            </span>{' '}
            Research Enthusiast, Thinker, Speaker
          </p>

          <p className="mt-4 font-sans text-[15px] leading-[1.65] text-ink-secondary max-w-xl">
            {HERO_DATA.subline}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <CurtainLink
              href="/work"
              className="px-5 py-2.5 bg-ink-primary text-obsidian font-sans font-medium text-[13px] hover:bg-signal hover:text-[#F2F0EB] transition-colors"
            >
              View selected work
            </CurtainLink>
            <CurtainLink
              href="/contact"
              className="px-5 py-2.5 border border-hairline-strong font-sans text-[13px] text-ink-primary hover:border-signal hover:text-signal transition-colors"
            >
              Get in touch
            </CurtainLink>
          </div>
        </div>
      </div>

      {/* Clean bottom bar */}
      <div className="relative z-20 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="pt-6 border-t border-hairline flex items-center justify-end">
          <CurtainLink
            href="/work"
            className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.1em] uppercase text-ink-primary hover:text-signal transition-colors"
          >
            <span>Explore projects</span>
            <span aria-hidden="true">→</span>
          </CurtainLink>
        </div>
      </div>
    </section>
  );
}
