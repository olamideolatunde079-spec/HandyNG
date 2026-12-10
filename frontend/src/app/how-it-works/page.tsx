import Link from 'next/link';
import type { Metadata } from 'next';
import { PublicLayout } from '@/components/layout';
import { Card } from '@/components/ui';
import {
  ArrowRightIcon,
  BriefcaseIcon,
  CheckCircleIcon,
  ClipboardIcon,
  MapPinIcon,
  SearchIcon,
  ShieldCheckIcon,
  StarIcon,
  WrenchIcon,
} from '@/components/ui/Icons';

export const metadata: Metadata = {
  title: 'How It Works',
  description:
    'Learn how customers find local artisans and how service providers get verified and receive requests on HandyNG.',
};

const CUSTOMER_JOURNEY = [
  {
    step: '01',
    icon: SearchIcon,
    title: 'Sign In & Search by Service or Location',
    description:
      'Create one free account and filter verified tradespeople across Jalingo, Wukari, Bali, or your Nigerian city.',
  },
  {
    step: '02',
    icon: ShieldCheckIcon,
    title: 'Compare Profiles & Verification Status',
    description:
      'Review artisan bios, listed services, pricing types, coverage areas, customer reviews, and admin-approved Verified badges.',
  },
  {
    step: '03',
    icon: ClipboardIcon,
    title: 'Submit an Inquiry & Negotiate Terms',
    description:
      'Describe your job, exchange structured quotes with the provider inside HandyNG, and agree on the final scope and fee.',
  },
  {
    step: '04',
    icon: CheckCircleIcon,
    title: 'Settle Directly Outside HandyNG',
    description:
      'HandyNG never holds escrow or charges job commissions—arrange and settle payment directly with your artisan on agreed terms.',
  },
  {
    step: '05',
    icon: StarIcon,
    title: 'Rate & Review Completed Work',
    description:
      'Once the job is finished, leave honest feedback so neighbours across Taraba can hire with confidence.',
  },
];

const ARTISAN_JOURNEY = [
  {
    step: '01',
    icon: BriefcaseIcon,
    title: 'Enable Offer Services on Your Account',
    description:
      'Use your single HandyNG account to activate your Artisan Studio alongside finding services or exploring work.',
  },
  {
    step: '02',
    icon: MapPinIcon,
    title: 'Activate Your 1-Month Free Trial',
    description:
      'Eligible new providers get 1 month free to list services and appear in discovery, then continue on Basic (₦1,000/mo) or Featured (₦3,000/mo).',
  },
  {
    step: '03',
    icon: ShieldCheckIcon,
    title: 'Complete Identity Verification',
    description:
      'Submit identity documents for admin review to earn the Verified Artisan badge and build customer confidence.',
  },
  {
    step: '04',
    icon: WrenchIcon,
    title: 'List Services & Optional Promotions',
    description:
      'Publish services with fixed, starting-from, or negotiable rates, and optionally boost visibility with a Promoted tag.',
  },
  {
    step: '05',
    icon: CheckCircleIcon,
    title: 'Keep 100% of Every Customer Payment',
    description:
      'Negotiate transparently with customers and receive 100% of your job fees directly—no commission deductions.',
  },
];

export default function HowItWorksPage() {
  return (
    <PublicLayout>
      {/* Header */}
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="max-w-3xl">
            <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              How HandyNG Works
            </h1>
            <p className="mt-3 text-base text-ink-secondary leading-relaxed">
              HandyNG connects customers with local artisans, job seekers with employers, and shops
              with buyers through clear profiles, structured inquiries, and direct settlement.
            </p>
          </div>
        </div>
      </section>

      {/* Customer & Artisan Steps */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14">
        <div className="space-y-12">
          {/* For Customers */}
          <div>
            <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-2xl font-bold text-ink">For Customers</h2>
                <p className="mt-1 text-sm text-ink-secondary">
                  Five straightforward steps from finding a specialist to settling directly and leaving a review.
                </p>
              </div>
              <Link
                href="/artisans"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-hover transition-colors"
              >
                <span>Browse Artisans</span>
                <ArrowRightIcon size={15} />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {CUSTOMER_JOURNEY.map((item) => {
                const Icon = item.icon;
                return (
                  <Card key={item.step} padding="md" className="flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-light text-brand">
                        <Icon size={18} />
                      </span>
                      <span className="text-xs font-bold tracking-wider text-ink-muted">
                        STEP {item.step}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-ink">{item.title}</h3>
                    <p className="text-sm text-ink-secondary leading-relaxed">{item.description}</p>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* For Artisans */}
          <div className="border-t border-line pt-12">
            <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-2xl font-bold text-ink">For Artisans &amp; Service Providers</h2>
                <p className="mt-1 text-sm text-ink-secondary">
                  Keep 100% of your service fees with simple monthly subscriptions starting at ₦1,000/month after your 1-month trial.
                </p>
              </div>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-hover transition-colors"
              >
                <span>Create an Account</span>
                <ArrowRightIcon size={15} />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {ARTISAN_JOURNEY.map((item) => {
                const Icon = item.icon;
                return (
                  <Card key={item.step} padding="md" className="flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-brand-border bg-brand-subtle text-brand">
                        <Icon size={18} />
                      </span>
                      <span className="text-xs font-bold tracking-wider text-ink-muted">
                        STEP {item.step}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-ink">{item.title}</h3>
                    <p className="text-sm text-ink-secondary leading-relaxed">{item.description}</p>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Transparency Note */}
      <section className="border-t border-line bg-surface py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Card padding="lg" className="bg-brand-subtle border-brand-border">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <h2 className="text-lg font-semibold text-ink">
                  Direct Settlement &amp; Verified Providers
                </h2>
                <p className="mt-2 text-sm text-ink-secondary leading-relaxed">
                  Artisans with the Verified badge have submitted identity documents reviewed by a
                  HandyNG administrator. HandyNG does not hold customer job payments or take job
                  commissions—always confirm scope, materials, and direct payment terms with your
                  provider before work begins.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Link
                  href="/services"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover transition-colors"
                >
                  Browse Services
                </Link>
                <Link
                  href="/register"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-line-strong bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:bg-canvas transition-colors"
                >
                  Create Account
                </Link>
              </div>
            </div>
          </Card>
        </div>
      </section>
    </PublicLayout>
  );
}
