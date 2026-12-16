import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

const schema = z.object({
  code: z.string().min(2),
  subtotal: z.number().int().min(0),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ valid: false, error: 'درخواست نامعتبر است.' }, { status: 400 });
  }

  const code = parsed.data.code.trim().toUpperCase();
  const discount = await prisma.discount.findUnique({ where: { code } });
  const now = new Date();

  if (!discount || !discount.isActive) {
    return NextResponse.json({ valid: false, error: 'کد تخفیف معتبر نیست.' });
  }
  if (discount.startsAt && discount.startsAt > now) {
    return NextResponse.json({ valid: false, error: 'این کد تخفیف هنوز فعال نشده است.' });
  }
  if (discount.expiresAt && discount.expiresAt < now) {
    return NextResponse.json({ valid: false, error: 'این کد تخفیف منقضی شده است.' });
  }
  if (discount.usageLimit && discount.usedCount >= discount.usageLimit) {
    return NextResponse.json({ valid: false, error: 'ظرفیت استفاده از این کد تکمیل شده است.' });
  }
  if (parsed.data.subtotal < discount.minOrderAmount) {
    return NextResponse.json({
      valid: false,
      error: `حداقل مبلغ سفارش برای این کد ${new Intl.NumberFormat('fa-IR').format(discount.minOrderAmount)} تومان است.`,
    });
  }

  let amount =
    discount.type === 'PERCENT'
      ? Math.round((parsed.data.subtotal * discount.value) / 100)
      : discount.value;
  if (discount.maxDiscount) amount = Math.min(amount, discount.maxDiscount);
  amount = Math.min(amount, parsed.data.subtotal);

  const settings = await getSettings();

  return NextResponse.json({
    valid: true,
    code: discount.code,
    amount,
    description: discount.description,
    freeShippingThreshold: settings.freeShippingThreshold,
  });
}
