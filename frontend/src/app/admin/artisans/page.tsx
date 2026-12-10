'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AdminDashboardLayout } from '@/components/layout';
import {
  Badge,
  Card,
  DataTable,
  InitialsAvatar,
  LoadingState,
  PageHeader,
  SearchBar,
  Select,
  StatusBadge,
  TableColumn,
} from '@/components/ui';
import { ExternalLinkIcon, StarIcon } from '@/components/ui/Icons';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { ArtisanListItem } from '@/services/artisans';
import { fetchAdminArtisans } from '@/services/admin';
import type { VerificationStatus } from '@/types/database';

export default function AdminArtisansPage() {
  const { authorized } = useRequireAuth({ role: 'admin', adminPermission: 'can_view_users' });
  const [artisans, setArtisans] = useState<ArtisanListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<VerificationStatus | ''>('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchAdminArtisans({ search, verification: statusFilter })
      .then((items) => {
        if (active) setArtisans(items);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, statusFilter]);

  const columns: TableColumn<ArtisanListItem>[] = [
    {
      key: 'provider',
      header: 'Service Provider',
      cell: (a) => {
        const displayName =
          a.business_name?.trim() ||
          (`${a.profiles?.first_name ?? ''} ${a.profiles?.last_name ?? ''}`.trim() || 'Artisan');
        return (
          <div className="flex items-center gap-3">
            <InitialsAvatar name={displayName} size="sm" />
            <div className="min-w-0">
              <p className="font-semibold text-ink">{displayName}</p>
              <p className="text-xs text-ink-muted">
                {[a.profiles?.city, a.profiles?.state].filter(Boolean).join(', ') || 'Location unset'}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      key: 'verification',
      header: 'Verification',
      cell: (a) => <StatusBadge status={a.verification_status} size="sm" />,
    },
    {
      key: 'rating',
      header: 'Rating',
      cell: (a) => (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-ink tabular-nums">
          <StarIcon size={13} className="fill-status-warning text-status-warning" />
          <span>{Number(a.average_rating).toFixed(1)}</span>
          <span className="text-ink-muted">({a.total_reviews})</span>
        </span>
      ),
    },
    {
      key: 'jobs',
      header: 'Completed Jobs',
      align: 'right',
      cell: (a) => <span className="text-sm font-semibold tabular-nums">{a.completed_jobs}</span>,
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      cell: (a) => (
        <div className="flex items-center justify-end gap-3">
          <Link
            href="/admin/verification"
            className="text-xs font-semibold text-ink-secondary hover:text-brand"
          >
            Verification
          </Link>
          <Link
            href={`/artisans/${a.id}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
          >
            <span>Public Profile</span>
            <ExternalLinkIcon size={12} />
          </Link>
        </div>
      ),
    },
  ];

  return (
    <AdminDashboardLayout
      title="Service Providers"
      subtitle="Browse and oversee registered service providers across HandyNG"
    >
      {!authorized ? (
        <LoadingState label="Verifying administrator permissions…" />
      ) : (
        <div className="space-y-6">
        <PageHeader
          title="Artisan & Provider Directory"
          description="Monitor verification statuses, ratings, and completed service jobs."
          badge={<Badge variant="primary">{artisans.length} providers</Badge>}
        />

        <Card padding="md">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-end">
            <div className="sm:col-span-8">
              <SearchBar
                value={search}
                onChange={setSearch}
                placeholder="Search business name or trade…"
              />
            </div>
            <div className="sm:col-span-4">
              <Select
                label="Verification status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as VerificationStatus | '')}
              >
                <option value="">All statuses</option>
                <option value="verified">Verified</option>
                <option value="pending">Pending</option>
                <option value="rejected">Rejected</option>
              </Select>
            </div>
          </div>
        </Card>

        <DataTable
          columns={columns}
          data={artisans}
          keyExtractor={(a) => a.id}
          loading={loading}
          emptyTitle="No service providers found"
          emptyDescription="Try clearing your search or changing the verification filter."
        />
        </div>
      )}
    </AdminDashboardLayout>
  );
}
