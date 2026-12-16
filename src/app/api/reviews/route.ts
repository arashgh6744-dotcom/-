import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const optionalText = (max: number) =>
  z.preprocess(
    (v) => (typeof v === 'string' && v.trim() === '' ? undefined : v),
    z.string().trim().max(max).optional(),
  );

const reviewSchema = z.object({
  slug: z.string().trim().min(1),
  rating: z.coerce.number().int().min(1, 'امتیاز باید بین ۱ تا ۵ باشد.').max(5, 'امتیاز باید بین ۱ تا ۵ باشد.'),
  title: optionalText(120),
  body: z
    .string()
    .trim()
    .min(10, 'متن نظر باید حداقل ۱۰ نویسه باشد.')
    .max(2000, 'متن نظر حداکثر ۲۰۰۰ نویسه است.'),
  pros: optionalText(1000),
  cons: optionalText(1000),
});

/** A review only counts as a verified purchase when tied to a real, paid-for order. */
const VERIFIED_ORDER_STATUSES = ['PAID', 'PROCESSING', 'READY_TO_SHIP', 'SHIPPED', 'DELIVERED'] as const;

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: 'برای ثبت نظر باید وارد حساب کاربری شوید.' },
      { status: 401 },
    );
  }

  const payload = await request.json().catch(() => null);
  const parsed = reviewSchema.safeParse(payload);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? 'اطلاعات ارسالی معتبر نیست.';
    return NextResponse.json({ error: message }, { status: 400 });
  }

  const { slug, rating, title, body, pros, cons } = parsed.data;

  const product = await prisma.product.findUnique({
    where: { slug },
    select: { id: true, isActive: true },
  });
  if (!product || !product.isActive) {
    return NextResponse.json({ error: 'محصول یافت نشد.' }, { status: 404 });
  }

  const existing = await prisma.review.findFirst({
    where: { productId: product.id, userId: user.id },
    select: { id: true },
  });
  if (existing) {
    return NextResponse.json(
      { error: 'شما قبلاً برای این محصول نظر ثبت کرده‌اید.' },
      { status: 409 },
    );
  }

  const verifiedOrderItem = await prisma.orderItem.findFirst({
    where: {
      variant: { productId: product.id },
      order: {
        userId: user.id,
        status: { in: [...VERIFIED_ORDER_STATUSES] },
      },
    },
    select: { id: true },
  });

  await prisma.review.create({
    data: {
      productId: product.id,
      userId: user.id,
      rating,
      title: title ?? null,
      body,
      pros: pros ?? null,
      cons: cons ?? null,
      isVerifiedPurchase: Boolean(verifiedOrderItem),
      status: 'PENDING',
    },
  });

  return NextResponse.json({
    ok: true,
    isVerifiedPurchase: Boolean(verifiedOrderItem),
    message: 'نظر شما ثبت شد و پس از تأیید نمایش داده می‌شود.',
  });
}
