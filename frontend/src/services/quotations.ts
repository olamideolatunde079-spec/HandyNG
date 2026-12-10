import type { DisputeRecord, RequestAttachment, RequestQuotation } from '@/types/marketplace';

const DEMO_QUOTATIONS: RequestQuotation[] = [
  {
    id: 'qt-1',
    request_id: 'req-1',
    artisan_id: 'art-1',
    amount_ngn: 18500,
    materials_included: true,
    estimated_duration: '2 – 3 hours',
    breakdown:
      'Includes replacement PVC elbow joint, PTFE seal tape, sink trap inspection, and labour.',
    notes: 'Available same afternoon in Jalingo once confirmed.',
    status: 'accepted',
    created_at: '2026-02-18T09:15:00.000Z',
    updated_at: '2026-02-18T11:00:00.000Z',
  },
];

const DEMO_ATTACHMENTS: RequestAttachment[] = [
  {
    id: 'att-1',
    name: 'Kitchen pipe leak under cabinet',
    url: '/assets/aistudio/Had_to_do_this_afew_times_before_getting_plumbing_right_where_we_wanted_it__f959dfaa.jpeg',
    kind: 'client_issue',
    uploaded_at: '2026-02-18T08:00:00.000Z',
  },
  {
    id: 'att-2',
    name: 'Completed pressure-tested joint',
    url: '/assets/aistudio/40_Things_You_Should_Know_About_a_Home_By_Age_40_d9059634.jpeg',
    kind: 'completion_evidence',
    uploaded_at: '2026-02-19T14:00:00.000Z',
  },
];

export const DEMO_DISPUTES: DisputeRecord[] = [
  {
    id: 'disp-1',
    request_id: 'req-demo-dispute',
    request_title: 'Solar inverter battery wiring check',
    customer_id: 'cust-1',
    customer_name: 'Tunde Bakare',
    artisan_id: 'art-2',
    artisan_name: 'BelloPower Electrical & Solar',
    reason: 'Scope disagreement on changeover breaker replacement',
    description:
      'Customer reports the changeover switch still trips under heavy load after initial wiring inspection; provider notes breaker replacement was excluded from base quote.',
    evidence_urls: ['/assets/aistudio/Electrical_46f6ab9f.jpeg'],
    payment_reference: 'HNG-PAY-2026-1088',
    amount_ngn: 25000,
    status: 'open',
    resolution_outcome: null,
    admin_notes: null,
    created_at: '2026-02-20T09:45:00.000Z',
    updated_at: '2026-02-20T09:45:00.000Z',
    is_demonstration: true,
  },
];

export function getQuotationsForRequest(requestId: string): RequestQuotation[] {
  const matched = DEMO_QUOTATIONS.filter((q) => q.request_id === requestId);
  if (matched.length > 0) return matched;
  return [
    {
      id: `qt-preview-${requestId}`,
      request_id: requestId,
      artisan_id: 'art-preview',
      amount_ngn: 15000,
      materials_included: false,
      estimated_duration: 'Half day (3 – 4 hours)',
      breakdown: 'Standard inspection, fault isolation, and workmanship.',
      notes: 'Materials billed separately if replacements are required on site.',
      status: 'pending',
      created_at: '2026-02-19T10:00:00.000Z',
      updated_at: '2026-02-19T10:00:00.000Z',
    },
  ];
}

export function getAttachmentsForRequest(): RequestAttachment[] {
  return DEMO_ATTACHMENTS.map((a) => ({ ...a }));
}

export async function submitQuotationPreview(_input: {
  request_id: string;
  amount_ngn: number;
  materials_included: boolean;
  estimated_duration: string;
  breakdown: string;
  notes?: string;
}): Promise<{ ok: false; persisted: false; unavailable: true; message: string }> {
  return {
    ok: false,
    persisted: false,
    unavailable: true,
    message:
      'Quotation persistence requires the backend quotations endpoint. Preview updated in this view.',
  };
}

export async function respondToQuotationPreview(
  _quotationId: string,
  _decision: 'accepted' | 'declined'
): Promise<{ ok: false; persisted: false; unavailable: true; message: string }> {
  return {
    ok: false,
    persisted: false,
    unavailable: true,
    message:
      'Quotation acceptance/decline persistence will connect to the backend quotations API.',
  };
}

export async function submitDisputePreview(_input: {
  request_id: string;
  reason: string;
  description: string;
}): Promise<{ ok: false; persisted: false; unavailable: true; message: string }> {
  return {
    ok: false,
    persisted: false,
    unavailable: true,
    message:
      'Dispute submission has been recorded in this session preview; connect POST /api/v1/disputes on the backend for persistence.',
  };
}
