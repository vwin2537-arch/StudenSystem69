import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

import { callGas } from '@/lib/gas';
import { getSessionTokenFromRequest } from '@/lib/server-auth';
import { getSessionCookieOptions, SESSION_COOKIE_NAME } from '@/lib/session-cookie';

export async function POST(request: NextRequest) {
  const sessionToken = getSessionTokenFromRequest(request);

  if (sessionToken) {
    await callGas<null>('logout', { sessionToken }, sessionToken).catch(() => null);
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE_NAME, '', {
    ...getSessionCookieOptions(),
    maxAge: 0,
  });

  return response;
}
