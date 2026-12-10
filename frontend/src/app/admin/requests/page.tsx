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
  Modal,
  PageHeader,
  SearchBar,
  StatusBadge,
  Tabs,
  TableColumn,
} from '@/components/ui';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import {
  AdminServiceRequestRecord,
  getAdminServiceRequests,
  submitAdminModerationAction,
} from '@/services/admin';

const REQUEST_TABS = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'disputed', label: 'Disputed' },
];

export default function AdminRequestsPage() {
  const { authorized } = useRequireAuth({
    role: 'admin',
    adminPermission: 'can_moderate_reviews_reports',
  });
  const requests = useMemo(() => getAdminServiceRequests(), []);
  const [statusTab, setStatusTab] = useState('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<AdminServiceRequestRecord | null>(null);
  const [notice, setNotice] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return requests.filter((r) => {
      if (statusTab !== 'all' && r.status !== statusTab) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.customer_name.toLowerCase().includes(q) ||
        r.artisan_name.toLowerCase().includes(q) ||
        r.location.toLowerCase().includes(q)
      );
    });
  }, [requests, statusTab, search]);

  async function handleResolveDispute(req: AdminServiceRequestRecord) {
    const res = await submitAdminModerationAction(`Mark request "${req.title}" resolved`);
    setNotice(res.message);
    setSelected(null);
  }

  const columns: TableColumn<AdminServiceRequestRecord>[] = [
    {
      key: 'title',
      header: 'Service Request',
      cell: (r) => (
        <div className="min-w-0">
          <p className="font-semibold text-ink">{r.title}</p>
          <p className="text-xs text-ink-muted">{r.location}</p>
        </div>
      ),
    },
    {
      key: 'parties',
      header: 'Customer / Provider',
      cell: (r) => (
        <div className="text-xs space-y-0.5">
          <p className="font-medium text-ink">Customer: {r.customer_name}</p>
          <p className="text-ink-muted">Provider: {r.artisan_name}</p>
        </div>
      ),
    },
    {
      key: 'price',
      header: 'Budget',
      align: 'right',
      cell: (r) => (
        <span className="text-xs font-semibold tabular-nums text-ink">
          {r.estimated_price != null ? `₦${Number(r.estimated_price).toLocaleString()}` : '—'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (r) => <StatusBadge status={r.status} size="sm" />,
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      cell: (r) => (
        <Button type="button" variant="outline" size="sm" onClick={() => setSelected(r)}>
          Inspect
        </Button>
      ),
    },
  ];

  return (
    <AdminDashboardLayout
      title="Service Requests Oversight"
      subtitle="Monitor platform service requests across all lifecycle stages including disputes"
    >
      {!authorized ? (
        <LoadingState label="Verifying moderation permissions…" />
      ) : (
        <div className="space-y-6">
        <PageHeader
          title="Service Requests"
          description="Track customer-to-provider requests, budgets, and disputed jobs."
          badge={<Badge variant="neutral">Demonstration oversight</Badge>}
        />

        {notice && (
          <Alert variant="warning" onClose={() => setNotice('')}>
            {notice}
          </Alert>
        )}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Tabs items={REQUEST_TABS} value={statusTab} onChange={setStatusTab} />
          <div className="w-full sm:max-w-xs">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search title, party, or city…"
            />
          </div>
        </div>

        <DataTable
          columns={columns}
          data={filtered}
          keyExtractor={(r) => r.id}
          emptyTitle="No service requests in this filter"
          emptyDescription="Try switching status tabs or clearing your search."
        />

        <Modal
          open={Boolean(selected)}
          onClose={() => setSelected(null)}
          title={selected?.title ?? 'Request Oversight'}
          description={selected ? `${selected.customer_name} → ${selected.artisan_name}` : ''}
        >
          {selected && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <StatusBadge status={selected.status} size="sm" />
                <span className="text-xs text-ink-muted">
                  Created {new Date(selected.created_at).toLocaleDateString('en-NG')}
                </span>
              </div>
              <p className="text-sm text-ink-secondary">{selected.description}</p>
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-line bg-canvas p-3.5 text-xs">
                <div>
                  <p className="text-ink-muted">Location</p>
                  <p className="font-medium text-ink">{selected.location}</p>
                </div>
                <div>
                  <p className="text-ink-muted">Estimated Budget</p>
                  <p className="font-semibold text-ink tabular-nums">
                    {selected.estimated_price != null
                      ? `₦${Number(selected.estimated_price).toLocaleString()}`
                      : 'Not set'}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
                <Link
                  href={`/artisans/${selected.artisan_id}`}
                  className="text-xs font-semibold text-brand hover:underline"
                >
                  View Provider Profile &rarr;
                </Link>
                <div className="flex items-center gap-2">
                  {selected.status === 'disputed' && (
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => void handleResolveDispute(selected)}
                    >
                      Mark Dispute Reviewed
                    </Button>
                  )}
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
