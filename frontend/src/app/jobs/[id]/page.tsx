import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PublicLayout } from '@/components/layout';
import Alert from '@/components/ui/Alert';
import Badge, { StatusBadge } from '@/components/ui/Badge';
import Card from '@/components/ui/Card';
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
    <PublicLayout>
      <section className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link
            href="/jobs"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary hover:text-brand transition-colors"
          >
            <ArrowLeftIcon size={16} />
            <span>Back to Job Vacancies</span>
          </Link>
          <StatusBadge status={job.status} size="sm" />
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_320px]">
          <div className="space-y-6">
            <Card padding="lg" className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="primary" size="md">
                  {job.employment_type}
                </Badge>
                <Badge variant="neutral" size="md">
                  {job.category}
                </Badge>
                {job.is_demonstration && (
                  <Badge variant="info" size="md">
                    Demonstration Listing
                  </Badge>
                )}
              </div>

              <div>
                <h1 className="text-2xl font-bold text-ink sm:text-3xl">{job.title}</h1>
                <p className="mt-1.5 text-base font-medium text-ink-secondary">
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
              <h2 className="text-lg font-semibold text-ink">Role Description</h2>
              <p className="text-sm text-ink-secondary leading-relaxed whitespace-pre-line">
                {job.description}
              </p>

              {job.requirements.length > 0 && (
                <div className="border-t border-line pt-4">
                  <h3 className="text-sm font-semibold text-ink">Requirements</h3>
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
                  HandyNG publishes employer-submitted vacancies after admin review for direct
                  employer contact. Never pay money to attend an interview or secure a trade test.
                </span>
              </div>
            </Alert>
          </div>

          <div className="space-y-5">
            <Card padding="md" className="border-brand-border bg-brand-subtle/40 space-y-4 lg:sticky lg:top-24">
              <div>
                <h2 className="text-base font-semibold text-ink">Direct Employer Contact</h2>
                <p className="mt-1 text-xs text-ink-secondary">
                  Reach out directly using the employer details below—no online application form is
                  required.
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
      </section>
    </PublicLayout>
  );
}
