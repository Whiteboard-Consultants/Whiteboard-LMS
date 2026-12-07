'use client';

import { LandingHeader } from '@/components/landing/landing-header';
import { MbaLandingFAQ } from '@/components/landing/mba-landing-faq';
import { MbaLandingForm } from '@/components/landing/mba-landing-form';
import { MbaLandingHero } from '@/components/landing/mba-landing-hero';
import { MbaLandingSections } from '@/components/landing/mba-landing-sections';

export function OnlineMbaLandingClient() {
  const handleCtaClick = () => {
    document
      .getElementById('mba-form-section')
      ?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="w-full bg-white min-h-screen">
      <LandingHeader
        ctaLabel="Find My Right MBA"
        formSectionId="mba-form-section"
      />

      <MbaLandingHero onCtaClick={handleCtaClick} />

      <MbaLandingSections />

      <section id="faq-section" className="scroll-mt-16">
        <MbaLandingFAQ />
      </section>

      <section
        id="mba-form-section"
        className="scroll-mt-16 bg-gradient-to-br from-blue-50/80 via-indigo-50/60 to-blue-50/80 py-20 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="mb-4 text-4xl font-bold text-slate-950 dark:text-white md:text-5xl">
              Find the MBA that fits you
            </h2>
            <p className="mx-auto max-w-2xl text-xl text-slate-700 dark:text-slate-200">
              Answer 10 short questions about your career stage. A trained advisor from
              Whiteboard Consultants will call you with a match.
            </p>
            <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
              Free · No obligation · Takes a few minutes
            </p>
          </div>

          <div className="rounded-2xl border border-white/80 bg-white/80 p-6 shadow-lg backdrop-blur-md dark:border-slate-700 dark:bg-slate-900/80 sm:p-10">
            <MbaLandingForm />
          </div>
        </div>
      </section>

      <section className="py-16 bg-primary text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h3 className="text-3xl md:text-4xl font-bold mb-6">
            Your next promotion cycle starts before you feel ready.
          </h3>
          <p className="text-xl text-gray-100 mb-8 max-w-2xl mx-auto">
            The professionals who make the jump don&apos;t wait for certainty — they get
            clarity first, then act. The Program-Fit Consultation takes 15 minutes and
            tells you exactly what this move would look like for you.
          </p>
          <button
            type="button"
            onClick={handleCtaClick}
            className="px-8 py-4 bg-white hover:bg-gray-100 text-primary rounded-lg font-semibold text-lg transition-colors"
          >
            Find My Right MBA
          </button>
          <p className="text-sm text-blue-200 mt-6">
            Already spoken to a counsellor?{' '}
            <button
              type="button"
              onClick={handleCtaClick}
              className="underline hover:text-white transition-colors"
            >
              Apply directly →
            </button>
          </p>
        </div>
      </section>
    </div>
  );
}
