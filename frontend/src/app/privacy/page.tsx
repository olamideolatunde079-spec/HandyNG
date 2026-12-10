import type { Metadata } from 'next';
import Link from 'next/link';
import { PublicLayout } from '@/components/layout';
import { Card } from '@/components/ui';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'Read how HandyNG collects, uses, and protects account, verification, service inquiry, and business listing information across Jalingo, Taraba State and Nigeria.',
};

const SECTIONS = [
  {
    title: '1. Information We Collect',
    body: [
      'When you create a HandyNG account, we collect your name, email address, phone number, city/state location, and the marketplace capabilities you activate (such as Finding Services, Offering Services, Finding Employment, Hiring Workers, or Business Participation).',
      'Artisans and service providers may submit business descriptions, service coverage areas, portfolio photos, and identity verification documents for administrative review. Job seekers who choose to build a discoverable profile provide trade focus, skills, qualifications, and preferred Taraba LGAs.',
    ],
  },
  {
    title: '2. How We Use Information',
    body: [
      'We use account and listing data to operate authenticated discovery across HandyNG, display active service providers, process service inquiries and quote negotiations, moderate job vacancies and business advertisements, and administer platform billing for subscriptions and promotional listings.',
      'HandyNG does not collect or store customer-to-artisan job escrow or service payment balances. Payment records stored on HandyNG relate solely to platform subscriptions, visibility promotions, vacancy publication fees, and business advertising packages.',
    ],
  },
  {
    title: '3. Visibility & Expired Subscription Data',
    body: [
      'If an artisan subscription expires, the provider’s public service listings are temporarily hidden from normal customer discovery and featured placements until the subscription is renewed.',
      'Expiring a subscription never deletes your account, profile details, service catalogue, verification history, or reviews. Providers retain full access to sign in and renew at any time.',
    ],
  },
  {
    title: '4. Sharing & Public Access Controls',
    body: [
      'Full service directories, artisan contact details, job vacancies, and discoverable job-seeker profiles are accessible only to signed-in HandyNG users. Job seekers control whether their skills profile is discoverable to registered employers via an explicit workspace toggle.',
      'We never sell your personal phone number or email address to third-party data brokers.',
    ],
  },
  {
    title: '5. Security, Retention & Contact',
    body: [
      'Verification files and administrative records are restricted to authorized HandyNG administrators. You may update your personal profile, capability settings, or discoverability preferences at any time from your account workspace, or contact our Jalingo support team for account assistance.',
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <PublicLayout>
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-14">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand">
            Legal &amp; Trust
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-3 text-sm sm:text-base text-ink-secondary leading-relaxed">
            How HandyNG handles your personal profile, verification documents, platform billing
            invoices, and workspace data across Jalingo, Taraba State and Nigeria.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-12 space-y-6">
        {SECTIONS.map((sec) => (
          <Card key={sec.title} padding="lg" className="space-y-3">
            <h2 className="text-lg font-semibold text-ink">{sec.title}</h2>
            {sec.body.map((paragraph, idx) => (
              <p key={idx} className="text-sm text-ink-secondary leading-relaxed">
                {paragraph}
              </p>
            ))}
          </Card>
        ))}

        <Card padding="md" className="bg-brand-subtle border-brand-border flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-ink">Questions about your privacy?</p>
            <p className="text-xs text-ink-secondary">
              Reach out to our team in Jalingo or review our Terms of Service.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/contact"
              className="inline-flex min-h-[40px] items-center justify-center rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover transition-colors"
            >
              Contact Support
            </Link>
            <Link
              href="/terms"
              className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-line-strong bg-surface px-4 py-2 text-xs font-semibold text-ink hover:bg-canvas transition-colors"
            >
              Terms of Service
            </Link>
          </div>
        </Card>
      </section>
    </PublicLayout>
  );
}
