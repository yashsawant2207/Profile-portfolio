'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { ProjectCaseStudy } from '@/data/portfolio';

export interface DisintegrationRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface DisintegrationRequest {
  id: number;
  rect: DisintegrationRect;
}

interface PortfolioContextValue {
  activeProject: ProjectCaseStudy | null;
  openProject: (project: ProjectCaseStudy) => void;
  closeProject: (rect?: DisintegrationRect | null) => void;
  disintegration: DisintegrationRequest | null;
  triggerDisintegration: (rect: DisintegrationRect) => void;
  clearDisintegration: (id: number) => void;
  reducedMotion: boolean;
  scrollVelocityRef: React.MutableRefObject<number>;
  visibleViewIds: Set<string>;
  setViewVisible: (viewId: string, visible: boolean) => void;
  hasActiveWebGLView: boolean;
  appShellRef: React.RefObject<HTMLDivElement | null>;
  routeCurtainHref: string | null;
  triggerRouteCurtain: (href: string) => void;
  clearRouteCurtain: () => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [activeProject, setActiveProject] = useState<ProjectCaseStudy | null>(null);
  const [disintegration, setDisintegration] = useState<DisintegrationRequest | null>(
    null
  );
  const [reducedMotion, setReducedMotion] = useState(false);
  const [visibleViewIds, setVisibleViewIds] = useState<Set<string>>(
    () => new Set(['hero'])
  );
  const [routeCurtainHref, setRouteCurtainHref] = useState<string | null>(null);

  const scrollVelocityRef = useRef(0);
  const appShellRef = useRef<HTMLDivElement | null>(null);
  const seqRef = useRef(1);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const triggerDisintegration = useCallback(
    (rect: DisintegrationRect) => {
      if (reducedMotion || rect.width <= 0 || rect.height <= 0) return;
      const id = seqRef.current++;
      setDisintegration({ id, rect });
    },
    [reducedMotion]
  );

  const clearDisintegration = useCallback((id: number) => {
    setDisintegration((prev) => (prev && prev.id === id ? null : prev));
  }, []);

  const openProject = useCallback((project: ProjectCaseStudy) => {
    setActiveProject(project);
  }, []);

  const closeProject = useCallback(
    (rect?: DisintegrationRect | null) => {
      if (rect) {
        triggerDisintegration(rect);
      }
      setActiveProject(null);
    },
    [triggerDisintegration]
  );

  const setViewVisible = useCallback((viewId: string, visible: boolean) => {
    setVisibleViewIds((prev) => {
      const has = prev.has(viewId);
      if (visible && has) return prev;
      if (!visible && !has) return prev;
      const next = new Set(prev);
      if (visible) {
        next.add(viewId);
      } else {
        next.delete(viewId);
      }
      return next;
    });
  }, []);

  const hasActiveWebGLView = visibleViewIds.size > 0 || disintegration !== null;

  const triggerRouteCurtain = useCallback((href: string) => {
    setRouteCurtainHref(href);
  }, []);

  const clearRouteCurtain = useCallback(() => {
    setRouteCurtainHref(null);
  }, []);

  const value = useMemo<PortfolioContextValue>(
    () => ({
      activeProject,
      openProject,
      closeProject,
      disintegration,
      triggerDisintegration,
      clearDisintegration,
      reducedMotion,
      scrollVelocityRef,
      visibleViewIds,
      setViewVisible,
      hasActiveWebGLView,
      appShellRef,
      routeCurtainHref,
      triggerRouteCurtain,
      clearRouteCurtain,
    }),
    [
      activeProject,
      openProject,
      closeProject,
      disintegration,
      triggerDisintegration,
      clearDisintegration,
      reducedMotion,
      visibleViewIds,
      setViewVisible,
      hasActiveWebGLView,
      routeCurtainHref,
      triggerRouteCurtain,
      clearRouteCurtain,
    ]
  );

  return (
    <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>
  );
}

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used inside PortfolioProvider.');
  }
  return ctx;
}
