'use client';

import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Badge } from '@/components/ui';
import { ArrowRightIcon, CheckCircleIcon } from '@/components/ui/Icons';

export function HomeHeroAuthActions() {
  const { user, initialized } = useAuth();

  if (initialized && user) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-3 pt-1">
      <Link
        href="/register"
        className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white hover:bg-brand-hover transition-colors shadow-sm"
      >
        <span>Create Account</span>
        <ArrowRightIcon size={16} />
      </Link>
      <Link
        href="/login"
        className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-brand-border bg-surface px-6 py-3 text-sm font-semibold text-brand hover:bg-brand-light transition-colors"
      >
        <span>Sign in</span>
      </Link>
    </div>
  );
}

export function HomeDirectoryPreviewHeader() {
  const { user, initialized } = useAuth();
  const isSignedIn = initialized && Boolean(user);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <Badge variant="primary" size="sm">
          {isSignedIn
            ? 'Directory Unlocked · Taraba Marketplace'
            : 'Curated Preview · Sign in for Full Directory'}
        </Badge>
        <h2 className="mt-2 text-2xl font-bold text-ink sm:text-3xl">
          {isSignedIn
            ? 'Featured Providers, Vacancies & Local Businesses'
            : 'Sample Providers, Vacancies & Local Businesses'}
        </h2>
        <p className="mt-1 text-sm text-ink-secondary">
          {isSignedIn
            ? 'Browse full artisan portfolios, phone contacts, and all Taraba job vacancies.'
            : 'Create an account or sign in to view full artisan portfolios, phone contacts, and all Taraba job vacancies.'}
        </p>
      </div>
      <Link
        href="/artisans"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline whitespace-nowrap"
      >
        <span>{isSignedIn ? 'Browse Full Directory' : 'Unlock Full Directory'}</span>
        <ArrowRightIcon size={15} />
      </Link>
    </div>
  );
}

export function HomeFinalCtaSection() {
  const { user, profile, initialized } = useAuth();
  const isSignedIn = initialized && Boolean(user);
  const role = profile?.role ?? (user?.user_metadata?.role as string | undefined);
  const dashboardHref = role === 'admin' ? '/admin' : '/dashboard';

  return (
    <section className="bg-brand py-16 sm:py-20 text-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-medium text-white">
              <CheckCircleIcon size={14} />
              <span>Serving Jalingo, Wukari, Bali, Zing &amp; all across Nigeria</span>
            </div>
            <h2 className="mt-4 text-2xl font-bold sm:text-4xl tracking-tight">
              Ready to connect directly with trusted local hands?
            </h2>
            <p className="mt-3 text-sm sm:text-base text-white/85 leading-relaxed">
              {isSignedIn
                ? 'Open your workspace to manage inquiries, artisan listings, job applications, or local business promotions.'
                : 'Create one HandyNG account to browse services, start your 1-month Artisan Trial, explore job openings, or promote your local business.'}
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            {isSignedIn ? (
              <>
                <Link
                  href={dashboardHref}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-white px-7 py-3 text-sm font-semibold text-brand hover:bg-brand-subtle transition-colors whitespace-nowrap shadow-md"
                >
                  <span>Go to Dashboard</span>
                  <ArrowRightIcon size={16} />
                </Link>
                <Link
                  href="/services"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-white/30 px-7 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors whitespace-nowrap"
                >
                  Browse Services
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/register"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-white px-7 py-3 text-sm font-semibold text-brand hover:bg-brand-subtle transition-colors whitespace-nowrap shadow-md"
                >
                  <span>Create Account</span>
                  <ArrowRightIcon size={16} />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-white/30 px-7 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors whitespace-nowrap"
                >
                  Sign in
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
