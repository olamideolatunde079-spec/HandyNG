import { api } from '@/lib/api';
import type { RequestMessage } from '@/lib/mockStore';
import type { DisputeRecord, RequestAttachment, RequestQuotation } from '@/types/marketplace';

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

export function getAttachmentsForRequest(): RequestAttachment[] {
  return DEMO_ATTACHMENTS.map((a) => ({ ...a }));
}

export async function fetchQuotationsForRequest(
  token: string,
  requestId: string
): Promise<RequestQuotation[]> {
  const res = await api.get<RequestQuotation[]>(
    `/api/v1/requests/${encodeURIComponent(requestId)}/quotations`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return res.data;
}

export async function submitQuotation(
  token: string,
  input: {
    request_id: string;
    amount_ngn: number;
    materials_included: boolean;
    estimated_duration: string;
    breakdown: string;
    notes?: string;
  }
): Promise<{ ok: true; quotation: RequestQuotation; message: string }> {
  const res = await api.post<RequestQuotation>(
    `/api/v1/requests/${encodeURIComponent(input.request_id)}/quotations`,
    input,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return {
    ok: true,
    quotation: res.data,
    message: res.message || 'Quotation sent to customer.',
  };
}

export async function respondToQuotation(
  token: string,
  quotationId: string,
  decision: 'accepted' | 'declined'
): Promise<{ ok: true; quotation: RequestQuotation; message: string }> {
  const res = await api.patch<RequestQuotation>(
    `/api/v1/quotations/${encodeURIComponent(quotationId)}`,
    { status: decision },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return {
    ok: true,
    quotation: res.data,
    message: res.message || `Quotation ${decision}.`,
  };
}

export async function fetchRequestMessages(
  token: string,
  requestId: string
): Promise<RequestMessage[]> {
  const res = await api.get<RequestMessage[]>(
    `/api/v1/requests/${encodeURIComponent(requestId)}/messages`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return res.data;
}

export async function sendRequestMessage(
  token: string,
  requestId: string,
  body: string
): Promise<RequestMessage> {
  const res = await api.post<RequestMessage>(
    `/api/v1/requests/${encodeURIComponent(requestId)}/messages`,
    { body },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return res.data;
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
