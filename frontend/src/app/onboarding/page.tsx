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
  ArrowLeftIcon,
  ArrowRightIcon,
  BriefcaseIcon,
  BuildingIcon,
  CheckCircleIcon,
  CheckIcon,
  SearchIcon,
  ShieldCheckIcon,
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

const STEPS = [
  { id: 1, label: 'Welcome' },
  { id: 2, label: 'Choose capabilities' },
  { id: 3, label: 'Confirm' },
  { id: 4, label: 'Go to workspace' },
] as const;

export default function OnboardingPage() {
  const router = useRouter();
  const { initialized } = useRequireAuth();
  const { profile, capabilities } = useAuth();
  const token = useAuthToken();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selected, setSelected] = useState<CapabilityId[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [syncNotice, setSyncNotice] = useState('');

  function toggleCapability(id: CapabilityId) {
    setSyncNotice('');
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleConfirmSelection() {
    setSyncNotice('');
    const newSelections = selected.filter((id) => !capabilities.includes(id));

    if (newSelections.length > 0) {
      setSubmitting(true);
      try {
        const result = await activateAccountCapabilities(token, newSelections);
        if (result.unavailable) {
          setSyncNotice(result.message);
        }
      } finally {
        setSubmitting(false);
      }
    }

    setStep(4);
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
  const combinedActiveOrSelected = Array.from(
    new Set<CapabilityId>(['find_services', ...capabilities, ...selected])
  );
  const primaryNextRoute =
    selected.includes('offer_services')
      ? '/artisan/dashboard'
      : selected.includes('business')
        ? '/dashboard/business'
        : selected.includes('hire_workers')
          ? '/dashboard/hire'
          : selected.includes('find_employment')
            ? '/dashboard/jobs'
            : '/dashboard';

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <PublicHeader />

      <main className="flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <div className="mx-auto max-w-3xl space-y-6">
          {/* Progress header */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="primary" size="md">
                Step {step} of 4
              </Badge>
              <Link
                href="/dashboard"
                className="text-xs font-semibold text-ink-secondary hover:text-brand transition-colors"
              >
                Skip to dashboard &rarr;
              </Link>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {STEPS.map((item) => {
                const active = step === item.id;
                const complete = step > item.id;
                return (
                  <div key={item.id} className="space-y-1.5">
                    <div
                      className={`h-1.5 rounded-full transition-colors ${
                        complete || active ? 'bg-brand' : 'bg-line'
                      }`}
                    />
                    <p
                      className={`hidden text-xs sm:block ${
                        active
                          ? 'font-semibold text-brand'
                          : complete
                            ? 'font-medium text-ink'
                            : 'text-ink-muted'
                      }`}
                    >
                      {item.label}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Step 1: Welcome */}
          {step === 1 && (
            <Card padding="lg" className="space-y-6">
              <div className="space-y-3">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-light text-brand border border-brand-border">
                  <ShieldCheckIcon size={24} />
                </span>
                <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                  Welcome to HandyNG{profile?.first_name ? `, ${profile.first_name}` : ''}
                </h1>
                <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
                  Connecting You to Trusted Hands across Jalingo, Taraba State, and Nigeria.
                  Unlike platforms with separate accounts, one HandyNG account lets you find
                  services, offer your trade skills, explore local employment, hire workers, or
                  promote a business.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-line bg-canvas p-4">
                  <p className="text-sm font-semibold text-ink">One Account</p>
                  <p className="mt-1 text-xs text-ink-secondary">
                    Activate or preview multiple capabilities anytime without creating duplicate
                    accounts.
                  </p>
                </div>
                <div className="rounded-xl border border-line bg-canvas p-4">
                  <p className="text-sm font-semibold text-ink">Verified Providers</p>
                  <p className="mt-1 text-xs text-ink-secondary">
                    Service providers undergo manual identity verification before receiving a verified
                    badge.
                  </p>
                </div>
                <div className="rounded-xl border border-line bg-canvas p-4">
                  <p className="text-sm font-semibold text-ink">Taraba-First</p>
                  <p className="mt-1 text-xs text-ink-secondary">
                    Focused on trusted connections in Jalingo and surrounding communities across
                    Nigeria.
                  </p>
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
                <Link
                  href="/dashboard"
                  className="text-sm font-medium text-ink-secondary hover:text-ink transition-colors"
                >
                  Continue straight to dashboard
                </Link>
                <Button
                  type="button"
                  size="lg"
                  onClick={() => setStep(2)}
                  rightIcon={<ArrowRightIcon size={16} />}
                >
                  Choose what you want to do
                </Button>
              </div>
            </Card>
          )}

          {/* Step 2: 5 Capability Selection Cards */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                  What would you like to do on HandyNG?
                </h1>
                <p className="mt-1.5 text-sm text-ink-secondary">
                  Find Services is included automatically. Select any additional capabilities you
                  want to explore or enable.
                </p>
              </div>

              {/* A. Find Services (Default Card) */}
              <Card padding="md" className="border-2 border-brand-border bg-brand-subtle/60">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand border border-brand-border">
                      <CapabilityIcon id={defaultCap.id} />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-semibold text-ink">Find Services</h2>
                        <Badge variant="primary" size="sm" icon={<CheckCircleIcon size={12} />}>
                          Included on every account
                        </Badge>
                      </div>
                      <p className="mt-1 text-sm text-ink-secondary">
                        Find trusted local professionals for services you need.
                      </p>
                    </div>
                  </div>
                </div>
              </Card>

              {/* B - E Additional Capability Cards */}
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
                          <h3 className="text-base font-semibold text-ink">{cap.shortTitle}</h3>
                          {alreadyActive && (
                            <Badge variant="primary" size="sm">
                              Active
                            </Badge>
                          )}
                        </div>
                        <p className="mt-1.5 text-sm text-ink-secondary leading-relaxed">
                          {cap.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <Card padding="md">
                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <Button
                    type="button"
                    variant="ghost"
                    leftIcon={<ArrowLeftIcon size={16} />}
                    onClick={() => setStep(1)}
                  >
                    Back
                  </Button>
                  <div className="flex flex-wrap items-center gap-3">
                    <Link
                      href="/dashboard"
                      className="text-sm font-medium text-ink-secondary hover:text-ink"
                    >
                      Skip for now
                    </Link>
                    <Button
                      type="button"
                      onClick={() => setStep(3)}
                      rightIcon={<ArrowRightIcon size={16} />}
                    >
                      Review selection
                    </Button>
                  </div>
                </div>
              </Card>
            </div>
          )}

          {/* Step 3: Confirmation */}
          {step === 3 && (
            <Card padding="lg" className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-ink">
                  Confirm your HandyNG setup
                </h1>
                <p className="mt-1.5 text-sm text-ink-secondary">
                  Review your selected capabilities below before entering your workspace.
                </p>
              </div>

              <div className="space-y-3">
                {combinedActiveOrSelected.map((id) => {
                  const cap = getCapabilityDefinition(id);
                  const activeOnAccount = capabilities.includes(id);
                  return (
                    <div
                      key={id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-canvas p-4"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand">
                          <CapabilityIcon id={id} />
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-ink">{cap.title}</p>
                          <p className="text-xs text-ink-secondary">{cap.shortTitle}</p>
                        </div>
                      </div>
                      <Badge variant={activeOnAccount ? 'primary' : 'info'} size="sm">
                        {activeOnAccount ? 'Active on account' : 'Selected to explore'}
                      </Badge>
                    </div>
                  );
                })}
              </div>

              {selected.filter((id) => !capabilities.includes(id)).length > 0 && (
                <Alert variant="info">
                  Find Services and any existing provider status are active immediately. Additional
                  capability persistence awaits backend migration, and you can explore all chosen
                  workspaces right away from your dashboard.
                </Alert>
              )}

              <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
                <Button
                  type="button"
                  variant="ghost"
                  leftIcon={<ArrowLeftIcon size={16} />}
                  onClick={() => setStep(2)}
                >
                  Change selection
                </Button>
                <Button
                  type="button"
                  size="lg"
                  loading={submitting}
                  onClick={handleConfirmSelection}
                  rightIcon={<ArrowRightIcon size={16} />}
                >
                  Confirm &amp; continue
                </Button>
              </div>
            </Card>
          )}

          {/* Step 4: Route to Workspace */}
          {step === 4 && (
            <Card padding="lg" className="space-y-6">
              <div className="space-y-2">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-status-success-bg text-status-success">
                  <CheckCircleIcon size={24} />
                </span>
                <h1 className="text-2xl font-bold tracking-tight text-ink">
                  Your HandyNG workspace is ready
                </h1>
                <p className="text-sm text-ink-secondary">
                  Choose a workspace below to get started, or head directly to your primary account
                  hub.
                </p>
              </div>

              {syncNotice && <Alert variant="info">{syncNotice}</Alert>}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {combinedActiveOrSelected.map((id) => {
                  const cap = getCapabilityDefinition(id);
                  if (!cap.workspaceHref) return null;
                  return (
                    <Link
                      key={id}
                      href={cap.workspaceHref}
                      className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface p-4 hover:border-brand-border hover:shadow-card transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand">
                          <CapabilityIcon id={id} />
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-ink">{cap.shortTitle}</p>
                          <p className="text-xs text-ink-muted">{cap.workspaceLabel}</p>
                        </div>
                      </div>
                      <ArrowRightIcon size={16} className="text-brand" />
                    </Link>
                  );
                })}
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
                <Link
                  href="/dashboard/capabilities"
                  className="text-sm font-medium text-brand hover:underline"
                >
                  Manage capabilities anytime
                </Link>
                <Button
                  type="button"
                  size="lg"
                  onClick={() => router.push(primaryNextRoute)}
                  rightIcon={<ArrowRightIcon size={16} />}
                >
                  Open primary workspace
                </Button>
              </div>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
