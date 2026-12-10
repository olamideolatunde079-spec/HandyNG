'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ServiceCategory } from '@/types/database';
import { getCategoryMedia } from '@/lib/categoryMedia';
import { ArrowLeftIcon, ArrowRightIcon, WrenchIcon } from '@/components/ui/Icons';
import { ImagePlaceholder } from '@/components/ui';

export interface CategoryCarouselProps {
  categories: ServiceCategory[];
}

const SCROLL_SPEED_PX_PER_SEC = 28; // Gentle, readable pace (~11 seconds per card)

export default function CategoryCarousel({ categories }: CategoryCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const virtualScrollRef = useRef(0);
  const manualPauseUntilRef = useRef(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || categories.length === 0) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      if (!isPaused && now > manualPauseUntilRef.current && el) {
        const halfWidth = el.scrollWidth / 2;
        if (halfWidth > el.clientWidth) {
          // Keep virtual offset synced if user manually scrolled via trackpad/touch
          if (Math.abs(el.scrollLeft - virtualScrollRef.current) > 2) {
            virtualScrollRef.current = el.scrollLeft;
          }

          virtualScrollRef.current += SCROLL_SPEED_PX_PER_SEC * dt;
          if (virtualScrollRef.current >= halfWidth) {
            virtualScrollRef.current -= halfWidth;
          }
          el.scrollLeft = virtualScrollRef.current;
        }
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [categories.length, isPaused]);

  function scroll(direction: 'left' | 'right') {
    const el = scrollRef.current;
    if (!el) return;

    manualPauseUntilRef.current = performance.now() + 900;
    const halfWidth = el.scrollWidth / 2;
    const stepSize = Math.min(310 * 2, el.clientWidth * 0.75);

    if (direction === 'left' && el.scrollLeft <= 10 && halfWidth > 0) {
      el.scrollLeft = halfWidth;
      virtualScrollRef.current = halfWidth;
    }

    const offset = direction === 'left' ? -stepSize : stepSize;
    el.scrollBy({ left: offset, behavior: 'smooth' });
  }

  if (!categories || categories.length === 0) {
    return null;
  }

  const loopCategories = [...categories, ...categories];

  return (
    <div className="relative w-full">
      {/* Carousel Header & Navigation Controls */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Explore Service Categories
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">
            Browse verified trade categories available across Jalingo and Taraba State.
          </p>
        </div>
        <div className="hidden items-center gap-2 sm:flex">
          <button
            type="button"
            onClick={() => scroll('left')}
            aria-label="Scroll left"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-ink hover:bg-brand-light hover:text-brand hover:border-brand-border transition-colors cursor-pointer"
          >
            <ArrowLeftIcon size={18} />
          </button>
          <button
            type="button"
            onClick={() => scroll('right')}
            aria-label="Scroll right"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-ink hover:bg-brand-light hover:text-brand hover:border-brand-border transition-colors cursor-pointer"
          >
            <ArrowRightIcon size={18} />
          </button>
        </div>
      </div>

      {/* Carousel Track */}
      <div
        ref={scrollRef}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocus={() => setIsPaused(true)}
        onBlur={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
        className="flex gap-5 overflow-x-auto pb-4 pt-1 no-scrollbar"
      >
        {loopCategories.map((category, idx) => {
          const media = getCategoryMedia(category.slug, category.name);
          const isClone = idx >= categories.length;
          return (
            <Link
              key={`${category.id}-${idx}`}
              href={`/login?redirect=${encodeURIComponent(`/services/${category.slug}`)}`}
              tabIndex={isClone ? -1 : undefined}
              aria-hidden={isClone ? true : undefined}
              className="group relative flex w-[260px] sm:w-[290px] shrink-0 flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-card hover:border-brand-border hover:shadow-elevated transition-all duration-200"
            >
              <div className="relative h-44 w-full overflow-hidden bg-canvas">
                <ImagePlaceholder
                  src={media.src}
                  alt={category.name}
                  aspectRatio="16:9"
                  rounded="none"
                  icon={<WrenchIcon size={28} className="text-brand/70" />}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
                <span className="absolute bottom-3 left-3 rounded-lg bg-surface/90 px-2.5 py-1 text-xs font-semibold text-ink backdrop-blur-sm">
                  {category.name}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-4">
                <p className="text-xs text-ink-secondary line-clamp-2 leading-relaxed">
                  {category.description ||
                    `Verified ${category.name.toLowerCase()} professionals ready to assist you.`}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                  <span className="text-xs font-semibold text-brand group-hover:translate-x-1 transition-transform">
                    Explore category &rarr;
                  </span>
                  <span className="text-[11px] font-medium text-ink-muted">Verified pros</span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
