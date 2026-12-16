import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { guardAdmin, parseBody, prismaError, readJson } from '../_guard';

export const dynamic = 'force-dynamic';

const inventoryPatchSchema = z.object({
  variantId: z.string().min(1, 'تنوع محصول مشخص نیست.'),
  stock: z.coerce.number().int('موجودی باید عدد صحیح باشد.').min(0, 'موجودی نمی‌تواند منفی باشد.'),
  reason: z.string().min(1, 'دلیل تغییر موجودی الزامی است.'),
  note: z.string().nullable().optional(),
});

export async function PATCH(request: Request) {
  const denied = await guardAdmin();
  if (denied) return denied;

  const { data, error } = parseBody(inventoryPatchSchema, await readJson(request));
  if (error) return error;

  const variant = await prisma.productVariant.findUnique({
    where: { id: data.variantId },
    select: { id: true, stock: true, productId: true },
  });
  if (!variant) {
    return NextResponse.json({ error: 'تنوع محصول یافت نشد.' }, { status: 404 });
  }

  const change = data.stock - variant.stock;
  if (change === 0) {
    return NextResponse.json({ ok: true, message: 'موجودی تغییری نکرد.' });
  }

  try {
    const [updated] = await prisma.$transaction([
      prisma.productVariant.update({
        where: { id: variant.id },
        data: { stock: data.stock },
      }),
      prisma.inventoryTransaction.create({
        data: {
          variantId: variant.id,
          change,
          reason: data.reason,
          note: data.note || null,
        },
      }),
    ]);
    return NextResponse.json({ ok: true, stock: updated.stock });
  } catch (err) {
    return prismaError(err);
  }
}