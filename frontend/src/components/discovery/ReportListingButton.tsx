'use client';

import { useState, FormEvent } from 'react';
import { Alert, Button, Input, Modal, Select, Textarea, useToast } from '@/components/ui';
import { FlagIcon } from '@/components/ui/Icons';
import { submitListingReportPreview } from '@/services/opportunities';

export interface ReportListingButtonProps {
  targetType: 'artisan' | 'service' | 'job' | 'advertisement';
  targetId: string;
  targetLabel: string;
  label?: string;
}

const REPORT_REASONS = [
  'Misleading or inaccurate details',
  'Suspected scam or advance-fee solicitation',
  'Unprofessional conduct or safety concern',
  'Spam or duplicate listing',
  'Outdated or expired information',
  'Other concern',
];

export default function ReportListingButton({
  targetType,
  targetId,
  targetLabel,
  label = 'Report Listing',
}: ReportListingButtonProps) {
  const { showToast } = useToast();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!details.trim()) {
      setNotice('Please provide brief details so our moderation team can review.');
      return;
    }
    setSubmitting(true);
    setNotice('');
    try {
      const res = await submitListingReportPreview({
        target_type: targetType,
        target_id: targetId,
        target_label: targetLabel,
        reason,
        details: details.trim(),
      });
      setNotice(res.message);
      showToast({ message: 'Report prepared for moderation review.', variant: 'info' });
      setDetails('');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setNotice('');
          setOpen(true);
        }}
        className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-medium text-ink-secondary hover:border-status-error-border hover:text-status-error transition-colors"
      >
        <FlagIcon size={13} />
        <span>{label}</span>
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={`Report ${targetType}`}
        description={`Submit a concern regarding "${targetLabel}" to HandyNG administrators.`}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {notice && <Alert variant="info">{notice}</Alert>}

          <Select
            label="Reason for report"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          >
            {REPORT_REASONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </Select>

          <Input label="Reported item" value={targetLabel} disabled />

          <Textarea
            label="Details"
            required
            rows={4}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Describe what happened or what appears inaccurate..."
          />

          <div className="flex flex-wrap justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
              Close
            </Button>
            <Button type="submit" variant="danger" loading={submitting}>
              Submit Report
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
