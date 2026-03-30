import 'server-only';

import type { NextRequest } from 'next/server';

import { callGas } from '@/lib/gas';
import { SESSION_COOKIE_NAME } from '@/lib/session-cookie';
import type { SessionUser } from '@/lib/types';

export function getSessionTokenFromRequest(request: NextRequest) {
  return request.cookies.get(SESSION_COOKIE_NAME)?.value || '';
}

export async function getSessionUserFromRequest(request: NextRequest) {
  const sessionToken = getSessionTokenFromRequest(request);

  if (!sessionToken) {
    return null;
  }

  const result = await callGas<SessionUser>('getSessionUser', { sessionToken }, sessionToken);

  if (!result.ok) {
    return null;
  }

  return result.data;
}
