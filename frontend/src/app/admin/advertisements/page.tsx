'use client';

import { useMemo, useState } from 'react';
import { AdminDashboardLayout } from '@/components/layout';
import {
  Alert,
  Badge,
  Button,
  DataTable,
  LoadingState,
  Modal,
  PageHeader,
  StatusBadge,
  Tabs,
  Textarea,
  TableColumn,
} from '@/components/ui';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { getAdminAdvertisements, submitAdminModerationAction } from '@/services/admin';
import type { AdvertisementRequest } from '@/types/opportunities';

const AD_TABS = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Submitted / Pending' },
  { value: 'under_review', label: 'Under Review' },
  { value: 'awaiting_payment', label: 'Awaiting Payment' },
  { value: 'payment_verification_pending', label: 'Verifying Transfer' },
  { value: 'approved', label: 'Approved / Scheduled' },
  { value: 'published', label: 'Published' },
  { value: 'rejected', label: 'Rejected' },
];

export default function AdminAdvertisementsPage() {
  const { authorized } = useRequireAuth({
    role: 'admin',
    adminPermission: 'can_manage_jobs_ads',
  });
  const ads = useMemo(() => getAdminAdvertisements(), []);
  const [tab, setTab] = useState('all');
  const [selected, setSelected] = useState<AdvertisementRequest | null>(null);
  const [notes, setNotes] = useState('');
  const [notice, setNotice] = useState('');

  const filtered = useMemo(() => {
    if (tab === 'all') return ads;
    if (tab === 'pending') {
      return ads.filter((a) => a.status === 'pending' || a.status === 'submitted');
    }
    if (tab === 'approved') {
      return ads.filter((a) => a.status === 'approved' || a.status === 'scheduled');
    }
    return ads.filter((a) => a.status === tab);
  }, [ads, tab]);

  async function handleAdAction(label: string) {
    const res = await submitAdminModerationAction(label);
    setNotice(res.message);
    setSelected(null);
    setNotes('');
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
      key: 'placement',
      header: 'Placement',
      cell: (a) => (
        <div className="text-xs">
          <p className="font-medium text-ink capitalize">{a.ad_type.replace(/_/g, ' ')}</p>
          <p className="text-ink-muted">{a.duration_label}</p>
        </div>
      ),
    },
    {
      key: 'fee',
      header: 'Fee',
      align: 'right',
      cell: (a) => (
        <span className="text-sm font-semibold text-ink tabular-nums">
          ₦{a.fee_ngn.toLocaleString()}
        </span>
      ),
    },
    {
      key: 'payment',
      header: 'Payment',
      cell: (a) => (
        <Badge
          variant={a.payment_status === 'confirmed' ? 'success' : 'warning'}
          size="sm"
        >
          {a.payment_status.replace(/_/g, ' ')}
        </Badge>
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
      title="Advertisements & Sponsored Listings"
      subtitle="Review business ad requests, confirm manual payment status, and manage active promotions"
    >
      {!authorized ? (
        <LoadingState label="Verifying advertisement management permissions…" />
      ) : (
        <div className="space-y-6">
        <PageHeader
          title="Advertisement Moderation"
          description="Follows Request → Admin Review → Payment Confirmation → Approval → Publication."
          badge={<Badge variant="neutral">Demonstration queue</Badge>}
        />

        {notice && (
          <Alert variant="warning" onClose={() => setNotice('')}>
            {notice}
          </Alert>
        )}

        <Tabs items={AD_TABS} value={tab} onChange={setTab} />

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
                <Badge
                  variant={selected.payment_status === 'confirmed' ? 'success' : 'warning'}
                  size="sm"
                >
                  Payment: {selected.payment_status.replace(/_/g, ' ')}
                </Badge>
              </div>

              <div className="rounded-xl border border-line bg-canvas p-3.5 space-y-1.5">
                <p className="text-xs font-semibold text-brand">{selected.headline}</p>
                <p className="text-sm text-ink-secondary">{selected.description}</p>
                <p className="pt-1 text-xs text-ink-muted">
                  Contact: {selected.contact_name} ({selected.contact_phone}) &middot; Target:{' '}
                  {selected.target_location} &middot; Fee: ₦{selected.fee_ngn.toLocaleString()}
                </p>
              </div>

              <Textarea
                label="Payment verification / moderation note"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Record bank transfer reference or moderation note…"
              />

              <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line pt-4">
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  disabled={!notes.trim()}
                  onClick={() =>
                    void handleAdAction(
                      `Reject advertisement "${selected.title}" — Reason: ${notes.trim()}`
                    )
                  }
                >
                  Reject
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    void handleAdAction(`Confirm payment for "${selected.title}"`)
                  }
                >
                  Confirm Payment
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => void handleAdAction(`Approve & publish "${selected.title}"`)}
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
