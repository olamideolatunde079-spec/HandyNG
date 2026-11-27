import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { env } from './env';

/**
 * Backend Supabase client — uses the service-role key.
 * Falls back to a safe no-op stub when Supabase credentials are not configured.
 */
function createMockAdminClient(): SupabaseClient {
  console.warn('[AI Studio] Backend Supabase not configured — using no-op mock client');
  const queryStub = (): Record<string, unknown> => {
    const result = Promise.resolve({ data: null, error: null, count: 0 });
    const proxy: Record<string, unknown> = new Proxy(result as unknown as Record<string, unknown>, {
      get(target, prop) {
        if (prop === 'then' || prop === 'catch' || prop === 'finally') {
          return (target[prop as keyof typeof target] as (...args: unknown[]) => unknown).bind(
            target
          );
        }
        return () => proxy;
      },
    });
    return proxy;
  };

  return {
    from: () => queryStub(),
    storage: {
      from: () => ({
        upload: async () => ({ data: null, error: null }),
        getPublicUrl: () => ({ data: { publicUrl: '' } }),
      }),
    },
  } as unknown as SupabaseClient;
}

export const supabaseAdmin: SupabaseClient =
  env.supabase.url && env.supabase.serviceRoleKey
    ? createClient(env.supabase.url, env.supabase.serviceRoleKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      })
    : createMockAdminClient();
