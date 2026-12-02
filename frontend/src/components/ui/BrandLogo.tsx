import Link from 'next/link';
import Image from 'next/image';

export const HANDYNG_LOGO_URL = '/assets/aistudio/HandyNGlogo_5741e3ef.png';

interface BrandLogoProps {
  href?: string;
  variant?: 'default' | 'inverse';
  showTagline?: boolean;
  size?: 'sm' | 'md';
}

export default function BrandLogo({
  href = '/',
  variant = 'default',
  showTagline = false,
  size = 'md',
}: BrandLogoProps) {
  const isInverse = variant === 'inverse';
  const sizeClass = size === 'sm' ? 'h-14 w-14' : 'h-16 w-16 sm:h-20 sm:w-20';

  const logoImage = (
    <Image
      src={HANDYNG_LOGO_URL}
      alt="HandyNG logo"
      width={80}
      height={80}
      loading="eager"
      className={`${sizeClass} shrink-0 object-contain`}
    />
  );

  const content = (
    <span className="inline-flex items-center gap-1.5 select-none">
      {logoImage}
      <span className="flex flex-col leading-none">
        <span
          className={`font-bold tracking-tight ${
            size === 'sm' ? 'text-xl' : 'text-2xl'
          }`}
        >
          <span className="text-[#E58512]">Handy</span>
          <span className="text-[#1F9B4C]">NG</span>
        </span>
        {showTagline && (
          <span
            className={`mt-1 text-[11px] font-medium tracking-wide ${
              isInverse ? 'text-gray-300' : 'text-ink-muted'
            }`}
          >
            Connecting You to Trusted Hands
          </span>
        )}
      </span>
    </span>
  );

  if (!href) return content;

  return (
    <Link
      href={href}
      className="relative z-10 inline-flex shrink-0 items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
      aria-label="HandyNG home"
    >
      {content}
    </Link>
  );
}
