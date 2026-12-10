import type { Metadata } from 'next';
import Link from 'next/link';
import { PublicLayout } from '@/components/layout';
import { Card } from '@/components/ui';
import {
  ArrowRightIcon,
  BuildingIcon,
  CheckCircleIcon,
  MegaphoneIcon,
  ShieldCheckIcon,
} from '@/components/ui/Icons';

export const metadata: Metadata = {
  title: 'Business & Sponsored Advertising',
  description:
    'Promote hardware stores, solar suppliers, tool depots, and trade enterprises to customers and artisans across Taraba State.',
};

export default function PublicBusinessPage() {
  return (
    <PublicLayout>
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-14">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-brand-light px-3 py-1 text-xs font-semibold text-brand">
            <BuildingIcon size={13} />
            <span>Business &amp; Sponsored Placements</span>
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Grow Your Local Business Across Taraba State
          </h1>
          <p className="mt-3 max-w-2xl text-base text-ink-secondary leading-relaxed">
            Hardware suppliers, solar distributors, paint showrooms, and equipment shops can create
            a business storefront and request administrator-approved sponsored placements across
            HandyNG.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/dashboard/business"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover transition-colors"
            >
              <span>Open Business &amp; Ads Workspace</span>
              <ArrowRightIcon size={16} />
            </Link>
            <Link
              href="/register"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-line-strong bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:bg-canvas transition-colors"
            >
              <span>Create HandyNG Account</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <Card padding="md" className="space-y-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-light text-brand">
              <MegaphoneIcon size={20} />
            </div>
            <h2 className="text-base font-semibold text-ink">Targeted Local Reach</h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Reach customers searching for home repairs and tradespeople purchasing materials and
              equipment across Jalingo, Wukari, and Bali.
            </p>
          </Card>

          <Card padding="md" className="space-y-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-light text-brand">
              <ShieldCheckIcon size={20} />
            </div>
            <h2 className="text-base font-semibold text-ink">Transparent Moderation</h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Every sponsored ad follows a clear lifecycle—submission, admin review, payment
              confirmation, scheduling, and live publication.
            </p>
          </Card>

          <Card padding="md" className="space-y-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-light text-brand">
              <CheckCircleIcon size={20} />
            </div>
            <h2 className="text-base font-semibold text-ink">One Unified Account</h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Enable Business Participation on your existing HandyNG account alongside finding
              services, offering trades, or hiring staff.
            </p>
          </Card>
        </div>
      </section>
    </PublicLayout>
  );
}
