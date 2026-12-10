'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { AdminDashboardLayout } from '@/components/layout';
import {
  Alert,
  Badge,
  Button,
  DataTable,
  LoadingState,
  Modal,
  SearchBar,
  StatusBadge,
  Tabs,
  TableColumn,
  formatNgn,
} from '@/components/ui';
import { NegotiationWorkspace } from '@/components/requests';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthToken } from '@/hooks/useAuthToken';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import {
  AdminServiceRequestRecord,
  fetchAdminServiceRequests,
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
  const { hasAdminPermission } = useAuth();
  const token = useAuthToken();

  const canInspectNegotiations = hasAdminPermission('can_moderate_reviews_reports');

  const [requests, setRequests] = useState<AdminServiceRequestRecord[]>(() =>
    getAdminServiceRequests()
  );
  const [loading, setLoading] = useState(true);
  const [statusTab, setStatusTab] = useState('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<AdminServiceRequestRecord | null>(null);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!authorized || !token) return;
    let active = true;
    setLoading(true);
    fetchAdminServiceRequests(token)
      .then((rows) => {
        if (active) setRequests(rows);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authorized, token]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return requests.filter((r) => {
      if (statusTab !== 'all' && r.status !== statusTab) return false;
      if (!q) return true;
      return (
        r.reference_number.toLowerCase().includes(q) ||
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
      key: 'ref',
      header: 'Reference',
      cell: (r) => (
        <span className="rounded-md border border-line bg-canvas px-2 py-0.5 font-mono text-[11px] font-semibold text-ink whitespace-nowrap">
          {r.reference_number}
        </span>
      ),
    },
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
      header: 'Customer / Artisan',
      cell: (r) => (
        <div className="text-xs space-y-0.5">
          <p className="font-medium text-ink">Customer: {r.customer_name}</p>
          <p className="text-ink-muted">Artisan: {r.artisan_name}</p>
        </div>
      ),
    },
    {
      key: 'negotiation',
      header: 'Negotiation Status',
      cell: (r) => (
        <StatusBadge
          status={r.negotiation_status ?? r.status}
          size="sm"
        />
      ),
    },
    {
      key: 'agreed',
      header: 'Final Agreed Amount',
      align: 'right',
      cell: (r) => (
        <div className="text-right">
          <span className="text-xs font-bold tabular-nums text-ink block">
            {r.final_agreed_amount != null
              ? formatNgn(r.final_agreed_amount)
              : r.estimated_price != null
                ? `${formatNgn(Number(r.estimated_price))} (est.)`
                : '—'}
          </span>
        </div>
      ),
    },
    {
      key: 'dispute',
      header: 'Dispute Status',
      cell: (r) =>
        r.dispute_status && r.dispute_status !== 'none' ? (
          <StatusBadge status={r.dispute_status} size="sm" />
        ) : (
          <Badge variant="neutral" size="sm">
            None
          </Badge>
        ),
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
      title="Service Requests"
      subtitle="Read-only oversight of requests, negotiation history, and disputed jobs"
    >
      {!authorized ? (
        <LoadingState label="Verifying moderation permissions…" />
      ) : (
        <div className="space-y-5">
          {notice && (
            <Alert variant="warning" onClose={() => setNotice('')}>
              {notice}
            </Alert>
          )}

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <Tabs variant="segmented" items={REQUEST_TABS} value={statusTab} onChange={setStatusTab} />
            <div className="w-full sm:max-w-xs">
              <SearchBar
                value={search}
                onChange={setSearch}
                placeholder="Search ref, title, party, or city…"
              />
            </div>
          </div>

          {loading ? (
            <LoadingState label="Loading service requests…" />
          ) : (
            <DataTable
              columns={columns}
              data={filtered}
              keyExtractor={(r) => r.id}
              emptyTitle="No service requests in this filter"
              emptyDescription="Try switching status tabs or clearing your search."
            />
          )}

          <Modal
            open={Boolean(selected)}
            onClose={() => setSelected(null)}
            title={
              selected
                ? `${selected.reference_number} · ${selected.title}`
                : 'Request Oversight'
            }
            description={
              selected
                ? `${selected.customer_name} ↔ ${selected.artisan_name} (Read-only transcript)`
                : ''
            }
            size="xl"
          >
            {selected && (
              <div className="space-y-4">
                {!canInspectNegotiations ? (
                  <Alert variant="error">
                    You do not have the required moderation permission (
                    <code className="font-mono text-xs">can_moderate_reviews_reports</code>) to
                    inspect private negotiation transcripts.
                  </Alert>
                ) : selected.id === 'req-demo-dispute' ? (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={selected.status} size="sm" />
                        <Badge variant="warning" size="sm">
                          Dispute: {selected.dispute_status}
                        </Badge>
                      </div>
                      <span className="text-xs text-ink-muted tabular-nums">
                        Final Agreed:{' '}
                        {selected.final_agreed_amount != null
                          ? formatNgn(selected.final_agreed_amount)
                          : '—'}
                      </span>
                    </div>
                    <p className="text-sm text-ink-secondary">{selected.description}</p>
                    <Alert variant="info">
                      Full dispute transcript for this demonstration item is available in{' '}
                      <Link href="/admin/disputes" className="font-semibold underline">
                        Admin Disputes
                      </Link>
                      .
                    </Alert>
                  </div>
                ) : (
                  <NegotiationWorkspace
                    requestId={selected.id}
                    role="admin_readonly"
                    token={token}
                    embedded
                  />
                )}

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
