'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeftIcon } from './Icons';

export interface BackButtonProps {
  fallbackHref?: string;
  label?: string;
  className?: string;
}

export default function BackButton({
  fallbackHref = '/',
  label,
  className = '',
}: BackButtonProps) {
  const router = useRouter();

  function handleBack() {
    if (typeof window !== 'undefined') {
      const state = window.history.state as Record<string, unknown> | null;
      const historyIdx = typeof state?.idx === 'number' ? state.idx : null;
      const hasSameOriginReferrer =
        Boolean(document.referrer) &&
        document.referrer.startsWith(window.location.origin);
      // Next.js App Router attaches __NA or tree to history.state on SPA navigations
      const hasInAppState = Boolean(state && ('__NA' in state || 'tree' in state));

      if (
        (historyIdx !== null && historyIdx > 0) ||
        (historyIdx === null && window.history.length > 1 && (hasSameOriginReferrer || hasInAppState))
      ) {
        router.back();
        return;
      }
    }
    router.push(fallbackHref);
  }

  return (
    <button
      type="button"
      onClick={handleBack}
      aria-label="Go back to previous page"
      title="Go back"
      className={`inline-flex items-center justify-center rounded-xl border border-line bg-surface text-ink-secondary hover:bg-brand-light hover:text-brand hover:border-brand-border transition-colors cursor-pointer ${
        label ? 'min-h-[36px] gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium' : 'h-9 w-9'
      } ${className}`}
    >
      <ArrowLeftIcon size={17} />
      {label ? <span>{label}</span> : null}
    </button>
  );
}
