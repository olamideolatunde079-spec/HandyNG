import { NextRequest, NextResponse } from 'next/server';
import { handleMockApiRequest, resolveUserFromAuth } from '@/lib/mockApiHandler';
import { getMockDb } from '@/lib/mockStore';

async function handleRequest(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  const subPath = `/${path.join('/')}`;
  const query = req.nextUrl.search;
  const fullPath = `/api/v1${subPath}${query}`;
  const authHeader = req.headers.get('authorization');

  // Handle multipart avatar upload in-memory
  if (subPath === '/upload/avatar' && req.method === 'POST') {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      );
    }
    const token = authHeader.slice(7).trim();
    const userId = token.startsWith('mock-token:') ? token.split(':')[1] : null;
    if (!userId) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Invalid token' } },
        { status: 401 }
      );
    }

    const formData = await req.formData();
    const file = formData.get('avatar');
    let avatarUrl = `https://ui-avatars.com/api/?name=HandyNG&background=10b981&color=fff`;

    if (file instanceof File) {
      const arrayBuffer = await file.arrayBuffer();
      const base64 = Buffer.from(arrayBuffer).toString('base64');
      const mime = file.type || 'image/png';
      avatarUrl = `data:${mime};base64,${base64}`;
    }

    const db = getMockDb();
    const prof = db.profiles.find((p) => p.user_id === userId);
    if (prof) {
      prof.avatar_url = avatarUrl;
      prof.updated_at = new Date().toISOString();
    }

    return NextResponse.json({
      success: true,
      data: { avatar_url: avatarUrl },
      message: 'Avatar uploaded',
    });
  }

  // Handle multipart verification document upload in-memory
  if (subPath === '/verification' && req.method === 'POST') {
    const user = resolveUserFromAuth(authHeader);
    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      );
    }

    const db = getMockDb();
    const ap = db.artisanProfiles.find((a) => a.user_id === user.id);
    if (!ap) {
      return NextResponse.json(
        {
          success: false,
          error: { code: 'ARTISAN_PROFILE_NOT_FOUND', message: 'Artisan profile not found' },
        },
        { status: 404 }
      );
    }

    const formData = await req.formData();
    const documentType = String(formData.get('document_type') ?? 'National identity card');
    const file = formData.get('document');
    let documentUrl = '';
    if (file instanceof File) {
      const arrayBuffer = await file.arrayBuffer();
      const base64 = Buffer.from(arrayBuffer).toString('base64');
      const mime = file.type || 'application/octet-stream';
      documentUrl = `data:${mime};base64,${base64}`;
    }

    const now = new Date().toISOString();
    const created = {
      id: `ver-${Date.now()}`,
      artisan_id: ap.id,
      document_type: documentType,
      document_url: documentUrl,
      status: 'pending' as const,
      admin_notes: null,
      submitted_at: now,
      reviewed_at: null,
      reviewed_by: null,
      updated_at: now,
    };
    db.verificationRequests.unshift(created);
    ap.verification_status = 'pending';
    ap.verification_submitted_at = now;
    ap.updated_at = now;

    return NextResponse.json(
      { success: true, data: created, message: 'Verification submitted' },
      { status: 201 }
    );
  }

  let body: unknown = undefined;
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    try {
      body = await req.json();
    } catch {
      body = undefined;
    }
  }

  const result = handleMockApiRequest(req.method, fullPath, authHeader, body);
  return NextResponse.json(result.body, { status: result.status });
}

export const GET = handleRequest;
export const POST = handleRequest;
export const PATCH = handleRequest;
export const DELETE = handleRequest;
