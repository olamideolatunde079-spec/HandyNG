import Image from 'next/image';
import { HANDYNG_LOGO_URL } from '@/components/ui/BrandLogo';

export function Spinner({
  size = 'md',
  tone = 'brand',
  className = '',
  label = 'Loading',
}: {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  tone?: 'brand' | 'light';
  className?: string;
  label?: string;
}) {
  const sizes = {
    xs: { outer: 18, inner: 14, logo: 10, pad: 'p-0.5', border: 'border-[1.5px]' },
    sm: { outer: 26, inner: 20, logo: 13, pad: 'p-0.5', border: 'border-2' },
    md: { outer: 34, inner: 26, logo: 17, pad: 'p-1', border: 'border-2' },
    lg: { outer: 42, inner: 32, logo: 20, pad: 'p-1', border: 'border-2' },
  };
  const cfg = sizes[size];
  const ringClass =
    tone === 'light'
      ? 'border-white border-t-transparent'
      : 'border-brand border-t-transparent';

  return (
    <div
      role="status"
      aria-label={label}
      className={`relative inline-flex items-center justify-center shrink-0 ${cfg.pad} ${className}`}
    >
      <div
        className={`absolute rounded-full ${cfg.border} ${ringClass} animate-spin motion-reduce:animate-none`}
        style={{ width: cfg.outer, height: cfg.outer }}
      />
      <div
        className="inline-flex items-center justify-center rounded-full bg-brand-light shadow-sm"
        style={{ width: cfg.inner, height: cfg.inner }}
      >
        <Image
          src={HANDYNG_LOGO_URL}
          alt="HandyNG loading"
          width={cfg.logo}
          height={cfg.logo}
          className="object-contain"
        />
      </div>
    </div>
  );
}

export function LoadingState({
  label = 'Loading…',
  fullScreen = false,
  size = 'lg',
  className = '',
}: {
  label?: string;
  fullScreen?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 px-4 py-12 text-center ${
        fullScreen ? 'min-h-screen bg-canvas' : ''
      } ${className}`}
    >
      <Spinner size={size} label={label} />
      {label && <p className="text-sm font-medium text-ink-muted">{label}</p>}
    </div>
  );
}

export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse motion-reduce:animate-none rounded-xl bg-line/70 ${className}`}
    />
  );
}

export function CardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-2xl border border-line bg-surface p-5 shadow-card"
          aria-hidden="true"
        >
          <div className="flex items-center gap-3">
            <Skeleton className="h-11 w-11 rounded-full shrink-0" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
          <div className="mt-4 space-y-2">
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-4/5" />
          </div>
        </div>
      ))}
    </div>
  );
}
