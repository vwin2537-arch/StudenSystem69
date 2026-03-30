import { NextResponse } from 'next/server';

import { callGas } from '@/lib/gas';
import type { NextRequest } from 'next/server';
import { getSessionCookieOptions, SESSION_COOKIE_NAME } from '@/lib/session-cookie';
import type { SessionUser } from '@/lib/types';

interface LoginPayload {
  username?: string;
  password?: string;
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as LoginPayload | null;
  const username = body?.username?.trim();
  const password = body?.password;

  if (!username || !password) {
    return NextResponse.json({ ok: false, error: 'กรุณากรอก username และ password' }, { status: 400 });
  }

  const result = await callGas<SessionUser>('login', { username, password });

  if (!result.ok || !result.data.sessionToken) {
    return NextResponse.json(
      { ok: false, error: result.ok ? 'ไม่สามารถสร้าง session ได้' : result.error },
      { status: 401 },
    );
  }

  const response = NextResponse.json({
    ok: true,
    data: {
      id: result.data.id,
      username: result.data.username,
      name: result.data.name,
      role: result.data.role,
    },
  });

  response.cookies.set(SESSION_COOKIE_NAME, result.data.sessionToken, getSessionCookieOptions());

  return response;
}
