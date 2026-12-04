import type { Metadata } from 'next';
import React from 'react';
import { EducationCapabilitiesSection } from '@/components/sections/EducationCapabilitiesSection';

export const metadata: Metadata = {
  title: 'Education — Yash Sawant',
  description:
    'Academic background at Vidyalankar Institute of Technology (B.Tech IT, CGPA 9.14/10), IIT Bombay SAR and MathWorks certifications, and technical capabilities.',
};

export default function EducationPage() {
  return <EducationCapabilitiesSection />;
}
