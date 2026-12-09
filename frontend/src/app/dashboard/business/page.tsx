'use client';

import { FormEvent, useState } from 'react';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { CustomerDashboardLayout } from '@/components/layout';
import Alert from '@/components/ui/Alert';
import Badge, { StatusBadge } from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Input, { Select, Textarea } from '@/components/ui/Input';
import { LoadingState } from '@/components/ui/LoadingState';
import Modal from '@/components/ui/Modal';
import {
  BuildingIcon,
  CheckCircleIcon,
  MegaphoneIcon,
  PlusIcon,
  ShieldCheckIcon,
  StoreIcon,
} from '@/components/ui/Icons';
import {
  DEMO_ADVERTISEMENTS,
  submitAdvertisementRequest,
} from '@/services/opportunities';
import type { AdPlacementType, AdvertisementRequest } from '@/types/opportunities';

const AD_TYPE_LABELS: Record<AdPlacementType, string> = {
  shop_spotlight: 'Shop Spotlight (₦20,000 / 30 days)',
  equipment_tools: 'Equipment & Tools Listing (₦15,000 / 30 days)',
  sponsored_service: 'Sponsored Service Banner (₦10,000 / 14 days)',
};

const AD_FEES: Record<AdPlacementType, { fee: number; duration: string }> = {
  shop_spotlight: { fee: 20000, duration: '30 days' },
  equipment_tools: { fee: 15000, duration: '30 days' },
  sponsored_service: { fee: 10000, duration: '14 days' },
};

export default function BusinessAdvertisingPage() {
  const { initialized } = useRequireAuth();
  const [adRequests] = useState<AdvertisementRequest[]>(DEMO_ADVERTISEMENTS);

  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState('');
  const [formError, setFormError] = useState('');

  const [form, setForm] = useState({
    business_name: '',
    contact_name: '',
    contact_phone: '',
    contact_email: '',
    ad_type: 'shop_spotlight' as AdPlacementType,
    title: '',
    headline: '',
    description: '',
    target_location: 'Jalingo & Taraba State',
  });

  async function handleSubmitAd(e: FormEvent) {
    e.preventDefault();
    setFormError('');
    setNotice('');

    if (!form.business_name.trim() || !form.title.trim() || !form.contact_phone.trim()) {
      setFormError('Business name, advertisement title, and contact phone are required.');
      return;
    }

    const plan = AD_FEES[form.ad_type];
    setSubmitting(true);
    try {
      const result = await submitAdvertisementRequest({
        business_name: form.business_name.trim(),
        contact_name: form.contact_name.trim() || form.business_name.trim(),
        contact_phone: form.contact_phone.trim(),
        contact_email: form.contact_email.trim() || null,
        ad_type: form.ad_type,
        title: form.title.trim(),
        headline: form.headline.trim() || form.title.trim(),
        description: form.description.trim(),
        target_location: form.target_location.trim(),
        duration_label: plan.duration,
        fee_ngn: plan.fee,
      });

      setNotice(result.message);
      setShowModal(false);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <CustomerDashboardLayout
      title="Business & Advertising"
      subtitle="Present your local store or equipment supply business and request admin-moderated advertisements"
      headerActions={
        <Button size="sm" leftIcon={<PlusIcon size={15} />} onClick={() => setShowModal(true)}>
          Request Advertisement
        </Button>
      }
    >
      {!initialized ? (
        <LoadingState label="Loading business workspace…" />
      ) : (
        <div className="space-y-6">
          {notice && (
            <Alert variant="warning" onClose={() => setNotice('')}>
              {notice}
            </Alert>
          )}

          {/* Advertising Workflow Explanation */}
          <Card padding="md" className="border-brand-border bg-brand-subtle/45 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand border border-brand-border">
                  <MegaphoneIcon size={19} />
                </span>
                <div>
                  <h2 className="text-base font-semibold text-ink">
                    Admin-Moderated Sponsored Listings
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-ink-secondary">
                    HandyNG reviews every store and equipment advert to verify business authenticity
                    before publication across Taraba State and Nigeria.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {[
                '1. Submit Request',
                '2. Admin Review',
                '3. Payment Confirmation',
                '4. Approval',
                '5. Publication',
              ].map((step) => (
                <div
                  key={step}
                  className="flex items-center gap-1.5 rounded-xl border border-brand-border/60 bg-surface px-3 py-2 text-xs font-medium text-ink"
                >
                  <CheckCircleIcon size={13} className="shrink-0 text-brand" />
                  <span>{step}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Placement Options */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Card padding="md" className="space-y-2">
              <div className="flex items-center gap-2 text-brand">
                <StoreIcon size={18} />
                <h3 className="text-sm font-semibold text-ink">Shop Spotlight</h3>
              </div>
              <p className="text-xs text-ink-secondary leading-relaxed">
                Feature your physical hardware, electrical, solar, or building materials shop to
                local homeowners and artisans.
              </p>
              <p className="pt-1 text-sm font-bold text-ink tabular-nums">₦20,000 / 30 days</p>
            </Card>

            <Card padding="md" className="space-y-2">
              <div className="flex items-center gap-2 text-brand">
                <BuildingIcon size={18} />
                <h3 className="text-sm font-semibold text-ink">Equipment &amp; Tools Ad</h3>
              </div>
              <p className="text-xs text-ink-secondary leading-relaxed">
                Promote machinery rentals, generators, plumbing fittings, or trade tools directly to
                service providers.
              </p>
              <p className="pt-1 text-sm font-bold text-ink tabular-nums">₦15,000 / 30 days</p>
            </Card>

            <Card padding="md" className="space-y-2">
              <div className="flex items-center gap-2 text-brand">
                <ShieldCheckIcon size={18} />
                <h3 className="text-sm font-semibold text-ink">Sponsored Service Banner</h3>
              </div>
              <p className="text-xs text-ink-secondary leading-relaxed">
                Highlight seasonal service promotions or bulk contractor supply offers in targeted
                Taraba locations.
              </p>
              <p className="pt-1 text-sm font-bold text-ink tabular-nums">₦10,000 / 14 days</p>
            </Card>
          </div>

          {/* Request & Payment Status History */}
          <Card padding="md" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-semibold text-ink">
                    Advertisement Requests &amp; Payment Status
                  </h2>
                  <Badge variant="neutral" size="sm">
                    Demonstration sample
                  </Badge>
                </div>
                <p className="mt-0.5 text-xs text-ink-muted">
                  No automated online card payment is active. Administrators confirm manual
                  transfers before moving listings to Published.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowModal(true)}
              >
                New Ad Request
              </Button>
            </div>

            <div className="space-y-3">
              {adRequests.map((ad) => (
                <div
                  key={ad.id}
                  className="flex flex-col gap-3 rounded-xl border border-line bg-canvas p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-ink">{ad.title}</p>
                      <StatusBadge status={ad.status} size="sm" />
                      <Badge variant="info" size="sm">
                        Payment: {ad.payment_status.replace(/_/g, ' ')}
                      </Badge>
                    </div>
                    <p className="text-xs text-ink-secondary">
                      {ad.business_name} &middot; {ad.target_location} &middot; {ad.duration_label}
                    </p>
                    {ad.admin_notes && (
                      <p className="text-xs text-ink-muted">Admin note: {ad.admin_notes}</p>
                    )}
                  </div>
                  <div className="text-left sm:text-right shrink-0">
                    <p className="text-sm font-bold text-ink tabular-nums">
                      ₦{ad.fee_ngn.toLocaleString()}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {new Date(ad.submitted_at).toLocaleDateString('en-NG', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Modal
            open={showModal}
            onClose={() => setShowModal(false)}
            title="Submit Sponsored Advertisement Request"
            description="Submit your business listing details for HandyNG administrator review and manual payment confirmation."
            size="lg"
          >
            <form onSubmit={handleSubmitAd} className="space-y-4">
              {formError && <Alert variant="error">{formError}</Alert>}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Business / store name"
                  required
                  value={form.business_name}
                  onChange={(e) => setForm((p) => ({ ...p, business_name: e.target.value }))}
                  placeholder="e.g. Barde Tools & Building Supply"
                />
                <Input
                  label="Contact person"
                  value={form.contact_name}
                  onChange={(e) => setForm((p) => ({ ...p, contact_name: e.target.value }))}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Phone number"
                  type="tel"
                  required
                  value={form.contact_phone}
                  onChange={(e) => setForm((p) => ({ ...p, contact_phone: e.target.value }))}
                />
                <Input
                  label="Email (optional)"
                  type="email"
                  value={form.contact_email}
                  onChange={(e) => setForm((p) => ({ ...p, contact_email: e.target.value }))}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Select
                  label="Placement option"
                  value={form.ad_type}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, ad_type: e.target.value as AdPlacementType }))
                  }
                >
                  {(Object.keys(AD_TYPE_LABELS) as AdPlacementType[]).map((key) => (
                    <option key={key} value={key}>
                      {AD_TYPE_LABELS[key]}
                    </option>
                  ))}
                </Select>
                <Input
                  label="Target location"
                  value={form.target_location}
                  onChange={(e) => setForm((p) => ({ ...p, target_location: e.target.value }))}
                />
              </div>

              <Input
                label="Listing title"
                required
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g. Wholesale Solar Panels & Inverter Depot"
              />

              <Input
                label="Short headline / promotion"
                value={form.headline}
                onChange={(e) => setForm((p) => ({ ...p, headline: e.target.value }))}
                placeholder="e.g. 10% trade discount for verified HandyNG artisans"
              />

              <Textarea
                label="Business & offer description"
                rows={3}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Describe products, tools, store address, and opening hours…"
              />

              <Alert variant="info">
                No payment is collected here. Once submitted and reviewed by an administrator,
                official transfer confirmation details are coordinated before publication.
              </Alert>

              <div className="flex items-center justify-end gap-2 border-t border-line pt-4">
                <Button type="button" variant="outline" size="sm" onClick={() => setShowModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm" loading={submitting}>
                  Submit Ad Request
                </Button>
              </div>
            </form>
          </Modal>
        </div>
      )}
    </CustomerDashboardLayout>
  );
}
