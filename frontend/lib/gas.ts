import 'server-only';

import { getGasWebAppUrl } from '@/lib/env';
import type { ApiResponse } from '@/lib/types';

export async function callGas<T>(
  action: string,
  payload: Record<string, unknown> = {},
  sessionToken?: string,
): Promise<ApiResponse<T>> {
  const response = await fetch(getGasWebAppUrl(), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
    body: JSON.stringify({
      action,
      payload,
      sessionToken,
    }),
  });

  const json = (await response.json().catch(() => null)) as ApiResponse<T> | null;

  if (!json) {
    return {
      ok: false,
      error: 'Invalid JSON response from Google Apps Script',
    };
  }

  if (!response.ok && json.ok) {
    return {
      ok: false,
      error: `Request failed with status ${response.status}`,
    };
  }

  return json;
}
