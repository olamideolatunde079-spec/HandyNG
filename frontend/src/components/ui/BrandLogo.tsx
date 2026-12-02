import Link from 'next/link';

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
  const markSize = size === 'sm' ? 28 : 34;

  const content = (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={markSize}
        height={markSize}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="36"
          height="36"
          rx="9"
          fill={isInverse ? '#FFFFFF' : '#245C43'}
        />
        <path
          d="M11 10V26M25 10V26M11 18H25"
          stroke={isInverse ? '#245C43' : '#FFFFFF'}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <circle
          cx="25"
          cy="11"
          r="2.5"
          fill={isInverse ? '#27834A' : '#A7D7BE'}
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`font-bold tracking-tight ${
            size === 'sm' ? 'text-lg' : 'text-xl'
          } ${isInverse ? 'text-white' : 'text-ink'}`}
        >
          Handy<span className={isInverse ? 'text-emerald-200' : 'text-brand'}>NG</span>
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
      className="inline-flex items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
      aria-label="HandyNG home"
    >
      {content}
    </Link>
  );
}
