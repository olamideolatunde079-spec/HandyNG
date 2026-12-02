import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { env } from './env';

/**
 * Development fallback.
 *
 * This mock must never pretend that database or storage operations
 * succeeded. It returns clear errors when Supabase is not configured.
 */
function createMockAdminClient(): SupabaseClient {
  console.warn(
    '[HandyNG] Supabase is not configured. Database and storage operations will fail.'
  );

  const unavailable = {
    message: 'Supabase is not configured. Add the backend Supabase credentials.',
    code: 'SUPABASE_NOT_CONFIGURED',
  };

  const queryStub = (): Record<string, unknown> => {
    const result = Promise.resolve({
      data: null,
      error: unavailable,
      count: 0,
    });

    const proxy: Record<string, unknown> = new Proxy(
      result as unknown as Record<string, unknown>,
      {
        get(target, prop) {
          if (prop === 'then' || prop === 'catch' || prop === 'finally') {
            return (
              target[prop as keyof typeof target] as (...args: unknown[]) => unknown
            ).bind(target);
          }

          return () => proxy;
        },
      }
    );

    return proxy;
  };

  const storageBucket = {
    upload: async () => ({ data: null, error: unavailable }),
    remove: async () => ({ data: null, error: unavailable }),
    createSignedUrl: async () => ({ data: null, error: unavailable }),
    getPublicUrl: () => ({ data: { publicUrl: '' } }),
  };

  return {
    from: () => queryStub(),
    rpc: async () => ({ data: null, error: unavailable }),
    storage: {
      from: () => storageBucket,
      getBucket: async () => ({ data: null, error: unavailable }),
      createBucket: async () => ({ data: null, error: unavailable }),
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
