'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { ArtisanDashboardLayout } from '@/components/layout';
import { Alert, Badge, Button, Card, EmptyState, LoadingState, Tabs } from '@/components/ui';
import { ArrowRightIcon, BellIcon, CheckCircleIcon } from '@/components/ui/Icons';
import {
  getNotificationsForScope,
  persistNotificationReadState,
} from '@/services/notifications';
import type { NotificationItem } from '@/types/marketplace';

export default function ArtisanNotificationsPage() {
  const { initialized } = useRequireAuth('artisan');
  const [items, setItems] = useState<NotificationItem[]>(() =>
    getNotificationsForScope('provider')
  );
  const [tab, setTab] = useState<string>('all');
  const [notice, setNotice] = useState<string | null>(null);

  const unreadCount = items.filter((n) => !n.read).length;
  const filtered = tab === 'unread' ? items.filter((n) => !n.read) : items;

  async function markOneRead(id: string) {
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    const res = await persistNotificationReadState(id);
    setNotice(res.message);
  }

  async function markAllRead() {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    const res = await persistNotificationReadState('all');
    setNotice(res.message);
  }

  return (
    <ArtisanDashboardLayout
      title="Provider Notifications"
      subtitle="Incoming job alerts, quotation responses, verification updates, and payout notices"
      headerActions={
        unreadCount > 0 ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={<CheckCircleIcon size={14} />}
            onClick={markAllRead}
          >
            Mark All Read
          </Button>
        ) : undefined
      }
    >
      {!initialized ? (
        <LoadingState label="Loading provider notifications…" />
      ) : (
        <div className="mx-auto max-w-3xl space-y-5">
          {notice && (
            <Alert variant="info" onClose={() => setNotice(null)}>
              {notice}
            </Alert>
          )}

          <Tabs
            value={tab}
            onChange={setTab}
            items={[
              { value: 'all', label: 'All Alerts', count: items.length },
              { value: 'unread', label: 'Unread', count: unreadCount },
            ]}
          />

          {filtered.length === 0 ? (
            <EmptyState
              icon={<BellIcon size={24} />}
              title="No notifications to show"
              description="New incoming service requests, verification updates, and payouts will appear here."
            />
          ) : (
            <div className="space-y-3">
              {filtered.map((item) => (
                <Card
                  key={item.id}
                  padding="md"
                  className={!item.read ? 'border-brand-border bg-brand-subtle/30' : ''}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {!item.read && (
                          <Badge variant="primary" size="sm">
                            New
                          </Badge>
                        )}
                        <Badge variant="neutral" size="sm">
                          {item.category}
                        </Badge>
                        <span className="text-xs text-ink-muted">
                          {new Date(item.created_at).toLocaleString('en-NG', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </span>
                      </div>
                      <h2 className="text-sm font-semibold text-ink">{item.title}</h2>
                      <p className="text-xs sm:text-sm text-ink-secondary">{item.description}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {!item.read && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => markOneRead(item.id)}
                        >
                          Mark read
                        </Button>
                      )}
                      {item.href && (
                        <Link
                          href={item.href}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:bg-canvas"
                        >
                          <span>Open</span>
                          <ArrowRightIcon size={12} />
                        </Link>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </ArtisanDashboardLayout>
  );
}
