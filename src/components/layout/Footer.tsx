import React from 'react';

export function Footer() {
  return (
    <footer className="relative z-20 bg-obsidian border-t border-hairline">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <p className="font-sans text-[13px] text-ink-secondary">
          Yash Sawant — Mumbai, India
        </p>
        <p className="font-mono text-[11px] tracking-[0.06em] text-ink-secondary">
          © 2026 Yash Sawant
        </p>
      </div>
    </footer>
  );
}
