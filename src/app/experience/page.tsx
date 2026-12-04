import type { Metadata } from 'next';
import React from 'react';
import { getExperiences } from '@/lib/db';
import { ExperienceSection } from '@/components/sections/ExperienceSection';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Experience — Yash Sawant',
  description:
    'Research and engineering experience across satellite remote sensing at SINE IIT Bombay, MediaPipe mobile posture tracking, TEDx, and IEEE.',
};

export default async function ExperiencePage() {
  const { experiences } = await getExperiences();
  return <ExperienceSection experiences={experiences} />;
}
