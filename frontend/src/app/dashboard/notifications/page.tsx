'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { CustomerDashboardLayout } from '@/components/layout';
import {
  Alert,
  Badge,
  Button,
  Card,
  EmptyState,
  LoadingState,
  Tabs,
  useToast,
} from '@/components/ui';
import { BellIcon, CheckIcon } from '@/components/ui/Icons';
import {
  getNotificationsForScope,
  persistNotificationReadState,
} from '@/services/notifications';
import type { NotificationItem } from '@/types/marketplace';

export default function AccountNotificationsPage() {
  const { initialized } = useRequireAuth();
  const { showToast } = useToast();
  const [items, setItems] = useState<NotificationItem[]>(() => getNotificationsForScope('account'));
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [notice, setNotice] = useState('');

  const unreadCount = items.filter((n) => !n.read).length;
  const displayed = filter === 'unread' ? items.filter((n) => !n.read) : items;

  async function markRead(id: string) {
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    const res = await persistNotificationReadState(id);
    setNotice(res.message);
  }

  async function markAllRead() {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    const res = await persistNotificationReadState('all');
    setNotice(res.message);
    showToast({ message: 'All notifications marked read for this session.', variant: 'info' });
  }

  return (
    <CustomerDashboardLayout
      title="Notifications"
      subtitle="Updates on your service requests, quotations, payments, and reviews"
      headerActions={
        unreadCount > 0 ? (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            leftIcon={<CheckIcon size={14} />}
            onClick={() => void markAllRead()}
          >
            Mark All Read
          </Button>
        ) : undefined
      }
    >
      {!initialized ? (
        <LoadingState label="Loading notifications…" />
      ) : (
        <div className="space-y-5">
          <Alert variant="info">
            Sample account notifications below demonstrate how request, quote, and payment alerts
            appear once real-time notification persistence is connected.
          </Alert>

          {notice && (
            <Alert variant="info" onClose={() => setNotice('')}>
              {notice}
            </Alert>
          )}

          <Tabs
            items={[
              { value: 'all', label: 'All Notifications', count: items.length },
              { value: 'unread', label: 'Unread', count: unreadCount },
            ]}
            value={filter}
            onChange={(val) => setFilter(val as 'all' | 'unread')}
          />

          {displayed.length === 0 ? (
            <EmptyState
              icon={<BellIcon size={22} />}
              title="No unread notifications"
              description="Updates on your active requests, received quotations, and payment receipts will appear here."
            />
          ) : (
            <div className="space-y-3">
              {displayed.map((item) => (
                <Card
                  key={item.id}
                  padding="md"
                  className={item.read ? '' : 'border-brand-border bg-brand-subtle/25'}
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-ink">{item.title}</h3>
                        {!item.read && (
                          <Badge variant="primary" size="sm">
                            Unread
                          </Badge>
                        )}
                        <Badge variant="neutral" size="sm">
                          {item.category}
                        </Badge>
                      </div>
                      <p className="text-sm text-ink-secondary">{item.description}</p>
                      <p className="text-xs text-ink-muted">
                        {new Date(item.created_at).toLocaleString('en-NG', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {item.href && (
                        <Link
                          href={item.href}
                          className="inline-flex min-h-[34px] items-center rounded-xl border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-brand hover:border-brand-border"
                        >
                          Open &rarr;
                        </Link>
                      )}
                      {!item.read && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => void markRead(item.id)}
                        >
                          Mark read
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </CustomerDashboardLayout>
  );
}
