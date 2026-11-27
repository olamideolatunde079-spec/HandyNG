import { handleMockApiRequest } from './mockApiHandler';

/**
 * Base API client for communicating with the HandyNG API.
 *
 * Uses NEXT_PUBLIC_API_URL when configured; otherwise routes to the built-in
 * Next.js /api/v1 handler on port 3000 (and resolves directly in-memory during
 * server-side rendering / build-time static generation).
 */

const RAW_API_URL = process.env['NEXT_PUBLIC_API_URL'] ?? '';
const CONFIGURED_API_URL =
  RAW_API_URL &&
  !RAW_API_URL.includes('localhost:3001') &&
  !RAW_API_URL.includes('127.0.0.1:3001')
    ? RAW_API_URL
    : '';

export function getApiBaseUrl(): string {
  if (CONFIGURED_API_URL) return CONFIGURED_API_URL;
  if (typeof window !== 'undefined') return '';
  return 'http://127.0.0.1:3000';
}

// ── Shared response shape ──────────────────────────────────────

export interface ApiSuccess<T> {
  success: true;
  data: T;
  message: string;
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
  };
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

// ── Custom error class ─────────────────────────────────────────

export class ApiRequestError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly status?: number
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

// ── Core fetch wrapper ─────────────────────────────────────────

async function request<T>(path: string, options: RequestInit = {}): Promise<ApiSuccess<T>> {
  // When running on the server without an external API URL, resolve directly via
  // the in-memory handler so SSR and build-time SSG never fail with ECONNREFUSED.
  if (typeof window === 'undefined' && !CONFIGURED_API_URL) {
    const headers = options.headers as Record<string, string> | undefined;
    const authHeader = headers?.['Authorization'] ?? headers?.['authorization'] ?? null;
    let parsedBody: unknown = undefined;
    if (typeof options.body === 'string') {
      try {
        parsedBody = JSON.parse(options.body);
      } catch {
        parsedBody = undefined;
      }
    }
    const result = handleMockApiRequest(
      options.method ?? 'GET',
      path,
      authHeader,
      parsedBody
    );
    const body = result.body as ApiResponse<T>;
    if (!body.success) {
      throw new ApiRequestError(body.error.code, body.error.message, result.status);
    }
    return body;
  }

  const url = `${getApiBaseUrl()}${path}`;

  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  const body: ApiResponse<T> = await res.json();

  if (!body.success) {
    throw new ApiRequestError(body.error.code, body.error.message, res.status);
  }

  return body;
}

// ── Public helpers ─────────────────────────────────────────────

export const api = {
  get: <T>(path: string, options?: RequestInit) => request<T>(path, { method: 'GET', ...options }),

  post: <T>(path: string, body: unknown, options?: RequestInit) =>
    request<T>(path, {
      method: 'POST',
      body: JSON.stringify(body),
      ...options,
    }),

  patch: <T>(path: string, body: unknown, options?: RequestInit) =>
    request<T>(path, {
      method: 'PATCH',
      body: JSON.stringify(body),
      ...options,
    }),

  delete: <T>(path: string, options?: RequestInit) =>
    request<T>(path, { method: 'DELETE', ...options }),
};
