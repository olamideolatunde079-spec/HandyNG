'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { AdminDashboardLayout } from '@/components/layout';
import {
  Alert,
  Badge,
  Button,
  Card,
  DataTable,
  LoadingState,
  Modal,
  PageHeader,
  SearchBar,
  Select,
  StatusBadge,
  TableColumn,
} from '@/components/ui';
import type { ServiceWithArtisan } from '@/components/discovery/CategoryDetailClient';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { fetchAdminServices, submitAdminModerationAction } from '@/services/admin';

export default function AdminServicesPage() {
  const { authorized } = useRequireAuth({
    role: 'admin',
    adminPermission: 'can_moderate_reviews_reports',
  });
  const [services, setServices] = useState<ServiceWithArtisan[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [selected, setSelected] = useState<ServiceWithArtisan | null>(null);
  const [actionNotice, setActionNotice] = useState('');

  useEffect(() => {
    let active = true;
    fetchAdminServices(100)
      .then((rows) => {
        if (active) setServices(rows);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return services.filter((s) => {
      if (statusFilter === 'active' && !s.is_active) return false;
      if (statusFilter === 'inactive' && s.is_active) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        (s.description ?? '').toLowerCase().includes(q) ||
        (s.artisan_profiles?.business_name ?? '').toLowerCase().includes(q)
      );
    });
  }, [services, search, statusFilter]);

  async function handleModeration(label: string) {
    const res = await submitAdminModerationAction(label);
    setActionNotice(res.message);
    setSelected(null);
  }

  const columns: TableColumn<ServiceWithArtisan>[] = [
    {
      key: 'service',
      header: 'Service Listing',
      cell: (s) => (
        <div className="min-w-0">
          <p className="font-semibold text-ink">{s.name}</p>
          <p className="text-xs text-ink-muted line-clamp-1">
            {s.description ?? 'No description provided'}
          </p>
        </div>
      ),
    },
    {
      key: 'provider',
      header: 'Provider',
      cell: (s) => (
        <div className="space-y-0.5">
          <p className="text-sm font-medium text-ink">
            {s.artisan_profiles?.business_name ?? 'Artisan'}
          </p>
          {s.artisan_profiles && (
            <StatusBadge status={s.artisan_profiles.verification_status} size="sm" />
          )}
        </div>
      ),
    },
    {
      key: 'pricing',
      header: 'Pricing',
      cell: (s) => (
        <span className="text-xs font-medium text-ink-secondary tabular-nums">
          {s.pricing_type.replace(/_/g, ' ')}
          {s.price_from != null && ` · ₦${Number(s.price_from).toLocaleString()}`}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (s) => (
        <Badge variant={s.is_active ? 'primary' : 'neutral'} size="sm">
          {s.is_active ? 'Active' : 'Paused'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      cell: (s) => (
        <Button type="button" variant="outline" size="sm" onClick={() => setSelected(s)}>
          Inspect
        </Button>
      ),
    },
  ];

  return (
    <AdminDashboardLayout
      title="Service Listings"
      subtitle="Audit published service offerings and pricing clarity"
    >
      {!authorized ? (
        <LoadingState label="Verifying moderation permissions…" />
      ) : (
        <div className="space-y-6">
        <PageHeader
          title="Published Service Listings"
          description="Monitor service titles, descriptions, and pricing compliance."
          badge={<Badge variant="primary">{services.length} services</Badge>}
        />

        {actionNotice && (
          <Alert variant="warning" onClose={() => setActionNotice('')}>
            {actionNotice}
          </Alert>
        )}

        <Card padding="md">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-end">
            <div className="sm:col-span-8">
              <SearchBar
                value={search}
                onChange={setSearch}
                placeholder="Search service title or provider name…"
              />
            </div>
            <div className="sm:col-span-4">
              <Select
                label="Listing status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')}
              >
                <option value="all">All listings</option>
                <option value="active">Active</option>
                <option value="inactive">Paused</option>
              </Select>
            </div>
          </div>
        </Card>

        <DataTable
          columns={columns}
          data={filtered}
          keyExtractor={(s) => s.id}
          loading={loading}
          emptyTitle="No service listings found"
          emptyDescription="Adjust your search term or status filter."
        />

        <Modal
          open={Boolean(selected)}
          onClose={() => setSelected(null)}
          title={selected?.name ?? 'Service Details'}
          description={selected?.artisan_profiles?.business_name ?? 'Provider listing'}
        >
          {selected && (
            <div className="space-y-4">
              <p className="text-sm text-ink-secondary">
                {selected.description ?? 'No description provided.'}
              </p>
              <div className="rounded-xl border border-line bg-canvas p-3.5 text-xs space-y-1">
                <p>
                  Pricing model:{' '}
                  <span className="font-semibold text-ink">
                    {selected.pricing_type.replace(/_/g, ' ')}
                  </span>
                </p>
                {selected.price_from != null && (
                  <p>
                    Amount:{' '}
                    <span className="font-semibold text-ink tabular-nums">
                      ₦{Number(selected.price_from).toLocaleString()}
                      {selected.price_to != null &&
                        ` – ₦${Number(selected.price_to).toLocaleString()}`}
                    </span>
                  </p>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
                {selected.artisan_profiles ? (
                  <Link
                    href={`/artisans/${selected.artisan_profiles.id}`}
                    className="text-xs font-semibold text-brand hover:underline"
                  >
                    Open Provider Profile &rarr;
                  </Link>
                ) : (
                  <span />
                )}
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => void handleModeration(`Unpublish service "${selected.name}"`)}
                  >
                    Pause Listing
                  </Button>
                  <Button type="button" variant="outline" size="sm" onClick={() => setSelected(null)}>
                    Close
                  </Button>
                </div>
              </div>
            </div>
          )}
        </Modal>
        </div>
      )}
    </AdminDashboardLayout>
  );
}
