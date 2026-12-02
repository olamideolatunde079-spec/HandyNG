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
    title: 'Browse Services or Search by Location',
    description:
      'Start by picking a trade category or searching by keyword and location—whether in Jalingo, Taraba State, or another Nigerian city.',
  },
  {
    step: '02',
    icon: ShieldCheckIcon,
    title: 'Review Profiles & Verification Status',
    description:
      'Compare artisan bios, listed services, pricing types, coverage areas, customer reviews, and whether their identity verification has been approved.',
  },
  {
    step: '03',
    icon: ClipboardIcon,
    title: 'Send a Structured Service Request',
    description:
      'Sign in with your customer account and submit your job title, description, address, and preferred date directly to the artisan you choose.',
  },
  {
    step: '04',
    icon: CheckCircleIcon,
    title: 'Track Acceptance & Completion',
    description:
      'Follow request updates in your dashboard as the artisan reviews, accepts, works on, and completes the job.',
  },
  {
    step: '05',
    icon: StarIcon,
    title: 'Rate & Review the Completed Job',
    description:
      'Once the job is marked completed, leave an honest rating and comment to help neighbours make informed choices.',
  },
];

const ARTISAN_JOURNEY = [
  {
    step: '01',
    icon: BriefcaseIcon,
    title: 'Create an Artisan Account',
    description:
      'Register with your name, email, and artisan role, and select your city and state of operation.',
  },
  {
    step: '02',
    icon: MapPinIcon,
    title: 'Set Your Profile & Service Areas',
    description:
      'Add your business name, bio, years of experience, and the neighbourhoods or towns you cover.',
  },
  {
    step: '03',
    icon: ShieldCheckIcon,
    title: 'Complete Identity Verification',
    description:
      'Submit your verification documents from your artisan dashboard for admin review. Approved artisans receive the Verified badge.',
  },
  {
    step: '04',
    icon: WrenchIcon,
    title: 'Publish Your Services & Pricing',
    description:
      'List the services you offer under HandyNG categories with clear pricing models: fixed, starting from, negotiable, or after inspection.',
  },
  {
    step: '05',
    icon: CheckCircleIcon,
    title: 'Respond to Requests & Earn Reviews',
    description:
      'Accept or decline incoming requests in your artisan dashboard, update job progress, and build a verified track record.',
  },
];

export default function HowItWorksPage() {
  return (
    <PublicLayout>
      {/* Header */}
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="max-w-3xl">
            <span className="inline-block rounded-full border border-brand-border bg-brand-light px-3.5 py-1 text-xs font-semibold text-brand">
              Find. Trust. Get It Done.
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              How HandyNG Works
            </h1>
            <p className="mt-3 text-base text-ink-secondary leading-relaxed">
              HandyNG connects customers with local artisans through clear profiles, structured
              service requests, and transparent verification statuses.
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
                  Five clear steps from finding a trade specialist to leaving a verified review.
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
                <h2 className="text-2xl font-bold text-ink">For Artisans</h2>
                <p className="mt-1 text-sm text-ink-secondary">
                  How skilled technicians and craftspeople join HandyNG and receive customer jobs.
                </p>
              </div>
              <Link
                href="/register?role=artisan"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-hover transition-colors"
              >
                <span>Register as an Artisan</span>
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
                  What &ldquo;Verified Artisan&rdquo; Means on HandyNG
                </h2>
                <p className="mt-2 text-sm text-ink-secondary leading-relaxed">
                  Artisans who display the Verified badge have submitted identity verification
                  documents reviewed by a HandyNG administrator. Always confirm the exact scope of
                  work, materials, and agreed price directly with your artisan before the job
                  begins.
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
