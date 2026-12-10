'use client';

import { useState, FormEvent, useEffect } from 'react';
import Link from 'next/link';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthToken } from '@/hooks/useAuthToken';
import { updateMyProfile, uploadAvatar } from '@/services/profile';
import { CustomerDashboardLayout } from '@/components/layout';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Alert from '@/components/ui/Alert';
import AvatarUpload from '@/components/ui/AvatarUpload';
import Badge from '@/components/ui/Badge';
import Card from '@/components/ui/Card';
import ProfileCompletionIndicator from '@/components/ui/ProfileCompletionIndicator';
import { LoadingState } from '@/components/ui/LoadingState';
import { getCapabilityDefinition } from '@/types/capabilities';

interface FormState {
  first_name: string;
  last_name: string;
  phone: string;
  city: string;
  state: string;
  address: string;
}

export default function CustomerProfilePage() {
  const { initialized } = useRequireAuth();
  const { profile, capabilities, refreshProfile } = useAuth();
  const token = useAuthToken();

  const [form, setForm] = useState<FormState>({
    first_name: '',
    last_name: '',
    phone: '',
    city: '',
    state: '',
    address: '',
  });

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!profile) return;
    setForm({
      first_name: profile.first_name ?? '',
      last_name: profile.last_name ?? '',
      phone: profile.phone ?? '',
      city: profile.city ?? '',
      state: profile.state ?? '',
      address: profile.address ?? '',
    });
  }, [profile]);

  function set(key: keyof FormState) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((prev) => ({ ...prev, [key]: e.target.value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      await updateMyProfile(token, {
        first_name: form.first_name || undefined,
        last_name: form.last_name || undefined,
        phone: form.phone || null,
        city: form.city || null,
        state: form.state || null,
        address: form.address || null,
      });
      await refreshProfile();
      setSuccess('Profile updated successfully');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed');
    } finally {
      setSaving(false);
    }
  }

  async function handleAvatarUpload(file: File) {
    if (!token) return;
    await uploadAvatar(token, file);
    await refreshProfile();
  }

  return (
    <CustomerDashboardLayout
      title="My Profile"
      subtitle="Update your contact details and location information"
    >
      {!initialized || !profile ? (
        <LoadingState label="Loading your profile…" />
      ) : (
        <div className="mx-auto max-w-3xl space-y-6">
          <ProfileCompletionIndicator
            fields={[
              { label: 'First & Last Name', completed: Boolean(form.first_name && form.last_name) },
              { label: 'Phone Number', completed: Boolean(form.phone) },
              { label: 'City & State', completed: Boolean(form.city && form.state) },
              { label: 'Street Address', completed: Boolean(form.address) },
              { label: 'Profile Photo', completed: Boolean(profile.avatar_url) },
            ]}
          />

          <Card padding="none" className="overflow-hidden">
            {/* Avatar section */}
            <div className="flex flex-col items-center gap-2 border-b border-line bg-canvas/70 px-6 py-8">
              <AvatarUpload
                currentUrl={profile.avatar_url}
                name={`${profile.first_name} ${profile.last_name}`}
                onUpload={handleAvatarUpload}
                size={96}
              />
            </div>

            {/* Form section */}
            <form onSubmit={handleSubmit} noValidate className="px-6 py-8 flex flex-col gap-5">
              {success && <Alert variant="success">{success}</Alert>}
              {error && <Alert variant="error">{error}</Alert>}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="First name"
                  type="text"
                  autoComplete="given-name"
                  required
                  value={form.first_name}
                  onChange={set('first_name')}
                />
                <Input
                  label="Last name"
                  type="text"
                  autoComplete="family-name"
                  required
                  value={form.last_name}
                  onChange={set('last_name')}
                />
              </div>

              <Input
                label="Phone number"
                type="tel"
                autoComplete="tel"
                value={form.phone}
                onChange={set('phone')}
                hint="Optional — e.g. +234 801 234 5678"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="City" type="text" value={form.city} onChange={set('city')} />
                <Input label="State" type="text" value={form.state} onChange={set('state')} />
              </div>

              <Input
                label="Address"
                type="text"
                autoComplete="street-address"
                value={form.address}
                onChange={set('address')}
                hint="Optional"
              />

              <div className="flex items-center justify-between pt-2 border-t border-line">
                <Link
                  href="/dashboard"
                  className="text-sm font-medium text-ink-secondary hover:text-ink transition-colors"
                >
                  Cancel
                </Link>
                <Button type="submit" loading={saving} disabled={!token}>
                  Save changes
                </Button>
              </div>
            </form>
          </Card>

          {/* Account info */}
          <Card padding="md">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h2 className="text-sm font-semibold text-ink">Account Information</h2>
              <Link
                href="/dashboard/capabilities"
                className="text-xs font-semibold text-brand hover:underline"
              >
                Manage capabilities &rarr;
              </Link>
            </div>
            <div className="flex flex-col gap-3 text-sm text-ink-secondary">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-ink-muted">Active capabilities</span>
                <div className="flex flex-wrap gap-1.5">
                  {capabilities.map((capId) => (
                    <Badge key={capId} variant="primary" size="sm">
                      {getCapabilityDefinition(capId).shortTitle}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Account ID</span>
                <span className="font-mono text-xs text-ink-muted">
                  {profile.user_id.slice(0, 8)}…
                </span>
              </div>
            </div>
          </Card>
        </div>
      )}
    </CustomerDashboardLayout>
  );
}
