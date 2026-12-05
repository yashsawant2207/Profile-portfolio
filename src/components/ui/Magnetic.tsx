'use client';

import React, { useRef, useState } from 'react';
import { usePortfolio } from '@/context/PortfolioContext';
import { cn } from '@/lib/utils';

interface MagneticProps {
  children: React.ReactNode;
  className?: string;
  strengthX?: number;
  strengthY?: number;
}

/**
 * Applies a subtle pointer-following magnetic displacement to inline typographic links
 * and interactive controls while respecting reduced-motion preferences.
 */
export function Magnetic({
  children,
  className,
  strengthX = 6,
  strengthY = 4,
}: MagneticProps) {
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const { reducedMotion } = usePortfolio();
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLSpanElement>) => {
    if (reducedMotion || !wrapperRef.current) return;
    const rect = wrapperRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dx =
      ((e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)) * strengthX;
    const dy =
      ((e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)) * strengthY;
    setOffset({ x: dx, y: dy });
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  return (
    <span
      ref={wrapperRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        reducedMotion
          ? undefined
          : {
              transform: `translate3d(${offset.x.toFixed(1)}px, ${offset.y.toFixed(1)}px, 0)`,
            }
      }
      className={cn(
        'inline-flex items-center transition-transform duration-200 ease-out will-change-transform',
        className
      )}
    >
      {children}
    </span>
  );
}
