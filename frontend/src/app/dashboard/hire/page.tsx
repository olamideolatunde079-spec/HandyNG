'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useAuth } from '@/contexts/AuthContext';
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
  Tabs,
  Textarea,
} from '@/components/ui';
import { ArtisanCard } from '@/components/discovery';
import {
  ArrowRightIcon,
  BriefcaseIcon,
  PlusIcon,
  UsersIcon,
} from '@/components/ui/Icons';
import { ArtisanListItem, fetchArtisans } from '@/services/artisans';
import {
  DEMO_JOB_REQUESTS,
  submitJobPublicationRequest,
} from '@/services/opportunities';
import type { EmploymentType, JobPublicationRequest } from '@/types/opportunities';

export default function HireWorkersPage() {
  const { initialized } = useRequireAuth();
  const { user, profile } = useAuth();

  const [artisans, setArtisans] = useState<ArtisanListItem[]>([]);
  const [loadingArtisans, setLoadingArtisans] = useState(true);
  const [requests, setRequests] = useState<JobPublicationRequest[]>(DEMO_JOB_REQUESTS);

  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedbackNotice, setFeedbackNotice] = useState('');
  const [formError, setFormError] = useState('');

  const [form, setForm] = useState({
    employer_name: '',
    title: '',
    category: 'Electrical & Solar',
    location: 'Jalingo, Taraba State',
    employment_type: 'Full-time' as EmploymentType,
    salary_range: '',
    expires_at: '',
    description: '',
    requirements: '',
    contact_phone: '',
    contact_email: '',
    contact_instructions: '',
  });

  useEffect(() => {
    let active = true;
    fetchArtisans({ verified: true, limit: 4 })
      .then((res) => {
        if (active) setArtisans(res.items);
      })
      .catch(() => {
        if (active) setArtisans([]);
      })
      .finally(() => {
        if (active) setLoadingArtisans(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmitVacancy(e: FormEvent) {
    e.preventDefault();
    setFormError('');
    setFeedbackNotice('');

    if (!form.employer_name.trim() || !form.title.trim() || !form.contact_phone.trim()) {
      setFormError('Employer name, vacancy title, and direct phone number are required.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        requester_name: profile
          ? `${profile.first_name} ${profile.last_name}`.trim()
          : 'Account User',
        requester_email: user?.email ?? '',
        employer_name: form.employer_name.trim(),
        title: form.title.trim(),
        category: form.category,
        location: form.location.trim(),
        employment_type: form.employment_type,
        salary_range: form.salary_range.trim() || 'Negotiable',
        description: form.description.trim(),
        requirements: form.requirements
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
        contact_phone: form.contact_phone.trim(),
        contact_email: form.contact_email.trim() || null,
        contact_instructions:
          form.contact_instructions.trim() || 'Call directly during working hours.',
      };

      const result = await submitJobPublicationRequest(payload);
      setRequests((prev) => [
        {
          id: `job-req-preview-${Date.now()}`,
          ...payload,
          expires_at: form.expires_at || null,
          status: 'pending_review',
          payment_status: 'awaiting_payment',
          admin_notes: null,
          submitted_at: new Date().toISOString(),
          is_demonstration: true,
        },
        ...prev,
      ]);

      setFeedbackNotice(result.message);
      setShowModal(false);
    } finally {
      setSubmitting(false);
    }
  }

  const [activeTab, setActiveTab] = useState<'vacancies' | 'artisans'>('vacancies');

  return (
    <CustomerDashboardLayout
      title="Hire Workers"
      subtitle="Book verified artisans or submit a job vacancy"
      headerActions={
        <Button size="sm" leftIcon={<PlusIcon size={15} />} onClick={() => setShowModal(true)}>
          Post Vacancy
        </Button>
      }
    >
      {!initialized ? (
        <LoadingState label="Loading hiring workspace…" />
      ) : (
        <div className="space-y-5">
          {feedbackNotice && (
            <Alert variant="warning" onClose={() => setFeedbackNotice('')}>
              {feedbackNotice}
            </Alert>
          )}

          <Tabs
            variant="segmented"
            value={activeTab}
            onChange={(val) => setActiveTab(val as 'vacancies' | 'artisans')}
            items={[
              { value: 'vacancies', label: 'Vacancy Requests', count: requests.length },
              { value: 'artisans', label: 'Verified Tradespeople', count: artisans.length },
            ]}
          />

          {activeTab === 'vacancies' && (
            <Card padding="md" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
                <div>
                  <h2 className="text-base font-semibold text-ink">Vacancy Submissions</h2>
                  <p className="text-xs text-ink-muted">
                    Reviewed by admin before appearing on the public job board.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  leftIcon={<BriefcaseIcon size={14} />}
                  onClick={() => setShowModal(true)}
                >
                  Submit Vacancy
                </Button>
              </div>

              <div className="space-y-3">
                {requests.map((req) => (
                  <div
                    key={req.id}
                    className="flex flex-col gap-3 rounded-xl border border-line bg-canvas p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-ink">{req.title}</p>
                        <StatusBadge status={req.status} size="sm" />
                        <Badge variant="info" size="sm">
                          {req.payment_status.replace(/_/g, ' ')}
                        </Badge>
                      </div>
                      <p className="text-xs text-ink-secondary">
                        {req.employer_name} &middot; {req.location} &middot; {req.employment_type}
                      </p>
                      <p className="text-xs text-ink-muted">
                        Contact: {req.contact_phone}
                        {req.expires_at ? ` · Closes ${new Date(req.expires_at).toLocaleDateString('en-NG')}` : ''}
                      </p>
                    </div>
                    <span className="text-xs text-ink-muted shrink-0">
                      {new Date(req.submitted_at).toLocaleDateString('en-NG', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {activeTab === 'artisans' && (
            <Card padding="md" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
                <div className="flex items-center gap-2">
                  <UsersIcon size={17} className="text-brand" />
                  <h2 className="text-base font-semibold text-ink">Verified Providers</h2>
                </div>
                <Link
                  href="/artisans"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
                >
                  <span>Full Directory</span>
                  <ArrowRightIcon size={14} />
                </Link>
              </div>

              {loadingArtisans ? (
                <LoadingState label="Loading verified providers…" />
              ) : artisans.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {artisans.slice(0, 4).map((artisan) => (
                    <ArtisanCard key={artisan.id} artisan={artisan} />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-ink-secondary">
                  Visit the{' '}
                  <Link href="/artisans" className="font-semibold text-brand hover:underline">
                    Artisan Directory
                  </Link>{' '}
                  to search verified tradespeople.
                </p>
              )}
            </Card>
          )}

          <Modal
            open={showModal}
            onClose={() => setShowModal(false)}
            title="Request Vacancy Publication"
            description="No formal business incorporation is required. Approved listings display your direct contact details for job seekers."
            size="lg"
          >
            <form onSubmit={handleSubmitVacancy} className="space-y-4">
              {formError && <Alert variant="error">{formError}</Alert>}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Employer or workshop name"
                  required
                  value={form.employer_name}
                  onChange={(e) => setForm((p) => ({ ...p, employer_name: e.target.value }))}
                  placeholder="e.g. Jalingo Solar Workshop"
                />
                <Input
                  label="Job title"
                  required
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="e.g. Apprentice Electrician"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Select
                  label="Category"
                  value={form.category}
                  onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                >
                  <option>Electrical &amp; Solar</option>
                  <option>Plumbing</option>
                  <option>Carpentry &amp; Furniture</option>
                  <option>AC &amp; Refrigeration</option>
                  <option>Mechanic &amp; Auto</option>
                  <option>Tailoring</option>
                  <option>Retail &amp; Supply</option>
                </Select>

                <Select
                  label="Employment type"
                  value={form.employment_type}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, employment_type: e.target.value as EmploymentType }))
                  }
                >
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Contract">Contract</option>
                  <option value="Apprenticeship">Apprenticeship</option>
                </Select>

                <Input
                  label="Pay / Stipend range"
                  value={form.salary_range}
                  onChange={(e) => setForm((p) => ({ ...p, salary_range: e.target.value }))}
                  placeholder="e.g. ₦65,000 / month"
                />

                <Input
                  label="Closing Date (Optional)"
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  value={form.expires_at}
                  onChange={(e) => setForm((p) => ({ ...p, expires_at: e.target.value }))}
                />
              </div>

              <Input
                label="Location"
                required
                value={form.location}
                onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
              />

              <Textarea
                label="Job description"
                rows={3}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Describe daily responsibilities and workshop expectations…"
              />

              <Textarea
                label="Requirements (one per line)"
                rows={2}
                value={form.requirements}
                onChange={(e) => setForm((p) => ({ ...p, requirements: e.target.value }))}
                placeholder="2+ years experience&#10;Resides in Jalingo"
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Direct contact phone"
                  type="tel"
                  required
                  value={form.contact_phone}
                  onChange={(e) => setForm((p) => ({ ...p, contact_phone: e.target.value }))}
                  placeholder="+234 803 000 0000"
                />
                <Input
                  label="Contact email (optional)"
                  type="email"
                  value={form.contact_email}
                  onChange={(e) => setForm((p) => ({ ...p, contact_email: e.target.value }))}
                />
              </div>

              <Input
                label="Contact instructions"
                value={form.contact_instructions}
                onChange={(e) => setForm((p) => ({ ...p, contact_instructions: e.target.value }))}
                placeholder="e.g. Call between 9 AM and 5 PM or visit the shop"
              />

              <div className="flex items-center justify-end gap-2 border-t border-line pt-4">
                <Button type="button" variant="outline" size="sm" onClick={() => setShowModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm" loading={submitting}>
                  Submit for Admin Review
                </Button>
              </div>
            </form>
          </Modal>
        </div>
      )}
    </CustomerDashboardLayout>
  );
}
