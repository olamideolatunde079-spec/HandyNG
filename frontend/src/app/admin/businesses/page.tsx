'use client';

import { useMemo, useState } from 'react';
import { AdminDashboardLayout } from '@/components/layout';
import {
  Alert,
  Badge,
  Button,
  DataTable,
  InitialsAvatar,
  LoadingState,
  Modal,
  PageHeader,
  SearchBar,
  StatusBadge,
  TableColumn,
} from '@/components/ui';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { getAdminBusinesses, submitAdminModerationAction } from '@/services/admin';
import type { BusinessProfile } from '@/types/opportunities';

export default function AdminBusinessesPage() {
  const { authorized } = useRequireAuth({
    role: 'admin',
    adminPermission: 'can_manage_jobs_ads',
  });
  const businesses = useMemo(() => getAdminBusinesses(), []);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<BusinessProfile | null>(null);
  const [notice, setNotice] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return businesses;
    return businesses.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.location.toLowerCase().includes(q)
    );
  }, [businesses, search]);

  async function handleAction(label: string) {
    const res = await submitAdminModerationAction(label);
    setNotice(res.message);
    setSelected(null);
  }

  const columns: TableColumn<BusinessProfile>[] = [
    {
      key: 'business',
      header: 'Business / Store',
      cell: (b) => (
        <div className="flex items-center gap-3">
          <InitialsAvatar name={b.name} size="sm" />
          <div className="min-w-0">
            <p className="font-semibold text-ink">{b.name}</p>
            <p className="text-xs text-ink-muted">{b.category}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'owner',
      header: 'Owner / Contact',
      cell: (b) => (
        <div className="text-xs">
          <p className="font-medium text-ink">{b.owner_name}</p>
          <p className="text-ink-muted">{b.contact_phone}</p>
        </div>
      ),
    },
    {
      key: 'location',
      header: 'Location',
      cell: (b) => <span className="text-xs text-ink-secondary">{b.location}</span>,
    },
    {
      key: 'ads',
      header: 'Active Ads',
      align: 'right',
      cell: (b) => <span className="text-sm font-semibold tabular-nums">{b.active_ads_count}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      cell: (b) => <StatusBadge status={b.status} size="sm" />,
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      cell: (b) => (
        <Button type="button" variant="outline" size="sm" onClick={() => setSelected(b)}>
          Inspect
        </Button>
      ),
    },
  ];

  return (
    <AdminDashboardLayout
      title="Businesses & Stores"
      subtitle="Manage local supplier profiles, hardware shops, and business partners"
    >
      {!authorized ? (
        <LoadingState label="Verifying business moderation permissions…" />
      ) : (
        <div className="space-y-6">
        <PageHeader
          title="Registered Businesses"
          description="Monitor local stores, tool suppliers, and business advertising partners."
          badge={<Badge variant="neutral">Demonstration directory</Badge>}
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
            placeholder="Search store name, category, or city…"
          />
        </div>

        <DataTable
          columns={columns}
          data={filtered}
          keyExtractor={(b) => b.id}
          emptyTitle="No businesses match your search"
        />

        <Modal
          open={Boolean(selected)}
          onClose={() => setSelected(null)}
          title={selected?.name ?? 'Business Details'}
          description={selected ? `${selected.category} · ${selected.location}` : ''}
        >
          {selected && (
            <div className="space-y-4">
              <StatusBadge status={selected.status} size="sm" />
              <p className="text-sm text-ink-secondary">{selected.description}</p>
              <div className="rounded-xl border border-line bg-canvas p-3.5 text-xs space-y-1">
                <p>
                  Owner: <span className="font-semibold text-ink">{selected.owner_name}</span>
                </p>
                <p>
                  Phone: <span className="font-semibold text-ink">{selected.contact_phone}</span>
                </p>
                {selected.contact_email && (
                  <p>
                    Email: <span className="font-semibold text-ink">{selected.contact_email}</span>
                  </p>
                )}
              </div>
              <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => void handleAction(`Suspend business "${selected.name}"`)}
                >
                  Suspend Business
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => void handleAction(`Approve business "${selected.name}"`)}
                >
                  Approve Business
                </Button>
              </div>
            </div>
          )}
        </Modal>
        </div>
      )}
    </AdminDashboardLayout>
  );
}
