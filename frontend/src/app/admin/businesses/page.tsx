'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminDashboardLayout } from '@/components/layout';
import {
  Alert,
  Button,
  DataTable,
  InitialsAvatar,
  LoadingState,
  Modal,
  PageHeader,
  SearchBar,
  StatusBadge,
  Textarea,
  TableColumn,
  formatNgn,
} from '@/components/ui';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useAuthToken } from '@/hooks/useAuthToken';
import { fetchAdminBusinesses, moderateAdminBusiness } from '@/services/admin';
import type { BusinessProfile } from '@/types/opportunities';

export default function AdminBusinessesPage() {
  const { authorized } = useRequireAuth({
    role: 'admin',
    adminPermission: 'can_manage_jobs_ads',
  });
  const token = useAuthToken();

  const [businesses, setBusinesses] = useState<BusinessProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<BusinessProfile | null>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const loadBusinesses = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const list = await fetchAdminBusinesses(token);
      setBusinesses(list);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load businesses.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (authorized && token) {
      void loadBusinesses();
    }
  }, [authorized, token, loadBusinesses]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return businesses;
    return businesses.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.location.toLowerCase().includes(q) ||
        (b.payment_reference ?? '').toLowerCase().includes(q)
    );
  }, [businesses, search]);

  async function handleAction(action: 'approve' | 'reject' | 'suspend') {
    if (!token || !selected) return;
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await moderateAdminBusiness(token, selected.id, {
        action,
        admin_notes: adminNotes.trim() || undefined,
      });
      setNotice(res.message);
      setSelected(null);
      setAdminNotes('');
      await loadBusinesses();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Moderation update failed.');
    } finally {
      setSubmitting(false);
    }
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
            <p className="text-xs text-ink-muted">
              {b.category} · {b.location}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'plan',
      header: 'Plan & Visibility',
      cell: (b) => (
        <div className="text-xs">
          <p className="font-semibold text-ink">{b.plan_name ?? 'No Plan'}</p>
          <p className="text-ink-muted capitalize">
            {b.visibility_tier ?? 'standard'} · {formatNgn(b.plan_price_ngn ?? 0)}
          </p>
        </div>
      ),
    },
    {
      key: 'quota',
      header: 'Period Quota',
      align: 'right',
      cell: (b) => (
        <span className="text-xs font-semibold text-ink tabular-nums">
          {b.posts_used_in_period ?? 0} / {b.post_limit ?? 0}
        </span>
      ),
    },
    {
      key: 'payment',
      header: 'Payment',
      cell: (b) => (
        <div className="space-y-1">
          <StatusBadge status={b.payment_status ?? 'awaiting_payment'} size="sm" />
          {b.payment_reference && (
            <p className="text-[11px] font-mono text-ink-muted">{b.payment_reference}</p>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Approval',
      cell: (b) => <StatusBadge status={b.status} size="sm" />,
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      cell: (b) => (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setSelected(b);
            setAdminNotes(b.admin_notes ?? '');
          }}
        >
          Inspect
        </Button>
      ),
    },
  ];

  return (
    <AdminDashboardLayout
      title="Businesses & Subscriptions"
      subtitle="Verify business subscription payments, approve accounts to unlock posting, and monitor period quotas"
    >
      {!authorized || loading ? (
        <LoadingState label="Loading business subscriptions…" />
      ) : (
        <div className="space-y-6">
          <PageHeader
            title="Registered Businesses & Paid Plans"
            description="Confirm transfer references and approve business plans before owners can post advertisements."
          />

          {errorMsg && (
            <Alert variant="error" onClose={() => setErrorMsg('')}>
              {errorMsg}
            </Alert>
          )}
          {notice && (
            <Alert variant="success" onClose={() => setNotice('')}>
              {notice}
            </Alert>
          )}

          <div className="max-w-md">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search store name, city, or payment reference…"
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
            title={selected?.name ?? 'Business Subscription Review'}
            description={selected ? `${selected.category} · ${selected.location}` : ''}
            size="lg"
          >
            {selected && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={selected.status} size="sm" />
                  <StatusBadge
                    status={selected.payment_status ?? 'awaiting_payment'}
                    size="sm"
                  />
                </div>

                <p className="text-sm text-ink-secondary">{selected.description}</p>

                <div className="rounded-xl border border-line bg-canvas p-4 text-xs space-y-1.5">
                  <p>
                    Owner: <span className="font-semibold text-ink">{selected.owner_name}</span> ({selected.contact_phone})
                  </p>
                  <p>
                    Selected Plan:{' '}
                    <span className="font-semibold text-ink">
                      {selected.plan_name ?? 'None'} ({formatNgn(selected.plan_price_ngn ?? 0)})
                    </span>{' '}
                    · Visibility:{' '}
                    <span className="font-semibold capitalize">
                      {selected.visibility_tier ?? 'standard'}
                    </span>
                  </p>
                  <p className="tabular-nums">
                    Post Quota:{' '}
                    <span className="font-semibold text-ink">
                      {selected.posts_used_in_period ?? 0} / {selected.post_limit ?? 0} posts
                    </span>{' '}
                    ({selected.period_duration_days ?? 0} days validity)
                  </p>
                  {selected.payment_reference && (
                    <p>
                      Payment Ref ({selected.payment_method ?? 'Transfer'}):{' '}
                      <span className="font-mono font-semibold text-ink">
                        {selected.payment_reference}
                      </span>
                    </p>
                  )}
                </div>

                <Textarea
                  label="Verification / Admin Notes"
                  rows={2}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Enter transfer confirmation note or rejection reason…"
                />

                <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    disabled={submitting}
                    onClick={() => void handleAction('suspend')}
                  >
                    Suspend
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={submitting}
                    onClick={() => void handleAction('reject')}
                  >
                    Reject
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    loading={submitting}
                    disabled={!selected.plan_id}
                    onClick={() => void handleAction('approve')}
                  >
                    Confirm Payment &amp; Approve Plan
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
