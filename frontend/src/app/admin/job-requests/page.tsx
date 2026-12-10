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
import { getAdminJobRequests, submitAdminModerationAction } from '@/services/admin';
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
  const requests = useMemo(() => getAdminJobRequests(), []);
  const [tab, setTab] = useState('pending');
  const [selected, setSelected] = useState<JobPublicationRequest | null>(null);
  const [notes, setNotes] = useState('');
  const [notice, setNotice] = useState('');

  const filtered = useMemo(
    () => (tab === 'all' ? requests : requests.filter((r) => r.status === tab)),
    [requests, tab]
  );

  async function handleDecision(decision: 'approved' | 'rejected') {
    if (!selected) return;
    if (decision === 'rejected' && !notes.trim()) {
      setNotice('Please provide a reason before rejecting a job publication request.');
      return;
    }
    const res = await submitAdminModerationAction(
      `${decision === 'approved' ? 'Approve & publish' : 'Reject'} vacancy "${selected.title}"`
    );
    setNotice(res.message);
    setSelected(null);
    setNotes('');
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
      key: 'requester',
      header: 'Submitted By',
      cell: (r) => (
        <div className="text-xs">
          <p className="font-medium text-ink">{r.requester_name}</p>
          <p className="text-ink-muted">{r.contact_phone}</p>
        </div>
      ),
    },
    {
      key: 'payment',
      header: 'Payment Confirmation',
      cell: (r) => (
        <Badge
          variant={r.payment_status === 'confirmed' ? 'success' : 'warning'}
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
            setNotes('');
          }}
        >
          Review
        </Button>
      ),
    },
  ];

  return (
    <AdminDashboardLayout
      title="Job Publication Requests"
      subtitle="Inspect employer vacancy submissions, verify payment confirmation, and approve or reject"
    >
      {!authorized ? (
        <LoadingState label="Verifying jobs management permissions…" />
      ) : (
        <div className="space-y-6">
        <PageHeader
          title="Job Publication Queue"
          description="Employers submit job vacancies for administrator verification prior to public board publication."
          badge={<Badge variant="neutral">Demonstration queue</Badge>}
        />

        {notice && (
          <Alert variant="warning" onClose={() => setNotice('')}>
            {notice}
          </Alert>
        )}

        <Tabs items={QUEUE_TABS} value={tab} onChange={setTab} />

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
                  variant={selected.payment_status === 'confirmed' ? 'success' : 'warning'}
                  size="sm"
                >
                  Payment: {selected.payment_status.replace(/_/g, ' ')}
                </Badge>
                <Badge variant="neutral" size="sm">
                  {selected.employment_type}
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
                <div className="sm:col-span-2">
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
                  onClick={() => void handleDecision('rejected')}
                >
                  Reject Request
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => void handleDecision('approved')}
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
