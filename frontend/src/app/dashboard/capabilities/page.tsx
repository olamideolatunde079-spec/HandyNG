'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthToken } from '@/hooks/useAuthToken';
import { CustomerDashboardLayout } from '@/components/layout';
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
  SearchIcon,
  UsersIcon,
  WrenchIcon,
} from '@/components/ui/Icons';
import {
  CAPABILITY_DEFINITIONS,
  CapabilityId,
} from '@/types/capabilities';
import {
  activateAccountCapabilities,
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

  const [activatingId, setActivatingId] = useState<CapabilityId | null>(null);
  const [actionError, setActionError] = useState('');
  const [attemptedId, setAttemptedId] = useState<CapabilityId | null>(null);

  const capabilityState = getAccountCapabilities(profile);
  const activeSet = new Set<CapabilityId>(capabilityState.activeCapabilities);

  async function handleActivate(id: CapabilityId) {
    setActionError('');
    setAttemptedId(id);
    setActivatingId(id);
    try {
      const result = await activateAccountCapabilities(token, [id]);
      if (result.unavailable) {
        setActionError(result.message);
      }
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to update capabilities right now.'
      );
    } finally {
      setActivatingId(null);
    }
  }

  return (
    <CustomerDashboardLayout
      title="Account Capabilities"
      subtitle="View active capabilities and activate additional ways to participate on HandyNG"
    >
      {!initialized || authLoading || !profile ? (
        <LoadingState label="Loading your account capabilities…" />
      ) : (
        <div className="space-y-6">
          {/* Backend availability notice */}
          {!capabilityState.persistenceAvailable && (
            <Alert variant="info">{capabilityState.statusMessage}</Alert>
          )}

          {actionError && (
            <Alert variant="warning" onClose={() => setActionError('')}>
              <span className="font-medium text-ink">
                {attemptedId
                  ? `Could not activate ${
                      CAPABILITY_DEFINITIONS.find((c) => c.id === attemptedId)?.title ?? attemptedId
                    }: `
                  : ''}
              </span>
              {actionError}
            </Alert>
          )}

          {/* Active Capabilities */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-muted">
                Active Capabilities ({capabilityState.activeCapabilities.length})
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {CAPABILITY_DEFINITIONS.filter((cap) => activeSet.has(cap.id)).map((cap) => (
                <Card key={cap.id} padding="md" className="flex flex-col gap-4 border-brand-border">
                  <div className="flex items-start gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand border border-brand-border">
                      <CapabilityIcon id={cap.id} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold text-ink">{cap.title}</h3>
                        <Badge variant="primary" size="sm" icon={<CheckCircleIcon size={12} />}>
                          {cap.isDefault ? 'Active (Default)' : 'Active'}
                        </Badge>
                      </div>
                      <p className="mt-1 text-sm text-ink-secondary leading-relaxed">
                        {cap.description}
                      </p>
                    </div>
                  </div>

                  <ul className="space-y-1.5 border-t border-line pt-3 text-xs text-ink-secondary">
                    {cap.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  {cap.workspaceAvailable && cap.workspaceHref && (
                    <div className="mt-auto pt-1">
                      <Link
                        href={cap.workspaceHref}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-hover transition-colors"
                      >
                        <span>{cap.workspaceLabel ?? 'Open workspace'}</span>
                        <ArrowRightIcon size={15} />
                      </Link>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          </section>

          {/* Available Capabilities to Activate */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-muted">
                Additional Capabilities
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {CAPABILITY_DEFINITIONS.filter((cap) => !activeSet.has(cap.id)).map((cap) => (
                <Card key={cap.id} padding="md" className="flex flex-col gap-4">
                  <div className="flex items-start gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-canvas text-ink-secondary border border-line">
                      <CapabilityIcon id={cap.id} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold text-ink">{cap.title}</h3>
                        <Badge variant="neutral" size="sm">
                          Not active
                        </Badge>
                      </div>
                      <p className="mt-1 text-sm text-ink-secondary leading-relaxed">
                        {cap.description}
                      </p>
                    </div>
                  </div>

                  <ul className="space-y-1.5 border-t border-line pt-3 text-xs text-ink-muted">
                    {cap.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-line-strong" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
                    {cap.workspaceAvailable && cap.workspaceHref ? (
                      <Link
                        href={cap.workspaceHref}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
                      >
                        <span>{cap.workspaceLabel ?? 'Preview workspace'}</span>
                        <ArrowRightIcon size={13} />
                      </Link>
                    ) : (
                      <span className="text-xs text-ink-muted">Backend integration pending</span>
                    )}
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      loading={activatingId === cap.id}
                      onClick={() => void handleActivate(cap.id)}
                    >
                      Activate {cap.shortTitle}
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </section>
        </div>
      )}
    </CustomerDashboardLayout>
  );
}
