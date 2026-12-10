import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import MarketplaceProtectedGuard from '@/components/auth/MarketplaceProtectedGuard';
import Alert from '@/components/ui/Alert';
import Badge, { StatusBadge } from '@/components/ui/Badge';
import Card from '@/components/ui/Card';
import SaveJobButton from '@/components/discovery/SaveJobButton';
import {
  ArrowLeftIcon,
  BriefcaseIcon,
  CalendarIcon,
  CheckCircleIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  ShieldCheckIcon,
} from '@/components/ui/Icons';
import { getPublishedJobById } from '@/services/opportunities';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const job = getPublishedJobById(id);
  if (!job) return { title: 'Vacancy Not Found' };
  return {
    title: `${job.title} — ${job.employer_name}`,
    description: job.description,
  };
}

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const job = getPublishedJobById(id);

  if (!job) {
    notFound();
  }

  return (
    <MarketplaceProtectedGuard
      title={job.title}
      subtitle={`${job.employer_name} · ${job.location}`}
      headerActions={
        <div className="flex items-center gap-2">
          <SaveJobButton jobId={job.id} jobTitle={job.title} />
          <Link
            href="/jobs"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-line-strong bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:bg-canvas transition-colors"
          >
            <ArrowLeftIcon size={14} />
            <span>Back to Jobs</span>
          </Link>
        </div>
      }
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Card padding="lg" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="primary" size="md">
                  {job.employment_type}
                </Badge>
                <Badge variant="neutral" size="md">
                  {job.category}
                </Badge>
                {job.is_featured && (
                  <Badge variant="featured" size="md">
                    Featured Vacancy
                  </Badge>
                )}
              </div>
              <StatusBadge status={job.status} size="sm" />
            </div>

            <div>
              <h2 className="text-xl font-bold text-ink sm:text-2xl">{job.title}</h2>
              <p className="mt-1 text-base font-medium text-ink-secondary">
                {job.employer_name}
              </p>
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-4 text-sm text-ink-secondary">
              <span className="inline-flex items-center gap-1.5">
                <MapPinIcon size={16} className="text-brand" />
                <span>{job.location}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BriefcaseIcon size={16} className="text-brand" />
                <span className="font-semibold text-ink tabular-nums">{job.salary_range}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarIcon size={16} className="text-brand" />
                <span>
                  Published{' '}
                  {new Date(job.published_at).toLocaleDateString('en-NG', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
              </span>
            </div>
          </Card>

          <Card padding="lg" className="space-y-4">
            <h3 className="text-lg font-semibold text-ink">Role Description</h3>
            <p className="text-sm text-ink-secondary leading-relaxed whitespace-pre-line">
              {job.description}
            </p>

            {job.requirements.length > 0 && (
              <div className="border-t border-line pt-4">
                <h4 className="text-sm font-semibold text-ink">Requirements</h4>
                <ul className="mt-2.5 space-y-2">
                  {job.requirements.map((req) => (
                    <li
                      key={req}
                      className="flex items-start gap-2.5 text-sm text-ink-secondary"
                    >
                      <CheckCircleIcon size={16} className="mt-0.5 shrink-0 text-brand" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Card>

          <Alert variant="info">
            <div className="flex items-start gap-2.5">
              <ShieldCheckIcon size={16} className="mt-0.5 shrink-0 text-brand" />
              <span>
                HandyNG publishes employer vacancies after review for direct employer contact.
                Never pay money to attend an interview or secure a trade test—wages and terms are
                settled directly with the employer.
              </span>
            </div>
          </Alert>
        </div>

        <div className="space-y-5">
          <Card padding="md" className="border-brand-border bg-brand-subtle/40 space-y-4 lg:sticky lg:top-24">
            <div>
              <h3 className="text-base font-semibold text-ink">Direct Employer Contact</h3>
              <p className="mt-1 text-xs text-ink-secondary">
                Reach out directly using the employer details below—no middleman fees or wage cuts.
              </p>
            </div>

            <div className="space-y-3 rounded-xl border border-line bg-surface p-3.5 text-sm">
              <div className="flex items-start gap-2.5">
                <PhoneIcon size={16} className="mt-0.5 shrink-0 text-brand" />
                <div>
                  <p className="text-xs text-ink-muted">Phone</p>
                  <p className="font-semibold text-ink">{job.contact_phone}</p>
                </div>
              </div>

              {job.contact_email && (
                <div className="flex items-start gap-2.5 border-t border-line pt-2.5">
                  <MailIcon size={16} className="mt-0.5 shrink-0 text-brand" />
                  <div className="min-w-0">
                    <p className="text-xs text-ink-muted">Email</p>
                    <p className="truncate font-medium text-ink">{job.contact_email}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-line bg-surface p-3.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                How to Reach Employer
              </p>
              <p className="mt-1.5 text-xs text-ink-secondary leading-relaxed">
                {job.contact_instructions}
              </p>
            </div>
          </Card>
        </div>
      </div>
    </MarketplaceProtectedGuard>
  );
}
