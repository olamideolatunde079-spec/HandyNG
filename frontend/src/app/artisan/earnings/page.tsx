'use client';

import Link from 'next/link';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { ArtisanDashboardLayout } from '@/components/layout';
import { Alert, Card, LoadingState } from '@/components/ui';
import { ArrowRightIcon, CheckCircleIcon, CreditCardIcon } from '@/components/ui/Icons';

export default function LegacyArtisanEarningsNoticePage() {
  const { initialized } = useRequireAuth('artisan');

  return (
    <ArtisanDashboardLayout
      title="Direct Settlement Model"
      subtitle="Zero job commissions — manage your provider subscription instead"
    >
      {!initialized ? (
        <LoadingState label="Loading provider studio…" />
      ) : (
        <div className="max-w-2xl space-y-5">
          <Alert variant="info">
            HandyNG no longer collects customer-to-artisan job payments, holds escrow, or deducts
            service commissions. You agree terms directly with customers and keep 100% of every job
            you settle offline.
          </Alert>

          <Card padding="lg" className="space-y-4">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand border border-brand-border">
                <CheckCircleIcon size={20} />
              </span>
              <div className="space-y-1">
                <h2 className="text-base font-semibold text-ink">
                  Subscriptions &amp; Paid Visibility Replaced Commissions
                </h2>
                <p className="text-sm text-ink-secondary">
                  Activate your 1-month free New Provider Trial, manage your Basic (₦1,000/month) or
                  Featured (₦3,000/month) subscription, or promote individual services from the
                  Subscriptions &amp; Visibility page.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/artisan/subscription"
                className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover transition-colors"
              >
                <CreditCardIcon size={15} />
                <span>Go to Subscriptions &amp; Visibility</span>
                <ArrowRightIcon size={14} />
              </Link>
              <Link
                href="/artisan/requests"
                className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-line-strong bg-surface px-4 py-2 text-xs font-semibold text-ink hover:bg-canvas transition-colors"
              >
                <span>View Service Requests</span>
              </Link>
            </div>
          </Card>
        </div>
      )}
    </ArtisanDashboardLayout>
  );
}
