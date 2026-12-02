'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import BrandLogo from '@/components/ui/BrandLogo';
import BackButton from '@/components/ui/BackButton';
import Button from '@/components/ui/Button';
import { CloseIcon, LogOutIcon, MenuIcon, UserIcon } from '@/components/ui/Icons';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/services', label: 'Services' },
  { href: '/artisans', label: 'Artisans' },
  { href: '/how-it-works', label: 'How It Works' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

export default function PublicHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, initialized, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHomePage = pathname === '/';

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setMobileOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const role = profile?.role ?? (user?.user_metadata?.role as string | undefined);
  const dashboardHref =
    role === 'admin'
      ? '/admin/verification'
      : role === 'artisan'
        ? '/artisan/dashboard'
        : '/dashboard';

  async function handleSignOut() {
    await signOut();
    setMobileOpen(false);
    router.push('/');
  }

  return (
    <>
      {mobileOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-ink/40 lg:hidden"
        />
      )}

      <header className="sticky top-0 z-50 border-b border-line bg-surface">
        <div className="relative mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-1.5 sm:px-6 sm:py-2">
          <BrandLogo href="/" />

          {/* Desktop navigation */}
          <nav aria-label="Main navigation" className="hidden items-center gap-0.5 lg:flex">
            {NAV_LINKS.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== '/' && pathname.startsWith(`${item.href}/`));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-brand-light text-brand font-semibold'
                      : 'text-ink-secondary hover:bg-canvas hover:text-ink'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop actions */}
          <div className="hidden items-center gap-2 lg:flex">
            {initialized && user ? (
              <>
                <Link
                  href={dashboardHref}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-line bg-canvas px-3.5 py-2 text-sm font-medium text-ink hover:border-brand-border hover:bg-brand-subtle transition-colors"
                >
                  <UserIcon size={16} className="text-brand" />
                  <span>{profile ? profile.first_name : 'Dashboard'}</span>
                </Link>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleSignOut}
                  leftIcon={<LogOutIcon size={16} />}
                >
                  Sign out
                </Button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="inline-flex min-h-[40px] items-center justify-center rounded-xl px-3.5 py-2 text-sm font-medium text-ink-secondary hover:bg-canvas hover:text-ink transition-colors whitespace-nowrap"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  className="inline-flex min-h-[40px] items-center justify-center rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-hover transition-colors whitespace-nowrap"
                >
                  Get started
                </Link>
              </>
            )}
          </div>

          {/* Mobile / tablet menu button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setMobileOpen((prev) => !prev);
            }}
            aria-expanded={mobileOpen}
            aria-controls="public-mobile-menu"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="relative z-20 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line-strong bg-canvas text-ink hover:bg-brand-light hover:border-brand-border active:bg-brand-light transition-colors cursor-pointer touch-manipulation lg:hidden"
          >
            {mobileOpen ? <CloseIcon size={22} /> : <MenuIcon size={22} />}
          </button>
        </div>

        {/* Mobile / tablet navigation drawer (rendered directly inside sticky header so it is never clipped or offset) */}
        {mobileOpen && (
          <div
            id="public-mobile-menu"
            role="dialog"
            aria-label="Mobile navigation menu"
            className="border-t border-line bg-surface px-4 pb-5 pt-3 shadow-elevated max-h-[calc(100dvh-5rem)] overflow-y-auto lg:hidden"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => {
                const active =
                  pathname === item.href ||
                  (item.href !== '/' && pathname.startsWith(`${item.href}/`));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex min-h-[44px] items-center rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-brand-light text-brand font-semibold'
                        : 'text-ink-secondary hover:bg-canvas hover:text-ink'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-4 flex flex-col gap-2.5 border-t border-line pt-4">
              {initialized && user ? (
                <>
                  <Link
                    href={dashboardHref}
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover transition-colors"
                  >
                    <UserIcon size={16} />
                    <span>Go to Dashboard</span>
                  </Link>
                  <Button type="button" variant="outline" fullWidth onClick={handleSignOut}>
                    Sign out
                  </Button>
                </>
              ) : (
                <>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center justify-center rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover transition-colors"
                  >
                    Get started free
                  </Link>
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center justify-center rounded-xl border border-line-strong bg-surface px-4 py-2.5 text-sm font-medium text-ink hover:bg-canvas transition-colors"
                  >
                    Log in
                  </Link>
                </>
              )}
            </div>
          </div>
        )}

        {/* Sub-page Back arrow strip (arrow icon only, no Home link) */}
        {!isHomePage && (
          <div className="border-t border-line/80 bg-canvas/75">
            <div className="mx-auto flex max-w-6xl items-center px-4 py-1.5 sm:px-6">
              <BackButton fallbackHref="/" />
            </div>
          </div>
        )}
      </header>
    </>
  );
}
