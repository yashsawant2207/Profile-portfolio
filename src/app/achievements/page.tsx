import type { Metadata } from 'next';
import React from 'react';
import { AchievementsSection } from '@/components/sections/AchievementsSection';

export const metadata: Metadata = {
  title: 'Achievements — Yash Sawant',
  description:
    'TEDx stage presentation, academic standing, 1st prize at Cognitive Clash (CESA), IEEE leadership, and community service.',
};

export default function AchievementsPage() {
  return <AchievementsSection />;
}
