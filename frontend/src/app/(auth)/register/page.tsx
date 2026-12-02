
'use client';

import { useState, FormEvent, Suspense, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/database';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Alert from '@/components/ui/Alert';
import { CheckIcon, EyeIcon, EyeOffIcon } from '@/components/ui/Icons';

// ── Types ──────────────────────────────────────────────────────

interface FormFields {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  confirm_password: string;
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

  return errors;
}

// ── Inner Form ─────────────────────────────────────────────────

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signUp } = useAuth();

  const initialRoleParam = searchParams.get('role');
  const [role, setRole] = useState<UserRole>(
    initialRoleParam === 'artisan' ? 'artisan' : 'customer'
  );

  useEffect(() => {
    if (initialRoleParam === 'artisan' || initialRoleParam === 'customer') {
      setRole(initialRoleParam);
    }
  }, [initialRoleParam]);

  const [fields, setFields] = useState<FormFields>({
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    confirm_password: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [apiError, setApiError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  function set(key: keyof FormFields) {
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
          role,
        }
      );

      if (error) {
        setApiError(error.message);
        return;
      }

      if (requiresEmailConfirmation) {
        setApiError(
          'Email confirmation is still enabled in Supabase. Please disable Confirm email in your Supabase Email settings and try again.'
        );
        return;
      }

      setSuccess(true);

      setTimeout(() => {
        router.push('/login?registered=1');
      }, 2500);
    } catch {
      setApiError('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  // ── Registration Success ────────────────────────────────────

  if (success) {
    return (
      <div className="rounded-2xl bg-surface border border-line shadow-card p-8 text-center">
        <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-brand-light text-2xl text-brand">
          <CheckIcon size={26} />
        </span>

        <h1 className="text-xl font-bold text-ink">
          Account created successfully!
        </h1>

        <p className="mt-3 text-sm text-ink-secondary leading-relaxed">
          Your {role} account is ready. You can now log in using your registered
          email address and password.
        </p>

        <p className="mt-4 text-xs text-ink-muted">
          Redirecting to login…
        </p>
      </div>
    );
  }

  // ── Registration Form ───────────────────────────────────────

  return (
    <div className="rounded-2xl bg-surface border border-line shadow-card p-6 sm:p-8">
      {/* Header */}
      <div className="mb-7 text-center">
        <h1 className="text-2xl font-bold text-ink">
          Create your account
        </h1>

        <p className="mt-1 text-sm text-ink-muted">
          Already have one?{' '}
          <Link
            href="/login"
            className="font-semibold text-brand hover:underline"
          >
            Log in
          </Link>
        </p>
      </div>

      {/* Role Selector */}
      <div className="mb-6">
        <p className="mb-3 text-sm font-medium text-ink">
          I want to…
        </p>

        <div className="grid grid-cols-2 gap-3">
          {(
            [
              {
                value: 'customer',
                label: 'Find artisans',
                desc: 'Book skilled services',
              },
              {
                value: 'artisan',
                label: 'Offer services',
                desc: 'Grow my business',
              },
            ] as { value: UserRole; label: string; desc: string }[]
          ).map((opt) => {
            const isSelected = role === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setRole(opt.value)}
                aria-pressed={isSelected}
                className={`group relative rounded-xl border-2 p-4 text-left transition-all duration-150 cursor-pointer select-none focus:outline-none focus:ring-2 focus:ring-brand/25 ${
                  isSelected
                    ? 'border-brand bg-brand-light ring-1 ring-brand shadow-card'
                    : 'border-line bg-surface hover:border-brand hover:bg-brand-light/50 hover:shadow-card'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full border transition-colors ${
                    isSelected
                      ? 'border-brand bg-brand text-white'
                      : 'border-line-strong bg-surface group-hover:border-brand group-hover:bg-brand-subtle'
                  }`}
                >
                  {isSelected && <CheckIcon size={12} />}
                </span>

                <span className="pointer-events-none block pr-6 text-sm font-semibold text-ink group-hover:text-brand transition-colors">
                  {opt.label}
                </span>

                <span className="pointer-events-none mt-0.5 block text-xs text-ink-secondary">
                  {opt.desc}
                </span>
              </button>
            );
          })}
        </div>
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
            onChange={set('first_name')}
            error={errors.first_name}
          />

          <Input
            label="Last name"
            type="text"
            autoComplete="family-name"
            required
            value={fields.last_name}
            onChange={set('last_name')}
            error={errors.last_name}
          />
        </div>

        <Input
          label="Email address"
          type="email"
          autoComplete="email"
          required
          value={fields.email}
          onChange={set('email')}
          error={errors.email}
        />

        <Input
          label="Password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          required
          value={fields.password}
          onChange={set('password')}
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
          onChange={set('confirm_password')}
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

        <Button
          type="submit"
          loading={submitting}
          size="lg"
          className="mt-2 w-full"
        >
          {role === 'artisan' ? 'Create artisan account' : 'Create account'}
        </Button>
      </form>

      {/* Terms and Privacy */}
      <p className="mt-6 text-center text-xs text-ink-muted">
        By signing up, you agree to HandyNG&apos;s marketplace guidelines and verification policies.
      </p>
    </div>
  );
}

// ── Page ───────────────────────────────────────────────────────

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl bg-surface border border-line shadow-card p-8 flex justify-center">
          <span className="h-6 w-6 animate-spin rounded-full border-2 border-brand border-t-transparent" />
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
