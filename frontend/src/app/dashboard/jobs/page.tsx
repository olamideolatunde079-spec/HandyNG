'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { CustomerDashboardLayout } from '@/components/layout';
import { Badge, Card, EmptyState, LoadingState, Tabs } from '@/components/ui';
import { ReportListingButton, SaveJobButton } from '@/components/discovery';
import { readSavedJobIds } from '@/components/discovery/SaveJobButton';
import { ArrowRightIcon, BriefcaseIcon, MapPinIcon, PhoneIcon } from '@/components/ui/Icons';
import { getPublishedJobs } from '@/services/opportunities';

export default function DashboardJobsPage() {
  const { initialized } = useRequireAuth();
  const { items: jobs } = getPublishedJobs();
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<string>('all');

  useEffect(() => {
    setSavedIds(readSavedJobIds());
    function handleStorage() {
      setSavedIds(readSavedJobIds());
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const displayedJobs =
    activeTab === 'saved' ? jobs.filter((job) => savedIds.includes(job.id)) : jobs;

  return (
    <CustomerDashboardLayout
      title="Employment"
      subtitle="Published vacancies and saved jobs"
      headerActions={
        <Link
          href="/jobs"
          className="inline-flex min-h-[36px] items-center justify-center rounded-xl bg-brand px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-hover transition-colors whitespace-nowrap"
        >
          Job Board
        </Link>
      }
    >
      {!initialized ? (
        <LoadingState label="Loading jobs…" />
      ) : (
        <div className="space-y-5">
          <Tabs
            variant="segmented"
            value={activeTab}
            onChange={(next) => {
              setSavedIds(readSavedJobIds());
              setActiveTab(next);
            }}
            items={[
              { value: 'all', label: 'All Jobs', count: jobs.length },
              { value: 'saved', label: 'Saved', count: jobs.filter((j) => savedIds.includes(j.id)).length },
            ]}
          />

          {displayedJobs.length === 0 ? (
            <EmptyState
              icon={<BriefcaseIcon size={24} />}
              title="No saved jobs yet"
              description="Save any vacancy to track it here."
              actionLabel="Browse Jobs"
              onAction={() => setActiveTab('all')}
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {displayedJobs.map((job) => (
                <Card key={job.id} padding="md" className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="primary" size="sm">
                        {job.employment_type}
                      </Badge>
                      <Badge variant="neutral" size="sm">
                        {job.category}
                      </Badge>
                    </div>
                    <SaveJobButton jobId={job.id} jobTitle={job.title} />
                  </div>

                  <div>
                    <h2 className="text-base font-semibold text-ink">{job.title}</h2>
                    <p className="text-xs font-medium text-ink-secondary">{job.employer_name}</p>
                  </div>

                  <p className="text-xs text-ink-secondary line-clamp-2">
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
                    <div className="flex items-center gap-2">
                      <ReportListingButton
                        targetType="job"
                        targetId={job.id}
                        targetLabel={job.title}
                        label="Report"
                      />
                      <Link
                        href={`/jobs/${job.id}`}
                        className="inline-flex items-center gap-1 font-semibold text-brand hover:underline"
                      >
                        <span>Details</span>
                        <ArrowRightIcon size={13} />
                      </Link>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </CustomerDashboardLayout>
  );
}
