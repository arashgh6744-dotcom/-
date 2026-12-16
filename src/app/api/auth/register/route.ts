import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { createSession, hashPassword } from '@/lib/auth';
import { attachGuestCartToUser } from '../helpers';

export const dynamic = 'force-dynamic';

const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'نام باید حداقل ۲ کاراکتر باشد.')
    .max(60, 'نام بیش از حد بلند است.'),
  email: z.string().trim().toLowerCase().email('ایمیل وارد شده معتبر نیست.'),
  phone: z
    .union([z.string().trim().regex(/^09\d{9}$/, 'شماره موبایل معتبر نیست.'), z.literal('')])
    .optional(),
  password: z.string().min(8, 'رمز عبور باید حداقل ۸ کاراکتر باشد.'),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json(
      { error: issue?.message ?? 'اطلاعات ارسالی نامعتبر است.' },
      { status: 400 },
    );
  }

  const { name, email, password } = parsed.data;
  const phone = parsed.data.phone ? parsed.data.phone : null;

  const emailTaken = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (emailTaken) {
    return NextResponse.json(
      { error: 'این ایمیل قبلاً ثبت شده است. می‌توانید وارد حساب خود شوید.' },
      { status: 409 },
    );
  }
  if (phone) {
    const phoneTaken = await prisma.user.findUnique({ where: { phone }, select: { id: true } });
    if (phoneTaken) {
      return NextResponse.json(
        { error: 'این شماره موبایل قبلاً ثبت شده است.' },
        { status: 409 },
      );
    }
  }

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: { name, email, phone, passwordHash, role: 'CUSTOMER' },
  });

  await createSession({ sub: user.id, role: user.role, name: user.name });
  await attachGuestCartToUser(user.id);

  return NextResponse.json({ ok: true });
}
