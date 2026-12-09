import { getInitials } from '@/lib/categoryMedia';

export interface InitialsAvatarProps {
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  tone?: 'brand' | 'neutral' | 'admin';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<InitialsAvatarProps['size']>, string> = {
  xs: 'h-7 w-7 text-[11px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-xs',
  lg: 'h-12 w-12 text-sm',
  xl: 'h-20 w-20 text-2xl',
};

const TONE_CLASSES: Record<NonNullable<InitialsAvatarProps['tone']>, string> = {
  brand: 'border border-brand-border bg-brand-light text-brand',
  neutral: 'border border-line bg-canvas text-ink-secondary',
  admin: 'border border-ink bg-ink text-white',
};

export default function InitialsAvatar({
  name,
  size = 'md',
  tone = 'brand',
  className = '',
}: InitialsAvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold select-none ${SIZE_CLASSES[size]} ${TONE_CLASSES[tone]} ${className}`}
    >
      {getInitials(name)}
    </span>
  );
}
