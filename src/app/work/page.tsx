import type { Metadata } from 'next';
import React from 'react';
import { getProjects } from '@/lib/db';
import { SelectedWorkSection } from '@/components/sections/SelectedWorkSection';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Work — Yash Sawant',
  description:
    'Selected projects in deep learning, NLP, computer vision, remote sensing, and differentiable digital signal processing.',
};

export default async function WorkPage() {
  const { projects } = await getProjects();
  return <SelectedWorkSection projects={projects} />;
}
