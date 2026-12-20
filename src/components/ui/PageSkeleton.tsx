import React from 'react';

export type SkeletonVariant =
  | 'work'
  | 'experience'
  | 'achievements'
  | 'education'
  | 'contact'
  | 'generic';

export function getSkeletonVariant(href: string | null): SkeletonVariant {
  if (!href) return 'generic';
  if (href.startsWith('/work')) return 'work';
  if (href.startsWith('/experience')) return 'experience';
  if (href.startsWith('/achievements')) return 'achievements';
  if (href.startsWith('/education')) return 'education';
  if (href.startsWith('/contact')) return 'contact';
  return 'generic';
}

export function getRouteLabel(href: string | null): string {
  if (!href) return 'Page';
  if (href.startsWith('/work')) return 'Selected Work';
  if (href.startsWith('/experience')) return 'Experience';
  if (href.startsWith('/achievements')) return 'Achievements';
  if (href.startsWith('/education')) return 'Education';
  if (href.startsWith('/contact')) return 'Contact';
  if (href === '/') return 'Home';
  return 'Page';
}

function PulseBar({ className }: { className: string }) {
  return (
    <div
      className={`animate-pulse bg-ink-primary/10 rounded-[2px] ${className}`}
    />
  );
}

export function PageSkeleton({
  variant = 'generic',
  label,
}: {
  variant?: SkeletonVariant;
  label?: string;
}) {
  return (
    <div
      aria-busy="true"
      aria-label={label ? `Loading ${label}` : 'Loading page'}
      className="min-h-[100svh] bg-obsidian text-ink-primary pt-28 pb-20 sm:pt-32 sm:pb-24"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Top editorial header skeleton */}
        <div className="pb-10 border-b border-hairline flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-signal animate-ping" />
              <span className="font-mono text-[11px] tracking-[0.14em] uppercase text-signal">
                {label ? `Loading ${label}` : 'Loading'}
              </span>
            </div>
            <PulseBar className="h-10 sm:h-12 w-64 sm:w-96" />
          </div>
          <PulseBar className="h-4 w-48 sm:w-72" />
        </div>

        {variant === 'work' && (
          <div className="mt-12 space-y-12">
            {/* 3D Carousel stage placeholder */}
            <div className="flex flex-col items-center justify-center py-6">
              <PulseBar className="h-16 sm:h-24 w-3/4 max-w-2xl mb-6" />
              <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-3 gap-5 items-center">
                <PulseBar className="hidden md:block aspect-[16/10] w-full opacity-50" />
                <PulseBar className="aspect-[16/10] w-full border border-hairline" />
                <PulseBar className="hidden md:block aspect-[16/10] w-full opacity-50" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-6 border-t border-hairline">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="p-6 border border-hairline space-y-4">
                  <PulseBar className="h-3 w-36" />
                  <PulseBar className="h-6 w-52" />
                  <PulseBar className="h-4 w-full" />
                  <PulseBar className="h-4 w-4/5" />
                </div>
              ))}
            </div>
          </div>
        )}

        {variant === 'experience' && (
          <div className="divide-y divide-hairline border-b border-hairline">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 py-10 sm:py-12 items-center"
              >
                <div className="lg:col-span-3">
                  <PulseBar className="aspect-[16/10] w-full rounded-[10px]" />
                </div>
                <div className="lg:col-span-4 space-y-3">
                  <PulseBar className="h-3 w-28" />
                  <PulseBar className="h-7 w-64" />
                  <PulseBar className="h-4 w-40" />
                </div>
                <div className="lg:col-span-5 space-y-2.5">
                  <PulseBar className="h-4 w-full" />
                  <PulseBar className="h-4 w-11/12" />
                  <PulseBar className="h-4 w-3/4" />
                </div>
              </div>
            ))}
          </div>
        )}

        {variant === 'achievements' && (
          <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
            <div className="lg:col-span-6 space-y-10">
              <div className="space-y-4">
                <PulseBar className="aspect-[5/6] w-full" />
                <PulseBar className="h-3 w-12" />
                <PulseBar className="h-8 w-56" />
                <PulseBar className="h-4 w-3/4" />
              </div>
            </div>
            <div className="lg:col-span-6 space-y-10">
              {[0, 1].map((i) => (
                <div key={i} className="space-y-4">
                  <PulseBar className="aspect-[4/3] w-full" />
                  <PulseBar className="h-3 w-12" />
                  <PulseBar className="h-7 w-48" />
                  <PulseBar className="h-4 w-4/5" />
                </div>
              ))}
            </div>
          </div>
        )}

        {(variant === 'education' || variant === 'contact' || variant === 'generic') && (
          <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 space-y-4 p-6 border border-hairline">
              <PulseBar className="h-3 w-32" />
              <PulseBar className="h-8 w-3/4" />
              <PulseBar className="h-4 w-full" />
              <PulseBar className="h-4 w-5/6" />
              <PulseBar className="h-4 w-2/3" />
            </div>
            <div className="lg:col-span-6 space-y-4 p-6 border border-hairline">
              <PulseBar className="h-3 w-32" />
              <PulseBar className="h-10 w-full" />
              <PulseBar className="h-10 w-full" />
              <PulseBar className="h-24 w-full" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
