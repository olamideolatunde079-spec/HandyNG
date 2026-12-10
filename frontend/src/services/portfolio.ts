import type { PortfolioItem } from '@/types/database';
import type { WorkingHoursDay } from '@/types/marketplace';

export const DEFAULT_WORKING_HOURS: WorkingHoursDay[] = [
  { day: 'Monday', enabled: true, open: '08:00', close: '18:00' },
  { day: 'Tuesday', enabled: true, open: '08:00', close: '18:00' },
  { day: 'Wednesday', enabled: true, open: '08:00', close: '18:00' },
  { day: 'Thursday', enabled: true, open: '08:00', close: '18:00' },
  { day: 'Friday', enabled: true, open: '08:00', close: '17:00' },
  { day: 'Saturday', enabled: true, open: '09:00', close: '16:00' },
  { day: 'Sunday', enabled: false, open: '10:00', close: '14:00' },
];

export const SUGGESTED_TRADE_SKILLS = [
  'Leak Detection',
  'PVC & PPR Piping',
  'Solar Inverter Sizing',
  'Conduit Wiring',
  'Split AC Chemical Wash',
  'Custom Wardrobes',
  'POP & Interior Painting',
  'Fault Diagnostics',
  'Emergency Repairs',
];

export async function savePortfolioItemPreview(
  _item: Omit<PortfolioItem, 'id' | 'artisan_id' | 'created_at'>
): Promise<{ ok: false; persisted: false; unavailable: true; message: string }> {
  return {
    ok: false,
    persisted: false,
    unavailable: true,
    message:
      'Portfolio updates are previewed in your current session; backend endpoints for portfolio CRUD and ordering will persist them permanently.',
  };
}
