'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { CustomerDashboardLayout } from '@/components/layout';
import Alert from '@/components/ui/Alert';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { LoadingState } from '@/components/ui/LoadingState';
import {
  ArrowRightIcon,
  BriefcaseIcon,
  MapPinIcon,
  PhoneIcon,
  StarIcon,
} from '@/components/ui/Icons';
import { getPublishedJobs } from '@/services/opportunities';

const SAVED_JOBS_STORAGE_KEY = 'handyng_saved_jobs_v1';

export default function DashboardJobsPage() {
  const { initialized } = useRequireAuth();
  const { items: jobs, isDemonstration } = getPublishedJobs();
  const [savedIds, setSavedIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(SAVED_JOBS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setSavedIds(parsed.filter((x) => typeof x === 'string'));
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  function toggleSaved(jobId: string) {
    setSavedIds((prev) => {
      const next = prev.includes(jobId) ? prev.filter((id) => id !== jobId) : [...prev, jobId];
      try {
        window.localStorage.setItem(SAVED_JOBS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }

  return (
    <CustomerDashboardLayout
      title="Employment Workspace"
      subtitle="Browse published local vacancies and contact employers directly"
      headerActions={
        <Link
          href="/jobs"
          className="inline-flex min-h-[36px] items-center justify-center rounded-xl bg-brand px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-hover transition-colors whitespace-nowrap"
        >
          Public Job Board
        </Link>
      }
    >
      {!initialized ? (
        <LoadingState label="Loading employment workspace…" />
      ) : (
        <div className="space-y-6">
          <Alert variant="info">
            {isDemonstration
              ? 'Vacancies shown below are demonstration previews while the backend employment API is completed. You can bookmark vacancies in your browser and inspect direct employer contact instructions.'
              : 'Browse verified local vacancies and contact employers directly.'}
          </Alert>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {jobs.map((job) => {
              const isSaved = savedIds.includes(job.id);
              return (
                <Card key={job.id} padding="md" className="flex flex-col gap-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="primary" size="sm">
                        {job.employment_type}
                      </Badge>
                      <Badge variant="neutral" size="sm">
                        {job.category}
                      </Badge>
                    </div>
                    <Button
                      type="button"
                      variant={isSaved ? 'secondary' : 'ghost'}
                      size="sm"
                      leftIcon={
                        <StarIcon
                          size={14}
                          className={isSaved ? 'fill-brand text-brand' : 'text-ink-muted'}
                        />
                      }
                      onClick={() => toggleSaved(job.id)}
                    >
                      {isSaved ? 'Saved' : 'Save'}
                    </Button>
                  </div>

                  <div>
                    <h2 className="text-base font-semibold text-ink">{job.title}</h2>
                    <p className="text-xs font-medium text-ink-secondary">{job.employer_name}</p>
                  </div>

                  <p className="text-xs sm:text-sm text-ink-secondary line-clamp-2">
                    {job.description}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-canvas px-3 py-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-ink-muted">
                      <MapPinIcon size={13} className="text-brand" />
                      <span>{job.location}</span>
                    </span>
                    <span className="font-semibold text-ink tabular-nums">{job.salary_range}</span>
                  </div>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                      <PhoneIcon size={13} className="text-brand" />
                      <span>{job.contact_phone}</span>
                    </span>
                    <Link
                      href={`/jobs/${job.id}`}
                      className="inline-flex items-center gap-1 font-semibold text-brand hover:underline"
                    >
                      <span>View details</span>
                      <ArrowRightIcon size={13} />
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>

          <Card padding="md" className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand">
                <BriefcaseIcon size={18} />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">
                  Want to offer trade services directly on HandyNG?
                </p>
                <p className="text-xs text-ink-secondary">
                  Activate Offer Services in Capabilities to publish your own service listings.
                </p>
              </div>
            </div>
            <Link
              href="/dashboard/capabilities"
              className="inline-flex min-h-[38px] shrink-0 items-center justify-center rounded-xl border border-brand-border bg-brand-light px-4 py-2 text-xs font-semibold text-brand hover:bg-brand-subtle"
            >
              View Capabilities
            </Link>
          </Card>
        </div>
      )}
    </CustomerDashboardLayout>
  );
}
