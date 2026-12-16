import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdmin, parseBody, prismaError, readJson } from '../_guard';
import { discountSchema, parseDateInput } from '../_schemas';

export const dynamic = 'force-dynamic';

export async function GET() {
  const denied = await guardAdmin();
  if (denied) return denied;
  const discounts = await prisma.discount.findMany({ orderBy: { code: 'asc' } });
  return NextResponse.json({ discounts });
}

export async function POST(request: Request) {
  const denied = await guardAdmin();
  if (denied) return denied;

  const { data, error } = parseBody(discountSchema, await readJson(request));
  if (error) return error;

  try {
    const discount = await prisma.discount.create({
      data: {
        code: data.code,
        type: data.type,
        value: data.value,
        minOrderAmount: data.minOrderAmount ?? 0,
        maxDiscount: data.maxDiscount ?? null,
        usageLimit: data.usageLimit ?? null,
        startsAt: parseDateInput(data.startsAt),
        expiresAt: parseDateInput(data.expiresAt),
        isActive: data.isActive ?? true,
        description: data.description || null,
      },
    });
    return NextResponse.json({ ok: true, id: discount.id }, { status: 201 });
  } catch (err) {
    return prismaError(err);
  }
}