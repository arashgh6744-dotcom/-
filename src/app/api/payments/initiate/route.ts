import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

/**
 * Payment gateway integration scaffold.
 *
 * Zarinpal REST v4 is used as the reference implementation. It stays inactive
 * until ZARINPAL_MERCHANT_ID is present in the environment (delivered through
 * /run/base44/app.env). No payment is ever marked as successful here — only the
 * gateway callback can do that, after server-side verification.
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const orderNumber = typeof body?.orderNumber === 'string' ? body.orderNumber : null;
  if (!orderNumber) return NextResponse.json({ error: 'شماره سفارش نامعتبر است.' }, { status: 400 });

  const order = await prisma.order.findUnique({ where: { orderNumber } });
  if (!order) return NextResponse.json({ error: 'سفارش یافت نشد.' }, { status: 404 });

  const user = await getCurrentUser();
  const store = await cookies();
  const access = store.get('aromist_order_access')?.value;
  const allowed = (user && order.userId === user.id) || access === order.orderNumber;
  if (!allowed) return NextResponse.json({ error: 'دسترسی غیرمجاز.' }, { status: 403 });

  if (order.paymentStatus === 'PAID') {
    return NextResponse.json({ error: 'این سفارش قبلاً پرداخت شده است.' }, { status: 409 });
  }

  const merchantId = process.env.ZARINPAL_MERCHANT_ID?.trim();
  if (!merchantId) {
    return NextResponse.json(
      {
        configured: false,
        error:
          'درگاه پرداخت آنلاین هنوز در آرومیست پیکربندی نشده است. سفارش شما ثبت شد و برای هماهنگی پرداخت با شما تماس می‌گیریم.',
      },
      { status: 503 },
    );
  }

  const origin = new URL(request.url).origin;
  const callbackUrl = `${origin}/api/payments/callback`;

  try {
    const res = await fetch('https://api.zarinpal.com/pg/v4/payment/request.json', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        merchant_id: merchantId,
        amount: order.total * 10, // Toman -> Rial
        description: `پرداخت سفارش ${order.orderNumber} — آرومیست`,
        callback_url: callbackUrl,
        metadata: { mobile: order.receiverPhone },
      }),
    });
    const data = await res.json();
    const authority: string | undefined = data?.data?.authority;
    if (!res.ok || !authority) {
      return NextResponse.json(
        { configured: true, error: data?.errors?.message ?? 'اتصال به درگاه پرداخت ناموفق بود.' },
        { status: 502 },
      );
    }

    await prisma.payment.updateMany({
      where: { orderId: order.id, status: 'UNPAID' },
      data: { authority, amount: order.total },
    });

    return NextResponse.json({
      configured: true,
      redirect: `https://www.zarinpal.com/pg/StartPay/${authority}`,
    });
  } catch {
    return NextResponse.json({ configured: true, error: 'خطای شبکه در اتصال به درگاه.' }, { status: 502 });
  }
}
