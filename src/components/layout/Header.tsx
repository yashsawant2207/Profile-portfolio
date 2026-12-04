'use client';

import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import { CurtainLink } from '@/components/layout/CurtainLink';

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Work', href: '/work' },
  { label: 'Experience', href: '/experience' },
  { label: 'Education', href: '/education' },
  { label: 'Achievements', href: '/achievements' },
  { label: 'Contact', href: '/contact' },
];

export function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed top-0 inset-x-0 z-40 bg-obsidian/95 border-b border-hairline">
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

        {/* Desktop Navigation */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <CurtainLink
                key={item.href}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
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
                    className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-signal"
                  />
                )}
              </CurtainLink>
            );
          })}
        </nav>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
          className="md:hidden font-mono text-[11px] tracking-[0.1em] uppercase text-ink-primary border border-hairline px-3 py-1.5"
        >
          {mobileOpen ? 'Close' : 'Menu'}
        </button>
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
