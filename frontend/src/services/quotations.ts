import { api } from '@/lib/api';
import type { RequestMessage } from '@/lib/mockStore';
import type { PopulatedServiceRequest } from '@/services/requests';
import type {
  DisputeRecord,
  RequestAttachment,
  RequestFinalAgreement,
  RequestQuotation,
} from '@/types/marketplace';

export interface NegotiationThreadPayload {
  request: PopulatedServiceRequest;
  offers: RequestQuotation[];
  messages: RequestMessage[];
  final_agreement: RequestFinalAgreement | null;
}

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

export async function fetchNegotiationThread(
  token: string,
  requestId: string
): Promise<NegotiationThreadPayload> {
  const res = await api.get<NegotiationThreadPayload>(
    `/api/v1/requests/${encodeURIComponent(requestId)}/negotiation`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return res.data;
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

export interface SubmitQuotationInput {
  request_id: string;
  offer_type?: 'quotation' | 'counteroffer';
  labour_cost_ngn?: number;
  material_cost_ngn?: number;
  transport_cost_ngn?: number;
  other_charges_ngn?: number;
  amount_ngn: number;
  materials_included: boolean;
  estimated_duration: string;
  breakdown: string;
  notes?: string;
  terms_notes?: string;
}

export async function submitQuotation(
  token: string,
  input: SubmitQuotationInput
): Promise<{ ok: true; quotation: RequestQuotation; message: string }> {
  const res = await api.post<RequestQuotation>(
    `/api/v1/requests/${encodeURIComponent(input.request_id)}/quotations`,
    { ...input, offer_type: input.offer_type ?? 'quotation' },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return {
    ok: true,
    quotation: res.data,
    message: res.message || 'Quotation sent.',
  };
}

export async function submitCounteroffer(
  token: string,
  input: {
    request_id: string;
    amount_ngn: number;
    breakdown: string;
    estimated_duration?: string;
    notes?: string;
  }
): Promise<{ ok: true; quotation: RequestQuotation; message: string }> {
  const res = await api.post<RequestQuotation>(
    `/api/v1/requests/${encodeURIComponent(input.request_id)}/quotations`,
    {
      request_id: input.request_id,
      offer_type: 'counteroffer',
      amount_ngn: input.amount_ngn,
      materials_included: true,
      estimated_duration: input.estimated_duration || 'As discussed',
      breakdown: input.breakdown,
      notes: input.notes,
    },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return {
    ok: true,
    quotation: res.data,
    message: res.message || 'Counteroffer submitted.',
  };
}

export async function respondToQuotation(
  token: string,
  quotationId: string,
  decision: 'accepted' | 'rejected' | 'declined' | 'confirm_final',
  responseNote?: string
): Promise<{
  ok: true;
  quotation: RequestQuotation;
  final_agreement: RequestFinalAgreement | null;
  message: string;
}> {
  const res = await api.patch<{
    quotation: RequestQuotation;
    final_agreement: RequestFinalAgreement | null;
  }>(
    `/api/v1/quotations/${encodeURIComponent(quotationId)}`,
    { status: decision, ...(responseNote ? { response_note: responseNote } : {}) },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return {
    ok: true,
    quotation: res.data.quotation,
    final_agreement: res.data.final_agreement ?? null,
    message: res.message || `Offer ${decision}.`,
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
