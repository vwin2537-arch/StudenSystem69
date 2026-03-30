import { NextResponse, NextRequest } from 'next/server';

import { callGas } from '@/lib/gas';
import { getSessionUserFromRequest, getSessionTokenFromRequest } from '@/lib/server-auth';
import type { AdminAppData, SessionUser, UserAppData } from '@/lib/types';

export async function GET(request: NextRequest) {
  const user = (await getSessionUserFromRequest(request)) as SessionUser | null;

  if (!user) {
    return NextResponse.json({ ok: false, error: 'Session หมดอายุ' }, { status: 401 });
  }

  const sessionToken = getSessionTokenFromRequest(request);
  const action = user.role === 'Admin' ? 'getAdminAppData' : 'getUserAppData';
  const payload = user.role === 'Admin' ? {} : { userId: user.id };
  const result = await callGas<UserAppData | AdminAppData>(action, payload, sessionToken);

  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: 502 });
  }

  return NextResponse.json(result);
}
