import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAdminUser } from '@/lib/auth';
import { adjustStock } from '@/lib/inventory';
import { guardAdmin, parseBody, prismaError, readJson } from '../_guard';

export const dynamic = 'force-dynamic';

const inventoryPatchSchema = z.object({
  productId: z.string().min(1, 'محصول مشخص نیست.'),
  nextGrams: z.coerce
    .number()
    .int('موجودی باید عدد صحیح باشد.')
    .min(0, 'موجودی نمی‌تواند منفی باشد.'),
  reason: z.string().min(1, 'دلیل تغییر موجودی الزامی است.'),
  note: z.string().nullable().optional(),
});

/** Sets a product's total stock (in grams) and appends the ledger row. */
export async function PATCH(request: Request) {
  const denied = await guardAdmin();
  if (denied) return denied;

  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: 'دسترسی غیرمجاز' }, { status: 403 });
  }

  const { data, error } = parseBody(inventoryPatchSchema, await readJson(request));
  if (error) return error;

  try {
    const result = await adjustStock({
      productId: data.productId,
      nextGrams: data.nextGrams,
      reason: data.reason,
      adminId: admin.id,
      note: data.note ?? null,
    });
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 404 });
    }
    return NextResponse.json({ ok: true, stockGrams: result.stockGrams, change: result.change });
  } catch (err) {
    return prismaError(err);
  }
}
