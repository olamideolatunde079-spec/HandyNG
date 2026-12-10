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
import { getAdminReports, submitAdminModerationAction } from '@/services/admin';
import type { PlatformReport } from '@/types/opportunities';

const REPORT_TABS = [
  { value: 'all', label: 'All' },
  { value: 'open', label: 'Open' },
  { value: 'investigating', label: 'Investigating' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'dismissed', label: 'Dismissed' },
];

export default function AdminReportsPage() {
  const { authorized } = useRequireAuth({
    role: 'admin',
    adminPermission: 'can_moderate_reviews_reports',
  });
  const reports = useMemo(() => getAdminReports(), []);
  const [tab, setTab] = useState('all');
  const [selected, setSelected] = useState<PlatformReport | null>(null);
  const [notes, setNotes] = useState('');
  const [notice, setNotice] = useState('');

  const filtered = useMemo(
    () => (tab === 'all' ? reports : reports.filter((r) => r.status === tab)),
    [reports, tab]
  );

  async function handleResolve(action: string) {
    const res = await submitAdminModerationAction(action);
    setNotice(res.message);
    setSelected(null);
    setNotes('');
  }

  const columns: TableColumn<PlatformReport>[] = [
    {
      key: 'report',
      header: 'Report / Dispute',
      cell: (r) => (
        <div className="min-w-0">
          <p className="font-semibold text-ink">{r.target_label}</p>
          <p className="text-xs text-ink-muted">{r.reason}</p>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Target Type',
      cell: (r) => (
        <Badge variant="neutral" size="sm">
          {r.target_type}
        </Badge>
      ),
    },
    {
      key: 'reporter',
      header: 'Submitted By',
      cell: (r) => (
        <div className="text-xs">
          <p className="font-medium text-ink">{r.reporter_name}</p>
          <p className="text-ink-muted">{r.reporter_email}</p>
        </div>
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
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setSelected(r);
            setNotes(r.admin_notes ?? '');
          }}
        >
          Inspect
        </Button>
      ),
    },
  ];

  return (
    <AdminDashboardLayout
      title="Reports & Disputes"
      subtitle="Investigate flagged listings, customer disputes, and safety reports"
    >
      {!authorized ? (
        <LoadingState label="Verifying moderation permissions…" />
      ) : (
        <div className="space-y-6">
        <PageHeader
          title="Platform Reports & Disputes"
          description="Track moderation investigations and record resolution notes."
          badge={<Badge variant="neutral">Demonstration queue</Badge>}
        />

        {notice && (
          <Alert variant="warning" onClose={() => setNotice('')}>
            {notice}
          </Alert>
        )}

        <Tabs items={REPORT_TABS} value={tab} onChange={setTab} />

        <DataTable
          columns={columns}
          data={filtered}
          keyExtractor={(r) => r.id}
          emptyTitle="No reports in this status"
        />

        <Modal
          open={Boolean(selected)}
          onClose={() => setSelected(null)}
          title={selected?.target_label ?? 'Report Details'}
          description={selected ? `Reported by ${selected.reporter_name}` : ''}
          size="lg"
        >
          {selected && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={selected.status} size="sm" />
                <Badge variant="neutral" size="sm">
                  {selected.target_type}
                </Badge>
              </div>
              <div className="rounded-xl border border-line bg-canvas p-4 space-y-2">
                <p className="text-xs font-semibold text-ink">{selected.reason}</p>
                <p className="text-sm text-ink-secondary">{selected.details}</p>
              </div>
              <Textarea
                label="Resolution notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Document steps taken and resolution outcome…"
              />
              <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void handleResolve(`Dismiss report ${selected.id}`)}
                >
                  Dismiss
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => void handleResolve(`Mark report ${selected.id} resolved`)}
                >
                  Mark Resolved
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
