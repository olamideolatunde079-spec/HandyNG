'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { AdminDashboardLayout } from '@/components/layout';
import {
  Alert,
  Badge,
  Button,
  ConfirmDialog,
  DataTable,
  ImageGallery,
  LoadingState,
  Modal,
  PageHeader,
  SearchBar,
  Select,
  StatusBadge,
  Tabs,
  Textarea,
  formatNgn,
} from '@/components/ui';
import type { TableColumn } from '@/components/ui';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { getAdminDisputes, submitAdminModerationAction } from '@/services/admin';
import type { DisputeRecord } from '@/types/marketplace';

const DISPUTE_TABS = [
  { value: 'all', label: 'All Disputes' },
  { value: 'open', label: 'Open' },
  { value: 'investigating', label: 'Investigating' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'dismissed', label: 'Dismissed' },
];

export default function AdminDisputesPage() {
  const { authorized } = useRequireAuth({
    role: 'admin',
    adminPermission: 'can_moderate_reviews_reports',
  });

  const [disputes, setDisputes] = useState<DisputeRecord[]>(() => getAdminDisputes());
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<DisputeRecord | null>(null);
  const [outcome, setOutcome] = useState('partial_refund_customer');
  const [adminNotes, setAdminNotes] = useState('');
  const [confirmDecision, setConfirmDecision] = useState<'resolved' | 'dismissed' | null>(null);
  const [notice, setNotice] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return disputes.filter((d) => {
      if (tab !== 'all' && d.status !== tab) return false;
      if (!q) return true;
      return (
        d.request_title.toLowerCase().includes(q) ||
        d.customer_name.toLowerCase().includes(q) ||
        d.artisan_name.toLowerCase().includes(q) ||
        d.reason.toLowerCase().includes(q)
      );
    });
  }, [disputes, tab, search]);

  async function applyResolution(decision: 'resolved' | 'dismissed') {
    if (!selected) return;
    const actionLabel = `${decision === 'resolved' ? 'Resolve' : 'Dismiss'} dispute ${selected.id} (${outcome})`;
    const res = await submitAdminModerationAction(actionLabel);

    setDisputes((prev) =>
      prev.map((d) =>
        d.id === selected.id
          ? {
              ...d,
              status: decision,
              resolution_outcome: outcome,
              admin_notes: adminNotes.trim() || null,
              updated_at: new Date().toISOString(),
            }
          : d
      )
    );
    setNotice(res.message);
    setConfirmDecision(null);
    setSelected(null);
    setAdminNotes('');
  }

  const columns: TableColumn<DisputeRecord>[] = [
    {
      key: 'request',
      header: 'Disputed Request',
      cell: (d) => (
        <div className="min-w-0">
          <p className="font-semibold text-ink">{d.request_title}</p>
          <p className="text-xs text-ink-muted line-clamp-1">{d.reason}</p>
        </div>
      ),
    },
    {
      key: 'parties',
      header: 'Parties',
      cell: (d) => (
        <div className="text-xs space-y-0.5">
          <p className="font-medium text-ink">Customer: {d.customer_name}</p>
          <p className="text-ink-muted">Provider: {d.artisan_name}</p>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Held Amount',
      align: 'right',
      cell: (d) => (
        <span className="text-xs font-semibold tabular-nums text-ink">
          {d.amount_ngn != null ? formatNgn(d.amount_ngn) : '—'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (d) => <StatusBadge status={d.status} size="sm" />,
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      cell: (d) => (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setSelected(d);
            setAdminNotes(d.admin_notes ?? '');
          }}
        >
          Investigate
        </Button>
      ),
    },
  ];

  return (
    <AdminDashboardLayout
      title="Disputes Resolution"
      subtitle="Investigate customer-provider disagreements, review photo evidence, and determine settlement or refund outcomes"
    >
      {!authorized ? (
        <LoadingState label="Verifying moderation permissions…" />
      ) : (
        <div className="space-y-6">
          <PageHeader
            title="Service Disputes Queue"
            description="Review disputed requests, payment holds, and uploaded evidence before closing or issuing refunds."
            badge={<Badge variant="neutral">Moderation &amp; Escrow</Badge>}
          />

          {notice && (
            <Alert variant="warning" onClose={() => setNotice('')}>
              {notice}
            </Alert>
          )}

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <Tabs items={DISPUTE_TABS} value={tab} onChange={setTab} />
            <div className="w-full sm:max-w-xs">
              <SearchBar
                value={search}
                onChange={setSearch}
                placeholder="Search job, party, or reason…"
              />
            </div>
          </div>

          <DataTable
            columns={columns}
            data={filtered}
            keyExtractor={(d) => d.id}
            emptyTitle="No disputes in this status"
            emptyDescription="Escalated customer or provider service disputes will appear here."
          />

          <Modal
            open={Boolean(selected)}
            onClose={() => setSelected(null)}
            title={selected?.request_title ?? 'Dispute Details'}
            description={selected ? `${selected.customer_name} vs ${selected.artisan_name}` : ''}
            size="lg"
          >
            {selected && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <StatusBadge status={selected.status} size="sm" />
                  {selected.payment_reference && (
                    <span className="font-mono text-xs text-ink-muted">
                      Payment Ref: {selected.payment_reference}
                      {selected.amount_ngn != null ? ` (${formatNgn(selected.amount_ngn)})` : ''}
                    </span>
                  )}
                </div>

                <div className="rounded-xl border border-line bg-canvas p-4 space-y-2">
                  <p className="text-xs font-semibold text-ink">{selected.reason}</p>
                  <p className="text-sm text-ink-secondary leading-relaxed">
                    {selected.description}
                  </p>
                </div>

                {selected.evidence_urls.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                      Submitted Evidence
                    </p>
                    <ImageGallery
                      columns={2}
                      items={selected.evidence_urls.map((url, idx) => ({
                        id: `${selected.id}-ev-${idx}`,
                        image_url: url,
                        caption: `Evidence Attachment #${idx + 1}`,
                      }))}
                    />
                  </div>
                )}

                <Select
                  label="Resolution Outcome"
                  value={outcome}
                  onChange={(e) => setOutcome(e.target.value)}
                >
                  <option value="release_payment_to_provider">Release held funds to provider</option>
                  <option value="partial_refund_customer">Partial refund to customer</option>
                  <option value="full_refund_customer">Full refund to customer</option>
                  <option value="rework_agreed">Provider agreed to return &amp; complete rework</option>
                </Select>

                <Textarea
                  label="Administrator Investigation Notes (Required to resolve or dismiss)"
                  rows={3}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Document findings, phone call confirmation, and final settlement decision…"
                />

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
                  <Link
                    href={`/artisans/${selected.artisan_id}`}
                    className="text-xs font-semibold text-brand hover:underline"
                  >
                    View Provider Profile &rarr;
                  </Link>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={!adminNotes.trim()}
                      onClick={() => setConfirmDecision('dismissed')}
                    >
                      Dismiss Dispute
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      disabled={!adminNotes.trim()}
                      onClick={() => setConfirmDecision('resolved')}
                    >
                      Confirm Resolution
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </Modal>

          <ConfirmDialog
            open={Boolean(confirmDecision)}
            onClose={() => setConfirmDecision(null)}
            onConfirm={() => {
              if (confirmDecision) void applyResolution(confirmDecision);
            }}
            title={
              confirmDecision === 'resolved' ? 'Confirm dispute resolution?' : 'Dismiss dispute?'
            }
            description="Ensure your administrator notes accurately reflect the settlement decision before submitting."
            confirmLabel={confirmDecision === 'resolved' ? 'Resolve Dispute' : 'Dismiss Dispute'}
            destructive={confirmDecision === 'dismissed'}
          />
        </div>
      )}
    </AdminDashboardLayout>
  );
}
