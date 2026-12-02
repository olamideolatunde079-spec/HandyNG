import { ReactNode } from 'react';
import Image from 'next/image';

export type AspectRatio = '1:1' | '4:3' | '16:9' | '3:2' | 'auto';

const aspectClasses: Record<AspectRatio, string> = {
  '1:1': 'aspect-square',
  '4:3': 'aspect-[4/3]',
  '16:9': 'aspect-video',
  '3:2': 'aspect-[3/2]',
  auto: '',
};

export interface ImagePlaceholderProps {
  src?: string | null;
  alt: string;
  aspectRatio?: AspectRatio;
  label?: string;
  icon?: ReactNode;
  className?: string;
  imgClassName?: string;
  rounded?: 'none' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
}

const roundedClasses = {
  none: 'rounded-none',
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  '2xl': 'rounded-2xl',
  full: 'rounded-full',
};

export default function ImagePlaceholder({
  src,
  alt,
  aspectRatio = '4:3',
  label,
  icon,
  className = '',
  imgClassName = '',
  rounded = 'xl',
}: ImagePlaceholderProps) {
  return (
    <div
      className={`relative overflow-hidden border border-line bg-brand-subtle ${aspectClasses[aspectRatio]} ${roundedClasses[rounded]} ${className}`}
    >
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className={`object-cover ${imgClassName}`}
        />
      ) : (
        <div
          role="img"
          aria-label={alt}
          className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center text-brand/70"
        >
          {icon ?? (
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
          )}
          {label && (
            <span className="text-xs font-medium text-ink-muted line-clamp-1">{label}</span>
          )}
        </div>
      )}
    </div>
  );
}
