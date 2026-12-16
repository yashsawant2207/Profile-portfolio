'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View } from '@react-three/drei';
import { HERO_DATA } from '@/data/portfolio';
import { usePortfolio } from '@/context/PortfolioContext';
import { HeroFluidScene } from '@/components/webgl/HeroFluidScene';
import { NameLiquidCrystalScene } from '@/components/webgl/NameLiquidCrystalScene';
import { CurtainLink } from '@/components/layout/CurtainLink';
import type { ThemeMode } from '@/context/PortfolioContext';

function HeroPortrait({
  theme,
  className,
  glowInsetClass = '-inset-x-6',
}: {
  theme: ThemeMode;
  className: string;
  glowInsetClass?: string;
}) {
  const isDark = theme !== 'light';
  return (
    <>
      {isDark && (
        <div
          aria-hidden="true"
          className={`absolute inset-0 ${glowInsetClass}`}
          style={{
            background:
              'radial-gradient(ellipse 66% 64% at 52% 40%, rgba(242, 240, 235, 0.085), transparent 70%)',
          }}
        />
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/hero-portrait.png"
        alt="Yash Sawant"
        className={`relative block object-contain object-bottom ${className} ${
          isDark ? 'brightness-[1.06] contrast-[1.03]' : ''
        }`}
      />
    </>
  );
}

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
      className="relative min-h-[100svh] flex flex-col justify-between pt-16 pb-6 sm:pb-8 border-b border-hairline overflow-hidden"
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

      {/* Main bold display typography */}
      <div className="relative z-30 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12 my-auto py-8 sm:py-12 lg:py-14">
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
              className={`relative z-10 font-display font-extrabold uppercase text-[clamp(3.1rem,7.8vw,7.8rem)] leading-[0.88] tracking-tightest pr-4 transition-opacity duration-200 ${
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

          <div className="lg:max-w-[58%] xl:max-w-[60%]">
            <p className="mt-6 max-w-3xl font-sans font-medium text-[clamp(1.2rem,2.2vw,1.9rem)] leading-[1.25] tracking-tight text-ink-primary">
              Engineer,{' '}
              <span className="font-serif italic font-normal text-[1.08em]">
                Musician,
              </span>{' '}
              Research Enthusiast, Thinker, Speaker
            </p>

            <p className="mt-4 font-sans text-[15px] leading-[1.65] text-ink-secondary max-w-xl">
              {HERO_DATA.subline}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4">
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

        {/* Mobile / Tablet portrait stacked cleanly below CTA */}
        <div className="mt-8 -mb-6 flex justify-center sm:justify-end lg:hidden pointer-events-none select-none">
          <div className="relative w-[250px] sm:w-[300px]">
            <HeroPortrait theme={theme} className="w-full h-auto" />
          </div>
        </div>
      </div>

      {/* Desktop monochrome cutout portrait anchored right & flush to hero bottom */}
      <div
        aria-hidden="true"
        className="hidden lg:block pointer-events-none select-none absolute inset-0 z-[25]"
      >
        <div className="relative mx-auto w-full h-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="absolute bottom-0 right-5 sm:right-8 lg:right-12 h-[82%] max-h-[700px] flex items-end">
            <HeroPortrait
              theme={theme}
              className="h-full w-auto max-w-none"
              glowInsetClass="-inset-x-8"
            />
          </div>
        </div>
      </div>

      {/* Clean bottom bar */}
      <div className="relative z-20 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="pt-6 border-t border-hairline flex items-center justify-end lg:justify-start">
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
