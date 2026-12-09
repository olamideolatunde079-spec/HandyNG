'use client';

import { useState, useEffect, FormEvent } from 'react';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useAuthToken } from '@/hooks/useAuthToken';
import { ArtisanDashboardLayout } from '@/components/layout';
import {
  fetchMyServices,
  createService,
  updateService,
  deleteService,
} from '@/services/artisanServices';
import { fetchCategories } from '@/services/categories';
import { PricingType, Service, ServiceCategory } from '@/types/database';
import Button from '@/components/ui/Button';
import Alert from '@/components/ui/Alert';
import Input, { Select, Textarea } from '@/components/ui/Input';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import EmptyState from '@/components/ui/EmptyState';
import { LoadingState } from '@/components/ui/LoadingState';
import Modal, { ConfirmDialog } from '@/components/ui/Modal';
import { BriefcaseIcon, EditIcon } from '@/components/ui/Icons';

const PRICING_LABELS: Record<string, string> = {
  fixed: 'Fixed price',
  starting_from: 'Starting from',
  negotiable: 'Negotiable',
  inspection_required: 'After inspection',
};

interface AddFormState {
  category_id: string;
  name: string;
  description: string;
  pricing_type: PricingType;
  price_from: string;
  price_to: string;
}

const EMPTY_FORM: AddFormState = {
  category_id: '',
  name: '',
  description: '',
  pricing_type: 'negotiable',
  price_from: '',
  price_to: '',
};

type PopulatedService = Service & {
  service_categories?: { name: string; icon: string | null } | null;
};

function AddServiceForm({
  categories,
  onSave,
  onCancel,
}: {
  categories: ServiceCategory[];
  onSave: (s: PopulatedService) => void;
  onCancel: () => void;
}) {
  const token = useAuthToken();
  const [form, setForm] = useState<AddFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function set(key: keyof AddFormState) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm((p) => ({ ...p, [key]: e.target.value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    if (!form.category_id) {
      setError('Please select a category.');
      return;
    }
    if (!form.name.trim()) {
      setError('Service name is required.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      const created = await createService(token, {
        category_id: form.category_id,
        name: form.name.trim(),
        description: form.description.trim() || null,
        pricing_type: form.pricing_type,
        price_from: form.price_from ? Number(form.price_from) : null,
        price_to: form.price_to ? Number(form.price_to) : null,
        is_active: true,
      });
      onSave(created as PopulatedService);
      setForm(EMPTY_FORM);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create service.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card padding="md" className="border-brand-border bg-brand-subtle/35">
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="flex items-center justify-between border-b border-line pb-3">
          <h2 className="text-base font-semibold text-ink">Add New Service</h2>
          <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
            Cancel
          </Button>
        </div>

        {error && <Alert variant="error">{error}</Alert>}

        <Select
          label="Category"
          required
          value={form.category_id}
          onChange={set('category_id')}
        >
          <option value="">Select a category…</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>

        <Input
          label="Service name"
          type="text"
          required
          value={form.name}
          onChange={set('name')}
          placeholder="e.g. House rewiring"
        />

        <Textarea
          label="Description"
          rows={3}
          value={form.description}
          onChange={set('description')}
          placeholder="Describe what this service includes…"
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Select label="Pricing" value={form.pricing_type} onChange={set('pricing_type')}>
            <option value="negotiable">Negotiable</option>
            <option value="fixed">Fixed</option>
            <option value="starting_from">Starting from</option>
            <option value="inspection_required">After inspection</option>
          </Select>
          <Input
            label="Price from (₦)"
            type="number"
            min="0"
            value={form.price_from}
            onChange={set('price_from')}
            placeholder="0"
          />
          <Input
            label="Price to (₦)"
            type="number"
            min="0"
            value={form.price_to}
            onChange={set('price_to')}
            placeholder="Optional"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button type="button" variant="outline" size="sm" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" size="sm" loading={saving} disabled={!token}>
            Add Service
          </Button>
        </div>
      </form>
    </Card>
  );
}

function ServiceRow({
  service,
  toggling,
  onEdit,
  onToggleActive,
  onRequestDelete,
}: {
  service: PopulatedService;
  toggling: boolean;
  onEdit: (service: PopulatedService) => void;
  onToggleActive: (service: PopulatedService) => void;
  onRequestDelete: (service: PopulatedService) => void;
}) {
  return (
    <Card padding="sm" className={!service.is_active ? 'opacity-75' : ''}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate text-sm font-semibold text-ink">{service.name}</p>
            <Badge variant={service.is_active ? 'primary' : 'neutral'} size="sm">
              {service.is_active ? 'Active' : 'Inactive'}
            </Badge>
          </div>
          {service.service_categories && (
            <p className="mt-0.5 text-xs text-ink-muted">{service.service_categories.name}</p>
          )}
          {service.description && (
            <p className="mt-1 line-clamp-2 text-xs text-ink-secondary">{service.description}</p>
          )}
          <p className="mt-1.5 text-xs font-medium text-ink-secondary tabular-nums">
            {PRICING_LABELS[service.pricing_type]}
            {service.price_from != null && ` · ₦${Number(service.price_from).toLocaleString()}`}
            {service.price_to != null && ` – ₦${Number(service.price_to).toLocaleString()}`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={<EditIcon size={13} />}
            onClick={() => onEdit(service)}
          >
            Edit
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            loading={toggling}
            onClick={() => onToggleActive(service)}
          >
            {service.is_active ? 'Pause' : 'Activate'}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onRequestDelete(service)}
            className="text-status-error hover:bg-status-error-bg hover:text-status-error"
          >
            Delete
          </Button>
        </div>
      </div>
    </Card>
  );
}

export default function ArtisanServicesPage() {
  const { initialized } = useRequireAuth('artisan');
  const token = useAuthToken();

  const [services, setServices] = useState<PopulatedService[]>([]);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [pageError, setPageError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PopulatedService | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [editTarget, setEditTarget] = useState<PopulatedService | null>(null);
  const [editForm, setEditForm] = useState<Omit<AddFormState, 'category_id'>>({
    name: '',
    description: '',
    pricing_type: 'negotiable',
    price_from: '',
    price_to: '',
  });
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState('');

  useEffect(() => {
    if (!token) return;
    let active = true;
    Promise.all([fetchMyServices(token), fetchCategories()])
      .then(([svcs, cats]) => {
        if (!active) return;
        setServices(svcs as PopulatedService[]);
        setCategories(cats);
      })
      .catch((err) => {
        if (!active) return;
        setPageError(err instanceof Error ? err.message : 'Failed to load services.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  function handleAdded(service: PopulatedService) {
    setServices((prev) => [service, ...prev]);
    setShowForm(false);
    setSuccessMessage(`Added "${service.name}" to your listings.`);
  }

  function openEditModal(service: PopulatedService) {
    setEditError('');
    setEditTarget(service);
    setEditForm({
      name: service.name,
      description: service.description ?? '',
      pricing_type: service.pricing_type,
      price_from: service.price_from != null ? String(service.price_from) : '',
      price_to: service.price_to != null ? String(service.price_to) : '',
    });
  }

  async function handleSaveEdit(e: FormEvent) {
    e.preventDefault();
    if (!token || !editTarget) return;
    if (!editForm.name.trim()) {
      setEditError('Service name is required.');
      return;
    }

    setEditError('');
    setSavingEdit(true);
    try {
      const updated = await updateService(token, editTarget.id, {
        name: editForm.name.trim(),
        description: editForm.description.trim() || null,
        pricing_type: editForm.pricing_type,
        price_from: editForm.price_from ? Number(editForm.price_from) : null,
        price_to: editForm.price_to ? Number(editForm.price_to) : null,
      });

      setServices((prev) =>
        prev.map((item) => (item.id === editTarget.id ? { ...item, ...updated } : item))
      );
      setSuccessMessage(`Updated "${updated.name}".`);
      setEditTarget(null);
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'Failed to update service.');
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleToggleActive(service: PopulatedService) {
    if (!token) return;
    setPageError('');
    setTogglingId(service.id);
    try {
      const updated = await updateService(token, service.id, { is_active: !service.is_active });
      setServices((prev) =>
        prev.map((item) =>
          item.id === service.id ? { ...item, is_active: updated.is_active } : item
        )
      );
    } catch (err) {
      setPageError(err instanceof Error ? err.message : 'Failed to update service status.');
    } finally {
      setTogglingId(null);
    }
  }

  async function confirmDelete() {
    if (!token || !deleteTarget) return;
    setPageError('');
    setDeleting(true);
    try {
      await deleteService(token, deleteTarget.id);
      setServices((prev) => prev.filter((s) => s.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      setPageError(err instanceof Error ? err.message : 'Failed to delete service.');
    } finally {
      setDeleting(false);
    }
  }

  const active = services.filter((s) => s.is_active);
  const inactive = services.filter((s) => !s.is_active);

  return (
    <ArtisanDashboardLayout
      title="My Services"
      subtitle="List, edit, and price the trades you offer for customers"
      headerActions={
        <Button size="sm" onClick={() => setShowForm((v) => !v)}>
          {showForm ? 'Close Form' : 'Add Service'}
        </Button>
      }
    >
      {!initialized || loading ? (
        <LoadingState label="Loading your services…" />
      ) : (
        <div className="mx-auto max-w-4xl space-y-5">
          {pageError && (
            <Alert variant="error" onClose={() => setPageError('')}>
              {pageError}
            </Alert>
          )}
          {successMessage && (
            <Alert variant="success" onClose={() => setSuccessMessage('')}>
              {successMessage}
            </Alert>
          )}

          {showForm && (
            <AddServiceForm
              categories={categories}
              onSave={handleAdded}
              onCancel={() => setShowForm(false)}
            />
          )}

          {active.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                Active Services ({active.length})
              </h2>
              <div className="space-y-3">
                {active.map((s) => (
                  <ServiceRow
                    key={s.id}
                    service={s}
                    toggling={togglingId === s.id}
                    onEdit={openEditModal}
                    onToggleActive={handleToggleActive}
                    onRequestDelete={setDeleteTarget}
                  />
                ))}
              </div>
            </section>
          )}

          {inactive.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                Paused Services ({inactive.length})
              </h2>
              <div className="space-y-3">
                {inactive.map((s) => (
                  <ServiceRow
                    key={s.id}
                    service={s}
                    toggling={togglingId === s.id}
                    onEdit={openEditModal}
                    onToggleActive={handleToggleActive}
                    onRequestDelete={setDeleteTarget}
                  />
                ))}
              </div>
            </section>
          )}

          {services.length === 0 && !showForm && (
            <EmptyState
              icon={<BriefcaseIcon size={22} />}
              title="No services listed yet"
              description="Add your first service listing so customers searching on HandyNG can discover and request your work."
              actionLabel="Add your first service"
              onAction={() => setShowForm(true)}
            />
          )}

          {/* Edit Service Modal */}
          <Modal
            open={Boolean(editTarget)}
            onClose={() => setEditTarget(null)}
            title="Edit Service Listing"
            description={
              editTarget?.service_categories?.name
                ? `Category: ${editTarget.service_categories.name}`
                : 'Update service title, description, or pricing expectations'
            }
            size="md"
          >
            <form onSubmit={handleSaveEdit} className="space-y-4">
              {editError && <Alert variant="error">{editError}</Alert>}

              <Input
                label="Service name"
                type="text"
                required
                value={editForm.name}
                onChange={(e) => setEditForm((p) => ({ ...p, name: e.target.value }))}
              />

              <Textarea
                label="Description"
                rows={3}
                value={editForm.description}
                onChange={(e) => setEditForm((p) => ({ ...p, description: e.target.value }))}
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Select
                  label="Pricing"
                  value={editForm.pricing_type}
                  onChange={(e) =>
                    setEditForm((p) => ({
                      ...p,
                      pricing_type: e.target.value as PricingType,
                    }))
                  }
                >
                  <option value="negotiable">Negotiable</option>
                  <option value="fixed">Fixed</option>
                  <option value="starting_from">Starting from</option>
                  <option value="inspection_required">After inspection</option>
                </Select>
                <Input
                  label="Price from (₦)"
                  type="number"
                  min="0"
                  value={editForm.price_from}
                  onChange={(e) => setEditForm((p) => ({ ...p, price_from: e.target.value }))}
                />
                <Input
                  label="Price to (₦)"
                  type="number"
                  min="0"
                  value={editForm.price_to}
                  onChange={(e) => setEditForm((p) => ({ ...p, price_to: e.target.value }))}
                />
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-line pt-4">
                <Button type="button" variant="outline" size="sm" onClick={() => setEditTarget(null)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm" loading={savingEdit}>
                  Save Changes
                </Button>
              </div>
            </form>
          </Modal>

          <ConfirmDialog
            open={!!deleteTarget}
            onClose={() => setDeleteTarget(null)}
            onConfirm={confirmDelete}
            title="Delete service?"
            description={
              deleteTarget
                ? `Are you sure you want to delete "${deleteTarget.name}"? This cannot be undone.`
                : ''
            }
            confirmLabel="Delete Service"
            destructive
            loading={deleting}
          />
        </div>
      )}
    </ArtisanDashboardLayout>
  );
}
