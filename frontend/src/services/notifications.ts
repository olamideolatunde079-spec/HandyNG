import type { NotificationItem } from '@/types/marketplace';

export type NotificationScope = 'account' | 'provider' | 'admin';

const DEMO_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-acc-1',
    scope: 'account',
    title: 'Quotation received for Plumbing Leak Inspection',
    description:
      'Usman Musa Plumbing submitted a quote of ₦18,500 with materials option included.',
    category: 'quotation',
    href: '/dashboard/requests',
    read: false,
    created_at: '2026-02-20T10:15:00.000Z',
    is_demonstration: true,
  },
  {
    id: 'notif-acc-2',
    scope: 'account',
    title: 'Payment receipt ready',
    description:
      'Your transaction HNG-PAY-2026-1042 has been recorded and a printable receipt is available.',
    category: 'payment',
    href: '/dashboard/payments',
    read: false,
    created_at: '2026-02-19T14:30:00.000Z',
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
    id: 'notif-prov-1',
    scope: 'provider',
    title: 'New customer service request in Jalingo',
    description:
      'A customer requested Inverter & Solar Battery Troubleshooting in GRA, Jalingo.',
    category: 'request',
    href: '/artisan/requests',
    read: false,
    created_at: '2026-02-20T11:20:00.000Z',
    is_demonstration: true,
  },
  {
    id: 'notif-prov-2',
    scope: 'provider',
    title: 'Verification status update',
    description:
      'Review your uploaded government ID and verification timeline in Provider Studio.',
    category: 'verification',
    href: '/artisan/verification',
    read: false,
    created_at: '2026-02-18T16:40:00.000Z',
    is_demonstration: true,
  },
  {
    id: 'notif-prov-3',
    scope: 'provider',
    title: 'Completed job payout scheduled',
    description:
      'Ensure your bank payout details are verified in Earnings & Payouts.',
    category: 'payment',
    href: '/artisan/earnings',
    read: true,
    created_at: '2026-02-15T08:45:00.000Z',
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
  {
    id: 'notif-adm-3',
    scope: 'admin',
    title: 'Manual bank transfer awaiting confirmation',
    description:
      'A sponsored ad payment transfer requires administrator verification.',
    category: 'payment',
    href: '/admin/payments',
    read: false,
    created_at: '2026-02-19T09:50:00.000Z',
    is_demonstration: true,
  },
];

export function getNotificationsForScope(scope: NotificationScope): NotificationItem[] {
  return DEMO_NOTIFICATIONS.filter((item) => item.scope === scope).map((item) => ({ ...item }));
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
