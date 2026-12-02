'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import BrandLogo from '@/components/ui/BrandLogo';
import Button from '@/components/ui/Button';
import { CloseIcon, LogOutIcon, MenuIcon, UserIcon } from '@/components/ui/Icons';

const NAV_LINKS = [
  { href: '/services', label: 'Services' },
  { href: '/artisans', label: 'Find Artisans' },
  { href: '/how-it-works', label: 'How It Works' },
];

export default function PublicHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, initialized, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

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
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <BrandLogo href="/" />

        {/* Desktop navigation */}
        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== '/' && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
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
        <div className="hidden items-center gap-2.5 md:flex">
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
                className="inline-flex min-h-[40px] items-center justify-center rounded-xl px-4 py-2 text-sm font-medium text-ink-secondary hover:bg-canvas hover:text-ink transition-colors"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="inline-flex min-h-[40px] items-center justify-center rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-hover transition-colors"
              >
                Get started
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="public-mobile-menu"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-ink hover:bg-canvas transition-colors md:hidden"
        >
          {mobileOpen ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div
          id="public-mobile-menu"
          className="border-t border-line bg-surface px-4 pb-5 pt-3 md:hidden"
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
                  className="flex min-h-[44px] items-center justify-center rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover transition-colors"
                >
                  Get started free
                </Link>
                <Link
                  href="/login"
                  className="flex min-h-[44px] items-center justify-center rounded-xl border border-line-strong bg-surface px-4 py-2.5 text-sm font-medium text-ink hover:bg-canvas transition-colors"
                >
                  Log in
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
