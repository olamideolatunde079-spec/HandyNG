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
  TableColumn,
  Textarea,
} from '@/components/ui';
import { StarIcon } from '@/components/ui/Icons';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import {
  AdminReviewRecord,
  getAdminReviews,
  submitAdminModerationAction,
} from '@/services/admin';

export default function AdminReviewsPage() {
  const { authorized } = useRequireAuth({
    role: 'admin',
    adminPermission: 'can_moderate_reviews_reports',
  });
  const reviews = useMemo(() => getAdminReviews(), []);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<AdminReviewRecord | null>(null);
  const [reasonNote, setReasonNote] = useState('');
  const [notice, setNotice] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return reviews;
    return reviews.filter(
      (r) =>
        r.artisan_name.toLowerCase().includes(q) ||
        r.customer_name.toLowerCase().includes(q) ||
        (r.comment ?? '').toLowerCase().includes(q)
    );
  }, [reviews, search]);

  async function handleModeration(label: string) {
    const res = await submitAdminModerationAction(label);
    setNotice(res.message);
    setSelected(null);
    setReasonNote('');
  }

  const columns: TableColumn<AdminReviewRecord>[] = [
    {
      key: 'review',
      header: 'Customer Feedback',
      cell: (r) => (
        <div className="min-w-0 max-w-md">
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <StarIcon
                key={n}
                size={13}
                className={
                  n <= r.rating
                    ? 'fill-status-warning text-status-warning'
                    : 'text-line-strong'
                }
              />
            ))}
            <span className="ml-1 text-xs font-semibold text-ink tabular-nums">
              {r.rating}.0
            </span>
          </div>
          <p className="mt-1 text-xs text-ink-secondary line-clamp-2">
            {r.comment ?? 'No written comment'}
          </p>
        </div>
      ),
    },
    {
      key: 'customer',
      header: 'Reviewer',
      cell: (r) => <span className="text-xs font-medium text-ink">{r.customer_name}</span>,
    },
    {
      key: 'provider',
      header: 'Service Provider',
      cell: (r) => (
        <Link
          href={`/artisans/${r.artisan_id}`}
          className="text-xs font-semibold text-brand hover:underline"
        >
          {r.artisan_name}
        </Link>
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
          Moderate
        </Button>
      ),
    },
  ];

  return (
    <AdminDashboardLayout
      title="Reviews Moderation"
      subtitle="Audit verified customer reviews for policy compliance and fairness"
    >
      {!authorized ? (
        <LoadingState label="Verifying moderation permissions…" />
      ) : (
        <div className="space-y-6">
        <PageHeader
          title="Customer Reviews"
          description="Inspect feedback submitted after completed service requests."
          badge={<Badge variant="neutral">Demonstration moderation</Badge>}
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
            placeholder="Search reviewer, provider, or comment…"
          />
        </div>

        <DataTable
          columns={columns}
          data={filtered}
          keyExtractor={(r) => r.id}
          emptyTitle="No reviews match your search"
        />

        <Modal
          open={Boolean(selected)}
          onClose={() => setSelected(null)}
          title="Moderate Review"
          description={
            selected ? `${selected.customer_name} on ${selected.artisan_name}` : ''
          }
        >
          {selected && (
            <div className="space-y-4">
              <div className="rounded-xl border border-line bg-canvas p-4 space-y-2">
                <p className="text-xs font-semibold text-ink">Rating: {selected.rating}/5</p>
                <p className="text-sm text-ink-secondary">
                  {selected.comment ?? 'No written review comment.'}
                </p>
              </div>
              <Textarea
                label="Moderation Reason (Required)"
                rows={2}
                value={reasonNote}
                onChange={(e) => setReasonNote(e.target.value)}
                placeholder="Document policy violation or audit context…"
              />
              <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!reasonNote.trim()}
                  onClick={() =>
                    void handleModeration(
                      `Flag review ${selected.id} (${reasonNote.trim()})`
                    )
                  }
                >
                  Flag Review
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  disabled={!reasonNote.trim()}
                  onClick={() =>
                    void handleModeration(
                      `Hide review ${selected.id} (${reasonNote.trim()})`
                    )
                  }
                >
                  Hide Review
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
