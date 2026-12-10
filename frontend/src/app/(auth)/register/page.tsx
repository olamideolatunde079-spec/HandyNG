'use client';

import { useState, useEffect, FormEvent, Suspense } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Alert from '@/components/ui/Alert';
import { LoadingState } from '@/components/ui/LoadingState';
import { CheckIcon, EyeIcon, EyeOffIcon, MailIcon } from '@/components/ui/Icons';

// ── Types ──────────────────────────────────────────────────────

interface FormFields {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  confirm_password: string;
  accept_terms: boolean;
}

type FormErrors = Partial<Record<keyof FormFields, string>>;

// ── Validation ─────────────────────────────────────────────────

function validate(fields: FormFields): FormErrors {
  const errors: FormErrors = {};

  if (!fields.first_name.trim()) errors.first_name = 'First name is required';
  if (!fields.last_name.trim()) errors.last_name = 'Last name is required';

  if (!fields.email.trim()) {
    errors.email = 'Email is required';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) {
    errors.email = 'Enter a valid email address';
  }

  if (!fields.password) {
    errors.password = 'Password is required';
  } else if (fields.password.length < 8) {
    errors.password = 'Password must be at least 8 characters';
  } else if (!/[A-Z]/.test(fields.password)) {
    errors.password = 'Password must contain at least one uppercase letter';
  } else if (!/[0-9]/.test(fields.password)) {
    errors.password = 'Password must contain at least one number';
  }

  if (!fields.confirm_password) {
    errors.confirm_password = 'Please confirm your password';
  } else if (fields.confirm_password !== fields.password) {
    errors.confirm_password = 'Passwords do not match';
  }

  if (!fields.accept_terms) {
    errors.accept_terms = 'You must accept the Terms and Conditions to create an account';
  }

  return errors;
}

// ── Inner Form ─────────────────────────────────────────────────

function RegisterForm() {
  const router = useRouter();
  const { user, profile, signUp } = useAuth();

  useEffect(() => {
    if (user && profile) {
      router.replace(profile.role === 'admin' ? '/admin' : '/dashboard');
    }
  }, [user, profile, router]);

  const [fields, setFields] = useState<FormFields>({
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    confirm_password: '',
    accept_terms: false,
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [successMode, setSuccessMode] = useState<'session' | 'confirm_email' | null>(null);
  const [apiError, setApiError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  function setText(key: Exclude<keyof FormFields, 'accept_terms'>) {
    return (e: React.ChangeEvent<HTMLInputElement>) => {
      setFields((prev) => ({ ...prev, [key]: e.target.value }));
      if (errors[key]) {
        setErrors((prev) => ({ ...prev, [key]: undefined }));
      }
    };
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
      const { error, requiresEmailConfirmation } = await signUp(
        fields.email.trim(),
        fields.password,
        {
          first_name: fields.first_name.trim(),
          last_name: fields.last_name.trim(),
        }
      );

      if (error) {
        setApiError(error.message);
        return;
      }

      if (requiresEmailConfirmation) {
        setSuccessMode('confirm_email');
        return;
      }

      setSuccessMode('session');
      router.push('/onboarding');
    } catch {
      setApiError('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  // ── Email Confirmation Required ─────────────────────────────

  if (successMode === 'confirm_email') {
    return (
      <div className="rounded-2xl bg-surface border border-line shadow-card p-6 sm:p-8 text-center">
        <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-brand-light text-brand">
          <MailIcon size={26} />
        </span>

        <h1 className="text-xl font-bold text-ink">Check your email to continue</h1>

        <p className="mt-3 text-sm text-ink-secondary leading-relaxed">
          Your HandyNG account has been created for{' '}
          <span className="font-medium text-ink">{fields.email.trim()}</span> with{' '}
          <span className="font-medium text-ink">Find Services</span> enabled automatically.
          Confirm your email address, then log in to choose any additional capabilities.
        </p>

        <div className="mt-6 flex flex-col gap-3">
          <Link
            href={`/login?registered=1&redirect=${encodeURIComponent('/onboarding')}`}
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover transition-colors"
          >
            Continue to login
          </Link>
        </div>
      </div>
    );
  }

  // ── Immediate Session Success ───────────────────────────────

  if (successMode === 'session') {
    return (
      <div className="rounded-2xl bg-surface border border-line shadow-card p-8 text-center">
        <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-brand-light text-brand">
          <CheckIcon size={26} />
        </span>

        <h1 className="text-xl font-bold text-ink">Account created!</h1>

        <p className="mt-3 text-sm text-ink-secondary leading-relaxed">
          Your account is ready with Find Services active. Taking you to capability setup…
        </p>

        <div className="mt-5">
          <Link
            href="/onboarding"
            className="text-sm font-semibold text-brand hover:underline"
          >
            Go to onboarding &rarr;
          </Link>
        </div>
      </div>
    );
  }

  // ── Registration Form ───────────────────────────────────────

  return (
    <div className="rounded-2xl bg-surface border border-line shadow-card p-6 sm:p-8">
      {/* Header */}
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-bold text-ink">Create your HandyNG account</h1>
        <p className="mt-1.5 text-sm text-ink-secondary">
          One account gives you access to find services, offer skills, explore jobs, hire workers,
          or participate as a business.
        </p>
        <p className="mt-2 text-sm text-ink-muted">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-brand hover:underline">
            Log in
          </Link>
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {apiError && <Alert variant="error">{apiError}</Alert>}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            label="First name"
            type="text"
            autoComplete="given-name"
            required
            value={fields.first_name}
            onChange={setText('first_name')}
            error={errors.first_name}
          />

          <Input
            label="Last name"
            type="text"
            autoComplete="family-name"
            required
            value={fields.last_name}
            onChange={setText('last_name')}
            error={errors.last_name}
          />
        </div>

        <Input
          label="Email address"
          type="email"
          autoComplete="email"
          required
          value={fields.email}
          onChange={setText('email')}
          error={errors.email}
        />

        <Input
          label="Password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          required
          value={fields.password}
          onChange={setText('password')}
          error={errors.password}
          hint="Min 8 characters, one uppercase letter, one number"
          rightElement={
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              title={showPassword ? 'Hide password' : 'Show password'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-secondary hover:bg-brand-light hover:text-brand transition-colors cursor-pointer touch-manipulation"
            >
              {showPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
            </button>
          }
        />

        <Input
          label="Confirm password"
          type={showConfirmPassword ? 'text' : 'password'}
          autoComplete="new-password"
          required
          value={fields.confirm_password}
          onChange={setText('confirm_password')}
          error={errors.confirm_password}
          rightElement={
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
              aria-pressed={showConfirmPassword}
              title={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-secondary hover:bg-brand-light hover:text-brand transition-colors cursor-pointer touch-manipulation"
            >
              {showConfirmPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
            </button>
          }
        />

        {/* Terms and conditions acceptance */}
        <div className="pt-1">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              id="accept-terms"
              type="checkbox"
              checked={fields.accept_terms}
              onChange={(e) => {
                const checked = e.target.checked;
                setFields((prev) => ({ ...prev, accept_terms: checked }));
                if (errors.accept_terms) {
                  setErrors((prev) => ({ ...prev, accept_terms: undefined }));
                }
              }}
              aria-invalid={!!errors.accept_terms}
              aria-describedby={errors.accept_terms ? 'accept-terms-error' : undefined}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-line-strong text-brand accent-brand focus:ring-brand/30"
            />
            <span className="text-xs leading-relaxed text-ink-secondary">
              I agree to HandyNG&apos;s{' '}
              <Link href="/how-it-works" className="font-medium text-brand hover:underline">
                marketplace guidelines
              </Link>{' '}
              and{' '}
              <Link href="/about" className="font-medium text-brand hover:underline">
                terms &amp; verification policies
              </Link>
              .
            </span>
          </label>
          {errors.accept_terms && (
            <p id="accept-terms-error" role="alert" className="mt-1.5 text-xs font-medium text-status-error">
              {errors.accept_terms}
            </p>
          )}
        </div>

        <Button type="submit" loading={submitting} size="lg" className="mt-2 w-full">
          Create account
        </Button>
      </form>
    </div>
  );
}

// ── Page ───────────────────────────────────────────────────────

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl bg-surface border border-line shadow-card p-6">
          <LoadingState label="Loading registration…" className="py-4" />
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
