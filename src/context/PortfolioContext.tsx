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

export type ThemeMode = 'dark' | 'light';

const THEME_STORAGE_KEY = 'yash_sawant_theme';

interface PortfolioContextValue {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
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
  const [theme, setThemeState] = useState<ThemeMode>('dark');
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
    try {
      const attr = document.documentElement.getAttribute('data-theme');
      const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
      const initial: ThemeMode =
        stored === 'light' || stored === 'dark'
          ? stored
          : attr === 'light'
            ? 'light'
            : 'dark';
      setThemeState(initial);
      document.documentElement.setAttribute('data-theme', initial);
      document.documentElement.style.colorScheme = initial;
    } catch {
      // ignore storage errors
    }
  }, []);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
    document.documentElement.setAttribute('data-theme', next);
    document.documentElement.style.colorScheme = next;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: ThemeMode = prev === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      document.documentElement.style.colorScheme = next;
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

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
      theme,
      setTheme,
      toggleTheme,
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
      theme,
      setTheme,
      toggleTheme,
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
