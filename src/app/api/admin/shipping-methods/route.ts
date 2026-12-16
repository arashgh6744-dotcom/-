import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdmin, parseBody, prismaError, readJson } from '../_guard';
import { shippingMethodSchema } from '../_schemas';

export const dynamic = 'force-dynamic';

export async function GET() {
  const denied = await guardAdmin();
  if (denied) return denied;
  const methods = await prisma.shippingMethod.findMany({ orderBy: { sortOrder: 'asc' } });
  return NextResponse.json({ methods });
}

export async function POST(request: Request) {
  const denied = await guardAdmin();
  if (denied) return denied;

  const { data, error } = parseBody(shippingMethodSchema, await readJson(request));
  if (error) return error;

  try {
    const method = await prisma.shippingMethod.create({
      data: {
        name: data.name,
        cost: data.cost,
        estimatedDays: data.estimatedDays,
        description: data.description || null,
        isActive: data.isActive ?? true,
        sortOrder: data.sortOrder ?? 0,
      },
    });
    return NextResponse.json({ ok: true, id: method.id }, { status: 201 });
  } catch (err) {
    return prismaError(err);
  }
}