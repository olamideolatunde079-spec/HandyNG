'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminDashboardLayout } from '@/components/layout';
import {
  Alert,
  Badge,
  Button,
  DataTable,
  LoadingState,
  Modal,
  StatusBadge,
  Tabs,
  Textarea,
  TableColumn,
  formatNgn,
} from '@/components/ui';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useAuthToken } from '@/hooks/useAuthToken';
import { fetchAdminAdvertisements, moderateAdminAdvertisement } from '@/services/admin';
import type { AdvertisementRequest } from '@/types/opportunities';

const AD_TABS = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending Review' },
  { value: 'approved', label: 'Approved' },
  { value: 'published', label: 'Published' },
  { value: 'rejected', label: 'Rejected' },
];

export default function AdminAdvertisementsPage() {
  const { authorized } = useRequireAuth({
    role: 'admin',
    adminPermission: 'can_manage_jobs_ads',
  });
  const token = useAuthToken();

  const [ads, setAds] = useState<AdvertisementRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('all');
  const [selected, setSelected] = useState<AdvertisementRequest | null>(null);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const loadAds = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const list = await fetchAdminAdvertisements(token);
      setAds(list);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load advertisements.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (authorized && token) {
      void loadAds();
    }
  }, [authorized, token, loadAds]);

  const filtered = useMemo(() => {
    if (tab === 'all') return ads;
    if (tab === 'pending') {
      return ads.filter(
        (a) =>
          a.status === 'pending' ||
          a.status === 'submitted' ||
          a.status === 'under_review' ||
          a.status === 'awaiting_payment' ||
          a.status === 'payment_verification_pending' ||
          a.status === 'paid_pending_review'
      );
    }
    if (tab === 'approved') {
      return ads.filter((a) => a.status === 'approved' || a.status === 'scheduled');
    }
    return ads.filter((a) => a.status === tab);
  }, [ads, tab]);

  async function handleAdAction(
    action: 'confirm_payment' | 'approve_content' | 'publish' | 'reject'
  ) {
    if (!token || !selected) return;
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await moderateAdminAdvertisement(token, selected.id, {
        action,
        admin_notes: notes.trim() || undefined,
      });
      setNotice(res.message);
      setSelected(null);
      setNotes('');
      await loadAds();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Advertisement action failed.');
    } finally {
      setSubmitting(false);
    }
  }

  const columns: TableColumn<AdvertisementRequest>[] = [
    {
      key: 'ad',
      header: 'Sponsored Listing',
      cell: (a) => (
        <div className="min-w-0">
          <p className="font-semibold text-ink">{a.title}</p>
          <p className="text-xs text-ink-muted">
            {a.business_name} &middot; {a.target_location}
          </p>
        </div>
      ),
    },
    {
      key: 'visibility',
      header: 'Visibility Tier',
      cell: (a) => (
        <div className="text-xs">
          <p className="font-semibold text-brand capitalize">
            {a.visibility_tier ?? 'standard'} (Rank {a.visibility_rank ?? 1})
          </p>
          <p className="text-ink-muted">{a.duration_label}</p>
        </div>
      ),
    },
    {
      key: 'fee',
      header: 'Plan Value',
      align: 'right',
      cell: (a) => (
        <span className="text-sm font-semibold text-ink tabular-nums">
          {formatNgn(a.fee_ngn)}
        </span>
      ),
    },
    {
      key: 'payment',
      header: 'Payment',
      cell: (a) => (
        <StatusBadge status={a.payment_status} size="sm" />
      ),
    },
    {
      key: 'status',
      header: 'Ad Status',
      cell: (a) => <StatusBadge status={a.status} size="sm" />,
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      cell: (a) => (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setSelected(a);
            setNotes(a.admin_notes ?? '');
          }}
        >
          Review
        </Button>
      ),
    },
  ];

  return (
    <AdminDashboardLayout
      title="Sponsored Ads"
      subtitle="Moderate and publish business advertisements"
    >
      {!authorized || loading ? (
        <LoadingState label="Loading advertisements queue…" />
      ) : (
        <div className="space-y-5">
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

          <Tabs variant="segmented" items={AD_TABS} value={tab} onChange={setTab} />

          <DataTable
            columns={columns}
            data={filtered}
            keyExtractor={(a) => a.id}
            emptyTitle="No advertisement requests in this status"
          />

          <Modal
            open={Boolean(selected)}
            onClose={() => setSelected(null)}
            title={selected?.title ?? 'Review Advertisement'}
            description={selected ? `${selected.business_name} · ${selected.duration_label}` : ''}
            size="lg"
          >
            {selected && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={selected.status} size="sm" />
                  <StatusBadge status={selected.payment_status} size="sm" />
                  <Badge variant={selected.content_approved ? 'success' : 'warning'} size="sm">
                    {selected.content_approved ? 'Content Approved' : 'Content Pending Review'}
                  </Badge>
                  <Badge variant="primary" size="sm">
                    Visibility: {(selected.visibility_tier ?? 'standard').toUpperCase()}
                  </Badge>
                </div>

                <div className="rounded-xl border border-line bg-canvas p-3.5 space-y-1.5">
                  <p className="text-xs font-semibold text-brand">{selected.headline}</p>
                  <p className="text-sm text-ink-secondary">{selected.description}</p>
                  <p className="pt-1 text-xs text-ink-muted">
                    Contact: {selected.contact_name} ({selected.contact_phone}) &middot; Target:{' '}
                    {selected.target_location} &middot; Plan Value: {formatNgn(selected.fee_ngn)}
                  </p>
                </div>

                <Textarea
                  label="Moderation / publication note"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Enter moderation notes or rejection reason…"
                />

                <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line pt-4">
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    disabled={submitting || !notes.trim()}
                    onClick={() => void handleAdAction('reject')}
                  >
                    Reject
                  </Button>
                  {selected.payment_status !== 'confirmed' && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={submitting}
                      onClick={() => void handleAdAction('confirm_payment')}
                    >
                      Confirm Payment
                    </Button>
                  )}
                  {!selected.content_approved && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={submitting}
                      onClick={() => void handleAdAction('approve_content')}
                    >
                      Approve Content
                    </Button>
                  )}
                  <Button
                    type="button"
                    size="sm"
                    loading={submitting}
                    onClick={() => void handleAdAction('publish')}
                  >
                    Approve &amp; Publish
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
