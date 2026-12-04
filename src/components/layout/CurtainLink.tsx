'use client';

import React from 'react';
import Link, { type LinkProps } from 'next/link';
import { usePathname } from 'next/navigation';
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
  className,
  onClick,
  ...rest
}: CurtainLinkProps) {
  const pathname = usePathname();
  const { triggerRouteCurtain } = usePortfolio();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }

    // Only trigger curtain transition for internal page-to-page route changes
    if (href.startsWith('/') && !href.startsWith('/#') && href !== pathname) {
      e.preventDefault();
      triggerRouteCurtain(href);
    }
  };

  return (
    <Link href={href} onClick={handleClick} className={className} {...rest}>
      {children}
    </Link>
  );
}
