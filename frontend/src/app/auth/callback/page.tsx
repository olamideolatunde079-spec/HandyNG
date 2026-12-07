'use client';

import { Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import type { User } from '@supabase/supabase-js';
import { getSupabaseClient } from '@/lib/supabase';
import type { UserRole } from '@/types/database';

function isInitialSignupConfirmation(user: User, hasSignupSignal: boolean): boolean {
  if (!hasSignupSignal) return false;

  const confirmedAt = user.email_confirmed_at ? Date.parse(user.email_confirmed_at) : NaN;
  const lastSignInAt = user.last_sign_in_at ? Date.parse(user.last_sign_in_at) : NaN;

  if (Number.isNaN(confirmedAt) || Number.isNaN(lastSignInAt)) {
    return true;
  }

  return Math.abs(lastSignInAt - confirmedAt) <= 120_000;
}

function CallbackHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    let active = true;

    async function resolveCallback() {
      const client = getSupabaseClient();

      const hashParams =
        typeof window !== 'undefined' && window.location.hash.startsWith('#')
          ? new URLSearchParams(window.location.hash.slice(1))
          : new URLSearchParams();

      const flowParam = searchParams.get('flow');
      const typeParam = searchParams.get('type') ?? hashParams.get('type');
      const code = searchParams.get('code');

      const hasSignupSignal =
        (flowParam === 'signup' || typeParam === 'signup') &&
        typeParam !== 'recovery' &&
        typeParam !== 'magiclink';

      if (code) {
        const authWithExchange = client.auth as unknown as {
          exchangeCodeForSession?: (
            authCode: string
          ) => Promise<{ error: { message: string } | null }>;
        };
        if (typeof authWithExchange.exchangeCodeForSession === 'function') {
          await authWithExchange.exchangeCodeForSession(code);
        }
      }

      const {
        data: { session },
      } = await client.auth.getSession();

      if (!active) return;

      if (!session) {
        router.replace('/login');
        return;
      }

      let verifiedRole: UserRole = 'customer';
      const { data: profileData } = await client
        .from('profiles')
        .select('role')
        .eq('user_id', session.user.id)
        .single();

      if (!active) return;

      if (profileData && typeof (profileData as { role?: unknown }).role === 'string') {
        const dbRole = (profileData as { role: UserRole }).role;
        if (dbRole === 'admin' || dbRole === 'artisan' || dbRole === 'customer') {
          verifiedRole = dbRole;
        }
      }

      if (verifiedRole === 'admin') {
        router.replace('/admin');
        return;
      }

      if (isInitialSignupConfirmation(session.user, hasSignupSignal)) {
        router.replace('/onboarding');
        return;
      }

      router.replace('/dashboard');
    }

    void resolveCallback();

    return () => {
      active = false;
    };
  }, [router, searchParams]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-canvas">
      <div className="text-center">
        <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand-light">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand border-t-transparent" />
        </span>
        <p className="text-sm text-ink-muted">Verifying your account…</p>
      </div>
    </div>
  );
}

/**
 * Handles Supabase email confirmation and auth callbacks.
 * Resolves the verified profile role from the database, sends admins to /admin,
 * routes newly confirmed signup accounts to /onboarding, and routes normal logins to /dashboard.
 */
export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-canvas">
          <div className="text-center">
            <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand-light">
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand border-t-transparent" />
            </span>
            <p className="text-sm text-ink-muted">Verifying your account…</p>
          </div>
        </div>
      }
    >
      <CallbackHandler />
    </Suspense>
  );
}
