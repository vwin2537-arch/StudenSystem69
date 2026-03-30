import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

import { getSessionUserFromRequest } from '@/lib/server-auth';
import { getSessionCookieOptions, SESSION_COOKIE_NAME } from '@/lib/session-cookie';

export async function GET(request: NextRequest) {
  const user = await getSessionUserFromRequest(request);

  if (!user) {
    const response = NextResponse.json({ ok: false, error: 'Session หมดอายุ' }, { status: 401 });
    response.cookies.set(SESSION_COOKIE_NAME, '', {
      ...getSessionCookieOptions(),
      maxAge: 0,
    });
    return response;
  }

  return NextResponse.json({ ok: true, data: user });
}
