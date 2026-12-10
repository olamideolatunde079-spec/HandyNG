import Image from 'next/image';
import { HANDYNG_LOGO_URL } from '@/components/ui/BrandLogo';

export function Spinner({
  size = 'md',
  className = '',
  label = 'Loading',
}: {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  label?: string;
}) {
  const dimensions = {
    sm: 28,
    md: 44,
    lg: 64,
  };
  const d = dimensions[size];

  return (
    <div
      role="status"
      aria-label={label}
      className={`inline-flex items-center justify-center animate-pulse motion-reduce:animate-none ${className}`}
    >
      <Image
        src={HANDYNG_LOGO_URL}
        alt="HandyNG loading"
        width={d}
        height={d}
        className="object-contain animate-bounce motion-reduce:animate-none"
      />
    </div>
  );
}

export function LoadingState({
  label = 'Loading…',
  fullScreen = false,
  className = '',
}: {
  label?: string;
  fullScreen?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 px-4 py-12 text-center ${
        fullScreen ? 'min-h-screen bg-canvas' : ''
      } ${className}`}
    >
      <Spinner size="lg" label={label} />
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
