'use client';

import { useEffect, useState } from 'react';
import { Alert, Button, Input, Modal, Textarea, formatNgn } from '@/components/ui';
import { submitQuotation } from '@/services/quotations';
import type { RequestQuotation } from '@/types/marketplace';

export interface QuotationBuilderModalProps {
  open: boolean;
  onClose: () => void;
  token: string;
  requestId: string;
  requestTitle: string;
  referenceNumber?: string;
  initialBudgetNgn?: number | null;
  existingOffer?: RequestQuotation | null;
  agreementLocked?: boolean;
  onSubmitted: (quotation: RequestQuotation, message: string) => void | Promise<void>;
}

function parseNonNegative(val: string): number {
  const n = Number(val);
  if (!val.trim() || Number.isNaN(n) || n < 0) return 0;
  return Math.round(n);
}

export default function QuotationBuilderModal({
  open,
  onClose,
  token,
  requestId,
  requestTitle,
  referenceNumber,
  initialBudgetNgn,
  existingOffer,
  agreementLocked = false,
  onSubmitted,
}: QuotationBuilderModalProps) {
  const [labourCost, setLabourCost] = useState('');
  const [materialCost, setMaterialCost] = useState('');
  const [transportCost, setTransportCost] = useState('');
  const [otherCharges, setOtherCharges] = useState('');
  const [estimatedDuration, setEstimatedDuration] = useState('2 – 4 hours');
  const [workDescription, setWorkDescription] = useState('');
  const [termsNotes, setTermsNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (existingOffer && existingOffer.offer_type !== 'counteroffer') {
      setLabourCost(
        existingOffer.labour_cost_ngn != null
          ? String(existingOffer.labour_cost_ngn)
          : String(existingOffer.amount_ngn)
      );
      setMaterialCost(String(existingOffer.material_cost_ngn ?? 0));
      setTransportCost(String(existingOffer.transport_cost_ngn ?? 0));
      setOtherCharges(String(existingOffer.other_charges_ngn ?? 0));
      setEstimatedDuration(existingOffer.estimated_duration || '2 – 4 hours');
      setWorkDescription(existingOffer.breakdown || '');
      setTermsNotes(existingOffer.terms_notes ?? existingOffer.notes ?? '');
    } else {
      const seedBudget =
        existingOffer?.amount_ngn ?? (initialBudgetNgn && initialBudgetNgn > 0 ? initialBudgetNgn : 15000);
      setLabourCost(String(seedBudget));
      setMaterialCost('0');
      setTransportCost('0');
      setOtherCharges('0');
      setEstimatedDuration('2 – 4 hours');
      setWorkDescription('');
      setTermsNotes('');
    }
  }, [open, existingOffer, initialBudgetNgn]);

  const labourNgn = parseNonNegative(labourCost);
  const materialNgn = parseNonNegative(materialCost);
  const transportNgn = parseNonNegative(transportCost);
  const otherNgn = parseNonNegative(otherCharges);
  const totalNgn = labourNgn + materialNgn + transportNgn + otherNgn;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting || agreementLocked) return;

    if (totalNgn <= 0) {
      setError('Enter a valid labour or material cost so the quotation total is above ₦0.');
      return;
    }
    if (!estimatedDuration.trim()) {
      setError('Please enter an estimated completion time.');
      return;
    }
    if (!workDescription.trim()) {
      setError('Please describe the proposed work covered by this quotation.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const res = await submitQuotation(token, {
        request_id: requestId,
        offer_type: 'quotation',
        labour_cost_ngn: labourNgn,
        material_cost_ngn: materialNgn,
        transport_cost_ngn: transportNgn,
        other_charges_ngn: otherNgn,
        amount_ngn: totalNgn,
        materials_included: materialNgn > 0,
        estimated_duration: estimatedDuration.trim(),
        breakdown: workDescription.trim(),
        terms_notes: termsNotes.trim() || undefined,
        notes: termsNotes.trim() || undefined,
      });
      await onSubmitted(res.quotation, res.message);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit quotation.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={submitting ? () => {} : onClose}
      title="Submit Formal Quotation"
      description={
        referenceNumber
          ? `${referenceNumber} · ${requestTitle}`
          : `Itemized price breakdown for "${requestTitle}"`
      }
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {agreementLocked && (
          <Alert variant="warning">
            A final price agreement is already locked on this request. Unilateral quotation edits are
            disabled.
          </Alert>
        )}

        {error && (
          <Alert variant="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {initialBudgetNgn != null && initialBudgetNgn > 0 && (
          <div className="flex items-center justify-between rounded-xl border border-line bg-canvas px-4 py-2.5 text-xs">
            <span className="text-ink-secondary">Customer&apos;s initial proposed budget</span>
            <span className="font-semibold text-ink tabular-nums">{formatNgn(initialBudgetNgn)}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Labour Cost (₦)"
            type="number"
            min="0"
            step="100"
            required
            value={labourCost}
            onChange={(e) => setLabourCost(e.target.value)}
            placeholder="e.g. 12000"
            disabled={agreementLocked || submitting}
          />
          <Input
            label="Material Cost (₦)"
            type="number"
            min="0"
            step="100"
            value={materialCost}
            onChange={(e) => setMaterialCost(e.target.value)}
            placeholder="0 if customer provides materials"
            disabled={agreementLocked || submitting}
          />
          <Input
            label="Transportation / Logistics (₦, optional)"
            type="number"
            min="0"
            step="100"
            value={transportCost}
            onChange={(e) => setTransportCost(e.target.value)}
            placeholder="0"
            disabled={agreementLocked || submitting}
          />
          <Input
            label="Other Charges (₦, optional)"
            type="number"
            min="0"
            step="100"
            value={otherCharges}
            onChange={(e) => setOtherCharges(e.target.value)}
            placeholder="0"
            disabled={agreementLocked || submitting}
          />
        </div>

        <Input
          label="Estimated Completion Time"
          required
          value={estimatedDuration}
          onChange={(e) => setEstimatedDuration(e.target.value)}
          placeholder="e.g. 2 – 3 hours, or 1 working day"
          disabled={agreementLocked || submitting}
        />

        <Textarea
          label="Description of Proposed Work"
          required
          rows={3}
          value={workDescription}
          onChange={(e) => setWorkDescription(e.target.value)}
          placeholder="Outline the diagnostic checks, installation or repair steps, and materials included."
          disabled={agreementLocked || submitting}
        />

        <Textarea
          label="Terms or Additional Notes (Optional)"
          rows={2}
          value={termsNotes}
          onChange={(e) => setTermsNotes(e.target.value)}
          placeholder="e.g. Arrival window, warranty period, or conditions on spare parts."
          disabled={agreementLocked || submitting}
        />

        {/* Pre-submission Breakdown Preview */}
        <div className="rounded-xl border border-brand-border bg-brand-subtle/35 p-4 space-y-2.5">
          <div className="flex items-center justify-between border-b border-brand-border/60 pb-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-brand">
              Pre-Submission Quotation Breakdown
            </p>
            <span className="text-xs text-ink-muted">Nigerian Naira (₦)</span>
          </div>
          <dl className="space-y-1.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <dt className="text-ink-secondary">Labour Cost</dt>
              <dd className="font-medium text-ink tabular-nums">{formatNgn(labourNgn)}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-ink-secondary">Material Cost</dt>
              <dd className="font-medium text-ink tabular-nums">{formatNgn(materialNgn)}</dd>
            </div>
            {transportNgn > 0 && (
              <div className="flex items-center justify-between gap-2">
                <dt className="text-ink-secondary">Transportation / Additional Charges</dt>
                <dd className="font-medium text-ink tabular-nums">{formatNgn(transportNgn)}</dd>
              </div>
            )}
            {otherNgn > 0 && (
              <div className="flex items-center justify-between gap-2">
                <dt className="text-ink-secondary">Other Charges</dt>
                <dd className="font-medium text-ink tabular-nums">{formatNgn(otherNgn)}</dd>
              </div>
            )}
            <div className="flex items-center justify-between gap-2 border-t border-brand-border/60 pt-2">
              <dt className="text-sm font-semibold text-ink">Total Quotation Amount</dt>
              <dd className="text-lg font-bold text-brand tabular-nums">{formatNgn(totalNgn)}</dd>
            </div>
          </dl>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line pt-4">
          <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            loading={submitting}
            disabled={agreementLocked || totalNgn <= 0}
          >
            Submit Quotation ({formatNgn(totalNgn)})
          </Button>
        </div>
      </form>
    </Modal>
  );
}
