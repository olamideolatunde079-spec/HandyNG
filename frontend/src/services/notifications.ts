import { api } from '@/lib/api';
import type { NotificationItem } from '@/types/marketplace';

export type NotificationScope = 'account' | 'provider' | 'admin';

const DEMO_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-acc-q1',
    scope: 'account',
    title: 'Quotation agreed — Settle directly (₦32,000)',
    description:
      'BelloPower Electrical & Solar and you agreed on ₦32,000 for Inverter automatic changeover calibration (REQ-HNG-2026-043). Settle directly with the provider.',
    category: 'quotation',
    href: '/dashboard/requests?request_id=req-3',
    read: false,
    created_at: '2026-02-20T11:30:00.000Z',
    is_demonstration: true,
  },
  {
    id: 'notif-acc-q2',
    scope: 'account',
    title: 'Counteroffer sent on REQ-HNG-2026-041',
    description:
      'Your ₦18,000 counteroffer for Burst pipe repair under bathroom sink was sent to ChidiFlow Plumbing & Waterworks.',
    category: 'quotation',
    href: '/dashboard/requests?request_id=req-2',
    read: false,
    created_at: '2026-02-20T12:15:00.000Z',
    is_demonstration: true,
  },
  {
    id: 'notif-acc-3',
    scope: 'account',
    title: 'Leave a review for completed job',
    description:
      'Share your rating to help other customers in Jalingo find trusted artisans.',
    category: 'request',
    href: '/dashboard/reviews',
    read: true,
    created_at: '2026-02-17T09:00:00.000Z',
    is_demonstration: true,
  },
  {
    id: 'notif-prov-q1',
    scope: 'provider',
    title: 'Customer counteroffer received — ₦18,000',
    description:
      'Tunde Bakare proposed ₦18,000 on Burst pipe repair under bathroom sink (REQ-HNG-2026-041). Review and respond.',
    category: 'quotation',
    href: '/artisan/requests?request_id=req-2',
    read: false,
    created_at: '2026-02-20T12:15:00.000Z',
    is_demonstration: true,
  },
  {
    id: 'notif-prov-q2',
    scope: 'provider',
    title: 'New service request awaiting quotation',
    description:
      'Tunde Bakare requested Install bathroom mixer tap & overhead shower (REQ-HNG-2026-044, Budget ₦25,000).',
    category: 'request',
    href: '/artisan/requests?request_id=req-4',
    read: false,
    created_at: '2026-02-20T13:00:00.000Z',
    is_demonstration: true,
  },
  {
    id: 'notif-prov-3',
    scope: 'provider',
    title: 'Final price agreed — Settle directly (₦32,000)',
    description:
      'Inverter automatic changeover calibration (REQ-HNG-2026-043) is locked at ₦32,000 for direct customer-to-provider settlement.',
    category: 'quotation',
    href: '/artisan/requests?request_id=req-3',
    read: true,
    created_at: '2026-02-20T11:30:00.000Z',
    is_demonstration: true,
  },
  {
    id: 'notif-adm-1',
    scope: 'admin',
    title: 'New artisan verification submission',
    description:
      'Government ID uploaded for verification review in Jalingo, Taraba State.',
    category: 'verification',
    href: '/admin/verification',
    read: false,
    created_at: '2026-02-20T12:05:00.000Z',
    is_demonstration: true,
  },
  {
    id: 'notif-adm-2',
    scope: 'admin',
    title: 'Dispute opened on service request',
    description:
      'Solar inverter battery wiring check has been escalated for administrator resolution.',
    category: 'dispute',
    href: '/admin/disputes',
    read: false,
    created_at: '2026-02-19T17:10:00.000Z',
    is_demonstration: true,
  },
];

export function getNotificationsForScope(scope: NotificationScope): NotificationItem[] {
  return DEMO_NOTIFICATIONS.filter((item) => item.scope === scope).map((item) => ({ ...item }));
}

export async function fetchNotifications(
  token: string,
  scope: NotificationScope
): Promise<NotificationItem[]> {
  try {
    const res = await api.get<NotificationItem[]>(
      `/api/v1/notifications?scope=${encodeURIComponent(scope)}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return Array.isArray(res.data) ? res.data : getNotificationsForScope(scope);
  } catch {
    return getNotificationsForScope(scope);
  }
}

export async function markNotificationRead(token: string, id: string): Promise<void> {
  try {
    await api.patch(
      `/api/v1/notifications/${encodeURIComponent(id)}/read`,
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );
  } catch {
    // Graceful fallback when backend notification endpoint is not yet connected
  }
}

export async function markAllNotificationsRead(
  token: string,
  scope: NotificationScope
): Promise<void> {
  try {
    await api.patch(
      '/api/v1/notifications/read-all',
      { scope },
      { headers: { Authorization: `Bearer ${token}` } }
    );
  } catch {
    // Graceful fallback when backend notification endpoint is not yet connected
  }
}

export async function persistNotificationReadState(
  _id: string | 'all'
): Promise<{ ok: false; persisted: false; unavailable: true; message: string }> {
  return {
    ok: false,
    persisted: false,
    unavailable: true,
    message:
      'Notification read-state updates are applied in this session view; backend notification persistence will connect in the API integration phase.',
  };
}
