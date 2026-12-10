import type { Metadata } from 'next';
import Link from 'next/link';
import { PublicLayout } from '@/components/layout';
import { Card } from '@/components/ui';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description:
    'Terms governing HandyNG accounts, direct customer–artisan settlement, provider subscriptions, promotions, job vacancies, and business advertising.',
};

const TERMS_SECTIONS = [
  {
    title: '1. Role of HandyNG (Discovery, Connection & Advertising)',
    body: [
      'HandyNG is a local services, employment, and business discovery platform launching in Jalingo, Taraba State, Nigeria. HandyNG connects customers with artisans, job seekers with employers, and local businesses with buyers.',
      'HandyNG does NOT collect customer-to-artisan service payments, hold escrow funds, deduct commissions from completed jobs, or process wages between employers and workers. All service fees, work terms, materials, and job compensation are negotiated and settled directly between the parties outside HandyNG.',
    ],
  },
  {
    title: '2. Unified Single Account & Capabilities',
    body: [
      'Each user maintains one HandyNG account with Finding Services enabled by default, and may activate additional capabilities (Offering Services, Finding Employment, Hiring Workers, or Business Participation) during onboarding or from account settings.',
      'You are responsible for keeping your profile information accurate and using HandyNG respectfully for genuine service inquiries, hiring, or business listings—not unrelated social posting.',
    ],
  },
  {
    title: '3. Artisan Subscriptions, Trials & Visibility',
    body: [
      'Artisans may access an eligible 1-month New Provider Trial, Basic Provider (₦1,000/month), or Featured Provider (₦3,000/month) plan, subject to current platform pricing.',
      'When a paid or trial subscription expires without renewal, the artisan’s profile and service listings are hidden from public discovery and featured placement. All account data, services, and reviews remain preserved so the provider can renew at any time.',
    ],
  },
  {
    title: '4. Promotions, Vacancy Fees & Business Advertising',
    body: [
      'Optional visibility promotions (for artisans, job seekers, or employers) and business advertising packages (Basic, Featured, Top Spotlight Pro) increase placement prominence on HandyNG. Paid visibility does not guarantee bookings, enquiries, sales, or employment.',
      'Paid job vacancies and business advertisements require both confirmed platform payment AND administrative content review before going live. Manual bank transfers remain pending verification until confirmed by an authorized administrator.',
    ],
  },
  {
    title: '5. Verification, Safety & Conduct',
    body: [
      'The Verified Artisan badge indicates that identity details submitted by the provider were reviewed by a HandyNG administrator. Customers and workers should still confirm job scope, materials, safety precautions, and agreed compensation directly before commencing work. Never pay money to attend a job interview or secure employment.',
    ],
  },
];

export default function TermsPage() {
  return (
    <PublicLayout>
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-14">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand">
            Platform Rules
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Terms of Service
          </h1>
          <p className="mt-3 text-sm sm:text-base text-ink-secondary leading-relaxed">
            Clear terms covering direct settlements, provider subscriptions, promoted visibility,
            job vacancies, and local business advertising on HandyNG.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-12 space-y-6">
        {TERMS_SECTIONS.map((sec) => (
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
            <p className="text-sm font-semibold text-ink">Need clarification on HandyNG policies?</p>
            <p className="text-xs text-ink-secondary">
              Read How It Works or reach our support team directly.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/how-it-works"
              className="inline-flex min-h-[40px] items-center justify-center rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover transition-colors"
            >
              How It Works
            </Link>
            <Link
              href="/privacy"
              className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-line-strong bg-surface px-4 py-2 text-xs font-semibold text-ink hover:bg-canvas transition-colors"
            >
              Privacy Policy
            </Link>
          </div>
        </Card>
      </section>
    </PublicLayout>
  );
}
