'use client';

import { useEffect, useState } from 'react';
import { BookmarkIcon } from '@/components/ui/Icons';
import { useToast } from '@/components/ui';

const STORAGE_KEY = 'handyng_saved_artisans';

export function readSavedArtisanIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export default function SaveArtisanButton({
  artisanId,
  artisanName,
  compact = false,
}: {
  artisanId: string;
  artisanName: string;
  compact?: boolean;
}) {
  const { showToast } = useToast();
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(readSavedArtisanIds().includes(artisanId));
  }, [artisanId]);

  function toggleSave(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const current = readSavedArtisanIds();
    const exists = current.includes(artisanId);
    const next = exists ? current.filter((id) => id !== artisanId) : [...current, artisanId];
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    setSaved(!exists);
    showToast({
      message: exists
        ? `Removed "${artisanName}" from saved providers.`
        : `Saved "${artisanName}" to your shortlist.`,
      variant: exists ? 'info' : 'success',
    });
  }

  return (
    <button
      type="button"
      onClick={toggleSave}
      aria-pressed={saved}
      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
        saved
          ? 'border-brand-border bg-brand-light text-brand'
          : 'border-line bg-surface text-ink-secondary hover:border-brand-border hover:text-ink'
      }`}
    >
      <BookmarkIcon size={13} className={saved ? 'fill-brand text-brand' : ''} />
      {!compact && <span>{saved ? 'Saved Provider' : 'Save Provider'}</span>}
    </button>
  );
}
