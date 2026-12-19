import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { readCart, CART_COOKIE } from '@/lib/cart';
import { getCurrentUser } from '@/lib/auth';
import { getSettings } from '@/lib/settings';
import { reserveForCart } from '@/lib/inventory';
import { makeOrderNumber } from '@/lib/utils';
import { cookies } from 'next/headers';

export const dynamic = 'force-dynamic';

const schema = z.object({
  name: z.string().min(3, 'نام و نام خانوادگی را کامل وارد کنید.'),
  phone: z.string().regex(/^09\d{9}$/, 'شماره موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد.'),
  email: z.string().email('ایمیل معتبر نیست.').optional().or(z.literal('')),
  province: z.string().min(2, 'استان را انتخاب کنید.'),
  city: z.string().min(2, 'شهر را وارد کنید.'),
  addressLine: z.string().min(10, 'نشانی را کامل وارد کنید.'),
  postalCode: z.string().regex(/^\d{10}$/, 'کد پستی باید ۱۰ رقم باشد.'),
  buildingNo: z.string().optional(),
  unit: z.string().optional(),
  note: z.string().optional(),
  /** Optional personalised name printed on the bottle label. */
  isGift: z.boolean().optional(),
  giftName: z.string().max(60).optional(),
  labelName: z.string().max(60).optional(),
  shippingMethodId: z.string().min(1, 'روش ارسال را انتخاب کنید.'),
  discountCode: z.string().optional(),
});

/** Strip markup/control characters and clamp the label to a printable length. */
function cleanLabel(value: string | undefined): string {
  return (value ?? '')
    .replace(/[\u0000-\u001F\u007F<>{}\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 40);
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'اطلاعات وارد شده معتبر نیست.' },
      { status: 400 },
    );
  }

  const user = await getCurrentUser();
  const cart = await readCart();
  if (!cart || cart.items.length === 0) {
    return NextResponse.json({ error: 'سبد خرید خالی است.' }, { status: 400 });
  }

  // Re-read every weight from the database — client prices are never trusted.
  const variantIds = cart.items.map((i) => i.variantId);
  const variants = await prisma.productVariant.findMany({
    where: { id: { in: variantIds } },
    include: { product: { include: { brand: true } } },
  });

  const lines = cart.items.map((item) => {
    const v = variants.find((x) => x.id === item.variantId);
    if (!v || !v.isActive || !v.product.isActive || v.grams <= 0) {
      return { error: 'یکی از محصولات سبد خرید در دسترس نیست.' };
    }
    // The gram model derives every price from the product's price per gram.
    const pricePerGram = v.product.pricePerGram;
    const unitPrice = pricePerGram * v.grams;
    return {
      variantId: v.id,
      productId: v.productId,
      productSlug: v.product.slug,
      productNameFa: v.product.nameFa,
      brandNameFa: v.product.brand.nameFa,
      imageUrl: v.product.images?.[0] ?? null,
      grams: v.grams,
      pricePerGram,
      unitPrice,
      quantity: item.quantity,
      lineTotal: unitPrice * item.quantity,
    };
  });

  const invalid = lines.find((l) => 'error' in l) as { error: string } | undefined;
  if (invalid) return NextResponse.json({ error: invalid.error }, { status: 409 });

  const validLines = lines as Array<{
    variantId: string;
    productId: string;
    productSlug: string;
    productNameFa: string;
    brandNameFa: string;
    imageUrl: string | null;
    grams: number;
    pricePerGram: number;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }>;

  const subtotal = validLines.reduce((s, l) => s + l.lineTotal, 0);

  // The four weights share one gram balance, so the reservation holds the total.
  const gramsByProduct = new Map<string, { grams: number; nameFa: string }>();
  for (const line of validLines) {
    const current = gramsByProduct.get(line.productId);
    gramsByProduct.set(line.productId, {
      grams: (current?.grams ?? 0) + line.grams * line.quantity,
      nameFa: line.productNameFa,
    });
  }

  const method = await prisma.shippingMethod.findUnique({
    where: { id: parsed.data.shippingMethodId },
  });
  if (!method || !method.isActive) {
    return NextResponse.json({ error: 'روش ارسال انتخاب‌شده در دسترس نیست.' }, { status: 400 });
  }

  const settings = await getSettings();
  const shippingCost = subtotal >= settings.freeShippingThreshold ? 0 : method.cost;

  let discountTotal = 0;
  let discountCode: string | null = null;
  let discountId: string | null = null;

  if (parsed.data.discountCode && parsed.data.discountCode.trim()) {
    const code = parsed.data.discountCode.trim().toUpperCase();
    const discount = await prisma.discount.findUnique({ where: { code } });
    const now = new Date();
    const usable =
      discount &&
      discount.isActive &&
      (!discount.startsAt || discount.startsAt <= now) &&
      (!discount.expiresAt || discount.expiresAt >= now) &&
      (!discount.usageLimit || discount.usedCount < discount.usageLimit) &&
      subtotal >= discount.minOrderAmount;

    if (!usable) {
      return NextResponse.json({ error: 'کد تخفیف معتبر نیست یا شرایط استفاده را ندارد.' }, { status: 400 });
    }

    discountTotal =
      discount.type === 'PERCENT'
        ? Math.round((subtotal * discount.value) / 100)
        : discount.value;
    if (discount.maxDiscount) discountTotal = Math.min(discountTotal, discount.maxDiscount);
    discountTotal = Math.min(discountTotal, subtotal);
    discountCode = discount.code;
    discountId = discount.id;
  }

  const total = Math.max(0, subtotal - discountTotal + shippingCost);

  // Label personalisation: gift orders print the recipient, otherwise the buyer.
  const isGift = Boolean(parsed.data.isGift);
  const labelName =
    cleanLabel(isGift ? parsed.data.giftName : parsed.data.labelName) ||
    cleanLabel(parsed.data.name);

  const order = await prisma.order.create({
    data: {
      orderNumber: makeOrderNumber(),
      userId: user?.id ?? null,
      status: 'PENDING_PAYMENT',
      paymentStatus: 'UNPAID',
      subtotal,
      discountTotal,
      shippingCost,
      total,
      discountCode,
      receiverName: parsed.data.name,
      receiverPhone: parsed.data.phone,
      province: parsed.data.province,
      city: parsed.data.city,
      addressLine: parsed.data.addressLine,
      postalCode: parsed.data.postalCode,
      buildingNo: parsed.data.buildingNo || null,
      unit: parsed.data.unit || null,
      deliveryNote: parsed.data.note || null,
      isGift,
      labelName,
      shippingMethodName: method.name,
      items: { create: validLines },
      payments: { create: { gateway: 'zarinpal', amount: total, status: 'UNPAID' } },
    },
  });

  // Checkout holds the grams for 15 minutes. This is the authoritative stock
  // check (row locks, live reservations excluded) — nothing above reserves.
  const reservation = await reserveForCart({
    token: cart.id,
    cartId: cart.id,
    items: [...gramsByProduct.entries()].map(([productId, value]) => ({
      productId,
      grams: value.grams,
      nameFa: value.nameFa,
    })),
  });

  if (!reservation.ok) {
    await prisma.order.delete({ where: { id: order.id } });
    return NextResponse.json({ error: reservation.error, available: reservation.available }, { status: 409 });
  }

  await prisma.reservation.update({
    where: { id: reservation.reservationId },
    data: { orderId: order.id },
  });

  if (discountId) {
    await prisma.discount.update({ where: { id: discountId }, data: { usedCount: { increment: 1 } } });
    await prisma.discountUsage.create({
      data: { discountId, userId: user?.id ?? null, orderId: order.id, amount: discountTotal },
    });
  }

  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });

  const store = await cookies();
  store.set('aromist_order_access', order.orderNumber, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });
  store.delete(CART_COOKIE);

  return NextResponse.json({
    orderNumber: order.orderNumber,
    total,
    reservationExpiresAt: reservation.expiresAt,
  });
}
