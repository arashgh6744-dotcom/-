import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'نام باید حداقل ۲ کاراکتر باشد.')
    .max(60, 'نام بیش از حد بلند است.'),
  email: z.string().trim().toLowerCase().email('ایمیل وارد شده معتبر نیست.'),
  phone: z
    .union([z.string().trim().regex(/^09\d{9}$/, 'شماره موبایل معتبر نیست.'), z.literal('')])
    .optional(),
});

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: 'برای ویرایش اطلاعات حساب باید وارد شوید.' },
      { status: 401 },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json(
      { error: issue?.message ?? 'اطلاعات ارسالی نامعتبر است.' },
      { status: 400 },
    );
  }

  const { name, email } = parsed.data;
  const phone = parsed.data.phone ? parsed.data.phone : null;

  if (email !== user.email) {
    const emailTaken = await prisma.user.findFirst({
      where: { email, NOT: { id: user.id } },
      select: { id: true },
    });
    if (emailTaken) {
      return NextResponse.json(
        { error: 'این ایمیل به حساب دیگری تعلق دارد.' },
        { status: 409 },
      );
    }
  }
  if (phone && phone !== user.phone) {
    const phoneTaken = await prisma.user.findFirst({
      where: { phone, NOT: { id: user.id } },
      select: { id: true },
    });
    if (phoneTaken) {
      return NextResponse.json(
        { error: 'این شماره موبایل به حساب دیگری تعلق دارد.' },
        { status: 409 },
      );
    }
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { name, email, phone },
    select: { id: true, name: true, email: true, phone: true },
  });

  return NextResponse.json({ ok: true, user: updated });
}
