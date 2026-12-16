import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { guardAdmin, parseBody, prismaError, readJson } from '../../_guard';

export const dynamic = 'force-dynamic';

const reviewPatchSchema = z.object({
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED']).optional(),
  adminReply: z.string().nullable().optional(),
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guardAdmin();
  if (denied) return denied;
  const { id } = await params;

  const { data, error } = parseBody(reviewPatchSchema, await readJson(request));
  if (error) return error;

  try {
    await prisma.review.update({
      where: { id },
      data: {
        ...(data.status !== undefined ? { status: data.status } : {}),
        ...(data.adminReply !== undefined ? { adminReply: data.adminReply || null } : {}),
      },
    });

    // keep product rating aggregates in sync with approved reviews
    const review = await prisma.review.findUnique({
      where: { id },
      select: { productId: true },
    });
    if (review) {
      const agg = await prisma.review.aggregate({
        where: { productId: review.productId, status: 'APPROVED' },
        _avg: { rating: true },
        _count: { _all: true },
      });
      await prisma.product.update({
        where: { id: review.productId },
        data: {
          ratingAvg: agg._avg.rating ?? 0,
          ratingCount: agg._count._all,
        },
      });
    }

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
    const review = await prisma.review.delete({ where: { id }, select: { productId: true } });
    const agg = await prisma.review.aggregate({
      where: { productId: review.productId, status: 'APPROVED' },
      _avg: { rating: true },
      _count: { _all: true },
    });
    await prisma.product.update({
      where: { id: review.productId },
      data: {
        ratingAvg: agg._avg.rating ?? 0,
        ratingCount: agg._count._all,
      },
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return prismaError(err);
  }
}