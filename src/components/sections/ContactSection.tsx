'use client';

import React, { useRef, useState } from 'react';
import { CONTACT_DATA } from '@/data/portfolio';
import { Magnetic } from '@/components/ui/Magnetic';
import { usePortfolio } from '@/context/PortfolioContext';

interface FormState {
  name: string;
  email: string;
  organization: string;
  message: string;
  website: string;
}

const INITIAL_FORM: FormState = {
  name: '',
  email: '',
  organization: '',
  message: '',
  website: '',
};

export function ContactSection() {
  const { reducedMotion } = usePortfolio();
  const formContainerRef = useRef<HTMLDivElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const handleSendResearchNote = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    formContainerRef.current?.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'center',
    });

    const textarea = messageRef.current;
    if (!textarea) return;
    textarea.focus({ preventScroll: true });
    if (textarea.value.length > 0) {
      textarea.select();
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_DATA.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMessage(null);
    setFieldErrors({});

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data?.fields) {
          setFieldErrors(data.fields);
        }
        setStatusMessage({
          type: 'error',
          text:
            data?.error ||
            'Please verify your entries and try again.',
        });
        return;
      }

      setForm(INITIAL_FORM);
      setStatusMessage({
        type: 'success',
        text: 'Message received. Yash will reply via email.',
      });
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'Network error while sending message. Please retry.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="relative z-20 bg-obsidian pt-28 pb-20 sm:pt-32 sm:pb-28"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Midnight-Navy Split-Layout Container with Architectural Swiss Hairline Grid */}
        <div className="relative overflow-hidden rounded-2xl bg-midnight border border-hairline px-6 py-10 sm:px-10 sm:py-14 lg:px-14 lg:py-16">
          <div
            aria-hidden="true"
            className="absolute inset-0 z-0 pointer-events-none grid grid-cols-3 lg:grid-cols-4"
          >
            <div className="border-r border-ink-primary/[0.06]" />
            <div className="border-r border-ink-primary/[0.06]" />
            <div className="border-r border-ink-primary/[0.06]" />
          </div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-12 items-start">
            {/* Left Column: Direct Voice & Contact Links */}
            <div className="lg:col-span-6 flex flex-col justify-between h-full">
              <div>
                <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-signal mb-4">
                  {CONTACT_DATA.eyebrow}
                </p>

                <h2 className="font-display font-bold text-[clamp(2.25rem,4.3vw,3.8rem)] leading-[1.0] tracking-editorial text-ink-primary">
                  Open to research &amp;{' '}
                  <span className="font-serif italic font-normal">
                    engineering roles.
                  </span>
                </h2>

                <p className="mt-5 font-sans text-[15px] leading-[1.65] text-ink-secondary max-w-md">
                  Working on applied deep learning, satellite remote sensing,
                  computer vision, or neural audio synthesis—reach out directly
                  or send a note here.
                </p>
              </div>

              <div className="mt-12 lg:mt-20 pt-8 border-t border-hairline space-y-6">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.12em] uppercase text-ink-secondary mb-2">
                    Email
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="group inline-flex items-center gap-3 text-left font-mono text-sm sm:text-base text-ink-primary hover:text-signal transition-colors"
                  >
                    <span>{CONTACT_DATA.email}</span>
                    <span className="px-2 py-0.5 border border-hairline text-[10px] tracking-[0.1em] uppercase text-ink-secondary group-hover:border-signal group-hover:text-signal transition-colors">
                      {copied ? 'Copied' : 'Copy'}
                    </span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[12px] tracking-[0.04em] text-ink-secondary">
                  <a
                    href={`tel:${CONTACT_DATA.phone.replace(/\s+/g, '')}`}
                    className="hover:text-ink-primary transition-colors"
                  >
                    {CONTACT_DATA.phone}
                  </a>
                  <span aria-hidden="true">·</span>
                  <a
                    href={CONTACT_DATA.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-ink-primary transition-colors"
                  >
                    GitHub ↗
                  </a>
                  <span aria-hidden="true">·</span>
                  <a
                    href={CONTACT_DATA.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-ink-primary transition-colors"
                  >
                    LinkedIn ↗
                  </a>
                </div>

                <div className="pt-5 border-t border-hairline">
                  <div className="flex flex-col sm:flex-row sm:items-baseline gap-x-6 gap-y-2.5">
                    <span className="font-mono text-[10px] tracking-[0.12em] uppercase text-ink-secondary shrink-0">
                      SOCIALS
                    </span>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[12px] tracking-[0.04em] text-ink-secondary">
                      {CONTACT_DATA.socials.map((social, idx) => (
                        <React.Fragment key={social.label}>
                          {idx > 0 && <span aria-hidden="true">·</span>}
                          <Magnetic>
                            <a
                              href={social.href}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 hover:text-ink-primary transition-colors"
                            >
                              <span>{social.label}</span>
                              <span aria-hidden="true">↗</span>
                            </a>
                          </Magnetic>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Flat Solid Off-White (#F6F5F0) Form Card */}
            <div className="lg:col-span-6">
              <div
                id="contact-form"
                ref={formContainerRef}
                className="rounded-xl bg-paper text-ink-dark p-6 sm:p-9 border border-dark-hairline"
              >
                <div className="pb-5 mb-6 border-b border-dark-hairline">
                  <h3 className="font-display font-bold text-xl text-ink-dark">
                    Send a message
                  </h3>
                </div>

                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="contact-website">Website</label>
                    <input
                      id="contact-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={form.website}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, website: e.target.value }))
                      }
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block font-mono text-[10px] tracking-[0.1em] uppercase text-ink-muted mb-1.5"
                      >
                        Name *
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, name: e.target.value }))
                        }
                        placeholder="Your name"
                        className="w-full rounded bg-paper border border-ink-dark/25 px-3 py-2.5 font-sans text-sm text-ink-dark placeholder:text-ink-muted/55 focus:outline-none focus:border-signal transition-colors"
                      />
                      {fieldErrors.name?.[0] && (
                        <p className="mt-1.5 font-mono text-[11px] text-signal">
                          {fieldErrors.name[0]}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block font-mono text-[10px] tracking-[0.1em] uppercase text-ink-muted mb-1.5"
                      >
                        Email *
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, email: e.target.value }))
                        }
                        placeholder="you@domain.com"
                        className="w-full rounded bg-paper border border-ink-dark/25 px-3 py-2.5 font-sans text-sm text-ink-dark placeholder:text-ink-muted/55 focus:outline-none focus:border-signal transition-colors"
                      />
                      {fieldErrors.email?.[0] && (
                        <p className="mt-1.5 font-mono text-[11px] text-signal">
                          {fieldErrors.email[0]}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-org"
                      className="block font-mono text-[10px] tracking-[0.1em] uppercase text-ink-muted mb-1.5"
                    >
                      Organization
                    </label>
                    <input
                      id="contact-org"
                      name="organization"
                      type="text"
                      value={form.organization}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          organization: e.target.value,
                        }))
                      }
                      placeholder="Team, lab, or company (optional)"
                      className="w-full rounded bg-paper border border-ink-dark/25 px-3 py-2.5 font-sans text-sm text-ink-dark placeholder:text-ink-muted/55 focus:outline-none focus:border-signal transition-colors"
                    />
                    {fieldErrors.organization?.[0] && (
                      <p className="mt-1.5 font-mono text-[11px] text-signal">
                        {fieldErrors.organization[0]}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block font-mono text-[10px] tracking-[0.1em] uppercase text-ink-muted mb-1.5"
                    >
                      Message *
                    </label>
                    <textarea
                      ref={messageRef}
                      id="contact-message"
                      name="message"
                      required
                      rows={4}
                      value={form.message}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, message: e.target.value }))
                      }
                      placeholder="Role, project, or collaboration details..."
                      className="w-full rounded bg-paper border border-ink-dark/25 px-3 py-2.5 font-sans text-sm text-ink-dark placeholder:text-ink-muted/55 focus:outline-none focus:border-signal transition-colors resize-none"
                    />
                    {fieldErrors.message?.[0] && (
                      <p className="mt-1.5 font-mono text-[11px] text-signal">
                        {fieldErrors.message[0]}
                      </p>
                    )}
                  </div>

                  {statusMessage && (
                    <div
                      role="status"
                      className={`p-3.5 rounded border font-sans text-xs leading-[1.5] ${
                        statusMessage.type === 'success'
                          ? 'border-dark-hairline bg-archival text-ink-dark'
                          : 'border-signal text-signal'
                      }`}
                    >
                      {statusMessage.text}
                    </div>
                  )}

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full rounded-full px-6 py-3.5 bg-midnight text-ink-primary font-sans font-medium text-sm hover:bg-signal transition-colors disabled:opacity-50"
                    >
                      {submitting ? 'Sending...' : 'Send message'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>

        {/* Dedicated "Open to Research" Tile on Obsidian Ground */}
        <div className="mt-4 sm:mt-5 rounded-xl border border-hairline bg-[#0F1115] px-6 py-5 sm:px-10 sm:py-6 lg:px-14 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 lg:gap-8">
          <div className="min-w-0 space-y-1.5">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="inline-block w-2 h-2 rounded-full bg-signal shrink-0"
              />
              <span className="font-mono text-[11px] tracking-[0.12em] uppercase text-ink-primary">
                OPEN TO RESEARCH
              </span>
            </div>
            <p className="font-sans text-[13px] sm:text-[14px] leading-[1.55] text-ink-secondary">
              Research assistantships, graduate &amp; lab collaborations in AI/ML,
              NLP, Computer Vision, and Satellite Remote Sensing.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 shrink-0">
            <span className="font-mono text-[11px] tracking-[0.1em] uppercase text-ink-secondary">
              AI · NLP · VISION · SAR
            </span>
            <a
              href="#contact-form"
              onClick={handleSendResearchNote}
              className="font-mono text-[12px] tracking-[0.04em] text-ink-primary hover:text-signal transition-colors whitespace-nowrap"
            >
              Send research note ↑
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
