import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { createSession, verifyPassword } from '@/lib/auth';
import { attachGuestCartToUser } from '../helpers';

export const dynamic = 'force-dynamic';

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('ایمیل وارد شده معتبر نیست.'),
  password: z.string().min(1, 'رمز عبور را وارد کنید.'),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json(
      { error: issue?.message ?? 'اطلاعات ارسالی نامعتبر است.' },
      { status: 400 },
    );
  }

  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return NextResponse.json({ error: 'ایمیل یا رمز عبور اشتباه است.' }, { status: 401 });
  }
  if (!user.isActive) {
    return NextResponse.json(
      { error: 'حساب شما غیرفعال شده است. برای پیگیری با پشتیبانی تماس بگیرید.' },
      { status: 403 },
    );
  }

  await createSession({ sub: user.id, role: user.role, name: user.name });
  await attachGuestCartToUser(user.id);

  return NextResponse.json({ ok: true, role: user.role });
}
