'use client';

export type AdminApiResult = {
  ok: boolean;
  data?: Record<string, unknown>;
  error?: string;
};

/** Small typed fetch helper for admin mutations against /api/admin routes. */
export async function adminFetch(
  url: string,
  method: 'POST' | 'PATCH' | 'PUT' | 'DELETE',
  body?: unknown,
): Promise<AdminApiResult> {
  try {
    const res = await fetch(url, {
      method,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const data: Record<string, unknown> = await res.json().catch(() => ({}));
    if (!res.ok) {
      const error =
        typeof data.error === 'string' && data.error ? data.error : 'خطایی در انجام عملیات رخ داد.';
      return { ok: false, error };
    }
    return { ok: true, data };
  } catch {
    return { ok: false, error: 'ارتباط با سرور برقرار نشد. دوباره تلاش کنید.' };
  }
}