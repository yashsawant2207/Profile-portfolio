'use client';

import React from 'react';
import Link, { type LinkProps } from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { usePortfolio } from '@/context/PortfolioContext';

interface CurtainLinkProps extends Omit<LinkProps, 'href'> {
  href: string;
  children: React.ReactNode;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
  'aria-current'?: React.AriaAttributes['aria-current'];
}

export function CurtainLink({
  href,
  children,
  className = '',
  onClick,
  ...rest
}: CurtainLinkProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { routeCurtainHref, triggerRouteCurtain } = usePortfolio();
  const isPending = routeCurtainHref === href;

  const prefetchTarget = () => {
    if (href.startsWith('/') && !href.startsWith('/#') && href !== pathname) {
      router.prefetch(href);
    }
  };

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }

    // Only trigger curtain transition for internal page-to-page route changes
    if (href.startsWith('/') && !href.startsWith('/#') && href !== pathname) {
      e.preventDefault();
      if (!isPending) {
        triggerRouteCurtain(href);
      }
    }
  };

  return (
    <Link
      href={href}
      prefetch={true}
      onClick={handleClick}
      onMouseEnter={prefetchTarget}
      onFocus={prefetchTarget}
      onTouchStart={prefetchTarget}
      aria-busy={isPending || undefined}
      data-pending={isPending ? 'true' : undefined}
      className={`active:scale-[0.98] transition-transform duration-100 ${
        isPending ? 'opacity-75 pointer-events-none' : ''
      } ${className}`}
      {...rest}
    >
      {children}
    </Link>
  );
}
