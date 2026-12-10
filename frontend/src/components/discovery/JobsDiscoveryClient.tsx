'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import type { EmploymentType, JobVacancy } from '@/types/opportunities';
import { Badge, Card, EmptyState, Input, Select } from '@/components/ui';
import SaveJobButton from './SaveJobButton';
import {
  ArrowRightIcon,
  BriefcaseIcon,
  MapPinIcon,
  PhoneIcon,
  SearchIcon,
} from '@/components/ui/Icons';

const EMPLOYMENT_TYPES: EmploymentType[] = [
  'Full-time',
  'Part-time',
  'Contract',
  'Apprenticeship',
];

export interface JobsDiscoveryClientProps {
  jobs: JobVacancy[];
  isDemonstration?: boolean;
}

export default function JobsDiscoveryClient({
  jobs,
  isDemonstration = true,
}: JobsDiscoveryClientProps) {
  const [search, setSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  const categories = useMemo(
    () => Array.from(new Set(jobs.map((job) => job.category))).sort(),
    [jobs]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const loc = locationFilter.trim().toLowerCase();
    return jobs.filter((job) => {
      if (categoryFilter && job.category !== categoryFilter) return false;
      if (typeFilter && job.employment_type !== typeFilter) return false;
      if (loc && !job.location.toLowerCase().includes(loc)) return false;
      if (!q) return true;
      return (
        job.title.toLowerCase().includes(q) ||
        job.employer_name.toLowerCase().includes(q) ||
        job.description.toLowerCase().includes(q)
      );
    });
  }, [jobs, search, locationFilter, categoryFilter, typeFilter]);

  function resetFilters() {
    setSearch('');
    setLocationFilter('');
    setCategoryFilter('');
    setTypeFilter('');
  }

  return (
    <div className="space-y-6">
      <Card padding="md">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
          <div className="md:col-span-4">
            <Input
              label="Search job title or employer"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="e.g. Electrician, Carpenter, Jalingo…"
              leftIcon={<SearchIcon size={16} />}
            />
          </div>

          <div className="md:col-span-3">
            <Input
              label="Location"
              type="text"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              placeholder="e.g. Jalingo, Wukari"
              leftIcon={<MapPinIcon size={16} />}
            />
          </div>

          <div className="md:col-span-3">
            <Select
              label="Category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="">All categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </Select>
          </div>

          <div className="md:col-span-2">
            <Select
              label="Job type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="">All types</option>
              {EMPLOYMENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-xs sm:text-sm">
          <p className="text-ink-secondary">
            Showing <span className="font-semibold text-ink">{filtered.length}</span> of{' '}
            <span className="font-semibold text-ink">{jobs.length}</span> published{' '}
            {isDemonstration ? 'demonstration ' : ''}vacancies
          </p>

          <div className="flex flex-wrap items-center gap-4">
            {(search || locationFilter || categoryFilter || typeFilter) && (
              <button
                type="button"
                onClick={resetFilters}
                className="font-medium text-ink-muted hover:text-ink transition-colors"
              >
                Reset filters
              </button>
            )}
            <Link
              href="/dashboard/hire"
              className="inline-flex items-center gap-1.5 font-semibold text-brand hover:underline"
            >
              <span>Hiring? Request vacancy publication</span>
              <ArrowRightIcon size={14} />
            </Link>
          </div>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<BriefcaseIcon size={24} />}
          title="No job vacancies match your filters"
          description="Try clearing your search or broadening the location and job type filters."
          actionLabel="Reset filters"
          onAction={resetFilters}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((job) => (
            <Card key={job.id} padding="md" className="flex h-full flex-col gap-3.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="primary" size="sm">
                    {job.employment_type}
                  </Badge>
                  <Badge variant="neutral" size="sm">
                    {job.category}
                  </Badge>
                  {job.is_demonstration && (
                    <Badge variant="info" size="sm">
                      Demo Listing
                    </Badge>
                  )}
                </div>
                <span className="text-xs text-ink-muted">
                  {new Date(job.published_at).toLocaleDateString('en-NG', {
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
              </div>

              <div>
                <h2 className="text-lg font-semibold text-ink">{job.title}</h2>
                <p className="mt-0.5 text-sm font-medium text-ink-secondary">
                  {job.employer_name}
                </p>
              </div>

              <p className="text-sm text-ink-secondary leading-relaxed line-clamp-2">
                {job.description}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-canvas px-3.5 py-2.5 text-xs">
                <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                  <MapPinIcon size={14} className="text-brand shrink-0" />
                  <span>{job.location}</span>
                </span>
                <span className="font-semibold text-brand tabular-nums">{job.salary_range}</span>
              </div>

              <div className="mt-auto flex flex-wrap items-center justify-between gap-2.5 border-t border-line pt-3">
                <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
                  <PhoneIcon size={13} className="text-brand" />
                  <span>Direct employer contact</span>
                </span>
                <div className="flex items-center gap-2">
                  <SaveJobButton jobId={job.id} jobTitle={job.title} compact />
                  <Link
                    href={`/jobs/${job.id}`}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover transition-colors"
                  >
                    <span>View Vacancy</span>
                    <ArrowRightIcon size={14} />
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
