'use client';

import { FormEvent, useState } from 'react';
import { AdminDashboardLayout } from '@/components/layout';
import {
  Alert,
  Badge,
  Button,
  ConfirmDialog,
  DataTable,
  InitialsAvatar,
  Input,
  LoadingState,
  Modal,
  PageHeader,
  StatusBadge,
} from '@/components/ui';
import type { TableColumn } from '@/components/ui';
import { LockIcon, PlusIcon, ShieldCheckIcon } from '@/components/ui/Icons';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { getAdminTeamMembers, submitAdminModerationAction } from '@/services/admin';
import {
  ADMIN_PERMISSION_META,
  ALL_ADMIN_PERMISSIONS,
  AdminPermission,
  AdminTeamMember,
} from '@/types/marketplace';

export default function AdminTeamPage() {
  const { authorized } = useRequireAuth({ role: 'admin', adminTier: 'super_admin' });

  const [members, setMembers] = useState<AdminTeamMember[]>(() => getAdminTeamMembers());
  const [notice, setNotice] = useState('');

  // Assign new admin modal
  const [createOpen, setCreateOpen] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [selectedPerms, setSelectedPerms] = useState<AdminPermission[]>(['can_verify_artisans']);
  const [createError, setCreateError] = useState('');

  // Edit permissions modal
  const [editTarget, setEditTarget] = useState<AdminTeamMember | null>(null);
  const [editPerms, setEditPerms] = useState<AdminPermission[]>([]);

  // Suspend/Revoke dialog
  const [suspendTarget, setSuspendTarget] = useState<AdminTeamMember | null>(null);

  function togglePerm(list: AdminPermission[], setList: (next: AdminPermission[]) => void, perm: AdminPermission) {
    setList(list.includes(perm) ? list.filter((p) => p !== perm) : [...list, perm]);
  }

  async function handleAssignAdmin(e: FormEvent) {
    e.preventDefault();
    setCreateError('');
    if (!firstName.trim() || !lastName.trim() || !email.trim()) {
      setCreateError('Full name and work email address are required.');
      return;
    }
    if (selectedPerms.length === 0) {
      setCreateError('Select at least one delegated permission for an Assigned Admin.');
      return;
    }

    const res = await submitAdminModerationAction(
      `Assign admin role to ${email.trim()} (${selectedPerms.join(', ')})`
    );
    const created: AdminTeamMember = {
      id: `adm-preview-${Date.now()}`,
      user_id: `admin-preview-${Date.now()}`,
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      email: email.trim().toLowerCase(),
      admin_tier: 'assigned_admin',
      permissions: [...selectedPerms],
      status: 'active',
      assigned_by: 'Super Admin',
      created_at: new Date().toISOString(),
      last_active_at: null,
      is_demonstration: true,
    };

    setMembers((prev) => [created, ...prev]);
    setNotice(res.message);
    setFirstName('');
    setLastName('');
    setEmail('');
    setSelectedPerms(['can_verify_artisans']);
    setCreateOpen(false);
  }

  async function handleSaveEditPerms(e: FormEvent) {
    e.preventDefault();
    if (!editTarget) return;
    const res = await submitAdminModerationAction(
      `Update permissions for ${editTarget.email} to [${editPerms.join(', ')}]`
    );
    setMembers((prev) =>
      prev.map((m) => (m.id === editTarget.id ? { ...m, permissions: [...editPerms] } : m))
    );
    setNotice(res.message);
    setEditTarget(null);
  }

  async function confirmToggleStatus() {
    if (!suspendTarget) return;
    const nextStatus = suspendTarget.status === 'active' ? 'suspended' : 'active';
    const res = await submitAdminModerationAction(
      `${nextStatus === 'suspended' ? 'Suspend' : 'Restore'} admin access for ${suspendTarget.email}`
    );
    setMembers((prev) =>
      prev.map((m) => (m.id === suspendTarget.id ? { ...m, status: nextStatus } : m))
    );
    setNotice(res.message);
    setSuspendTarget(null);
  }

  const columns: TableColumn<AdminTeamMember>[] = [
    {
      key: 'member',
      header: 'Administrator',
      cell: (m) => (
        <div className="flex items-center gap-3">
          <InitialsAvatar name={`${m.first_name} ${m.last_name}`} size="sm" />
          <div className="min-w-0">
            <p className="font-semibold text-ink">
              {m.first_name} {m.last_name}
            </p>
            <p className="text-xs text-ink-muted">{m.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'tier',
      header: 'Tier',
      cell: (m) => (
        <Badge variant={m.admin_tier === 'super_admin' ? 'primary' : 'info'} size="sm">
          {m.admin_tier === 'super_admin' ? 'Super Admin' : 'Assigned Admin'}
        </Badge>
      ),
    },
    {
      key: 'permissions',
      header: 'Delegated Permissions',
      cell: (m) =>
        m.admin_tier === 'super_admin' ? (
          <span className="text-xs font-medium text-brand">Full platform governance</span>
        ) : (
          <div className="flex flex-wrap gap-1">
            {m.permissions.map((perm) => (
              <Badge key={perm} variant="neutral" size="sm">
                {ADMIN_PERMISSION_META[perm].label}
              </Badge>
            ))}
          </div>
        ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (m) => <StatusBadge status={m.status} size="sm" />,
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      cell: (m) =>
        m.admin_tier === 'super_admin' ? (
          <span className="text-xs text-ink-muted">Protected</span>
        ) : (
          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setEditTarget(m);
                setEditPerms([...m.permissions]);
              }}
            >
              Edit Scopes
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setSuspendTarget(m)}
              className="text-status-error hover:bg-status-error-bg"
            >
              {m.status === 'active' ? 'Suspend' : 'Restore'}
            </Button>
          </div>
        ),
    },
  ];

  return (
    <AdminDashboardLayout
      title="Admin Team & Permissions"
      subtitle="Super Admin governance for delegating granular scopes to Assigned Admins"
      headerActions={
        <Button size="sm" leftIcon={<PlusIcon size={14} />} onClick={() => setCreateOpen(true)}>
          Assign Admin
        </Button>
      }
    >
      {!authorized ? (
        <LoadingState label="Verifying Super Admin clearance…" />
      ) : (
        <div className="space-y-6">
          <PageHeader
            title="Administrator Roster & RBAC"
            description="Only Super Admins can assign new administrators, adjust delegated permissions, or suspend operator access."
            badge={
              <Badge variant="primary" icon={<LockIcon size={12} />}>
                Super Admin Only
              </Badge>
            }
          />

          {notice && (
            <Alert variant="warning" onClose={() => setNotice('')}>
              {notice}
            </Alert>
          )}

          <DataTable
            columns={columns}
            data={members}
            keyExtractor={(m) => m.id}
            emptyTitle="No administrators listed"
          />

          {/* Assign Admin Modal */}
          <Modal
            open={createOpen}
            onClose={() => setCreateOpen(false)}
            title="Assign Delegated Administrator"
            description="Invite or promote an internal operator with least-privilege permissions. Backed by backend provisioning upon integration."
            size="lg"
          >
            <form onSubmit={handleAssignAdmin} className="space-y-4">
              {createError && <Alert variant="error">{createError}</Alert>}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="First Name"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                />
                <Input
                  label="Last Name"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                />
              </div>

              <Input
                label="Operator Email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="operator@handyng.ng"
              />

              <div className="space-y-2">
                <p className="text-sm font-medium text-ink">Select Delegated Permissions</p>
                <div className="space-y-2">
                  {ALL_ADMIN_PERMISSIONS.map((perm) => {
                    const checked = selectedPerms.includes(perm);
                    return (
                      <label
                        key={perm}
                        className={`flex items-start gap-3 rounded-xl border p-3 cursor-pointer transition-colors ${
                          checked
                            ? 'border-brand bg-brand-subtle/40'
                            : 'border-line bg-canvas hover:border-line-strong'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => togglePerm(selectedPerms, setSelectedPerms, perm)}
                          className="mt-0.5 h-4 w-4 rounded border-line-strong text-brand focus:ring-brand"
                        />
                        <div>
                          <p className="text-xs font-semibold text-ink">
                            {ADMIN_PERMISSION_META[perm].label}
                          </p>
                          <p className="text-[11px] text-ink-secondary">
                            {ADMIN_PERMISSION_META[perm].description}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-line pt-4">
                <Button type="button" variant="outline" size="sm" onClick={() => setCreateOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm" leftIcon={<ShieldCheckIcon size={14} />}>
                  Assign Admin Scopes
                </Button>
              </div>
            </form>
          </Modal>

          {/* Edit Permissions Modal */}
          <Modal
            open={Boolean(editTarget)}
            onClose={() => setEditTarget(null)}
            title={`Edit Permissions — ${editTarget?.first_name ?? ''} ${editTarget?.last_name ?? ''}`}
            description={editTarget?.email}
            size="md"
          >
            {editTarget && (
              <form onSubmit={handleSaveEditPerms} className="space-y-4">
                <div className="space-y-2">
                  {ALL_ADMIN_PERMISSIONS.map((perm) => {
                    const checked = editPerms.includes(perm);
                    return (
                      <label
                        key={perm}
                        className="flex items-start gap-3 rounded-xl border border-line bg-canvas p-3 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => togglePerm(editPerms, setEditPerms, perm)}
                          className="mt-0.5 h-4 w-4 rounded border-line-strong text-brand focus:ring-brand"
                        />
                        <div>
                          <p className="text-xs font-semibold text-ink">
                            {ADMIN_PERMISSION_META[perm].label}
                          </p>
                          <p className="text-[11px] text-ink-secondary">
                            {ADMIN_PERMISSION_META[perm].description}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
                <div className="flex justify-end gap-2 border-t border-line pt-4">
                  <Button type="button" variant="outline" size="sm" onClick={() => setEditTarget(null)}>
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" disabled={editPerms.length === 0}>
                    Save Permissions
                  </Button>
                </div>
              </form>
            )}
          </Modal>

          <ConfirmDialog
            open={Boolean(suspendTarget)}
            onClose={() => setSuspendTarget(null)}
            onConfirm={() => void confirmToggleStatus()}
            destructive={suspendTarget?.status === 'active'}
            title={
              suspendTarget?.status === 'active'
                ? 'Suspend administrator access?'
                : 'Restore administrator access?'
            }
            description={
              suspendTarget
                ? `This changes operator access for ${suspendTarget.first_name} ${suspendTarget.last_name} (${suspendTarget.email}).`
                : ''
            }
            confirmLabel={suspendTarget?.status === 'active' ? 'Suspend Access' : 'Restore Access'}
          />
        </div>
      )}
    </AdminDashboardLayout>
  );
}
