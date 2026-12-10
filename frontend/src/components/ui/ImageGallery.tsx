'use client';

import { useState } from 'react';
import Modal from './Modal';
import { ImageIcon } from './Icons';

export interface GalleryImageItem {
  id: string;
  image_url: string;
  caption?: string | null;
  description?: string | null;
}

export interface ImageGalleryProps {
  items: GalleryImageItem[];
  emptyText?: string;
  columns?: 2 | 3;
}

export default function ImageGallery({
  items,
  emptyText = 'No portfolio images uploaded yet.',
  columns = 3,
}: ImageGalleryProps) {
  const [selected, setSelected] = useState<GalleryImageItem | null>(null);

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-line-strong bg-canvas/50 p-6 text-center">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-surface text-ink-muted border border-line">
          <ImageIcon size={18} />
        </div>
        <p className="mt-2.5 text-sm font-medium text-ink-secondary">{emptyText}</p>
      </div>
    );
  }

  const gridClass =
    columns === 2
      ? 'grid-cols-1 sm:grid-cols-2'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';

  return (
    <>
      <div className={`grid gap-4 ${gridClass}`}>
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelected(item)}
            className="group overflow-hidden rounded-xl border border-line bg-surface text-left transition-colors hover:border-brand-border"
          >
            <div className="aspect-[4/3] w-full overflow-hidden bg-canvas">
              <img
                src={item.image_url}
                alt={item.caption ?? 'Work sample'}
                className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
              />
            </div>
            {(item.caption || item.description) && (
              <div className="p-3">
                {item.caption && (
                  <p className="text-sm font-semibold text-ink truncate">{item.caption}</p>
                )}
                {item.description && (
                  <p className="mt-0.5 text-xs text-ink-secondary line-clamp-2">
                    {item.description}
                  </p>
                )}
              </div>
            )}
          </button>
        ))}
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.caption ?? 'Work Sample'}
        size="lg"
      >
        {selected && (
          <div className="space-y-3">
            <div className="overflow-hidden rounded-xl border border-line bg-canvas">
              <img
                src={selected.image_url}
                alt={selected.caption ?? 'Work sample'}
                className="max-h-[70vh] w-full object-contain"
              />
            </div>
            {selected.description && (
              <p className="text-sm text-ink-secondary leading-relaxed">{selected.description}</p>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}
