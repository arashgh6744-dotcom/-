import { NextResponse } from 'next/server';
import { ZodError, type ZodSchema } from 'zod';
import { getAdminUser } from '@/lib/auth';

/** Returns a 403 response when the caller is not an active admin, else null. */
export async function guardAdmin(): Promise<NextResponse | null> {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: 'دسترسی غیرمجاز' }, { status: 403 });
  }
  return null;
}

/** Parse a JSON body with a zod schema; on failure returns a 400 response. */
export function parseBody<T>(
  schema: ZodSchema<T>,
  body: unknown,
): { data: T; error: null } | { data: null; error: NextResponse } {
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const message = firstIssue(parsed.error);
    return { data: null, error: NextResponse.json({ error: message }, { status: 400 }) };
  }
  return { data: parsed.data, error: null };
}

function firstIssue(error: ZodError): string {
  const issue = error.issues[0];
  if (!issue) return 'داده‌های ارسالی معتبر نیست.';
  return issue.message || 'داده‌های ارسالی معتبر نیست.';
}

/** Maps a Prisma error into a friendly Persian message. */
export function prismaError(error: unknown): NextResponse {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';
  if (code === 'P2002') {
    return NextResponse.json(
      { error: 'این مقدار تکراری است؛ نامک یا کد وارد شده قبلاً استفاده شده است.' },
      { status: 409 },
    );
  }
  if (code === 'P2025') {
    return NextResponse.json({ error: 'رکورد مورد نظر یافت نشد.' }, { status: 404 });
  }
  if (code === 'P2003') {
    return NextResponse.json(
      { error: 'این رکورد در جای دیگر استفاده شده و قابل حذف نیست.' },
      { status: 409 },
    );
  }
  console.error('admin api error:', error);
  return NextResponse.json({ error: 'خطای غیرمنتظره در سرور رخ داد.' }, { status: 500 });
}

export async function readJson(request: Request): Promise<unknown> {
  return request.json().catch(() => null);
}