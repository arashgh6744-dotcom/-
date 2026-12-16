import { NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { guardAdmin, parseBody, prismaError, readJson } from '../../_guard';
import { discountSchema, parseDateInput } from '../../_schemas';

export const dynamic = 'force-dynamic';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guardAdmin();
  if (denied) return denied;
  const { id } = await params;

  const { data, error } = parseBody(discountSchema.partial(), await readJson(request));
  if (error) return error;

  const u: Prisma.DiscountUncheckedUpdateInput = {};
  if (data.code !== undefined) u.code = data.code;
  if (data.type !== undefined) u.type = data.type;
  if (data.value !== undefined) u.value = data.value;
  if (data.minOrderAmount !== undefined) u.minOrderAmount = data.minOrderAmount;
  if (data.maxDiscount !== undefined) u.maxDiscount = data.maxDiscount ?? null;
  if (data.usageLimit !== undefined) u.usageLimit = data.usageLimit ?? null;
  if (data.startsAt !== undefined) u.startsAt = parseDateInput(data.startsAt);
  if (data.expiresAt !== undefined) u.expiresAt = parseDateInput(data.expiresAt);
  if (data.isActive !== undefined) u.isActive = data.isActive;
  if (data.description !== undefined) u.description = data.description || null;

  if (!Object.keys(u).length) {
    return NextResponse.json({ error: 'تغییری برای اعمال ارسال نشده است.' }, { status: 400 });
  }

  try {
    await prisma.discount.update({ where: { id }, data: u });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return prismaError(err);
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guardAdmin();
  if (denied) return denied;
  const { id } = await params;

  try {
    await prisma.discount.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return prismaError(err);
  }
}