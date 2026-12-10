import { createClient, SupabaseClient, Session, User, AuthError } from '@supabase/supabase-js';
import { getMockDb } from './mockStore';
import { UserRole } from '@/types/database';

let _client: SupabaseClient | null = null;

type AuthListener = (event: string, session: Session | null) => void;
const listeners = new Set<AuthListener>();
const STORAGE_KEY = 'handyng_mock_session_v1';

function buildSession(userId: string, email: string, role: UserRole, firstName: string, lastName: string): Session {
  const user: User = {
    id: userId,
    aud: 'authenticated',
    role: 'authenticated',
    email,
    app_metadata: { role },
    user_metadata: { role, first_name: firstName, last_name: lastName },
    created_at: new Date().toISOString(),
  } as User;

  return {
    access_token: `mock-token:${userId}:${role}:${encodeURIComponent(email)}:${encodeURIComponent(firstName)}:${encodeURIComponent(lastName)}`,
    refresh_token: `mock-refresh:${userId}`,
    expires_in: 3600,
    token_type: 'bearer',
    user,
  } as Session;
}

function readStoredSession(): Session | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

function writeStoredSession(session: Session | null) {
  if (typeof window === 'undefined') return;
  try {
    if (session) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

function notifyListeners(event: string, session: Session | null) {
  listeners.forEach((cb) => {
    try {
      cb(event, session);
    } catch {
      // ignore listener errors
    }
  });
}

function createMockSupabaseClient(): SupabaseClient {
  const mock = {
    auth: {
      async getSession() {
        return { data: { session: readStoredSession() }, error: null };
      },
      onAuthStateChange(callback: AuthListener) {
        listeners.add(callback);
        return {
          data: {
            subscription: {
              unsubscribe: () => {
                listeners.delete(callback);
              },
            },
          },
        };
      },
      async signUp({
        email,
        password,
        options,
      }: {
        email: string;
        password: string;
        options?: { data?: { first_name?: string; last_name?: string; role?: UserRole } };
      }) {
        const db = getMockDb();
        const normalized = email.trim().toLowerCase();
        const existing = db.users.find((u) => u.email.toLowerCase() === normalized);
        if (existing) {
          return {
            data: { user: null, session: null },
            error: { message: 'An account with this email already exists.' } as AuthError,
          };
        }

        const id = `user-${Date.now()}`;
        const role: UserRole = options?.data?.role ?? 'customer';
        const first_name = options?.data?.first_name ?? 'User';
        const last_name = options?.data?.last_name ?? '';
        const now = new Date().toISOString();

        db.users.push({ id, email: normalized, password, role, first_name, last_name });
        db.profiles.push({
          id: `prof-${Date.now()}`,
          user_id: id,
          first_name,
          last_name,
          phone: null,
          avatar_url: null,
          role,
          city: null,
          state: null,
          address: null,
          capabilities:
            role === 'artisan' ? ['find_services', 'offer_services'] : ['find_services'],
          created_at: now,
          updated_at: now,
        });

        if (role === 'artisan') {
          db.artisanProfiles.push({
            id: `art-${Date.now()}`,
            user_id: id,
            business_name: `${first_name} ${last_name}`.trim(),
            bio: null,
            years_experience: null,
            verification_status: 'pending',
            verification_submitted_at: null,
            verified_at: null,
            service_radius: 15,
            average_rating: 0,
            total_reviews: 0,
            completed_jobs: 0,
            created_at: now,
            updated_at: now,
          });
        }

        const session = buildSession(id, normalized, role, first_name, last_name);
        writeStoredSession(session);
        notifyListeners('SIGNED_IN', session);
        return { data: { user: session.user, session }, error: null };
      },
      async signInWithPassword({ email, password }: { email: string; password: string }) {
        const db = getMockDb();
        const normalized = email.trim().toLowerCase();
        const found = db.users.find(
          (u) => u.email.toLowerCase() === normalized && u.password === password
        );

        if (!found) {
          return {
            data: { user: null, session: null },
            error: { message: 'Invalid login credentials' } as AuthError,
          };
        }

        const session = buildSession(
          found.id,
          found.email,
          found.role,
          found.first_name,
          found.last_name
        );
        writeStoredSession(session);
        notifyListeners('SIGNED_IN', session);
        return { data: { user: session.user, session }, error: null };
      },
      async signOut() {
        writeStoredSession(null);
        notifyListeners('SIGNED_OUT', null);
        return { error: null };
      },
      async resetPasswordForEmail(_email: string) {
        return { data: {}, error: null };
      },
      async updateUser({ password }: { password?: string }) {
        const session = readStoredSession();
        if (!session) {
          return {
            data: { user: null },
            error: { message: 'Recovery session not found. Please request a new reset link.' } as AuthError,
          };
        }
        if (password) {
          const db = getMockDb();
          const userRecord = db.users.find((u) => u.id === session.user.id);
          if (userRecord) userRecord.password = password;
        }
        return { data: { user: session.user }, error: null };
      },
    },
    from(table: string) {
      return {
        select(_columns?: string) {
          return {
            eq(col: string, val: string) {
              return {
                async single() {
                  if (table === 'profiles' && col === 'user_id') {
                    const db = getMockDb();
                    let prof = db.profiles.find((p) => p.user_id === val) ?? null;
                    if (!prof) {
                      const session = readStoredSession();
                      if (session?.user?.id === val) {
                        const meta = session.user.user_metadata as {
                          first_name?: string;
                          last_name?: string;
                          role?: UserRole;
                        };
                        const now = new Date().toISOString();
                        const profRole = meta?.role ?? 'customer';
                        prof = {
                          id: `prof-${val}`,
                          user_id: val,
                          first_name: meta?.first_name ?? 'User',
                          last_name: meta?.last_name ?? '',
                          phone: null,
                          avatar_url: null,
                          role: profRole,
                          city: null,
                          state: null,
                          address: null,
                          capabilities:
                            profRole === 'artisan'
                              ? ['find_services', 'offer_services']
                              : ['find_services'],
                          created_at: now,
                          updated_at: now,
                        };
                        db.profiles.push(prof);
                      }
                    }
                    return { data: prof, error: prof ? null : { message: 'Not found' } };
                  }
                  return { data: null, error: null };
                },
              };
            },
          };
        },
      };
    },
  };

  return mock as unknown as SupabaseClient;
}

/**
 * Returns the Supabase browser client (anon/publishable key only),
 * or an in-memory stub when Supabase env vars are not configured.
 */
export function getSupabaseClient(): SupabaseClient {
  if (_client) return _client;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  const isRealSupabase =
    Boolean(url && key) &&
    /^https?:\/\/.+/.test(url!) &&
    !url!.includes('your_supabase') &&
    !url!.includes('your-project-ref') &&
    !key!.includes('your_supabase');

  if (!isRealSupabase) {
    _client = createMockSupabaseClient();
    return _client;
  }

  _client = createClient(url!, key!, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });

  return _client;
}
