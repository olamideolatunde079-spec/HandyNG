import Link from 'next/link';
import type { Metadata } from 'next';
import { PublicLayout } from '@/components/layout';
import { Card } from '@/components/ui';
import {
  ArrowRightIcon,
  BuildingIcon,
  MapPinIcon,
  ShieldCheckIcon,
  UsersIcon,
} from '@/components/ui/Icons';

export const metadata: Metadata = {
  title: 'About HandyNG',
  description:
    'Learn about HandyNG — Connecting You to Trusted Hands, launching in Jalingo, Taraba State and built for communities across Nigeria.',
};

export default function AboutPage() {
  return (
    <PublicLayout>
      {/* Hero Header */}
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="max-w-3xl">
            <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Connecting You to Trusted Hands
            </h1>
            <p className="mt-3 text-base text-ink-secondary leading-relaxed">
              HandyNG is a Taraba-first local services, employment, and business discovery
              marketplace—launching in Jalingo and surrounding communities to connect households,
              skilled artisans, employers, job seekers, and local suppliers directly.
            </p>
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card padding="lg" className="space-y-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-light text-brand">
              <UsersIcon size={20} />
            </span>
            <h2 className="text-xl font-semibold text-ink">Our Mission</h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Finding a dependable plumber, electrician, tailor, technician, or local job should not
              rely on guesswork. HandyNG brings verified local professionals, employment vacancies,
              and trade suppliers into one structured discovery workspace.
            </p>
          </Card>

          <Card padding="lg" className="space-y-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-light text-brand">
              <MapPinIcon size={20} />
            </span>
            <h2 className="text-xl font-semibold text-ink">Taraba-First Launch in Jalingo</h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              We are launching initially across Jalingo, Wukari, Bali, Zing, and neighbouring
              Taraba State communities so we can verify artisans closely and serve real local
              demand before expanding across Nigeria.
            </p>
          </Card>

          <Card padding="lg" className="space-y-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-light text-brand">
              <ShieldCheckIcon size={20} />
            </span>
            <h2 className="text-xl font-semibold text-ink">Direct Settlement, Zero Job Commissions</h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              HandyNG does not collect job payments from customers or deduct commissions from artisan
              work. Customers and service providers agree on terms and settle directly outside the
              platform—so artisans keep 100% of their labour earnings.
            </p>
          </Card>

          <Card padding="lg" className="space-y-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-light text-brand">
              <BuildingIcon size={20} />
            </span>
            <h2 className="text-xl font-semibold text-ink">Built for Local Economic Growth</h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Our platform is sustained through affordable artisan subscriptions (starting with a
              1-month free trial), optional visibility promotions, employer vacancy packages, and
              local business advertising—keeping ordinary customer and job-seeker discovery free.
            </p>
          </Card>
        </div>

        {/* CTA Banner */}
        <Card padding="lg" className="mt-10 bg-surface">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h2 className="text-xl font-bold text-ink">Find. Trust. Get It Done.</h2>
              <p className="mt-1.5 text-sm text-ink-secondary">
                Create one unified account to browse services, offer a trade, explore jobs, or
                promote your store.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/register"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover transition-colors"
              >
                <span>Create Free Account</span>
                <ArrowRightIcon size={16} />
              </Link>
              <Link
                href="/contact"
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-line-strong bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:bg-canvas transition-colors"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </Card>
      </section>
    </PublicLayout>
  );
}
