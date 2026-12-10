'use client';

import { useState } from 'react';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthToken } from '@/hooks/useAuthToken';
import { CustomerDashboardLayout } from '@/components/layout';
import {
  Alert,
  CapabilityCard,
  ConfirmDialog,
  LoadingState,
  useToast,
} from '@/components/ui';
import {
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

export default function CapabilitiesPage() {
  const { initialized } = useRequireAuth();
  const { profile, loading: authLoading } = useAuth();
  const token = useAuthToken();
  const { showToast } = useToast();

  const [busyId, setBusyId] = useState<CapabilityId | null>(null);
  const [actionNotice, setActionNotice] = useState('');
  const [confirmDeactivate, setConfirmDeactivate] = useState<CapabilityId | null>(null);

  const capabilityState = getAccountCapabilities(profile);
  const activeSet = new Set<CapabilityId>(capabilityState.activeCapabilities);

  async function handleActivate(id: CapabilityId) {
    setActionNotice('');
    setBusyId(id);
    try {
      const result = await activateAccountCapabilities(token, [id]);
      setActionNotice(result.message);
      showToast({ message: 'Backend capability persistence required for activation.', variant: 'info' });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeactivate() {
    if (!confirmDeactivate) return;
    setBusyId(confirmDeactivate);
    try {
      const result = await deactivateAccountCapability(token, confirmDeactivate);
      setActionNotice(result.message);
      showToast({ message: 'Backend capability persistence required for deactivation.', variant: 'info' });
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
          {!capabilityState.persistenceAvailable && (
            <Alert variant="info">{capabilityState.statusMessage}</Alert>
          )}

          {actionNotice && (
            <Alert variant="warning" onClose={() => setActionNotice('')}>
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
                  setupHref={cap.id === 'offer_services' ? '/artisan/profile' : cap.workspaceHref}
                  setupLabel={cap.id === 'offer_services' ? 'Complete Provider Profile' : undefined}
                  onDeactivate={
                    !cap.isDefault ? () => setConfirmDeactivate(cap.id) : undefined
                  }
                />
              ))}
            </div>
          </section>

          {/* Available to Enable */}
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
