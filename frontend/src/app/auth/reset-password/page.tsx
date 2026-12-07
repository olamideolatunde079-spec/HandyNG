'use client';

import { FormEvent, Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { getSupabaseClient } from '@/lib/supabase';
import { PublicHeader } from '@/components/layout';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Alert from '@/components/ui/Alert';
import { CheckIcon, EyeIcon, EyeOffIcon } from '@/components/ui/Icons';

function validatePasswords(password: string, confirmPassword: string) {
  const errors: { password?: string; confirmPassword?: string } = {};

  if (!password) {
    errors.password = 'New password is required';
  } else if (password.length < 8) {
    errors.password = 'Password must be at least 8 characters';
  } else if (!/[A-Z]/.test(password)) {
    errors.password = 'Password must contain at least one uppercase letter';
  } else if (!/[0-9]/.test(password)) {
    errors.password = 'Password must contain at least one number';
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your new password';
  } else if (confirmPassword !== password) {
    errors.confirmPassword = 'Passwords do not match';
  }

  return errors;
}

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [checkingSession, setCheckingSession] = useState(true);
  const [hasRecoverySession, setHasRecoverySession] = useState(false);
  const [sessionError, setSessionError] = useState('');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<{ password?: string; confirmPassword?: string }>({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    let active = true;
    const client = getSupabaseClient();

    const errorDescription = searchParams.get('error_description');
    if (errorDescription) {
      setSessionError(errorDescription);
      setCheckingSession(false);
      return;
    }

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === 'PASSWORD_RECOVERY' || (event === 'SIGNED_IN' && session)) {
        setHasRecoverySession(true);
        setCheckingSession(false);
      }
    });

    async function initRecovery() {
      try {
        const code = searchParams.get('code');
        const authWithExchange = client.auth as unknown as {
          exchangeCodeForSession?: (authCode: string) => Promise<{ error: { message: string } | null }>;
        };

        if (code && typeof authWithExchange.exchangeCodeForSession === 'function') {
          const { error } = await authWithExchange.exchangeCodeForSession(code);
          if (!active) return;
          if (error) {
            setSessionError(error.message);
            setCheckingSession(false);
            return;
          }
        }

        const { data, error } = await client.auth.getSession();
        if (!active) return;

        if (error) {
          setSessionError(error.message);
        } else if (data.session) {
          setHasRecoverySession(true);
        }
      } catch {
        if (active) {
          setSessionError('Unable to verify your password reset link.');
        }
      } finally {
        if (active) setCheckingSession(false);
      }
    }

    void initRecovery();

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [searchParams]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setApiError('');

    const fieldErrors = validatePasswords(password, confirmPassword);
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await getSupabaseClient().auth.updateUser({ password });
      if (error) {
        setApiError(error.message);
        return;
      }

      setCompleted(true);
      setTimeout(() => {
        router.push('/login');
      }, 2500);
    } catch {
      setApiError('Unable to update password. Please request a new reset link.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <PublicHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-md">
          {checkingSession ? (
            <div className="rounded-2xl bg-surface border border-line shadow-card p-8 text-center">
              <span className="mx-auto mb-3 block h-7 w-7 animate-spin rounded-full border-2 border-brand border-t-transparent" />
              <p className="text-sm text-ink-secondary">Verifying your reset link…</p>
            </div>
          ) : completed ? (
            <div className="rounded-2xl bg-surface border border-line shadow-card p-6 sm:p-8 text-center">
              <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-brand-light text-brand">
                <CheckIcon size={26} />
              </span>
              <h1 className="text-xl font-bold text-ink">Password updated</h1>
              <p className="mt-2.5 text-sm text-ink-secondary leading-relaxed">
                Your password has been changed successfully. You can now log in with your new
                password.
              </p>
              <div className="mt-6">
                <Link
                  href="/login"
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover transition-colors"
                >
                  Go to login
                </Link>
              </div>
            </div>
          ) : !hasRecoverySession ? (
            <div className="rounded-2xl bg-surface border border-line shadow-card p-6 sm:p-8">
              <h1 className="text-xl font-bold text-ink text-center">Reset link unavailable</h1>
              <div className="mt-4">
                <Alert variant="error">
                  {sessionError ||
                    'This password reset link is missing, invalid, or has expired. Please request a new reset link.'}
                </Alert>
              </div>
              <div className="mt-6 flex flex-col gap-3">
                <Link
                  href="/forgot-password"
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover transition-colors"
                >
                  Request a new reset link
                </Link>
                <Link
                  href="/login"
                  className="text-center text-sm font-semibold text-brand hover:underline"
                >
                  &larr; Back to login
                </Link>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-surface border border-line shadow-card p-6 sm:p-8">
              <div className="mb-6 text-center">
                <h1 className="text-2xl font-bold text-ink">Set a new password</h1>
                <p className="mt-1 text-sm text-ink-muted">
                  Choose a strong password for your HandyNG account.
                </p>
              </div>

              <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
                {apiError && <Alert variant="error">{apiError}</Alert>}

                <Input
                  label="New password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
                  }}
                  error={errors.password}
                  hint="Min 8 characters, one uppercase letter, one number"
                  rightElement={
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      aria-pressed={showPassword}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-secondary hover:bg-brand-light hover:text-brand transition-colors cursor-pointer touch-manipulation"
                    >
                      {showPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
                    </button>
                  }
                />

                <Input
                  label="Confirm new password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (errors.confirmPassword) {
                      setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                    }
                  }}
                  error={errors.confirmPassword}
                  rightElement={
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                      aria-pressed={showConfirmPassword}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-secondary hover:bg-brand-light hover:text-brand transition-colors cursor-pointer touch-manipulation"
                    >
                      {showConfirmPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
                    </button>
                  }
                />

                <Button type="submit" loading={submitting} size="lg" className="mt-2 w-full">
                  Update password
                </Button>
              </form>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-canvas flex items-center justify-center">
          <span className="h-7 w-7 animate-spin rounded-full border-2 border-brand border-t-transparent" />
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
