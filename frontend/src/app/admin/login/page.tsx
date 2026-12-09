'use client';

import { useEffect, useState, FormEvent, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { getSupabaseClient } from '@/lib/supabase';
import BrandLogo from '@/components/ui/BrandLogo';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Alert from '@/components/ui/Alert';
import { EyeIcon, EyeOffIcon, LockIcon, ShieldCheckIcon } from '@/components/ui/Icons';

function getSafeAdminRedirect(rawRedirect: string | null): string {
  if (!rawRedirect) return '/admin/dashboard';
  const trimmed = rawRedirect.trim();
  if (!trimmed.startsWith('/admin') || trimmed.startsWith('//') || trimmed.startsWith('/admin/login')) {
    return '/admin/dashboard';
  }
  return trimmed;
}

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, profile, initialized, signIn, signOut } = useAuth();

  const redirectTarget = getSafeAdminRedirect(searchParams.get('redirect'));

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');

  useEffect(() => {
    if (!initialized || !user || !profile) return;
    if (profile.role === 'admin') {
      router.replace(redirectTarget);
    }
  }, [initialized, user, profile, redirectTarget, router]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setApiError('');

    if (!email.trim() || !password) {
      setApiError('Enter your administrator email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await signIn(email.trim(), password);
      if (error) {
        setApiError('Invalid administrator credentials. Check your email and password.');
        return;
      }

      const client = getSupabaseClient();
      const {
        data: { session },
      } = await client.auth.getSession();

      if (!session?.user?.id) {
        setApiError('Authentication session could not be established.');
        return;
      }

      const { data: profileRow } = await client
        .from('profiles')
        .select('role')
        .eq('user_id', session.user.id)
        .single();

      const role = (profileRow as { role?: string } | null)?.role;

      if (role !== 'admin') {
        await signOut();
        setApiError(
          'This account does not have administrator privileges. Sign in with an assigned HandyNG administrator account.'
        );
        return;
      }

      router.replace(redirectTarget);
    } catch {
      setApiError('Unable to verify administrator credentials right now.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-canvas flex flex-col justify-between px-4 py-8 sm:px-6">
      <div className="mx-auto flex w-full max-w-md items-center justify-between">
        <BrandLogo />
        <Link
          href="/"
          className="text-xs font-medium text-ink-secondary hover:text-brand transition-colors"
        >
          Back to HandyNG
        </Link>
      </div>

      <main className="mx-auto my-auto w-full max-w-md py-8">
        <div className="rounded-2xl border border-line bg-surface p-6 shadow-card sm:p-8">
          <div className="mb-6 text-center">
            <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-ink text-white">
              <ShieldCheckIcon size={22} />
            </span>
            <h1 className="text-xl font-bold text-ink sm:text-2xl">Administrator Sign In</h1>
            <p className="mt-1.5 text-sm text-ink-secondary">
              Restricted access for assigned HandyNG platform administrators.
            </p>
          </div>

          {user && profile && profile.role !== 'admin' && (
            <Alert variant="warning" className="mb-5">
              You are currently signed in as a standard HandyNG account. Signing in below requires
              an assigned administrator account.
            </Alert>
          )}

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            {apiError && <Alert variant="error">{apiError}</Alert>}

            <Input
              label="Administrator email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <div className="flex flex-col gap-1.5">
              <label htmlFor="admin-password" className="text-sm font-medium text-ink">
                Password <span className="text-status-error">*</span>
              </label>
              <div className="relative flex items-center">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-line bg-surface pl-3.5 pr-12 py-2.5 text-sm text-ink placeholder:text-ink-muted hover:border-line-strong focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 [&::-ms-reveal]:hidden [&::-ms-clear]:hidden"
                />
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink-secondary hover:bg-brand-light hover:text-brand transition-colors"
                >
                  {showPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
                </button>
              </div>
            </div>

            <Button type="submit" loading={submitting} size="lg" className="mt-2 w-full">
              Sign in to Admin Console
            </Button>
          </form>

          <div className="mt-6 flex items-center justify-center gap-2 border-t border-line pt-4 text-xs text-ink-muted">
            <LockIcon size={13} />
            <span>Admin accounts are assigned internally. Public registration is disabled.</span>
          </div>
        </div>
      </main>

      <footer className="text-center text-xs text-ink-muted">
        HandyNG Operations &middot; Jalingo, Taraba State &amp; Nigeria
      </footer>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-canvas">
          <span className="h-6 w-6 animate-spin rounded-full border-2 border-brand border-t-transparent" />
        </div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}
