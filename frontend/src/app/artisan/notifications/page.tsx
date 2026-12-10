'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useAuthToken } from '@/hooks/useAuthToken';
import { ArtisanDashboardLayout } from '@/components/layout';
import { Badge, Button, Card, EmptyState, LoadingState, Tabs, useToast } from '@/components/ui';
import { ArrowRightIcon, BellIcon, CheckCircleIcon } from '@/components/ui/Icons';
import {
  fetchNotifications,
  getNotificationsForScope,
  markAllNotificationsRead,
  markNotificationRead,
} from '@/services/notifications';
import type { NotificationItem } from '@/types/marketplace';

export default function ArtisanNotificationsPage() {
  const { initialized } = useRequireAuth('artisan');
  const token = useAuthToken();
  const { showToast } = useToast();
  const [items, setItems] = useState<NotificationItem[]>(() =>
    getNotificationsForScope('provider')
  );
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<string>('all');

  useEffect(() => {
    if (!initialized || !token) return;
    let active = true;
    setLoading(true);
    fetchNotifications(token, 'provider')
      .then((data) => {
        if (active) setItems(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [initialized, token]);

  const unreadCount = items.filter((n) => !n.read).length;
  const filtered = tab === 'unread' ? items.filter((n) => !n.read) : items;

  async function markOneRead(id: string) {
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    if (token) await markNotificationRead(token, id);
  }

  async function markAllRead() {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    if (token) await markAllNotificationsRead(token, 'provider');
    showToast({ message: 'All provider notifications marked read.', variant: 'info' });
  }

  return (
    <ArtisanDashboardLayout
      title="Notifications"
      subtitle="Incoming requests, counteroffers, agreed quotes, and job updates"
      headerActions={
        unreadCount > 0 ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={<CheckCircleIcon size={14} />}
            onClick={() => void markAllRead()}
          >
            Mark All Read
          </Button>
        ) : undefined
      }
    >
      {!initialized || loading ? (
        <LoadingState label="Loading provider notifications…" />
      ) : (
        <div className="mx-auto max-w-3xl space-y-5">
          <Tabs
            variant="segmented"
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
              description="New incoming service requests, customer counteroffers, and confirmed agreements will appear here."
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
                        <span className="text-xs text-ink-muted tabular-nums">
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
                          onClick={() => void markOneRead(item.id)}
                        >
                          Mark read
                        </Button>
                      )}
                      {item.href && (
                        <Link
                          href={item.href}
                          onClick={() => {
                            if (!item.read) void markOneRead(item.id);
                          }}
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
