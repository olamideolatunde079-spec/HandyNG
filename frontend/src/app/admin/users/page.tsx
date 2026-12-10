'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { AdminDashboardLayout } from '@/components/layout';
import {
  Alert,
  Badge,
  Card,
  DataTable,
  InitialsAvatar,
  LoadingState,
  PageHeader,
  SearchBar,
  Select,
  StatusBadge,
  TableColumn,
} from '@/components/ui';
import { ArrowRightIcon } from '@/components/ui/Icons';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { AdminUserRecord, getAdminUsersList } from '@/services/admin';
import { getCapabilityDefinition } from '@/types/capabilities';

export default function AdminUsersPage() {
  const { authorized } = useRequireAuth({ role: 'admin', adminPermission: 'can_view_users' });
  const users = useMemo(() => getAdminUsersList(), []);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter && u.role !== roleFilter) return false;
      if (!q) return true;
      const full = `${u.first_name} ${u.last_name}`.toLowerCase();
      return (
        full.includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.city ?? '').toLowerCase().includes(q)
      );
    });
  }, [users, search, roleFilter]);

  const columns: TableColumn<AdminUserRecord>[] = [
    {
      key: 'user',
      header: 'Account',
      cell: (u) => (
        <div className="flex items-center gap-3">
          <InitialsAvatar name={`${u.first_name} ${u.last_name}`} size="sm" />
          <div className="min-w-0">
            <p className="font-semibold text-ink">
              {u.first_name} {u.last_name}
            </p>
            <p className="text-xs text-ink-muted">{u.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Primary Role',
      cell: (u) => (
        <Badge variant={u.role === 'admin' ? 'info' : 'neutral'} size="sm">
          {u.role}
        </Badge>
      ),
    },
    {
      key: 'capabilities',
      header: 'Capabilities',
      cell: (u) => (
        <div className="flex flex-wrap gap-1.5">
          {u.capabilities.map((capId) => (
            <Badge key={capId} variant="primary" size="sm">
              {getCapabilityDefinition(capId).shortTitle}
            </Badge>
          ))}
        </div>
      ),
    },
    {
      key: 'location',
      header: 'Location',
      cell: (u) => (
        <span className="text-xs text-ink-secondary">
          {[u.city, u.state].filter(Boolean).join(', ') || 'Not set'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (u) => <StatusBadge status={u.status} size="sm" />,
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      cell: (u) => (
        <Link
          href={`/admin/users/${u.id}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline whitespace-nowrap"
        >
          <span>Inspect</span>
          <ArrowRightIcon size={13} />
        </Link>
      ),
    },
  ];

  return (
    <AdminDashboardLayout
      title="User Accounts"
      subtitle="Inspect HandyNG accounts, active capabilities, and moderation status"
    >
      {!authorized ? (
        <LoadingState label="Verifying administrator permissions…" />
      ) : (
        <div className="space-y-6">
        <PageHeader
          title="Registered Accounts"
          description="View unified HandyNG user accounts and inspect capability assignments. Admin accounts are managed internally and cannot be created through public forms."
          badge={<Badge variant="neutral">Demonstration directory</Badge>}
        />

        <Alert variant="info">
          Directory data shown below reflects local demonstration accounts until the admin user
          management backend endpoint is connected.
        </Alert>

        <Card padding="md">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-end">
            <div className="sm:col-span-8">
              <SearchBar
                value={search}
                onChange={setSearch}
                placeholder="Search by name, email, or city…"
              />
            </div>
            <div className="sm:col-span-4">
              <Select
                label="Filter by role"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
              >
                <option value="">All roles</option>
                <option value="customer">Customer</option>
                <option value="artisan">Artisan / Provider</option>
                <option value="admin">Admin</option>
              </Select>
            </div>
          </div>
        </Card>

        <DataTable
          columns={columns}
          data={filtered}
          keyExtractor={(u) => u.id}
          emptyTitle="No matching accounts"
          emptyDescription="Adjust your search query or role filter."
        />
        </div>
      )}
    </AdminDashboardLayout>
  );
}
