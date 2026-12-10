'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { AdminDashboardLayout } from '@/components/layout';
import {
  Alert,
  Badge,
  Button,
  DataTable,
  LoadingState,
  PageHeader,
  SearchBar,
  StatusBadge,
  TableColumn,
} from '@/components/ui';
import { ExternalLinkIcon } from '@/components/ui/Icons';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { getAdminJobs, submitAdminModerationAction } from '@/services/admin';
import type { JobVacancy } from '@/types/opportunities';

export default function AdminJobsPage() {
  const { authorized } = useRequireAuth({
    role: 'admin',
    adminPermission: 'can_manage_jobs_ads',
  });
  const jobs = useMemo(() => getAdminJobs(), []);
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return jobs;
    return jobs.filter(
      (j) =>
        j.title.toLowerCase().includes(q) ||
        j.employer_name.toLowerCase().includes(q) ||
        j.location.toLowerCase().includes(q)
    );
  }, [jobs, search]);

  async function handlePause(job: JobVacancy) {
    const res = await submitAdminModerationAction(`Close / pause vacancy "${job.title}"`);
    setNotice(res.message);
  }

  const columns: TableColumn<JobVacancy>[] = [
    {
      key: 'vacancy',
      header: 'Published Vacancy',
      cell: (j) => (
        <div className="min-w-0">
          <p className="font-semibold text-ink">{j.title}</p>
          <p className="text-xs text-ink-muted">
            {j.employer_name} &middot; {j.location}
          </p>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type / Category',
      cell: (j) => (
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="primary" size="sm">
            {j.employment_type}
          </Badge>
          <Badge variant="neutral" size="sm">
            {j.category}
          </Badge>
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Direct Contact',
      cell: (j) => <span className="text-xs font-medium text-ink">{j.contact_phone}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      cell: (j) => <StatusBadge status={j.status} size="sm" />,
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      cell: (j) => (
        <div className="flex items-center justify-end gap-2">
          <Link
            href={`/jobs/${j.id}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
          >
            <span>View</span>
            <ExternalLinkIcon size={12} />
          </Link>
          <Button type="button" variant="outline" size="sm" onClick={() => void handlePause(j)}>
            Close
          </Button>
        </div>
      ),
    },
  ];

  return (
    <AdminDashboardLayout
      title="Published Jobs"
      subtitle="Manage live employment vacancies visible on the HandyNG job board"
      headerActions={
        <Link
          href="/admin/job-requests"
          className="inline-flex min-h-[36px] items-center justify-center rounded-xl bg-brand px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-hover whitespace-nowrap"
        >
          Review Job Requests
        </Link>
      }
    >
      {!authorized ? (
        <LoadingState label="Verifying jobs management permissions…" />
      ) : (
        <div className="space-y-6">
        <PageHeader
          title="Published Employment Vacancies"
          description="Monitor live direct-contact vacancies across Jalingo, Taraba State, and Nigeria."
          badge={<Badge variant="neutral">Demonstration listings</Badge>}
        />

        {notice && (
          <Alert variant="warning" onClose={() => setNotice('')}>
            {notice}
          </Alert>
        )}

        <div className="max-w-md">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search job title, employer, or city…"
          />
        </div>

        <DataTable
          columns={columns}
          data={filtered}
          keyExtractor={(j) => j.id}
          emptyTitle="No published jobs match your search"
        />
        </div>
      )}
    </AdminDashboardLayout>
  );
}
