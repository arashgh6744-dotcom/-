import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { addressSchema, normalizeAddress } from '../schema';

export const dynamic = 'force-dynamic';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'برای ویرایش آدرس باید وارد شوید.' }, { status: 401 });
  }
  const { id } = await params;

  const address = await prisma.address.findFirst({
    where: { id, userId: user.id },
    select: { id: true, isDefault: true },
  });
  if (!address) {
    return NextResponse.json({ error: 'آدرس مورد نظر یافت نشد.' }, { status: 404 });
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

  const isDefault = parsed.data.isDefault || address.isDefault;
  if (parsed.data.isDefault) {
    await prisma.address.updateMany({
      where: { userId: user.id, NOT: { id } },
      data: { isDefault: false },
    });
  }

  const updated = await prisma.address.update({
    where: { id },
    data: { ...normalizeAddress(parsed.data), isDefault },
  });

  return NextResponse.json({ ok: true, address: updated });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'برای حذف آدرس باید وارد شوید.' }, { status: 401 });
  }
  const { id } = await params;

  const deleted = await prisma.address.deleteMany({ where: { id, userId: user.id } });
  if (deleted.count === 0) {
    return NextResponse.json({ error: 'آدرس مورد نظر یافت نشد.' }, { status: 404 });
  }

  // Promote the oldest remaining address so the user always has a default.
  const remaining = await prisma.address.findFirst({
    where: { userId: user.id },
    orderBy: { createdAt: 'asc' },
  });
  if (remaining && !remaining.isDefault) {
    await prisma.address.update({ where: { id: remaining.id }, data: { isDefault: true } });
  }

  return NextResponse.json({ ok: true });
}
