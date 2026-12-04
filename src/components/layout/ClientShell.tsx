'use client';

import React from 'react';
import { PortfolioProvider, usePortfolio } from '@/context/PortfolioContext';
import { SmoothScrollProvider } from '@/components/layout/SmoothScrollProvider';
import { PreloaderCurtain } from '@/components/layout/PreloaderCurtain';
import { CanvasShell } from '@/components/webgl/CanvasShell';
import { CaseStudyModal } from '@/components/sections/CaseStudyModal';

function ShellInner({ children }: { children: React.ReactNode }) {
  const { appShellRef } = usePortfolio();

  return (
    <div id="app-shell" ref={appShellRef} className="relative min-h-screen bg-obsidian">
      <PreloaderCurtain />
      <CanvasShell />
      <SmoothScrollProvider>{children}</SmoothScrollProvider>
      <CaseStudyModal />
    </div>
  );
}

export function ClientShell({ children }: { children: React.ReactNode }) {
  return (
    <PortfolioProvider>
      <ShellInner>{children}</ShellInner>
    </PortfolioProvider>
  );
}
