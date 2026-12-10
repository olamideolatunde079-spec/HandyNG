'use client';

import { useState, useEffect, FormEvent, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { getSupabaseClient } from '@/lib/supabase';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Alert from '@/components/ui/Alert';
import { LoadingState } from '@/components/ui/LoadingState';
import { EyeIcon, EyeOffIcon } from '@/components/ui/Icons';

// ── Types ──────────────────────────────────────────────────────

interface FormFields {
  email: string;
  password: string;
}

type FormErrors = Partial<Record<keyof FormFields, string>>;

// ── Redirect Safety ────────────────────────────────────────────

function getSafeRedirectPath(rawRedirect: string | null, fallback: string): string {
  if (!rawRedirect) return fallback;

  const trimmed = rawRedirect.trim();
  if (
    !trimmed ||
    /[\x00-\x1f\x7f\\]/.test(trimmed) ||
    !trimmed.startsWith('/') ||
    trimmed.startsWith('//')
  ) {
    return fallback;
  }

  try {
    const parsed = new URL(trimmed, 'https://handyng.local');
    if (parsed.origin !== 'https://handyng.local') {
      return fallback;
    }

    const normalized = `${parsed.pathname}${parsed.search}${parsed.hash}`;
    if (!normalized.startsWith('/') || normalized.startsWith('//')) {
      return fallback;
    }

    return normalized;
  } catch {
    return fallback;
  }
}

// ── Validation ─────────────────────────────────────────────────

function validate(fields: FormFields): FormErrors {
  const errors: FormErrors = {};
  if (!fields.email.trim()) {
    errors.email = 'Email is required';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) {
    errors.email = 'Enter a valid email address';
  }
  if (!fields.password) errors.password = 'Password is required';
  return errors;
}

// ── Inner form — uses useSearchParams, must be inside Suspense ──

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, profile, signIn } = useAuth();

  useEffect(() => {
    if (user && profile) {
      router.replace(profile.role === 'admin' ? '/admin' : '/dashboard');
    }
  }, [user, profile, router]);

  const justRegistered = searchParams.get('registered') === '1';
  const requestedRedirect = searchParams.get('redirect');

  const [fields, setFields] = useState<FormFields>({ email: '', password: '' });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  function set(key: keyof FormFields) {
    return (e: React.ChangeEvent<HTMLInputElement>) => {
      setFields((prev) => ({ ...prev, [key]: e.target.value }));
      if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
    };
  }

  async function resolveDefaultDestination(): Promise<string> {
    try {
      const client = getSupabaseClient();
      const {
        data: { session },
      } = await client.auth.getSession();

      if (!session?.user?.id) {
        return '/dashboard';
      }

      const { data } = await client
        .from('profiles')
        .select('role')
        .eq('user_id', session.user.id)
        .single();

      if (data && (data as { role?: string }).role === 'admin') {
        return '/admin';
      }
    } catch {
      // Fall back to the unified account dashboard if profile lookup fails
    }

    return '/dashboard';
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setApiError('');

    const fieldErrors = validate(fields);
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await signIn(fields.email, fields.password);

      if (error) {
        if (error.message.toLowerCase().includes('email not confirmed')) {
          setApiError('Please confirm your email before logging in. Check your inbox.');
        } else if (
          error.message.toLowerCase().includes('invalid login') ||
          error.message.toLowerCase().includes('invalid credentials')
        ) {
          setApiError('Incorrect email or password. Please try again.');
        } else {
          setApiError(error.message);
        }
        return;
      }

      // Use a validated internal redirect target when present; otherwise route to the
      // role-aware dashboard (/admin for administrators, /dashboard for all other accounts).
      const fallbackDestination = await resolveDefaultDestination();
      const destination = getSafeRedirectPath(requestedRedirect, fallbackDestination);
      router.push(destination);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-2xl bg-surface border border-line shadow-card p-6 sm:p-8">
      {/* Header */}
      <div className="mb-7 text-center">
        <h1 className="text-2xl font-bold text-ink">Welcome back</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Don&apos;t have an account?{' '}
          <Link href="/register" className="font-semibold text-brand hover:underline">
            Sign up free
          </Link>
        </p>
      </div>

      {justRegistered && (
        <Alert variant="success" className="mb-5">
          Account created! Check your email to confirm your address, then log in.
        </Alert>
      )}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {apiError && <Alert variant="error">{apiError}</Alert>}

        <Input
          label="Email address"
          type="email"
          autoComplete="email"
          required
          value={fields.email}
          onChange={set('email')}
          error={errors.email}
        />

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="password" className="text-sm font-medium text-ink">
              Password <span className="text-status-error">*</span>
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-brand hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative flex items-center">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={fields.password}
              onChange={set('password')}
              aria-describedby={errors.password ? 'password-error' : undefined}
              aria-invalid={!!errors.password}
              className={`w-full min-h-[44px] rounded-xl border pl-3.5 pr-12 py-2.5 text-sm text-ink placeholder:text-ink-muted
                transition-colors duration-150 focus:outline-none focus:ring-2
                [&::-ms-reveal]:hidden [&::-ms-clear]:hidden
                ${
                  errors.password
                    ? 'border-status-error bg-status-error-bg/40 focus:border-status-error focus:ring-status-error/15'
                    : 'border-line bg-surface hover:border-line-strong focus:border-brand focus:ring-brand/15'
                }`}
            />
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              title={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2 z-10 inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink-secondary hover:bg-brand-light hover:text-brand transition-colors cursor-pointer touch-manipulation"
            >
              {showPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
            </button>
          </div>
          {errors.password && (
            <p id="password-error" role="alert" className="text-xs font-medium text-status-error">
              {errors.password}
            </p>
          )}
        </div>

        <Button type="submit" loading={submitting} size="lg" className="mt-2 w-full">
          Log in
        </Button>
      </form>
    </div>
  );
}

// ── Page — wraps LoginForm in Suspense (required for useSearchParams) ──

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl bg-surface border border-line shadow-card p-6">
          <LoadingState label="Loading login…" className="py-4" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
