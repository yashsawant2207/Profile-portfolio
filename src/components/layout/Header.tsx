'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { CurtainLink } from '@/components/layout/CurtainLink';
import { usePortfolio } from '@/context/PortfolioContext';

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Work', href: '/work' },
  { label: 'Experience', href: '/experience' },
  { label: 'Education', href: '/education' },
  { label: 'Achievements', href: '/achievements' },
  { label: 'Contact', href: '/contact' },
];

function ThemeToggleButton() {
  const { theme, toggleTheme } = usePortfolio();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isLight = mounted && theme === 'light';
  const label = isLight ? 'Dark' : 'Light';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
      aria-pressed={isLight}
      title={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
      className="inline-flex items-center gap-2 px-3 py-1.5 border border-hairline hover:border-signal text-ink-primary hover:text-signal transition-colors font-mono text-[11px] tracking-[0.08em] uppercase cursor-pointer select-none"
    >
      {isLight ? (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="w-3.5 h-3.5 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      ) : (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="w-3.5 h-3.5 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
      )}
      <span>{label}</span>
    </button>
  );
}

export function Header() {
  const pathname = usePathname();
  const { routeCurtainHref } = usePortfolio();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed top-0 inset-x-0 z-40 bg-obsidian/95 backdrop-blur-sm border-b border-hairline transition-colors duration-200">
      {routeCurtainHref && (
        <div
          aria-hidden="true"
          className="absolute top-0 inset-x-0 h-[2px] overflow-hidden bg-signal/20 pointer-events-none"
        >
          <div className="h-full w-1/2 bg-signal route-progress-bar" />
        </div>
      )}
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 h-14 flex items-center justify-between gap-4">
        <CurtainLink
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 group focus:outline-none"
        >
          <span
            aria-hidden="true"
            className="inline-block w-1.5 h-1.5 rounded-full bg-signal transition-transform duration-200 group-hover:scale-125"
          />
          <span className="font-mono text-[12px] tracking-[0.08em] uppercase text-ink-primary">
            Yash Sawant
          </span>
        </CurtainLink>

        {/* Desktop Navigation + Theme Toggle */}
        <div className="hidden md:flex items-center gap-7">
          <nav aria-label="Primary" className="flex items-center gap-7">
            {NAV_LINKS.map((item) => {
              const isPending = routeCurtainHref === item.href;
              const isActive = isPending || (!routeCurtainHref && pathname === item.href);
              return (
                <CurtainLink
                  key={item.href}
                  href={item.href}
                  aria-current={pathname === item.href ? 'page' : undefined}
                  className={`relative font-sans text-[13px] transition-colors py-1 ${
                    isActive
                      ? 'text-ink-primary font-medium'
                      : 'text-ink-secondary hover:text-ink-primary'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-signal ${
                        isPending ? 'animate-pulse' : ''
                      }`}
                    />
                  )}
                </CurtainLink>
              );
            })}
          </nav>

          <div className="pl-5 border-l border-hairline">
            <ThemeToggleButton />
          </div>
        </div>

        {/* Mobile Controls: Theme Toggle + Menu Button */}
        <div className="flex md:hidden items-center gap-2.5">
          <ThemeToggleButton />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="font-mono text-[11px] tracking-[0.1em] uppercase text-ink-primary border border-hairline px-3 py-1.5"
          >
            {mobileOpen ? 'Close' : 'Menu'}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile"
          className="md:hidden bg-obsidian border-t border-hairline px-5 py-4 flex flex-col divide-y divide-hairline"
        >
          {NAV_LINKS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <CurtainLink
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                aria-current={isActive ? 'page' : undefined}
                className={`py-3 font-sans text-sm flex items-center justify-between ${
                  isActive ? 'text-signal font-medium' : 'text-ink-primary'
                }`}
              >
                <span>{item.label}</span>
                {isActive && <span className="font-mono text-[11px]">Active</span>}
              </CurtainLink>
            );
          })}
        </nav>
      )}
    </header>
  );
}
