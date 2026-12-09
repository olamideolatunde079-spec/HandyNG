import type { Metadata } from 'next';
import Link from 'next/link';
import { PublicLayout } from '@/components/layout';
import Alert from '@/components/ui/Alert';
import Badge from '@/components/ui/Badge';
import { ArrowRightIcon, BriefcaseIcon, ShieldCheckIcon } from '@/components/ui/Icons';
import JobsDiscoveryClient from '@/components/discovery/JobsDiscoveryClient';
import { getPublishedJobs } from '@/services/opportunities';

export const metadata: Metadata = {
  title: 'Employment Opportunities',
  description:
    'Browse direct-contact local job vacancies from workshops, contractors, and employers in Jalingo, Taraba State, and across Nigeria.',
};

export default function JobsPage() {
  const { items, isDemonstration } = getPublishedJobs();

  return (
    <PublicLayout>
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="primary" size="md" icon={<BriefcaseIcon size={13} />}>
                  Employment Marketplace
                </Badge>
                {isDemonstration && (
                  <Badge variant="neutral" size="md">
                    Demonstration listings
                  </Badge>
                )}
              </div>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Local Job Vacancies in Taraba &amp; Nigeria
              </h1>
              <p className="mt-2.5 text-sm sm:text-base text-ink-secondary leading-relaxed">
                Explore trade, workshop, site, and supply vacancies published after administrator
                review. Contact hiring employers directly using the published phone or workshop
                instructions—no CV portal or application tracking required.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/dashboard/hire"
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-hover transition-colors"
              >
                <span>Submit a Vacancy</span>
                <ArrowRightIcon size={15} />
              </Link>
              <Link
                href="/dashboard/jobs"
                className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-line-strong bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-canvas transition-colors"
              >
                My Employment Workspace
              </Link>
            </div>
          </div>

          <div className="mt-6">
            <Alert variant="info">
              <div className="flex items-start gap-2">
                <ShieldCheckIcon size={16} className="mt-0.5 shrink-0 text-brand" />
                <span>
                  Vacancies shown below are sample demonstration listings while the backend
                  employment endpoints are finalized. Contact numbers shown are example numbers.
                </span>
              </div>
            </Alert>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <JobsDiscoveryClient jobs={items} isDemonstration={isDemonstration} />
      </section>
    </PublicLayout>
  );
}
