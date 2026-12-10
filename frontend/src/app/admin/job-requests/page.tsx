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
  StatusBadge,
  Tabs,
  Textarea,
  TableColumn,
  formatNgn,
} from '@/components/ui';
import { useAuthToken } from '@/hooks/useAuthToken';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { getAdminJobRequests, moderateAdminJobRequest } from '@/services/admin';
import type { JobPublicationRequest } from '@/types/opportunities';

const QUEUE_TABS = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending Review' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];

export default function AdminJobRequestsPage() {
  const { authorized } = useRequireAuth({
    role: 'admin',
    adminPermission: 'can_manage_jobs_ads',
  });
  const token = useAuthToken();

  const [requests, setRequests] = useState<JobPublicationRequest[]>(() => getAdminJobRequests());
  const [tab, setTab] = useState('pending');
  const [selected, setSelected] = useState<JobPublicationRequest | null>(null);
  const [notes, setNotes] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const filtered = useMemo(() => {
    if (tab === 'all') return requests;
    if (tab === 'pending') {
      return requests.filter(
        (r) =>
          r.status === 'pending' ||
          r.status === 'pending_review' ||
          r.status === 'paid_pending_review'
      );
    }
    return requests.filter((r) => r.status === tab);
  }, [requests, tab]);

  async function handleDecision(action: 'approve' | 'confirm_payment' | 'reject') {
    if (!selected || !token) return;
    if (action === 'reject' && !notes.trim()) {
      setNotice('Please provide a reason before rejecting a job publication request.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await moderateAdminJobRequest(token, selected.id, {
        action,
        admin_notes: notes.trim() || undefined,
      });
      setRequests((prev) => prev.map((r) => (r.id === res.request.id ? res.request : r)));
      setNotice(res.message);
      setSelected(null);
      setNotes('');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to update job request.');
    } finally {
      setSubmitting(false);
    }
  }

  const columns: TableColumn<JobPublicationRequest>[] = [
    {
      key: 'vacancy',
      header: 'Requested Vacancy',
      cell: (r) => (
        <div className="min-w-0">
          <p className="font-semibold text-ink">{r.title}</p>
          <p className="text-xs text-ink-muted">
            {r.employer_name} &middot; {r.location}
          </p>
        </div>
      ),
    },
    {
      key: 'package',
      header: 'Package & Fee',
      cell: (r) => (
        <div className="text-xs tabular-nums">
          <p className="font-medium text-ink">{r.package_name ?? 'Standard Vacancy'}</p>
          <p className="text-ink-muted">{formatNgn(r.fee_ngn ?? 0)}</p>
        </div>
      ),
    },
    {
      key: 'payment',
      header: 'Payment Confirmation',
      cell: (r) => (
        <Badge
          variant={
            r.payment_status === 'confirmed' || r.payment_status === 'waived'
              ? 'success'
              : 'warning'
          }
          size="sm"
        >
          {r.payment_status.replace(/_/g, ' ')}
        </Badge>
      ),
    },
    {
      key: 'status',
      header: 'Review Status',
      cell: (r) => <StatusBadge status={r.status} size="sm" />,
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      cell: (r) => (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setSelected(r);
            setNotes(r.admin_notes ?? '');
          }}
        >
          Review
        </Button>
      ),
    },
  ];

  return (
    <AdminDashboardLayout
      title="Job Queue"
      subtitle="Approve employer vacancies and confirm package fees before publishing"
    >
      {!authorized ? (
        <LoadingState label="Verifying jobs management permissions…" />
      ) : (
        <div className="space-y-5">
          {notice && (
            <Alert variant="success" onClose={() => setNotice('')}>
              {notice}
            </Alert>
          )}

          <Tabs variant="segmented" items={QUEUE_TABS} value={tab} onChange={setTab} />

          <DataTable
            columns={columns}
            data={filtered}
            keyExtractor={(r) => r.id}
            emptyTitle="No job publication requests in this tab"
          />

          <Modal
            open={Boolean(selected)}
            onClose={() => setSelected(null)}
            title={selected?.title ?? 'Review Job Request'}
            description={selected ? `${selected.employer_name} · ${selected.location}` : ''}
            size="lg"
          >
            {selected && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={selected.status} size="sm" />
                  <Badge
                    variant={
                      selected.payment_status === 'confirmed' ||
                      selected.payment_status === 'waived'
                        ? 'success'
                        : 'warning'
                    }
                    size="sm"
                  >
                    Payment: {selected.payment_status.replace(/_/g, ' ')}
                  </Badge>
                  <Badge variant="neutral" size="sm">
                    {selected.package_name ?? 'Standard'} ({formatNgn(selected.fee_ngn ?? 0)})
                  </Badge>
                </div>

                <p className="text-sm text-ink-secondary">{selected.description}</p>

                <div className="grid grid-cols-1 gap-3 rounded-xl border border-line bg-canvas p-3.5 text-xs sm:grid-cols-2">
                  <div>
                    <p className="text-ink-muted">Salary / Stipend</p>
                    <p className="font-semibold text-ink">{selected.salary_range}</p>
                  </div>
                  <div>
                    <p className="text-ink-muted">Direct Contact</p>
                    <p className="font-semibold text-ink">{selected.contact_phone}</p>
                  </div>
                  <div>
                    <p className="text-ink-muted">Invoice / Transfer Ref</p>
                    <p className="font-mono text-ink">
                      {selected.invoice_number ?? '—'} · {selected.payment_reference ?? 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-ink-muted">Contact Instructions</p>
                    <p className="text-ink">{selected.contact_instructions}</p>
                  </div>
                </div>

                <Textarea
                  label="Admin review note / rejection reason"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add confirmation or rejection note…"
                />

                <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line pt-4">
                  <Button type="button" variant="outline" size="sm" onClick={() => setSelected(null)}>
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    loading={submitting}
                    onClick={() => void handleDecision('reject')}
                  >
                    Reject Request
                  </Button>
                  {selected.payment_status !== 'confirmed' && selected.payment_status !== 'waived' && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      loading={submitting}
                      onClick={() => void handleDecision('confirm_payment')}
                    >
                      Confirm Payment
                    </Button>
                  )}
                  <Button
                    type="button"
                    size="sm"
                    loading={submitting}
                    onClick={() => void handleDecision('approve')}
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
