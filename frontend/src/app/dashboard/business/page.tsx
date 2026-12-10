'use client';

import { FormEvent, useState } from 'react';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { CustomerDashboardLayout } from '@/components/layout';
import {
  Alert,
  Badge,
  Button,
  Card,
  Input,
  LoadingState,
  Modal,
  Select,
  StatusBadge,
  Textarea,
  formatNgn,
} from '@/components/ui';
import {
  BuildingIcon,
  CheckCircleIcon,
  ImageIcon,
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

const AD_LIFECYCLE_STAGES = [
  'draft',
  'submitted',
  'under_review',
  'awaiting_payment',
  'payment_verification_pending',
  'approved',
  'scheduled',
  'published',
  'rejected',
  'expired',
] as const;

export default function BusinessAdvertisingPage() {
  const { initialized } = useRequireAuth();
  const [adRequests, setAdRequests] = useState<AdvertisementRequest[]>(DEMO_ADVERTISEMENTS);

  // Business Profile Preview
  const [bizProfile, setBizProfile] = useState({
    store_name: 'Taraba Electrical & Solar Supply',
    category: 'Building Materials & Solar',
    address: 'No. 42 Hammaruwa Way, Jalingo, Taraba State',
    phone: '+234 803 555 0144',
    about: 'Authorized retail and contractor wholesale supply for solar inverters, batteries, and plumbing fittings.',
  });
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [profileNotice, setProfileNotice] = useState('');

  // Ad modal state
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState('');
  const [formError, setFormError] = useState('');
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);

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
    scheduled_start: '',
  });

  function handleSaveBusinessProfile(e: FormEvent) {
    e.preventDefault();
    setProfileNotice(
      'Business profile preview updated in this session. Connect POST /api/v1/business/profile on the backend to persist store metadata and logo uploads.'
    );
  }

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
      const payload = {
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
      };
      const result = await submitAdvertisementRequest(payload);

      setAdRequests((prev) => [
        {
          id: `ad-preview-${Date.now()}`,
          business_id: 'biz-current',
          ...payload,
          banner_url: bannerPreview,
          scheduled_start: form.scheduled_start || null,
          status: 'submitted',
          payment_status: 'awaiting_payment',
          admin_notes: null,
          submitted_at: new Date().toISOString(),
          is_demonstration: true,
        },
        ...prev,
      ]);

      setNotice(result.message);
      setBannerPreview(null);
      setShowModal(false);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <CustomerDashboardLayout
      title="Business & Advertising"
      subtitle="Manage your store identity, banner previews, and 10-stage sponsored advertisement workflow"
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
          {profileNotice && (
            <Alert variant="info" onClose={() => setProfileNotice('')}>
              {profileNotice}
            </Alert>
          )}

          {/* Business Profile & Logo Card */}
          <Card padding="lg" className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
              <div>
                <h2 className="text-base font-semibold text-ink">Business Profile</h2>
                <p className="text-xs text-ink-muted">
                  Store details and logo shown alongside approved sponsored listings.
                </p>
              </div>
              <Badge variant="neutral" size="sm">
                Session Preview
              </Badge>
            </div>

            <form onSubmit={handleSaveBusinessProfile} className="space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-line bg-canvas">
                  {logoPreview ? (
                    <img src={logoPreview} alt="Store logo" className="h-full w-full object-cover" />
                  ) : (
                    <StoreIcon size={24} className="text-brand" />
                  )}
                </div>
                <div className="space-y-1.5">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-line-strong bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:bg-canvas">
                    <ImageIcon size={14} className="text-brand" />
                    <span>{logoPreview ? 'Change Business Logo' : 'Upload Business Logo'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) setLogoPreview(URL.createObjectURL(f));
                      }}
                      className="sr-only"
                    />
                  </label>
                  <p className="text-[11px] text-ink-muted">Square PNG or JPEG recommended.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Registered / Store Name"
                  value={bizProfile.store_name}
                  onChange={(e) => setBizProfile((p) => ({ ...p, store_name: e.target.value }))}
                />
                <Input
                  label="Trade / Supply Category"
                  value={bizProfile.category}
                  onChange={(e) => setBizProfile((p) => ({ ...p, category: e.target.value }))}
                />
                <Input
                  label="Shop Address"
                  value={bizProfile.address}
                  onChange={(e) => setBizProfile((p) => ({ ...p, address: e.target.value }))}
                />
                <Input
                  label="Business Phone"
                  value={bizProfile.phone}
                  onChange={(e) => setBizProfile((p) => ({ ...p, phone: e.target.value }))}
                />
              </div>

              <Textarea
                label="About Your Business"
                rows={2}
                value={bizProfile.about}
                onChange={(e) => setBizProfile((p) => ({ ...p, about: e.target.value }))}
              />

              <div className="flex justify-end">
                <Button type="submit" variant="outline" size="sm">
                  Save Business Profile
                </Button>
              </div>
            </form>
          </Card>

          {/* 10-Stage Ad Lifecycle Overview */}
          <Card padding="md" className="border-brand-border bg-brand-subtle/45 space-y-4">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand border border-brand-border">
                <MegaphoneIcon size={19} />
              </span>
              <div>
                <h2 className="text-base font-semibold text-ink">
                  Sponsored Advertisement Lifecycle
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-ink-secondary">
                  Every advertisement progresses transparently from submission through review, payment verification, scheduling, and publication.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {AD_LIFECYCLE_STAGES.map((stage) => (
                <StatusBadge key={stage} status={stage} size="sm" />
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
                  Administrators verify payments before scheduling and publishing sponsored campaigns.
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
                  <div className="flex items-start gap-3 min-w-0">
                    {ad.banner_url && (
                      <img
                        src={ad.banner_url}
                        alt={ad.title}
                        className="h-14 w-20 shrink-0 rounded-lg object-cover border border-line"
                      />
                    )}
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
                  </div>
                  <div className="text-left sm:text-right shrink-0">
                    <p className="text-sm font-bold text-ink tabular-nums">
                      {formatNgn(ad.fee_ngn)}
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
            description="Submit creative details and target location for HandyNG administrator review."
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

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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
                <Input
                  label="Preferred Start Date"
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  value={form.scheduled_start}
                  onChange={(e) => setForm((p) => ({ ...p, scheduled_start: e.target.value }))}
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

              <div className="space-y-2">
                <span className="text-sm font-medium text-ink">
                  Ad Banner Creative Preview (Optional)
                </span>
                {bannerPreview ? (
                  <div className="space-y-2">
                    <img
                      src={bannerPreview}
                      alt="Ad banner preview"
                      className="h-32 w-full rounded-xl object-cover border border-line"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setBannerPreview(null)}
                    >
                      Remove Banner
                    </Button>
                  </div>
                ) : (
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-line-strong bg-canvas/50 px-4 py-4 text-xs text-ink-secondary hover:border-brand-border">
                    <ImageIcon size={16} className="text-brand" />
                    <span>Upload banner creative (16:9 recommended)</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) setBannerPreview(URL.createObjectURL(f));
                      }}
                      className="sr-only"
                    />
                  </label>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 rounded-xl border border-line bg-canvas px-4 py-3 text-xs">
                <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                  <CheckCircleIcon size={14} className="text-brand" />
                  Selected Fee:
                </span>
                <span className="font-bold text-ink tabular-nums">
                  {formatNgn(AD_FEES[form.ad_type].fee)} / {AD_FEES[form.ad_type].duration}
                </span>
              </div>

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
