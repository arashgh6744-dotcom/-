import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { addressSchema, normalizeAddress } from './schema';

export const dynamic = 'force-dynamic';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'برای مشاهده آدرس‌ها باید وارد شوید.' }, { status: 401 });
  }

  const addresses = await prisma.address.findMany({
    where: { userId: user.id },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }],
  });

  return NextResponse.json({ addresses });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'برای افزودن آدرس باید وارد شوید.' }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = addressSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json(
      { error: issue?.message ?? 'اطلاعات ارسالی نامعتبر است.' },
      { status: 400 },
    );
  }

  const existingCount = await prisma.address.count({ where: { userId: user.id } });
  const isDefault = parsed.data.isDefault || existingCount === 0;

  if (isDefault) {
    await prisma.address.updateMany({ where: { userId: user.id }, data: { isDefault: false } });
  }

  const address = await prisma.address.create({
    data: { ...normalizeAddress(parsed.data), isDefault, userId: user.id },
  });

  return NextResponse.json({ ok: true, address }, { status: 201 });
}
