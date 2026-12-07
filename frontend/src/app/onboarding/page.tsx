'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthToken } from '@/hooks/useAuthToken';
import { PublicHeader } from '@/components/layout';
import Alert from '@/components/ui/Alert';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { LoadingState } from '@/components/ui/LoadingState';
import {
  ArrowRightIcon,
  BriefcaseIcon,
  BuildingIcon,
  CheckCircleIcon,
  CheckIcon,
  SearchIcon,
  UsersIcon,
  WrenchIcon,
} from '@/components/ui/Icons';
import {
  ADDITIONAL_CAPABILITY_IDS,
  CAPABILITY_DEFINITIONS,
  CapabilityId,
  getCapabilityDefinition,
} from '@/types/capabilities';
import { activateAccountCapabilities } from '@/services/capabilities';

function CapabilityIcon({ id }: { id: CapabilityId }) {
  switch (id) {
    case 'find_services':
      return <SearchIcon size={20} />;
    case 'offer_services':
      return <WrenchIcon size={20} />;
    case 'find_employment':
      return <BriefcaseIcon size={20} />;
    case 'hire_workers':
      return <UsersIcon size={20} />;
    case 'business':
      return <BuildingIcon size={20} />;
  }
}

export default function OnboardingPage() {
  const router = useRouter();
  const { initialized } = useRequireAuth();
  const { profile, capabilities } = useAuth();
  const token = useAuthToken();

  const [selected, setSelected] = useState<CapabilityId[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [unavailableMessage, setUnavailableMessage] = useState('');

  function toggleCapability(id: CapabilityId) {
    setUnavailableMessage('');
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleContinue() {
    setUnavailableMessage('');

    const newSelections = selected.filter((id) => !capabilities.includes(id));
    if (newSelections.length === 0) {
      router.push('/dashboard');
      return;
    }

    setSubmitting(true);
    try {
      const result = await activateAccountCapabilities(token, newSelections);
      if (result.unavailable) {
        setUnavailableMessage(result.message);
        return;
      }
      router.push('/dashboard');
    } finally {
      setSubmitting(false);
    }
  }

  if (!initialized) {
    return (
      <div className="min-h-screen bg-canvas flex flex-col">
        <PublicHeader />
        <main className="flex flex-1 items-center justify-center px-4">
          <LoadingState label="Preparing your onboarding…" />
        </main>
      </div>
    );
  }

  const defaultCap = getCapabilityDefinition('find_services');
  const additionalCaps = CAPABILITY_DEFINITIONS.filter((cap) =>
    ADDITIONAL_CAPABILITY_IDS.includes(cap.id)
  );

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <PublicHeader />

      <main className="flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <div className="mx-auto max-w-3xl space-y-6">
          {/* Intro */}
          <div className="space-y-2">
            <Badge variant="primary" size="md">
              Account Setup
            </Badge>
            <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Welcome{profile?.first_name ? `, ${profile.first_name}` : ''}! Choose how you want
              to use HandyNG
            </h1>
            <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
              One HandyNG account lets you participate in multiple ways across Jalingo, Taraba
              State, and Nigeria. You can select additional capabilities below or skip and manage
              them anytime from your dashboard.
            </p>
          </div>

          {/* Default active capability */}
          <Card padding="md" className="border-brand-border bg-brand-subtle/60">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand border border-brand-border">
                  <CapabilityIcon id={defaultCap.id} />
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-semibold text-ink">{defaultCap.title}</h2>
                    <Badge variant="primary" size="sm" icon={<CheckCircleIcon size={12} />}>
                      Active by default
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-ink-secondary leading-relaxed">
                    {defaultCap.description}
                  </p>
                </div>
              </div>
            </div>
          </Card>

          {/* Additional capabilities */}
          <div className="space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-muted">
                Additional capabilities (optional)
              </h2>
              <span className="text-xs text-ink-muted">Select all that apply</span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {additionalCaps.map((cap) => {
                const alreadyActive = capabilities.includes(cap.id);
                const isSelected = alreadyActive || selected.includes(cap.id);

                return (
                  <button
                    key={cap.id}
                    type="button"
                    disabled={alreadyActive}
                    onClick={() => toggleCapability(cap.id)}
                    aria-pressed={isSelected}
                    className={`group relative flex h-full flex-col rounded-2xl border-2 p-5 text-left transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-brand/25 ${
                      alreadyActive
                        ? 'border-brand-border bg-brand-subtle/50 cursor-default'
                        : isSelected
                          ? 'border-brand bg-surface shadow-card cursor-pointer'
                          : 'border-line bg-surface hover:border-brand-border hover:shadow-card cursor-pointer'
                    }`}
                  >
                    <div className="flex w-full items-start justify-between gap-3">
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                          isSelected
                            ? 'border-brand-border bg-brand-light text-brand'
                            : 'border-line bg-canvas text-ink-secondary group-hover:text-brand'
                        }`}
                      >
                        <CapabilityIcon id={cap.id} />
                      </span>

                      <span
                        aria-hidden="true"
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                          isSelected
                            ? 'border-brand bg-brand text-white'
                            : 'border-line-strong bg-surface'
                        }`}
                      >
                        {isSelected && <CheckIcon size={12} />}
                      </span>
                    </div>

                    <div className="mt-4 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold text-ink">{cap.title}</h3>
                        {alreadyActive && (
                          <Badge variant="primary" size="sm">
                            Active
                          </Badge>
                        )}
                      </div>
                      <p className="mt-1.5 text-sm text-ink-secondary leading-relaxed">
                        {cap.description}
                      </p>
                      <ul className="mt-3 space-y-1 text-xs text-ink-muted">
                        {cap.highlights.map((item) => (
                          <li key={item} className="flex items-start gap-1.5">
                            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brand" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {unavailableMessage && (
            <Alert variant="warning">
              <div className="space-y-2">
                <p className="font-medium text-ink">Capability activation not yet connected</p>
                <p className="text-sm text-ink-secondary">{unavailableMessage}</p>
                <div className="pt-1 flex flex-wrap gap-3">
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
                  >
                    <span>Continue to Dashboard with Find Services</span>
                    <ArrowRightIcon size={13} />
                  </Link>
                  <Link
                    href="/dashboard/capabilities"
                    className="text-xs font-semibold text-ink-secondary hover:text-ink hover:underline"
                  >
                    View Capability Management
                  </Link>
                </div>
              </div>
            </Alert>
          )}

          {/* Actions */}
          <Card padding="md">
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  href="/dashboard"
                  className="text-sm font-medium text-ink-secondary hover:text-ink transition-colors"
                >
                  Skip for now
                </Link>
                <Link
                  href="/dashboard/capabilities"
                  className="text-sm font-medium text-brand hover:underline"
                >
                  Manage capabilities later
                </Link>
              </div>

              <Button
                type="button"
                loading={submitting}
                onClick={handleContinue}
                rightIcon={<ArrowRightIcon size={16} />}
              >
                {selected.length > 0
                  ? `Continue with ${selected.length} selected`
                  : 'Continue to dashboard'}
              </Button>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
