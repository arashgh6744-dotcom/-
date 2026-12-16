import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

/**
 * Gateway return URL. The order is only marked paid when the gateway itself
 * confirms the transaction (verify endpoint, status 100/101). Stock is reduced
 * and sold counters are bumped at that exact moment.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const authority = searchParams.get('Authority');
  const status = searchParams.get('Status');

  if (!authority) return NextResponse.redirect(new URL('/cart', request.url));

  const payment = await prisma.payment.findFirst({
    where: { authority },
    include: { order: { include: { items: true } } },
  });
  if (!payment) return NextResponse.redirect(new URL('/', request.url));

  const orderNumber = payment.order.orderNumber;
  const fail = (reason: string) =>
    NextResponse.redirect(new URL(`/order/${orderNumber}?payment=failed&reason=${encodeURIComponent(reason)}`, request.url));

  if (status !== 'OK') return fail('پرداخت توسط کاربر لغو شد یا ناموفق بود.');

  const merchantId = process.env.ZARINPAL_MERCHANT_ID?.trim();
  if (!merchantId) return fail('درگاه پرداخت پیکربندی نشده است.');

  try {
    const res = await fetch('https://api.zarinpal.com/pg/v4/payment/verify.json', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        merchant_id: merchantId,
        amount: payment.order.total * 10,
        authority,
      }),
    });
    const data = await res.json();
    const code = data?.data?.code;
    const refId = data?.data?.ref_id;

    if (!res.ok || (code !== 100 && code !== 101)) {
      await prisma.payment.update({ where: { id: payment.id }, data: { status: 'FAILED' } });
      return fail('تأیید پرداخت از سوی درگاه انجام نشد.');
    }

    await prisma.$transaction([
      prisma.payment.update({
        where: { id: payment.id },
        data: { status: 'PAID', refId: String(refId ?? ''), payload: JSON.stringify(data?.data ?? {}) },
      }),
      prisma.order.update({
        where: { id: payment.orderId },
        data: { status: 'PAID', paymentStatus: 'PAID' },
      }),
    ]);

    for (const item of payment.order.items) {
      if (!item.variantId) continue;
      const variant = await prisma.productVariant.findUnique({
        where: { id: item.variantId },
        select: { id: true, productId: true, stock: true },
      });
      if (!variant) continue;
      const nextStock = Math.max(0, variant.stock - item.quantity);
      await prisma.productVariant.update({ where: { id: variant.id }, data: { stock: nextStock } });
      await prisma.inventoryTransaction.create({
        data: {
          variantId: variant.id,
          change: -item.quantity,
          reason: `فروش سفارش ${orderNumber}`,
        },
      });
      await prisma.product.update({
        where: { id: variant.productId },
        data: { soldCount: { increment: item.quantity } },
      });
    }

    return NextResponse.redirect(new URL(`/order/${orderNumber}?payment=success`, request.url));
  } catch {
    return fail('خطای شبکه در تأیید پرداخت.');
  }
}
