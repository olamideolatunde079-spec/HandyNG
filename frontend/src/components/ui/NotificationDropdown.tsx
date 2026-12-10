'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { BellIcon, CheckIcon } from './Icons';
import type { NotificationItem } from '@/types/marketplace';

export interface NotificationDropdownProps {
  notifications: NotificationItem[];
  allNotificationsHref: string;
  onMarkRead?: (id: string) => void;
  onMarkAllRead?: () => void;
}

export default function NotificationDropdown({
  notifications,
  allNotificationsHref,
  onMarkRead,
  onMarkAllRead,
}: NotificationDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (!open) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    window.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handleOutside);
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleOutside);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Notifications"
        aria-expanded={open}
        className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-ink-secondary hover:bg-canvas hover:text-ink transition-colors"
      >
        <BellIcon size={18} />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-white tabular-nums">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="region"
          aria-label="Notifications"
          className="absolute right-0 z-40 mt-2 w-80 sm:w-96 rounded-2xl border border-line bg-surface shadow-elevated overflow-hidden"
        >
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold text-ink">Notifications</p>
              {unreadCount > 0 && (
                <span className="rounded-full bg-brand-light px-2 py-0.5 text-[11px] font-semibold text-brand tabular-nums">
                  {unreadCount} new
                </span>
              )}
            </div>
            {unreadCount > 0 && onMarkAllRead && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:text-brand-hover"
              >
                <CheckIcon size={12} />
                Mark all read
              </button>
            )}
          </div>

          {notifications.length === 0 ? (
            <div className="px-4 py-7 text-center">
              <p className="text-sm font-medium text-ink">You are all caught up</p>
              <p className="mt-1 text-xs text-ink-muted leading-relaxed">
                Updates on requests, quotations, verification, and payments appear here.
              </p>
            </div>
          ) : (
            <ul className="max-h-80 divide-y divide-line overflow-y-auto">
              {notifications.slice(0, 6).map((item) => (
                <li
                  key={item.id}
                  className={item.read ? 'bg-surface' : 'bg-brand-subtle/35'}
                >
                  {item.href ? (
                    <Link
                      href={item.href}
                      onClick={() => {
                        if (!item.read && onMarkRead) onMarkRead(item.id);
                        setOpen(false);
                      }}
                      className="block px-4 py-3 hover:bg-canvas transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-ink">{item.title}</p>
                        {!item.read && (
                          <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-brand" />
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-ink-secondary leading-relaxed">
                        {item.description}
                      </p>
                      <p className="mt-1 text-[11px] text-ink-muted">
                        {new Date(item.created_at).toLocaleDateString('en-NG', {
                          dateStyle: 'medium',
                        })}
                      </p>
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        if (!item.read && onMarkRead) onMarkRead(item.id);
                      }}
                      className="w-full px-4 py-3 text-left hover:bg-canvas transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-ink">{item.title}</p>
                        {!item.read && (
                          <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-brand" />
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-ink-secondary leading-relaxed">
                        {item.description}
                      </p>
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}

          <div className="border-t border-line bg-canvas/60 px-4 py-2.5 text-center">
            <Link
              href={allNotificationsHref}
              onClick={() => setOpen(false)}
              className="text-xs font-semibold text-brand hover:text-brand-hover"
            >
              View all notifications &rarr;
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
