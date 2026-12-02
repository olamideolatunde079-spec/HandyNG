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
            <span className="inline-block rounded-full border border-brand-border bg-brand-light px-3.5 py-1 text-xs font-semibold text-brand">
              About HandyNG
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Connecting You to Trusted Hands
            </h1>
            <p className="mt-3 text-base text-ink-secondary leading-relaxed">
              HandyNG is a local services and artisan marketplace built to make finding dependable
              everyday professionals simple, transparent, and accessible—starting in Jalingo,
              Taraba State, and designed to serve communities across Nigeria.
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
              Finding a reliable plumber, electrician, tailor, or technician often depends on word
              of mouth. HandyNG gives households and businesses a structured place to discover
              skilled tradespeople, review their listed services, and request work without
              guesswork.
            </p>
          </Card>

          <Card padding="lg" className="space-y-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-light text-brand">
              <MapPinIcon size={20} />
            </span>
            <h2 className="text-xl font-semibold text-ink">Taraba-First Launch in Jalingo</h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              We are launching initially in Jalingo and surrounding Taraba State communities so we
              can focus closely on local service quality, artisan onboarding, and real customer
              needs—before expanding across every state in Nigeria.
            </p>
          </Card>

          <Card padding="lg" className="space-y-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-light text-brand">
              <ShieldCheckIcon size={20} />
            </span>
            <h2 className="text-xl font-semibold text-ink">Commitment to Trust</h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Trust grows when expectations are clear. HandyNG includes an artisan identity
              verification workflow reviewed by platform administrators, transparent pricing types,
              and customer reviews tied strictly to completed service requests.
            </p>
          </Card>

          <Card padding="lg" className="space-y-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-light text-brand">
              <BuildingIcon size={20} />
            </span>
            <h2 className="text-xl font-semibold text-ink">Built for Local Growth</h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Skilled artisans are the backbone of local neighbourhoods. HandyNG helps independent
              technicians and craftspeople present their business professionally, define their
              service areas, and connect directly with customers who need their skills.
            </p>
          </Card>
        </div>

        {/* CTA Banner */}
        <Card padding="lg" className="mt-10 bg-surface">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h2 className="text-xl font-bold text-ink">Find. Trust. Get It Done.</h2>
              <p className="mt-1.5 text-sm text-ink-secondary">
                Explore active service categories, browse listed artisans, or register your trade.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/services"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover transition-colors"
              >
                <span>Explore Services</span>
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
