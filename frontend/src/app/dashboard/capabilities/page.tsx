'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthToken } from '@/hooks/useAuthToken';
import { CustomerDashboardLayout } from '@/components/layout';
import {
  Alert,
  Button,
  CapabilityCard,
  Card,
  ConfirmDialog,
  LoadingState,
  useToast,
} from '@/components/ui';
import {
  ArrowRightIcon,
  BriefcaseIcon,
  BuildingIcon,
  SearchIcon,
  UsersIcon,
  WrenchIcon,
} from '@/components/ui/Icons';
import { CAPABILITY_DEFINITIONS, CapabilityId } from '@/types/capabilities';
import {
  activateAccountCapabilities,
  deactivateAccountCapability,
  getAccountCapabilities,
} from '@/services/capabilities';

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

function CapabilitiesContent() {
  const searchParams = useSearchParams();
  const enableTarget = searchParams.get('enable') as CapabilityId | null;

  const { initialized } = useRequireAuth();
  const { profile, loading: authLoading, refreshProfile } = useAuth();
  const token = useAuthToken();
  const { showToast } = useToast();

  const [busyId, setBusyId] = useState<CapabilityId | null>(null);
  const [actionNotice, setActionNotice] = useState('');
  const [actionError, setActionError] = useState('');
  const [confirmDeactivate, setConfirmDeactivate] = useState<CapabilityId | null>(null);

  const capabilityState = getAccountCapabilities(profile);
  const activeSet = new Set<CapabilityId>(capabilityState.activeCapabilities);
  const offerServicesActive = activeSet.has('offer_services');

  async function handleActivate(id: CapabilityId) {
    setActionNotice('');
    setActionError('');
    setBusyId(id);
    try {
      const result = await activateAccountCapabilities(token, [id], profile?.user_id);
      if (!result.ok) {
        setActionError(result.message);
        showToast({ message: result.message, variant: 'error' });
        return;
      }
      await refreshProfile();
      const successMessage =
        id === 'offer_services'
          ? 'Offer Services enabled! You can now post services in Provider Studio and receive customer requests.'
          : result.message;
      setActionNotice(successMessage);
      showToast({ message: successMessage, variant: 'success' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to activate capability.';
      setActionError(msg);
      showToast({ message: msg, variant: 'error' });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeactivate() {
    if (!confirmDeactivate) return;
    setActionNotice('');
    setActionError('');
    setBusyId(confirmDeactivate);
    try {
      const result = await deactivateAccountCapability(
        token,
        confirmDeactivate,
        profile?.user_id
      );
      if (!result.ok) {
        setActionError(result.message);
        showToast({ message: result.message, variant: 'error' });
        return;
      }
      await refreshProfile();
      setActionNotice(result.message);
      showToast({ message: result.message, variant: 'success' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to deactivate capability.';
      setActionError(msg);
      showToast({ message: msg, variant: 'error' });
    } finally {
      setBusyId(null);
      setConfirmDeactivate(null);
    }
  }

  const targetCap = confirmDeactivate
    ? CAPABILITY_DEFINITIONS.find((c) => c.id === confirmDeactivate)
    : null;

  return (
    <CustomerDashboardLayout
      title="Account Capabilities"
      subtitle="Activate or manage capabilities on your single HandyNG account"
    >
      {!initialized || authLoading || !profile ? (
        <LoadingState label="Loading your account capabilities…" />
      ) : (
        <div className="space-y-6">
          {enableTarget === 'offer_services' && !offerServicesActive && (
            <Card padding="md" className="border-brand-border bg-brand-subtle/60">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <h2 className="text-base font-semibold text-ink">
                    Ready to offer your trade or service on HandyNG?
                  </h2>
                  <p className="text-sm text-ink-secondary">
                    Enable <strong>Offer Services</strong> to unlock Provider Studio, post what
                    services you offer, set your pricing, and receive incoming requests from
                    customers.
                  </p>
                </div>
                <Button
                  type="button"
                  loading={busyId === 'offer_services'}
                  onClick={() => void handleActivate('offer_services')}
                  rightIcon={<ArrowRightIcon size={15} />}
                >
                  Enable Offer Services
                </Button>
              </div>
            </Card>
          )}

          {offerServicesActive && (
            <Card padding="md" className="border-brand-border bg-brand-subtle/40">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-ink">
                    Service Provider Tools Unlocked
                  </h2>
                  <p className="text-xs text-ink-secondary mt-0.5">
                    Post your services, view customers requesting your work, and exchange
                    quotations and messages.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href="/artisan/services"
                    className="inline-flex min-h-[38px] items-center justify-center rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover transition-colors"
                  >
                    Post / Manage Services
                  </Link>
                  <Link
                    href="/artisan/requests"
                    className="inline-flex min-h-[38px] items-center justify-center rounded-xl border border-line-strong bg-surface px-4 py-2 text-xs font-semibold text-ink hover:bg-canvas transition-colors"
                  >
                    Incoming Customer Requests
                  </Link>
                </div>
              </div>
            </Card>
          )}

          {actionError && (
            <Alert variant="error" onClose={() => setActionError('')}>
              {actionError}
            </Alert>
          )}

          {actionNotice && (
            <Alert variant="success" onClose={() => setActionNotice('')}>
              {actionNotice}
            </Alert>
          )}

          {/* Active & Pending Setup */}
          <section className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-muted">
              Active on Your Account ({capabilityState.activeCapabilities.length})
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {CAPABILITY_DEFINITIONS.filter((cap) => activeSet.has(cap.id)).map((cap) => (
                <CapabilityCard
                  key={cap.id}
                  capability={cap}
                  status={capabilityState.statuses[cap.id]}
                  icon={<CapabilityIcon id={cap.id} />}
                  busy={busyId === cap.id}
                  setupHref={cap.id === 'offer_services' ? '/artisan/services' : cap.workspaceHref}
                  setupLabel={cap.id === 'offer_services' ? 'Post / Manage Services' : undefined}
                  onDeactivate={
                    !cap.isDefault ? () => setConfirmDeactivate(cap.id) : undefined
                  }
                />
              ))}
            </div>
          </section>

          {/* Available to Enable */}
          {CAPABILITY_DEFINITIONS.some((cap) => !activeSet.has(cap.id)) && (
            <section className="space-y-3">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-muted">
                Available Capabilities
              </h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {CAPABILITY_DEFINITIONS.filter((cap) => !activeSet.has(cap.id)).map((cap) => (
                  <CapabilityCard
                    key={cap.id}
                    capability={cap}
                    status={capabilityState.statuses[cap.id]}
                    icon={<CapabilityIcon id={cap.id} />}
                    busy={busyId === cap.id}
                    onActivate={() => void handleActivate(cap.id)}
                  />
                ))}
              </div>
            </section>
          )}

          <ConfirmDialog
            open={Boolean(confirmDeactivate)}
            onClose={() => setConfirmDeactivate(null)}
            onConfirm={handleDeactivate}
            loading={Boolean(busyId)}
            destructive={true}
            title={`Deactivate ${targetCap?.shortTitle ?? 'capability'}?`}
            description="Deactivating a capability hides its workspace actions without deleting your HandyNG account or other capabilities."
            confirmLabel="Confirm Deactivation"
          />
        </div>
      )}
    </CustomerDashboardLayout>
  );
}

export default function CapabilitiesPage() {
  return (
    <Suspense fallback={<LoadingState label="Loading your account capabilities…" />}>
      <CapabilitiesContent />
    </Suspense>
  );
}
