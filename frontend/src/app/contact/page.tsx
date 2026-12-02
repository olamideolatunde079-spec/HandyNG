import Link from 'next/link';
import type { Metadata } from 'next';
import { PublicLayout } from '@/components/layout';
import { Card } from '@/components/ui';
import {
  ArrowRightIcon,
  MapPinIcon,
  ShieldCheckIcon,
  WrenchIcon,
} from '@/components/ui/Icons';
import ContactFormClient from '@/components/discovery/ContactFormClient';

export const metadata: Metadata = {
  title: 'Contact Us',
  description:
    'Get in touch with HandyNG for support, artisan onboarding in Jalingo, Taraba State, or verification questions.',
};

export default function ContactPage() {
  return (
    <PublicLayout>
      {/* Header */}
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full border border-brand-border bg-brand-light px-3.5 py-1 text-xs font-semibold text-brand">
              Contact &amp; Support
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Get in Touch with HandyNG
            </h1>
            <p className="mt-3 text-base text-ink-secondary leading-relaxed">
              Have a question about finding a service provider, joining as an artisan, or completing
              verification? Reach out using the inquiry form or review our self-service guides.
            </p>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ContactFormClient />
          </div>

          <div className="space-y-5 lg:col-span-5">
            <Card padding="md" className="space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-light text-brand">
                  <MapPinIcon size={18} />
                </span>
                <h2 className="text-base font-semibold text-ink">Launch Focus Region</h2>
              </div>
              <p className="text-sm text-ink-secondary leading-relaxed">
                HandyNG is launching initially in <strong>Jalingo, Taraba State, Nigeria</strong>,
                with support for customers and artisans across Nigeria.
              </p>
            </Card>

            <Card padding="md" className="space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-light text-brand">
                  <WrenchIcon size={18} />
                </span>
                <h2 className="text-base font-semibold text-ink">Are You an Artisan?</h2>
              </div>
              <p className="text-sm text-ink-secondary leading-relaxed">
                Register directly to set up your business profile, service categories, coverage
                areas, and identity verification.
              </p>
              <Link
                href="/register?role=artisan"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-hover transition-colors"
              >
                <span>Create Artisan Account</span>
                <ArrowRightIcon size={15} />
              </Link>
            </Card>

            <Card padding="md" className="space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-light text-brand">
                  <ShieldCheckIcon size={18} />
                </span>
                <h2 className="text-base font-semibold text-ink">How Verification Works</h2>
              </div>
              <p className="text-sm text-ink-secondary leading-relaxed">
                Signed-in artisans can submit and track their identity verification status directly
                inside the Artisan Dashboard under Verification.
              </p>
              <Link
                href="/how-it-works"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-hover transition-colors"
              >
                <span>Read How HandyNG Works</span>
                <ArrowRightIcon size={15} />
              </Link>
            </Card>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
