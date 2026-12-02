import { Request, Response, NextFunction } from 'express';
import { createRemoteJWKSet, jwtVerify, JWTPayload } from 'jose';
import { env } from '../config/env';
import { supabaseAdmin } from '../config/supabase';
import { ApiError } from './errorHandler';
import { UserRole } from '../types/database';
import { AuthUser } from '../types/express';

// Re-export so other modules can import AuthUser if needed.
export type { AuthUser };

// Supabase public keys used to verify JWT signatures.
const JWKS = env.supabase.jwksUrl
  ? createRemoteJWKSet(new URL(env.supabase.jwksUrl))
  : null;

// Expected Supabase JWT payload.
interface SupabaseJwtPayload extends JWTPayload {
  sub: string;
  email?: string;
}

/**
 * Verify the user's JWT and retrieve their trusted role
 * from the profiles table.
 */
export async function verifyJwt(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(
      new ApiError(401, 'UNAUTHORIZED', 'Missing or invalid Authorization header')
    );
  }

  if (!JWKS) {
    return next(
      new ApiError(503, 'AUTH_UNAVAILABLE', 'JWT verification not configured')
    );
  }

  const token = authHeader.slice(7);

  let payload: SupabaseJwtPayload;

  // Step 1: Verify the JWT signature and validity.
  try {
    const result = await jwtVerify<SupabaseJwtPayload>(token, JWKS, {
      issuer: `${env.supabase.url}/auth/v1`,
      audience: 'authenticated',
    });

    payload = result.payload;
  } catch {
    return next(
      new ApiError(401, 'INVALID_TOKEN', 'Invalid or expired access token')
    );
  }

  // Step 2: Get the user's trusted role from the database.
  try {
    const { data: profile, error } = await supabaseAdmin
      .from('profiles')
      .select('role')
      .eq('user_id', payload.sub)
      .maybeSingle();

    if (error) {
      return next(
        new ApiError(
          503,
          'ROLE_LOOKUP_FAILED',
          'Unable to verify your account permissions'
        )
      );
    }

    if (!profile) {
      return next(
        new ApiError(
          403,
          'PROFILE_NOT_FOUND',
          'Your account profile has not been created yet'
        )
      );
    }

    const roleValue = profile.role;

    if (
      roleValue !== 'admin' &&
      roleValue !== 'artisan' &&
      roleValue !== 'customer'
    ) {
      return next(
        new ApiError(403, 'INVALID_ROLE', 'Your account role is invalid')
      );
    }

    // Step 3: Attach the verified identity and database role.
    req.user = {
      id: payload.sub,
      email: payload.email ?? '',
      role: roleValue as UserRole,
    };

    next();
  } catch {
    next(
      new ApiError(
        503,
        'AUTH_DATABASE_ERROR',
        'Unable to verify account permissions'
      )
    );
  }
}
