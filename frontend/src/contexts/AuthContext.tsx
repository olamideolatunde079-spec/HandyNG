
'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
  ReactNode,
} from 'react';

import { Session, User, AuthError } from '@supabase/supabase-js';
import { getSupabaseClient } from '@/lib/supabase';
import { fetchMyProfile } from '@/services/profile';
import {
  activateAccountCapabilities,
  readStoredCapabilities,
} from '@/services/capabilities';
import { UserRole } from '@/types/database';
import { CapabilityId, deriveCapabilitiesFromProfile } from '@/types/capabilities';
import { ALL_ADMIN_PERMISSIONS, AdminPermission, AdminTier } from '@/types/marketplace';

// ── Types ──────────────────────────────────────────────────────

export interface AuthProfile {
  id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  avatar_url: string | null;
  phone: string | null;
  city: string | null;
  state: string | null;
  address: string | null;
  lga?: string | null;
  capabilities?: CapabilityId[] | null;
  admin_tier?: AdminTier | null;
  admin_permissions?: AdminPermission[] | null;
}

interface AuthState {
  user: User | null;
  session: Session | null;
  profile: AuthProfile | null;
  loading: boolean;
  initialized: boolean;
}

interface AuthContextValue extends AuthState {
  capabilities: CapabilityId[];
  adminTier: AdminTier | null;
  adminPermissions: AdminPermission[];
  hasAdminPermission: (permission: AdminPermission) => boolean;

  signUp: (
    email: string,
    password: string,
    meta: {
      first_name: string;
      last_name: string;
      role?: 'customer' | 'artisan';
    }
  ) => Promise<{
    error: AuthError | null;
    requiresEmailConfirmation: boolean;
  }>;

  signIn: (
    email: string,
    password: string
  ) => Promise<{ error: AuthError | null }>;

  signOut: () => Promise<void>;

  resetPassword: (
    email: string
  ) => Promise<{ error: AuthError | null }>;

  refreshProfile: () => Promise<void>;
}

// ── Context ────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextValue | null>(null);

// ── Provider ───────────────────────────────────────────────────

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    session: null,
    profile: null,
    loading: true,
    initialized: false,
  });

  // Fetch profile separately from authentication events.
  const fetchProfile = useCallback(
    async (userId: string, accessToken?: string | null): Promise<AuthProfile | null> => {
      let resolved: AuthProfile | null = null;

      if (accessToken) {
        try {
          const apiProfile = await fetchMyProfile(accessToken);
          resolved = apiProfile as AuthProfile;
        } catch {
          // Fallback to Supabase table lookup below
        }
      }

      if (!resolved) {
        const { data, error } = await getSupabaseClient()
          .from('profiles')
          .select(
            'id, user_id, first_name, last_name, role, avatar_url, phone, city, state, address'
          )
          .eq('user_id', userId)
          .single();

        if (error || !data) {
          console.error('Could not load user profile:', error?.message);
          return null;
        }
        resolved = data as AuthProfile;
      }

      const storedCaps = readStoredCapabilities(userId);
      if (storedCaps && storedCaps.length > 0) {
        const merged = Array.from(
          new Set<CapabilityId>([
            ...(resolved.capabilities ?? []),
            ...storedCaps,
          ])
        );
        const serverMissing = merged.some(
          (cap) => !(resolved?.capabilities ?? []).includes(cap)
        );
        resolved = { ...resolved, capabilities: merged };
        if (serverMissing && accessToken) {
          void activateAccountCapabilities(accessToken, merged, userId).catch(() => null);
        }
      }

      return resolved;
    },
    []
  );

  // Refresh the currently logged-in user's profile.
  const refreshProfile = useCallback(async () => {
    const userId = state.user?.id;

    if (!userId) return;

    const profile = await fetchProfile(userId, state.session?.access_token);

    setState((prev) => {
      if (prev.user?.id !== userId) return prev;

      return { ...prev, profile };
    });
  }, [state.user?.id, state.session?.access_token, fetchProfile]);

  // ── Authentication initialization ────────────────────────────

  useEffect(() => {
    let mounted = true;
    let authEventVersion = 0;

    const client = getSupabaseClient();

    // Listen for authentication changes.
    // IMPORTANT: Do not perform database queries inside this callback.
    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, session) => {
      authEventVersion += 1;

      if (!mounted) return;

      setState((prev) => ({
        ...prev,
        user: session?.user ?? null,
        session,
        profile:
          prev.user?.id === session?.user?.id
            ? prev.profile
            : null,
        loading: false,
        initialized: true,
      }));
    });

    // Get the initial session.
    const initialVersion = authEventVersion;

    client.auth
      .getSession()
      .then(({ data: { session }, error }) => {
        if (!mounted || authEventVersion !== initialVersion) return;

        if (error) {
          console.error('Session initialization failed:', error.message);
        }

        setState((prev) => ({
          ...prev,
          user: session?.user ?? null,
          session,
          loading: false,
          initialized: true,
        }));
      })
      .catch((error) => {
        if (!mounted || authEventVersion !== initialVersion) return;

        console.error('Could not initialize authentication:', error);

        setState((prev) => ({
          ...prev,
          user: null,
          session: null,
          profile: null,
          loading: false,
          initialized: true,
        }));
      });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // ── Load profile after authentication state is updated ───────

  useEffect(() => {
    const userId = state.user?.id;
    const accessToken = state.session?.access_token;

    if (!userId) {
      setState((prev) => ({
        ...prev,
        profile: null,
      }));

      return;
    }

    let active = true;

    fetchProfile(userId, accessToken).then((profile) => {
      if (!active) return;

      setState((prev) => {
        if (prev.user?.id !== userId) return prev;

        return { ...prev, profile };
      });
    });

    return () => {
      active = false;
    };
  }, [state.user?.id, state.session?.access_token, fetchProfile]);

  // ── Registration ─────────────────────────────────────────────

  const signUp = useCallback(
    async (
      email: string,
      password: string,
      meta: {
        first_name: string;
        last_name: string;
        role?: 'customer' | 'artisan';
      }
    ) => {
      const client = getSupabaseClient();
      const assignedRole: 'customer' | 'artisan' =
        meta.role === 'artisan' ? 'artisan' : 'customer';
      const emailRedirectTo =
        typeof window !== 'undefined'
          ? `${window.location.origin}/auth/callback?flow=signup`
          : undefined;

      const { data, error } = await client.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo,
          data: {
            first_name: meta.first_name,
            last_name: meta.last_name,
            role: assignedRole,
          },
        },
      });

      if (error) {
        return {
          error,
          requiresEmailConfirmation: false,
        };
      }

      return {
        error: null,
        requiresEmailConfirmation: !data.session,
      };
    },
    []
  );

  // ── Login ────────────────────────────────────────────────────

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await getSupabaseClient().auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    return { error };
  }, []);

  // ── Logout ───────────────────────────────────────────────────

  const signOut = useCallback(async () => {
    const { error } = await getSupabaseClient().auth.signOut();

    if (error) {
      throw error;
    }
  }, []);

  // ── Password reset ───────────────────────────────────────────

  const resetPassword = useCallback(async (email: string) => {
    const { error } = await getSupabaseClient().auth.resetPasswordForEmail(
      email,
      {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      }
    );

    return { error };
  }, []);

  const capabilities = deriveCapabilitiesFromProfile(state.profile);

  const isAdmin = state.profile?.role === 'admin';
  const adminTier: AdminTier | null = isAdmin
    ? (state.profile?.admin_tier ??
      ((state.user?.app_metadata?.admin_tier as AdminTier | undefined) || 'super_admin'))
    : null;
  const adminPermissions: AdminPermission[] = isAdmin
    ? adminTier === 'super_admin'
      ? ALL_ADMIN_PERMISSIONS
      : (state.profile?.admin_permissions ??
        (Array.isArray(state.user?.app_metadata?.admin_permissions)
          ? (state.user.app_metadata.admin_permissions as AdminPermission[])
          : []))
    : [];

  const hasAdminPermission = useCallback(
    (permission: AdminPermission) => {
      if (!isAdmin) return false;
      if (adminTier === 'super_admin') return true;
      return adminPermissions.includes(permission);
    },
    [isAdmin, adminTier, adminPermissions]
  );

  return (
    <AuthContext.Provider
      value={{
        ...state,
        capabilities,
        adminTier,
        adminPermissions,
        hasAdminPermission,
        signUp,
        signIn,
        signOut,
        resetPassword,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// ── Authentication hook ────────────────────────────────────────

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }

  return ctx;
}

export function useAuthLoading(): boolean {
  return useContext(AuthContext)?.loading ?? true;
}
