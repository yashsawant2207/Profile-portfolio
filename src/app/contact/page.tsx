import type { Metadata } from 'next';
import React from 'react';
import { ContactSection } from '@/components/sections/ContactSection';

export const metadata: Metadata = {
  title: 'Contact — Yash Sawant',
  description:
    'Contact Yash Sawant for research collaborations and applied AI/ML engineering roles.',
};

export default function ContactPage() {
  return <ContactSection />;
}
